// Markup shared by more than one view.
import { esc, compactByline } from "./lib.js";

/** A post as a plate with its caption. Used on the home page and the blog archive. */
export const postCard = (p, { lead = false, eager = false } = {}) => {
  const plate = p.image
    ? `<figure class="plate post-plate"><img src="${esc(p.image.src.src)}" width="${p.image.src.width}" height="${p.image.src.height}" alt="${esc(p.image.alt)}" loading="${eager ? "eager" : "lazy"}" decoding="async"></figure>`
    : `<div class="plate post-plate post-noplate" aria-hidden="true"><span class="pegs"><i></i><i></i><i></i></span></div>`;
  return `
  <article class="post-card${lead ? " is-lead" : ""}">
    <a class="post-card-link" href="${esc(p.href)}">
      ${plate}
      <div class="post-copy">
        <h3 class="post-title">${esc(p.title)}</h3>
        <p class="post-desc">${esc(p.description)}</p>
        <p class="post-meta"><time>${esc(p.date)}</time><span>${esc(p.category)}</span></p>
        <p class="post-by">${esc(compactByline(p.author))}</p>
      </div>
    </a>
  </article>`;
};
