"use client";

import { createContext, useContext, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const Method = createContext<{ current: string; choose: (id: string) => void }>({ current: "", choose: () => {} });

/** Remembers which way of installing is open, so a link elsewhere on the page can open one. */
export function InstallMethods({ initial, children }: { initial: string; children: ReactNode }) {
  const [current, choose] = useState(initial);
  return <Method.Provider value={{ current, choose }}>{children}</Method.Provider>;
}

/** Goes to the install section with one method already open. */
export function MethodLink({ href, method, className, children }: { href: string; method: string; className?: string; children: ReactNode }) {
  const { choose } = useContext(Method);
  return <a className={className} href={href} onClick={() => choose(method)}>{children}</a>;
}

export function InstallTabs({ methods }: { methods: readonly { id: string; label: string; panel: ReactNode }[] }) {
  const { current, choose } = useContext(Method);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const last = methods.length - 1;

  function onKeyDown(event: KeyboardEvent) {
    const at = methods.findIndex(({ id }) => id === current);
    const next = at === last ? 0 : at + 1;
    const previous = at === 0 ? last : at - 1;
    const to = { ArrowRight: next, ArrowDown: next, ArrowLeft: previous, ArrowUp: previous, Home: 0, End: last }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    choose(methods[to].id);
    tabs.current[to]?.focus({ preventScroll: true });
    tabs.current[to]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  return (
    <div className="mcp-methods">
      <div className="tabs mcp-tabs" role="tablist" aria-label="Installation methods" onKeyDown={onKeyDown}>
        {methods.map(({ id, label }, i) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`mcp-tab-${id}`}
            aria-controls={`mcp-panel-${id}`}
            aria-selected={id === current}
            tabIndex={id === current ? 0 : -1}
            ref={(button) => { tabs.current[i] = button; }}
            onClick={() => choose(id)}
          >
            {label}
          </button>
        ))}
      </div>
      {methods.map(({ id, panel }) => (
        <div key={id} id={`mcp-panel-${id}`} className="mcp-panel" role="tabpanel" aria-labelledby={`mcp-tab-${id}`} tabIndex={0} hidden={id !== current}>{panel}</div>
      ))}
    </div>
  );
}
