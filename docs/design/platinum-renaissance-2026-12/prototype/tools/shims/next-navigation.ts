// Stand-in for next/navigation in the prototype. The router in js/app.js calls
// setPathname() with the production path each view represents, so the
// companion picks the same tooltip pool it would on the real route.
import { useSyncExternalStore } from "react";

let pathname = "/";
const listeners = new Set<() => void>();

export function setPathname(next: string): void {
  if (next === pathname) return;
  pathname = next;
  listeners.forEach((fn) => fn());
}

export function usePathname(): string {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => pathname,
    () => pathname,
  );
}
