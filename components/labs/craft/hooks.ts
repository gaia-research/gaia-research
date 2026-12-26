import { useCallback, useEffect, useLayoutEffect, useRef, useSyncExternalStore, type RefObject } from "react";

/** The value of the last render, readable from a handler that was created earlier. */
export function useLatest<T>(value: T): RefObject<T> {
  const ref = useRef(value);
  useLayoutEffect(() => { ref.current = value; });
  return ref;
}

/** The same function on every render, running its latest version, so memoised children stay put. */
export function useHandler<A extends unknown[]>(handler: (...args: A) => void): (...args: A) => void {
  const latest = useLatest(handler);
  return useCallback((...args: A) => latest.current(...args), [latest]);
}

/** Calls `clear` once `value` has been set for `ms`. */
export function useExpiry(value: unknown, ms: number, clear: () => void) {
  const latest = useLatest(clear);
  useEffect(() => {
    if (!value) return;
    const timer = setTimeout(() => latest.current(), ms);
    return () => clearTimeout(timer);
  }, [value, ms, latest]);
}

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (changed) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", changed);
      return () => list.removeEventListener("change", changed);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
