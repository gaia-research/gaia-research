// Puts the prerendered pages where the Worker's static-assets cache reads them.
// Same copy as `opennextjs-cloudflare populateCache`, which also needs a Cloudflare login.
import { cpSync, existsSync, readdirSync } from "node:fs";

const from = ".open-next/cache";
const to = ".open-next/assets/cdn-cgi/_next_cache";

if (!existsSync(from)) {
  console.error(`No prerendered pages in ${from}. Without them every visit renders the page again.`);
  process.exit(1);
}
cpSync(from, to, { recursive: true });
const pages = readdirSync(to, { recursive: true }).filter((f) => String(f).endsWith(".cache")).length;
if (!pages) {
  console.error(`${from} holds no pages.`);
  process.exit(1);
}
console.log(`Cached ${pages} prerendered pages.`);
