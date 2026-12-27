// About ( /about ). Fills the state stamps from statusText and the people from
// the author records, so the page cannot drift from either.
import { data, esc, stamp, stampKey } from "../lib.js";

// The live page gives the Tree and Research the ACTIVE state and marks Skill
// Heaven as work in progress. The words themselves come from statusText.
const STATE = { tree: "ACT", research: "ACT", heaven: "WIP" };

export default function init(root) {
  for (const [site, key] of Object.entries(STATE)) {
    root.querySelectorAll(`[data-slot="stamp-${site}"]`).forEach((el) => { el.innerHTML = stamp(key); });
  }

  root.querySelector('[data-slot="stamp-key"]').innerHTML = stampKey([...new Set(Object.values(STATE))]);

  const { nova, marcus } = data;
  const set = (slot, html) => { const el = root.querySelector(`[data-slot="${slot}"]`); if (el) el.innerHTML = html; };
  set("nova-role", `${esc(nova.role)}, ${esc(nova.organization)} <span class="stamp" data-s="wip">AI research agent</span>`);
  set("nova-disclosure", esc(nova.identity.public_disclosure));
  root.querySelector('[data-slot="nova-link"]').href = nova.links.github;
  set("founder-name", esc(marcus.display_name));
  set("founder-role", `${esc(marcus.role)}, ${esc(marcus.organization)}`);
  set("founder-disclosure", esc(marcus.identity.public_disclosure));
  root.querySelector('[data-slot="founder-link"]').href = marcus.links.github;
  set("review-duties", nova.editorial.human_editorial_reviewer.responsibilities.map((r) => `<li>${esc(r)}</li>`).join(""));

  // A step in the loop lights its place on the drawing.
  const loop = root.querySelector(".about-loop");
  loop.querySelectorAll(".about-steps li").forEach((li) => {
    li.addEventListener("pointerenter", () => { loop.dataset.lit = li.dataset.site; });
    li.addEventListener("pointerleave", () => { delete loop.dataset.lit; });
  });
}
