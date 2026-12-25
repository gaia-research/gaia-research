// Page hook: The Orchestration Guide (research/orchestration-guide).
// Runs once, after the production page has rendered and the shared frame
// (js/views/read.js) has been applied. Only static markup is moved or re-cased
// here; everything with state (the simulator, the three diagrams, the copy
// panel, the quick nav) is styled in css/views/guide.css and left alone.

// Labels the source types in capitals, set in sentence case. Words unchanged.
const LABELS = {
  "Executive Brief · 60-Second Field Guide": "Executive brief · 60-second field guide",
  "RULE 01 · DEFAULT TO LEVEL A": "Rule 01 · Default to Level A",
  "RULE 02 · THE ORCHESTRATOR TAX": "Rule 02 · The orchestrator tax",
  "RULE 03 · POINTER MANIFESTS": "Rule 03 · Pointer manifests",
  "RULE 04 · BINARY VERIFIERS": "Rule 04 · Binary verifiers",
};
const recase = (el) => {
  const text = el?.textContent.trim();
  if (LABELS[text]) el.textContent = LABELS[text];
};

/** Take a component's own <pre> back out of the shared code frame. React owns it. */
export function unframeCode(scope, selector) {
  scope.querySelectorAll(selector).forEach((host) => {
    host.querySelectorAll(".code-block").forEach((frame) => {
      const pre = frame.querySelector(":scope > pre");
      if (pre) frame.replaceWith(pre);
    });
  });
}

export default function hook(page) {
  unframeCode(page, ".oid-card");

  // A label never sits over its heading: these follow the words they describe.
  const signal = page.querySelector(".og-hero-copy > .signal");
  const sub = page.querySelector(".og-hero-copy > .report-sub");
  if (signal && sub) sub.after(signal);

  const kicker = page.querySelector(".ofc-header > .ofc-kicker");
  const lede = page.querySelector(".ofc-header > .ofc-lede");
  recase(kicker);
  if (kicker && lede) lede.after(kicker);

  page.querySelectorAll(".ofc-card").forEach((card) => {
    const tag = card.querySelector(".ofc-card-tag");
    recase(tag);
    const heading = card.querySelector("h3");
    if (tag && heading) heading.after(tag);
  });
}
