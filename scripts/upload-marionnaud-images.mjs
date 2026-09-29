import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import https, { Agent } from "node:https";
import { lookup as systemLookup } from "node:dns";
import { v2 as cloudinary } from "cloudinary";
import sharp from "sharp";

function loadLocalEnv() {
  try {
    for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (!match || process.env[match[1]]) continue;
      process.env[match[1]] = match[2].replace(/\s+#.*$/, "").trim().replace(/^(['"])(.*)\1$/, "$2");
    }
  } catch {
    // Credentials can also be supplied directly by the shell.
  }
}

loadLocalEnv();

// This workstation's configured DNS intermittently fails to resolve Cloudinary.
// Resolve the API host over HTTPS, then keep the real host for TLS/SNI while the
// agent connects to one of Google's or Cloudflare's returned addresses.
async function cloudinaryAddresses() {
  for (const endpoint of [
    "https://dns.google/resolve?name=api.cloudinary.com&type=A",
    "https://cloudflare-dns.com/dns-query?name=api.cloudinary.com&type=A",
  ]) {
    try {
      const response = await fetch(endpoint, {
        headers: { accept: "application/dns-json" },
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) continue;
      const answer = await response.json();
      const addresses = (answer.Answer ?? [])
        .filter((record) => record.type === 1 && /^\d{1,3}(?:\.\d{1,3}){3}$/.test(record.data))
        .map((record) => record.data);
      if (addresses.length) return [...new Set(addresses)];
    } catch {
      // Try the second public resolver before reporting a DNS problem.
    }
  }
  throw new Error("Unable to resolve the Cloudinary API host using HTTPS DNS.");
}

const resolvedCloudinaryAddresses = await cloudinaryAddresses();
let cloudinaryAddressIndex = 0;
const cloudinaryAgent = new Agent({
  keepAlive: true,
  lookup(host, options, callback) {
    if (typeof options === "function") {
      callback = options;
      options = {};
    }
    if (host !== "api.cloudinary.com") {
      return systemLookup(host, options, callback);
    }
    if (options?.all) {
      return callback(null, resolvedCloudinaryAddresses.map((address) => ({ address, family: 4 })));
    }
    const address = resolvedCloudinaryAddresses[cloudinaryAddressIndex++ % resolvedCloudinaryAddresses.length];
    return callback(null, address, 4);
  },
});
https.globalAgent = cloudinaryAgent;

const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;
if (!cloudName || !apiKey || !apiSecret) throw new Error("Cloudinary credentials are missing.");

cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true, timeout: 120000 });

const argumentValue = (flag, fallback) => {
  const index = process.argv.indexOf(flag);
  return index >= 0 ? process.argv[index + 1] ?? fallback : fallback;
};
const inputPath = argumentValue("--input", "data/marionnaud-perfumes-source.json");
const mapPath = argumentValue("--map", "data/marionnaud-cloudinary-map.json");
const concurrency = Math.max(1, Math.min(8, Number(argumentValue("--concurrency", "4")) || 4));
const limit = Math.max(0, Number(argumentValue("--limit", "0")) || 0);
const saveEvery = Math.max(1, Number(argumentValue("--checkpoint", "20")) || 20);

const products = JSON.parse(readFileSync(inputPath, "utf8"));
const seen = new Map();
for (const product of products) {
  for (const [position, image] of (product.images ?? []).entries()) {
    const sourceUrl = typeof image === "string" ? image : image?.src;
    if (sourceUrl && !seen.has(sourceUrl)) {
      seen.set(sourceUrl, { sourceUrl, productId: String(product.id), position: position + 1 });
    }
  }
}
const allImages = [...seen.values()];
const cloudinaryMap = existsSync(mapPath) ? JSON.parse(readFileSync(mapPath, "utf8")) : {};
const pending = allImages.filter((item) => !cloudinaryMap[item.sourceUrl]);
const queue = pending.slice(0, limit || pending.length);
const failures = [];
let cursor = 0;
let uploadedCount = 0;
let checkpointCount = 0;

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function uploadBuffer(buffer, publicId) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({
      folder: "odora/marionnaud",
      public_id: publicId,
      overwrite: true,
      invalidate: true,
      resource_type: "image",
    }, (error, result) => error ? reject(error) : resolve(result));
    stream.end(buffer);
  });
}

async function processImage(item) {
  const publicId = createHash("sha256").update(item.sourceUrl).digest("hex").slice(0, 32);
  const uploadOptions = {
    folder: "odora/marionnaud",
    public_id: publicId,
    overwrite: true,
    invalidate: true,
    resource_type: "image",
  };
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      let uploaded;
      try {
        uploaded = await cloudinary.uploader.upload(item.sourceUrl, uploadOptions);
      } catch {
        // Cloudinary fetch handles the usual source directly. If a source is
        // unavailable to Cloudinary or exceeds its upload limit, buffer and
        // optimize it locally while keeping its original URL in the catalog.
        const response = await fetch(item.sourceUrl, { signal: AbortSignal.timeout(45000) });
        if (!response.ok) throw new Error(`Source HTTP ${response.status}`);
        const contentType = response.headers.get("content-type") ?? "";
        if (!contentType.toLowerCase().startsWith("image/")) throw new Error(`Unexpected source type: ${contentType || "unknown"}`);
        const sourceBytes = Buffer.from(await response.arrayBuffer());
        const uploadBytes = await sharp(sourceBytes)
          .rotate()
          .resize({ width: 1800, height: 1800, fit: "inside", withoutEnlargement: true })
          .webp({ quality: 88, effort: 4 })
          .toBuffer();
        uploaded = await uploadBuffer(uploadBytes, publicId);
      }
      cloudinaryMap[item.sourceUrl] = uploaded.secure_url.replace(
        "/upload/",
        "/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/",
      );
      uploadedCount += 1;
      checkpointCount += 1;
      if (checkpointCount >= saveEvery) {
        writeFileSync(mapPath, `${JSON.stringify(cloudinaryMap, null, 2)}\n`, "utf8");
        checkpointCount = 0;
      }
      if (uploadedCount % 25 === 0 || uploadedCount === queue.length) {
        console.log(`progress uploaded=${uploadedCount}/${queue.length} pending=${pending.length - uploadedCount} failed=${failures.length}`);
      }
      return;
    } catch (error) {
      lastError = error?.error?.message ?? error?.message ?? String(error);
      if (attempt < 3) await wait(attempt * 1500);
    }
  }
  failures.push({ sourceUrl: item.sourceUrl, productId: item.productId, message: String(lastError).slice(0, 250) });
  console.log(`failed\tproduct=${item.productId}\t${String(lastError).slice(0, 150)}`);
}

async function worker() {
  while (cursor < queue.length) {
    const item = queue[cursor++];
    await processImage(item);
  }
}

console.log(JSON.stringify({ uniqueImages: allImages.length, alreadyUploaded: Object.keys(cloudinaryMap).length, pending: pending.length, selected: queue.length, concurrency }));
await Promise.all(Array.from({ length: Math.min(concurrency, queue.length) }, () => worker()));
writeFileSync(mapPath, `${JSON.stringify(cloudinaryMap, null, 2)}\n`, "utf8");
if (failures.length) writeFileSync("data/marionnaud-cloudinary-errors.json", `${JSON.stringify(failures, null, 2)}\n`, "utf8");
else if (existsSync("data/marionnaud-cloudinary-errors.json")) writeFileSync("data/marionnaud-cloudinary-errors.json", "[]\n", "utf8");
console.log(JSON.stringify({ completed: uploadedCount, failures: failures.length, totalMapped: Object.keys(cloudinaryMap).length }));
if (failures.length) process.exitCode = 1;
