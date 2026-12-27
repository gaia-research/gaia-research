import type { KeyboardEvent } from "react";

/**
 * Arrow keys, Home and End for a `role="tablist"`: moves focus to the next tab
 * and selects it. Goes on the list itself; tabs that are not selected carry
 * `tabIndex={-1}`.
 */
export function onTabKeys(event: KeyboardEvent<HTMLElement>, select: (index: number) => void) {
  const tabs = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')];
  const now = tabs.indexOf(document.activeElement as HTMLElement);
  if (now < 0) return;
  const step: Record<string, number> = {
    ArrowRight: (now + 1) % tabs.length,
    ArrowDown: (now + 1) % tabs.length,
    ArrowLeft: (now + tabs.length - 1) % tabs.length,
    ArrowUp: (now + tabs.length - 1) % tabs.length,
    Home: 0,
    End: tabs.length - 1,
  };
  const next = step[event.key];
  if (next === undefined) return;
  event.preventDefault();
  tabs[next].focus();
  select(next);
}
