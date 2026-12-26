"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Icon } from "@/components/Icon";

interface Props {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  closeLabel: string;
  wide?: boolean;
  children: ReactNode;
}

/** A native modal dialog. Focus goes to `[data-autofocus]` inside it, or to the close button. */
export function CraftDialog({ open, onClose, title, closeLabel, wide, children }: Props) {
  const titleId = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open === open) return;
    if (!open) return dialog.close();
    dialog.showModal();
    scroller.current?.scrollTo(0, 0);
    (dialog.querySelector<HTMLElement>("[data-autofocus]") ?? closeButton.current)?.focus({ preventScroll: true });
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={wide ? "isc-dialog is-wide" : "isc-dialog"}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="isc-dialog-in field-paper" ref={scroller}>
        <header className="isc-dialog-head">
          <h2 id={titleId} className="t-display-3">{title}</h2>
          <button ref={closeButton} type="button" className="isc-iconbtn" onClick={onClose} aria-label={closeLabel}><Icon name="close" /></button>
        </header>
        <div className="isc-dialog-body">{children}</div>
      </div>
    </dialog>
  );
}
