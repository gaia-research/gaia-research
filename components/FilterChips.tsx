"use client";

import { useEffect, useRef } from "react";

export type ChipOption = { value: string; label: string; count: number };

type Props = {
  /** The page's class prefix: `bx` gives `.bx-chips` and `.bx-chip`. */
  prefix: "bx" | "rx";
  options: readonly ChipOption[];
  value: string;
  /** What is being counted, for screen readers: 1 post, 3 posts. */
  noun: (count: number) => string;
  onChoose: (value: string) => void;
  /** How far from the row's left edge a chip comes to rest when it is brought into view. */
  inset: number;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

/** One row of filters. On a phone it scrolls sideways, and the chosen chip is kept in view. */
export function FilterChips({ prefix, options, value, noun, onChoose, inset, ...name }: Props) {
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = row.current;
    const chip = box?.querySelector('[aria-pressed="true"]');
    if (!box || !chip) return;
    const edge = box.getBoundingClientRect();
    const rect = chip.getBoundingClientRect();
    if (rect.left < edge.left + inset || rect.right > edge.right - 24) box.scrollLeft += rect.left - edge.left - inset;
  }, [value, inset]);

  return (
    <div className={`${prefix}-chips`} role="group" ref={row} {...name}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`${prefix}-chip`}
          aria-pressed={option.value === value}
          data-none={option.count === 0 ? "" : undefined}
          onClick={() => onChoose(option.value)}
        >
          {option.label} <span className="num">{option.count}<span className="sr-only"> {noun(option.count)}</span></span>
        </button>
      ))}
    </div>
  );
}
