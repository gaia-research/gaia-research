import { useSyncExternalStore } from "react";

/**
 * A few choices (filters, sorting) kept in sessionStorage for the life of the tab.
 * The server and the first client render use the defaults, so a page that reads one stays static.
 */
export function createSessionStore<T extends object>(
  key: string,
  defaults: T,
  /** Turns whatever was saved into a valid state: old values may name things the data no longer has. */
  parse: (saved: { [K in keyof T]?: unknown }) => T,
) {
  let current: T | undefined;
  const listeners = new Set<() => void>();

  function read(): T {
    if (!current) {
      try { current = parse(JSON.parse(sessionStorage.getItem(key) ?? "{}") ?? {}); } catch { current = defaults; }
    }
    return current;
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  }

  return {
    useValue: () => useSyncExternalStore(subscribe, read, () => defaults),
    update(patch: Partial<T>) {
      current = { ...read(), ...patch };
      try { sessionStorage.setItem(key, JSON.stringify(current)); } catch { /* private mode: lasts for the visit */ }
      listeners.forEach((listener) => listener());
    },
  };
}
