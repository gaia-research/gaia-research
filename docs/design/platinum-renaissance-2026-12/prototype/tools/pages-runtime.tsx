// Mounts a production page component (app/**/page.tsx) inside the prototype.
// The page modules are bundled by tools/build.mjs with their content, figures
// and interactive components intact; only presentation is changed (see
// tools/figure-palette.mjs and the transforms in tools/build.mjs).
import { createRoot, type Root } from "react-dom/client";
import type { ComponentType } from "react";
import { PAGES } from "pages-manifest";

type PageModule = { default: ComponentType };

const roots = new WeakMap<Element, Root>();

export const pageKeys: string[] = Object.keys(PAGES);

/** Render the production page for `key` (e.g. "blog/the-right-to-ship") into `el`. Resolves once it has painted. */
export async function mountPage(el: Element, key: string): Promise<() => void> {
  const load = (PAGES as Record<string, () => Promise<PageModule>>)[key];
  if (!load) throw new Error(`No production page for "${key}"`);
  const mod = await load();
  const Page = mod.default;
  const root = createRoot(el);
  roots.set(el, root);
  root.render(<Page />);
  await new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
  return () => {
    root.unmount();
    roots.delete(el);
  };
}
