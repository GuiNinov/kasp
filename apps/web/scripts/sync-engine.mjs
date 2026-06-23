// Copy the single-threaded Stockfish build into public/engine so Vite serves
// it as a static asset. Runs automatically before dev/build (pre* hooks).
import { existsSync, mkdirSync, copyFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const src = join(root, "node_modules/stockfish/bin");
const dest = join(root, "public/engine");
const files = ["stockfish-18-lite-single.js", "stockfish-18-lite-single.wasm"];

mkdirSync(dest, { recursive: true });
for (const f of files) {
  const s = join(src, f);
  const d = join(dest, f);
  if (!existsSync(s)) {
    console.warn(`[sync-engine] missing ${s} — is the "stockfish" package installed?`);
    continue;
  }
  if (existsSync(d) && statSync(d).size === statSync(s).size) continue; // already synced
  copyFileSync(s, d);
  console.log(`[sync-engine] ${f}`);
}
