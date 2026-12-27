// Not found: show the address that was asked for.
//
// The prototype's hash flattens "/" into "-", so route.def.path turns every
// hyphen back into a slash ("/no/such/page" for "#no-such-page"). Only a known
// section prefix is split here; the rest of the address is left as written.
// In production the real pathname is available and this function goes away.

const SECTIONS = /^(research|blog|labs)-(.+)$/;

export default async function init(root, { route, params }) {
  const name = params?.name ?? "";
  const match = name.match(SECTIONS);
  const path = match ? `/${match[1]}/${match[2]}` : name ? `/${name}` : route.def.path;
  root.querySelector('[data-slot="path"]').textContent = path;
  document.title = "Page not found | Gaia Research";
}
