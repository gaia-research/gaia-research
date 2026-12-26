/** The site's drawn icons: 24 by 24, one stroke, coloured by the text beside them. */
const PATHS = {
  arrow: <><path d="M4.5 12h15M13 5.5l6.5 6.5-6.5 6.5"/></>,
  out: <><path d="M7 17 17 7M8.5 7H17v8.5"/></>,
  down: <><path d="M12 4.5v15M5.5 13l6.5 6.5 6.5-6.5"/></>,
  copy: <><rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/></>,
  check: <><path d="m5 12.5 4.5 4.5L19 7.5"/></>,
  search: <><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></>,
  grid: <><rect x="4.5" y="4.5" width="6" height="6" rx="1"/><rect x="13.5" y="4.5" width="6" height="6" rx="1"/><rect x="4.5" y="13.5" width="6" height="6" rx="1"/><rect x="13.5" y="13.5" width="6" height="6" rx="1"/></>,
  list: <><path d="M4.5 6.5h15M4.5 12h15M4.5 17.5h15"/></>,
  close: <><path d="m6 6 12 12M18 6 6 18"/></>,
  plus: <><path d="M12 5v14M5 12h14"/></>,
  layers: <><path d="m12 4 8.5 4.5L12 13 3.5 8.5 12 4Z"/><path d="m3.5 12.5 8.5 4.5 8.5-4.5M3.5 16.5 12 21l8.5-4.5"/></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/></>,
  play: <><path d="M8 5.5v13l10.5-6.5L8 5.5Z"/></>,
  clock: <><circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/></>,
  share: <><path d="M12 15V4.5M7.5 8.5 12 4l4.5 4.5"/><path d="M5.5 12.5v5a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-5"/></>,
  back: <><path d="M19.5 12h-15M11 5.5 4.5 12l6.5 6.5"/></>,
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return <svg className={className ? `i ${className}` : "i"} viewBox="0 0 24 24" aria-hidden="true" focusable="false">{PATHS[name]}</svg>;
}

/** The arrow that follows a link label: out for another site, forward for this one. */
export function GoIcon({ href }: { href: string }) {
  return <Icon name={/^https?:/.test(href) ? "out" : "arrow"} />;
}
