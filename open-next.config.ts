import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Every page is prerendered and none revalidates. Without a cache the Worker renders each page
// again on every visit, and long pages run past its CPU limit (error 1102). `npm run build`
// copies the prerendered pages into the static assets; interception answers from there without
// starting Next.js.
const config = defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});

export default { ...config, buildCommand: "npx next build" };
