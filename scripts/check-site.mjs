#!/usr/bin/env node
// Release check: requests every page in a site's sitemap, one at a time, and exits 1 if any fails.
//
//   node scripts/check-site.mjs <address> [--rate <pages per second>] [--timeout <seconds>]
//
// Give it a preview deployment before a release and https://research.gaiaskilltree.com after one.
// The sitemap always names the production host, so its paths are requested on the address given.
// Pages are never requested in parallel or faster than MAX_RATE: this checks pages, it does not
// load the site.

import { pathToFileURL } from "node:url";

export const MAX_RATE = 5;
export const DEFAULT_RATE = 2;
const DEFAULT_TIMEOUT = 20;
const USER_AGENT = "gaia-release-check";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** The page addresses in a sitemap, moved onto `origin`, without repeats. */
export function sitemapPages(xml, origin) {
  const pages = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(([, loc]) => {
    const { pathname, search } = new URL(loc.replaceAll("&amp;", "&"));
    return new URL(pathname + search, origin).href;
  });
  return [...new Set(pages)];
}

/** Requests one address. `problem` is null when the page is fine. */
async function request(url, timeout) {
  try {
    // A listed page that redirects is a fault in the sitemap, and following it could leave the site.
    const res = await fetch(url, {
      redirect: "manual",
      headers: { "user-agent": USER_AGENT },
      signal: AbortSignal.timeout(timeout * 1000),
    });
    const body = await res.text();
    const cloudflare = res.ok ? null : body.match(/error code: (\d{4})/i)?.[1];
    if (res.status !== 200) return { body, problem: `HTTP ${res.status}${cloudflare ? ` (Cloudflare ${cloudflare})` : ""}` };
    return { body, type: res.headers.get("content-type") ?? "", problem: null };
  } catch (err) {
    if (err?.name === "TimeoutError") return { body: "", problem: `no answer in ${timeout}s` };
    // `code` can be 0 or missing, and an empty problem would read as a page that loaded.
    return { body: "", problem: String(err?.cause?.code || err?.cause?.message || err?.message || "request failed") };
  }
}

/**
 * Checks every page of the sitemap at `address`.
 * @param {string} address
 * @param {{ rate?: number, timeout?: number, log?: (line: string) => void }} [options]
 * @returns {Promise<{ checked: number, failures: { url: string, problem: string }[] }>}
 */
export async function checkSite(address, { rate = DEFAULT_RATE, timeout = DEFAULT_TIMEOUT, log = () => {} } = {}) {
  if (!(rate > 0 && rate <= MAX_RATE)) throw new Error(`--rate must be above 0 and at most ${MAX_RATE}`);
  if (!(timeout > 0)) throw new Error("--timeout must be above 0");
  const { origin, protocol } = new URL(address);
  if (!/^https?:$/.test(protocol)) throw new Error("The address must start with http:// or https://");

  const sitemapUrl = new URL("/sitemap.xml", origin).href;
  const sitemap = await request(sitemapUrl, timeout);
  if (sitemap.problem) return { checked: 0, failures: [{ url: sitemapUrl, problem: sitemap.problem }] };
  const pages = sitemapPages(sitemap.body, origin);
  if (!pages.length) return { checked: 0, failures: [{ url: sitemapUrl, problem: "lists no pages" }] };

  const failures = [];
  const gap = 1000 / rate;
  for (const url of pages) {
    await wait(gap);
    const { body, type, problem } = await request(url, timeout);
    const fault =
      problem ??
      (!type.includes("text/html") ? `not a web page (${type || "no content type"})` : null) ??
      (!/<\/html>/i.test(body) ? "page is cut short" : null);
    if (fault) failures.push({ url, problem: fault });
    log(`${fault ? "FAIL" : "ok  "} ${url}${fault ? `  ${fault}` : ""}`);
  }
  return { checked: pages.length, failures };
}

function parseArgs(args) {
  const options = {};
  let address;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--rate" || args[i] === "--timeout") options[args[i].slice(2)] = Number(args[++i]);
    else if (args[i].startsWith("-") || address) throw new Error(`Unexpected argument: ${args[i]}`);
    else address = args[i];
  }
  if (!address) throw new Error("Usage: node scripts/check-site.mjs <address> [--rate 2] [--timeout 20]");
  return { address, options };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { address, options } = parseArgs(process.argv.slice(2));
    const { checked, failures } = await checkSite(address, { ...options, log: console.log });
    if (failures.length) {
      console.error(`\n${failures.length} failed, ${checked} pages checked:`);
      for (const { url, problem } of failures) console.error(`  ${url}  ${problem}`);
      process.exitCode = 1;
    } else {
      console.log(`\nAll ${checked} pages loaded.`);
    }
  } catch (err) {
    console.error(err.message);
    process.exitCode = 2;
  }
}
