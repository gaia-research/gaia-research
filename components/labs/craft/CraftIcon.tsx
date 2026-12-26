/** The game's own marks, drawn like the site's icons (components/Icon.tsx). */
const PATHS = {
  star: <path d="m12 3.8 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8L12 3.8Z"/>,
  flask: <path d="M9 4h6M10.2 4v5.6L5.4 17.8A1.6 1.6 0 0 0 6.8 20.2h10.4a1.6 1.6 0 0 0 1.4-2.4L13.8 9.6V4M8.2 14.6h7.6"/>,
  spark: <path d="M12 3.8c.6 4.9 3.3 7.6 8.2 8.2-4.9.6-7.6 3.3-8.2 8.2-.6-4.9-3.3-7.6-8.2-8.2 4.9-.6 7.6-3.3 8.2-8.2Z"/>,
  hex: <path d="m12 3.8 7.1 4.1v8.2L12 20.2l-7.1-4.1V7.9L12 3.8ZM12 8.4v4.4M12 15.8v.1"/>,
  lock: <><rect x="5.5" y="10.5" width="13" height="9" rx="1.6"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></>,
  broom: <path d="M19.5 4.5 13.2 10.8M9.2 9l5.8 5.8-3.6 5.4-7.6-7.6L9.2 9ZM7 13.2l3.8 3.8"/>,
  help: <><circle cx="12" cy="12" r="8.2"/><path d="M9.6 9.8a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.7M12 16.4v.1"/></>,
} as const;

export type CraftIconName = keyof typeof PATHS;

export function CraftIcon({ name }: { name: CraftIconName }) {
  return <svg className={name === "star" ? "i isc-star" : "i"} viewBox="0 0 24 24" aria-hidden="true" focusable="false">{PATHS[name]}</svg>;
}
