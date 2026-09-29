import { readFileSync, writeFileSync } from "node:fs";
import { v2 as cloudinary } from "cloudinary";

function loadLocalEnv() {
  try {
    for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (!match || process.env[match[1]]) continue;
      const value = match[2].replace(/\s+#.*$/, "").trim().replace(/^(['"])(.*)\1$/, "$2");
      process.env[match[1]] = value;
    }
  } catch {
    // Environment variables may already be supplied by the shell.
  }
}

loadLocalEnv();

const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;
if (!cloudName || !apiKey || !apiSecret) {
  throw new Error("Cloudinary credentials are missing from the process environment or .env.local.");
}

cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });

const catalogPath = "data/preview-products.json";
const catalog = JSON.parse(readFileSync(catalogPath, "utf8"));
const remotePackshots = {
  "perfume-guerlain-gardenia-provisional": "https://hrd-live.cdn.scayle.cloud/images/755432c60f60aa13e84e3dc96d3ea3b0.jpg",
  "perfume-bleu-de-chanel": "https://images.matas.dk/encode/3145891073508_20251117180300.jpg",
  "perfume-stronger-with-you-absolutely": "https://www.armani-beauty.ca/dw/image/v2/AAFM_PRD/on/demandware.static/-/Sites-armani-master-catalog/default/dw5a3d4e7a/images/pdp/Fragrance/ww-00424-arm/SWY_ABSOLUTELY_100ML.MAIN.jpg?q=85&sfrm=png&sh=1082&sm=cut&sw=1082",
  "perfume-myslf-noir": "https://cdn.shopify.com/s/files/1/0574/4807/1373/files/ysl_dmi_fram_myslf_le-parfum_packshot_with-box_threequarter_100ml_3000x3000px_3614274114645_rgb.png?v=1768997188",
  "perfume-nishane-ani": "https://hrd-live.cdn.scayle.cloud/images/0c43be816db8482ac977b2c8390ca66e.jpg?quality=75",
  "perfume-lv-imagination": "https://scentira.in/cdn/shop/files/1_1_c46066a1-3aa0-4980-9d95-625f1c1031fb_grande.png?v=1756889638",
  "perfume-givenchy-linterdit": "https://www.adorebeauty.com.au/pim_media/000/516/615/Givenchy_L%27Interdit_Eau_De_Parfum_80ml_002.png?fmt=webp&h=386&w=386",
  "perfume-bianco-latte": "https://cdn.shopify.com/s/files/1/0876/2130/4657/files/25_b24b50d1-fd99-4838-a839-8ab324540993.png",
  "perfume-ysl-libre-intense": "https://hrd-live.cdn.scayle.cloud/images/e7c5087ab2b77fbae73af4bc0892cd1b.jpg?bg=ffffff&brightness=1&height=1230&quality=75&width=922",
  "perfume-kayali-vanilla-28": "https://us.kayali.com/cdn/shop/files/Vanilla_28_100_d5e20e92-2e80-4a3e-9235-0631fad584b4.png",
  "perfume-kayali-lovefest-burning-cherry-48": "https://us.kayali.com/cdn/shop/files/Lovefest_Burning_Cherry_48_100_587ea128-4e63-4e92-b03a-74adac6fdd0d.png",
};

const onlyProductId = process.argv[2];
const results = [];
for (const product of catalog.filter((item) => remotePackshots[item.id] && (!onlyProductId || item.id === onlyProductId))) {
  const source = remotePackshots[product.id];
  try {
    const response = await fetch(source, { signal: AbortSignal.timeout(45000) });
    if (!response.ok) throw new Error(`Image source returned HTTP ${response.status}`);
    const sourceBytes = Buffer.from(await response.arrayBuffer());
    const uploaded = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({
      folder: "odora/products",
      public_id: product.slug,
      overwrite: true,
      invalidate: true,
      resource_type: "image",
      }, (error, result) => error ? reject(error) : resolve(result));
      stream.end(sourceBytes);
    });
    const whiteSquareImage = uploaded.secure_url.replace(
      "/upload/",
      "/upload/c_pad,b_rgb:ffffff,w_1200,h_1200,f_auto,q_auto/",
    );
    product.image = whiteSquareImage;
    product.images = [whiteSquareImage];
    product.sourceImages = [source];
    results.push({ id: product.id, ok: true });
  } catch (error) {
    const message = error?.error?.message ?? error?.message ?? String(error ?? "Upload failed");
    results.push({ id: product.id, ok: false, message: String(message).slice(0, 220) });
  }
}

writeFileSync(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");
for (const result of results) {
  console.log(`${result.ok ? "uploaded" : "failed"}\t${result.id}${result.ok ? "" : `\t${result.message}`}`);
}
if (results.some((result) => !result.ok)) process.exitCode = 1;
