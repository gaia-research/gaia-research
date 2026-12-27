"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { clamp } from "./game";

interface Props {
  tip: ReactNode;
  as?: "span" | "p" | "dl" | "b" | "strong";
  className?: string;
  /** Say nothing, for example where the control already explains itself. */
  muted?: boolean;
  /**
   * What the tip explains. A function receives the id to put in the control's
   * `aria-describedby`; anything else makes the wrapper itself focusable.
   */
  children: ReactNode | ((describedBy: string | undefined) => ReactNode);
}

/** Only one tip shows at a time, whether hover or focus asked for it. */
let hideCurrent: (() => void) | undefined;

/** A line of explanation on hover, on keyboard focus, and on a tap where the words themselves are the target. */
export function CraftTooltip({ tip, as: Tag = "span", className, muted, children }: Props) {
  const id = useId();
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const open = target !== null && !muted;
  const describedBy = open ? id : undefined;
  const own = typeof children !== "function";

  function show(el: HTMLElement) {
    hideCurrent?.();
    hideCurrent = () => setTarget(null);
    setTarget(el);
  }
  const hide = () => setTarget(null);

  useLayoutEffect(() => {
    const el = tipRef.current;
    if (!open || !el) return;
    const at = target.getBoundingClientRect();
    const { offsetWidth: w, offsetHeight: h } = el;
    el.style.left = `${clamp(at.left + at.width / 2 - w / 2, 8, document.documentElement.clientWidth - w - 8)}px`;
    el.style.top = `${at.bottom + h + 16 < window.innerHeight ? at.bottom + 8 : at.top - h - 8}px`;
  }, [open, target, tip]);

  useEffect(() => {
    if (!open) return;
    const dismiss = new AbortController();
    const { signal } = dismiss;
    window.addEventListener("scroll", hide, { passive: true, signal });
    window.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); }, { signal });
    target.closest("dialog")?.addEventListener("close", hide, { signal });
    return () => dismiss.abort();
  }, [open, target]);

  return (
    <Tag
      className={className ? `isc-tipped ${className}` : "isc-tipped"}
      tabIndex={own ? 0 : undefined}
      aria-describedby={own ? describedBy : undefined}
      onPointerEnter={(e) => { if (e.pointerType === "mouse" && !e.buttons) show(e.currentTarget); }}
      onPointerLeave={hide}
      onFocus={(e) => { if (own || e.target.matches(":focus-visible")) show(e.currentTarget); }}
      onBlur={hide}
    >
      {own ? children : children(describedBy)}
      {/* Beside the page's own layers, or inside the dialog that covers them. */}
      {open && createPortal(<div ref={tipRef} className="isc-tip" id={id} role="tooltip">{tip}</div>, target.closest("dialog") ?? document.body)}
    </Tag>
  );
}
