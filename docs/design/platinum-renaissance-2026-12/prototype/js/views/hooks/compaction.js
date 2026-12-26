// Page hook: The context compaction report (research/context-compaction-phase-2).
//
// The production component opens on a PDF in a frame and keeps the report itself
// one press away. Here the order is turned round: the hook presses the
// component's own "Web View" control once, so a reader lands on the text, and
// the PDF stays one press away. The component owns its nodes; nothing is moved
// or rewritten. The look is all in css/views/compaction.css.
export default function hook(page) {
  const client = page.querySelector(".compaction-client-container");
  if (!client) return;

  const web = [...client.querySelectorAll(".paper-format-btn")].find((b) => /web view/i.test(b.textContent));
  if (web && !web.classList.contains("active")) web.click();

  // On the live site the component writes the open tab or section into the URL
  // hash. In this prototype the hash is the route, so put the route back: a
  // reload then returns to this report.
  const route = location.hash;
  const timers = new Set();
  const restore = () => {
    const t = setTimeout(() => {
      timers.delete(t);
      if (page.isConnected && location.hash !== route) history.replaceState(null, "", route);
    }, 90);
    timers.add(t);
  };
  client.addEventListener("click", restore);
  return () => { timers.forEach(clearTimeout); client.removeEventListener("click", restore); };
}
