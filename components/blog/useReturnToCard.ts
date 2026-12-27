import { useEffect, type MouseEvent } from "react";

type Place = { y: number; href: string };

/**
 * Back from a post returns to the card that was opened. The place is kept on the
 * history entry, so only Back finds it: a fresh visit starts at the top.
 */
export function useReturnToCard() {
  useEffect(() => {
    if (!(history.state as { blog?: Place } | null)?.blog) return;
    let frame = requestAnimationFrame(() => {
      // One more frame, so that the browser's own scroll restoration has run.
      frame = requestAnimationFrame(() => {
        const { blog, ...rest } = history.state as { blog: Place };
        history.replaceState(rest, "");
        window.scrollTo({ top: blog.y, behavior: "instant" });
        document.querySelector<HTMLAnchorElement>(`.post-card-link[href="${CSS.escape(blog.href)}"]`)?.focus({ preventScroll: true });
      });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return function remember(event: MouseEvent, href: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; // opens elsewhere
    // The router keeps its own state on the entry: add to it, never replace it.
    history.replaceState({ ...history.state, blog: { y: window.scrollY, href } satisfies Place }, "");
  };
}
