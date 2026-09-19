import { resolve } from "node:path";
import { existsSync, rmSync } from "node:fs";

// Only clean the internal compiler cache directory, NOT the entire .next folder
// Nuking .next deletes routes-manifest.json while `next dev` is running, crashing the server.
const cacheOnlyPath = resolve(process.cwd(), ".next", "cache");

if (existsSync(cacheOnlyPath)) {
  try {
    rmSync(cacheOnlyPath, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    console.log(`Cleaned internal Next.js compiler cache: ${cacheOnlyPath}`);
  } catch (err) {
    // Non-fatal if locked by running server
    console.warn("Could not remove .next/cache (likely in use by active dev server):", err);
  }
}
