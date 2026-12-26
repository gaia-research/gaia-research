// Mount points for the production Milim components. The prototype page is
// plain HTML; these three islands are the real React components from
// components/, bundled by tools/build.mjs without edits.
import { createRoot, type Root } from "react-dom/client";
import MilimLive, { type MilimLiveProps } from "@/components/MilimLive";
import { MilimPet } from "@/components/MilimPet";
import { HeroMilimBridge } from "@/components/HeroMilimBridge";
import { setPathname } from "./shims/next-navigation";

const roots = new Map<Element, Root>();

function mount(el: Element, node: React.ReactNode): () => void {
  let root = roots.get(el);
  if (!root) {
    root = createRoot(el);
    roots.set(el, root);
  }
  root.render(node);
  return () => {
    roots.get(el)?.unmount();
    roots.delete(el);
  };
}

/** The hero Milim: Rive character over a poster, with gaze, tooltips and poke. */
export function mountHero(el: Element, props: MilimLiveProps): () => void {
  return mount(el, <MilimLive {...props} />);
}

/** The hero-to-companion orchestrator. Mount after the hero, on the home view only. */
export function mountBridge(el: Element): () => void {
  return mount(el, <HeroMilimBridge />);
}

/** Mini Milim, the page companion. Mounted once for the whole prototype. */
export function mountPet(el: Element): () => void {
  return mount(el, <MilimPet />);
}

/** Tell the companion which production route the current view stands for. */
export { setPathname };
