// MCP ( /mcp ). The install tabs and the client configuration.
import { esc, icon } from "../lib.js";

// The configuration the live page prints for a custom MCP harness.
const MANUAL_CONFIG = `{
  "mcpServers": {
    "skill-heaven": {
      "command": "node",
      "args": ["<path-to-skill-heaven>/packages/skill-summon/bin/skill-summon.mjs"]
    }
  }
}`;

export default async function init(root) {
  const $ = (s) => root.querySelector(s);

  $('[data-slot="manual"]').innerHTML = `
    <div class="code-block-head"><span>JSON</span>
      <button type="button" data-copy="${esc(MANUAL_CONFIG)}" aria-label="Copy the MCP client configuration">${icon("copy")}<span data-copy-label>Copy</span></button></div>
    <pre tabindex="0" role="region" aria-label="MCP client configuration" data-ovf-ok><code>${esc(MANUAL_CONFIG)}</code></pre>`;

  // ── Install tabs ──────────────────────────────────────────────────────────
  const list = $(".mcp-tabs");
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const select = (i, { focus = true } = {}) => {
    tabs.forEach((t, n) => {
      t.setAttribute("aria-selected", String(n === i));
      t.tabIndex = n === i ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = n !== i;
    });
    if (!focus) return;
    tabs[i].focus({ preventScroll: true });
    tabs[i].scrollIntoView({ block: "nearest", inline: "nearest" });
  };
  list.addEventListener("click", (e) => {
    const t = e.target.closest('[role="tab"]');
    if (t) select(tabs.indexOf(t));
  });
  list.addEventListener("keydown", (e) => {
    const at = tabs.indexOf(document.activeElement);
    if (at < 0) return;
    const n = tabs.length;
    const to = { ArrowRight: (at + 1) % n, ArrowDown: (at + 1) % n, ArrowLeft: (at + n - 1) % n, ArrowUp: (at + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    select(to);
  });

  // "I don't use Claude Code" goes to the install section with the launchers open.
  $("[data-method]").addEventListener("click", (e) => select(+e.currentTarget.dataset.method, { focus: false }));
}
