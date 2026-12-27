"use client";

import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";
import { Icon } from "@/components/Icon";
import { announce } from "@/lib/announce";

type Props = Omit<ComponentPropsWithoutRef<"button">, "onClick" | "children"> & {
  /** What is copied. Omit it to copy the text of the `pre` in the same `.code-block`. */
  text?: string;
  label?: string;
};

/** Copies exactly the text beside it, and says so on its label and to a screen reader. */
export function CopyButton({ text, label = "Copy", ...rest }: Props) {
  const [state, setState] = useState<"rest" | "done" | "blocked">("rest");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy(button: HTMLButtonElement) {
    const value = text ?? button.closest(".code-block")?.querySelector("pre")?.innerText ?? "";
    try {
      await navigator.clipboard.writeText(value);
      setState("done");
      announce("Copied to the clipboard.");
    } catch {
      setState("blocked");
      announce("Copying was blocked. Select the text and copy it.");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("rest"), 1800);
  }

  return (
    <button type="button" {...rest} data-done={state === "done" ? "true" : undefined} onClick={(e) => copy(e.currentTarget)}>
      <Icon name="copy" />
      <span>{state === "done" ? "Copied" : state === "blocked" ? "Select and copy" : label}</span>
    </button>
  );
}
