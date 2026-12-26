// Page hook: The Agent Playbook (research/agent-playbook).
// Runs once, after the production page has rendered and the shared frame
// (js/views/read.js) has been applied. Static blocks are re-seated and the
// page's own contents list learns where the reader is. The three components
// with state (continuity toggle, walkthrough, copy prompts) are styled in
// css/views/playbook.css and otherwise left alone.
import { unframeCode } from "./guide.js";

export default function hook(page) {
  unframeCode(page, ".apb-walk, .apb-prompt");

  // The walkthrough rewrites this link's words, typed arrow included, so the
  // shared pass that draws arrows is undone here to keep all three alike.
  const jump = page.querySelector(".apb-walk-jump");
  if (jump?.querySelector(".arrow-icon")) jump.textContent = `${jump.textContent.trim()} \u2193`;

  // The repository map explains the three layers, so it sits beside them.
  const map = page.querySelector(".apb-map");
  const layers = page.querySelector(".apb-layers");
  if (map && layers) {
    const pair = document.createElement("div");
    pair.className = "apb-anatomy";
    layers.before(pair);
    pair.append(layers, map);
  }

  // Where the reader is, marked in the page's own list of sections.
  const nav = page.querySelector(".apb-toc");
  if (!nav) return undefined;
  const items = [...nav.querySelectorAll('a[href^="#"]')]
    .map((a) => ({ a, target: page.querySelector(`[id="${a.getAttribute("href").slice(1)}"]`) }))
    .filter((x) => x.target);
  let frame = 0;
  let current = null;
  const update = () => {
    frame = 0;
    const line = window.innerHeight * 0.3;
    const passed = items.filter((x) => x.target.getBoundingClientRect().top <= line);
    const next = passed[passed.length - 1] ?? null;
    if (next === current) return;
    current?.a.removeAttribute("aria-current");
    current = next;
    if (!current) { nav.scrollLeft = 0; return; }
    current.a.setAttribute("aria-current", "location");
    // On narrow screens the list is one strip: keep the current entry in view.
    if (nav.scrollWidth > nav.clientWidth) {
      nav.scrollTo({ left: current.a.offsetLeft - nav.offsetLeft - 24, behavior: "auto" });
    }
  };
  const schedule = () => { frame ||= requestAnimationFrame(update); };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  update();
  return () => {
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    if (frame) cancelAnimationFrame(frame);
  };
}
