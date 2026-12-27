"use client";

import { memo, type CSSProperties, type KeyboardEvent } from "react";
import { CraftIcon, type CraftIconName } from "./CraftIcon";
import { isReal, kindOf, type CraftCard, type Landing, type Point } from "./game";
import type { DragHandlers } from "./useCraftDrag";

/** Where a piece is drawn: --nx and --ny in craft.css. */
export const placeAt = ({ nx, ny }: Point) => ({ "--nx": nx, "--ny": ny }) as CSSProperties;

function badgeOf(card: CraftCard): CraftIconName | undefined {
  if (isReal(card)) return "star";
  if (card.cursed) return "hex";
  if (card.tier === "easteregg") return "spark";
  return card.experimental ? "flask" : undefined;
}

interface Props {
  id: string;
  card: CraftCard;
  nx: number;
  ny: number;
  /** Stacking order: the last piece picked up lies on top. */
  z: number;
  /** 1 or 2 when the piece is selected to fuse. */
  slot?: number;
  /** Printed in one colour: this piece is about to fuse, or is fusing. */
  ink?: "pink" | "blue";
  lifted?: boolean;
  fusing?: boolean;
  landing?: Landing;
  drag: DragHandlers;
  onRef: (id: string, el: HTMLButtonElement | null) => void;
  onKey: (id: string, e: KeyboardEvent) => void;
  onSelect: (id: string) => void;
}

/** One skill on the canvas. */
export const Piece = memo(function Piece({ id, card, nx, ny, z, slot, ink, lifted, fusing, landing, drag, onRef, onKey, onSelect }: Props) {
  const badge = badgeOf(card);
  const label = [card.name, isReal(card) && "canonical skill", card.isFirstDiscovery && "first discovery", card.cursed && "cursed"].filter(Boolean).join(", ");
  // The two pieces of a fusion come to rest a little out of register.
  const shift = fusing ? { "--shift": ink === "pink" ? "-10px" : "10px" } : undefined;

  return (
    <button
      ref={(el) => { onRef(id, el); return () => onRef(id, null); }}
      type="button" className="isc-piece isc-node" style={{ ...placeAt({ nx, ny }), ...shift, zIndex: z } as CSSProperties}
      aria-pressed={slot !== undefined} aria-label={`${label}. Press Enter to select, arrow keys to move, I for details.`}
      data-kind={kindOf(card)} data-slot={slot} data-ink={ink} data-lifted={lifted || undefined} data-fusing={fusing || undefined} data-landed={landing}
      onPointerDown={(e) => drag.grab("piece", id, e)} onPointerMove={drag.move} onPointerUp={drag.release} onPointerCancel={drag.cancel}
      onKeyDown={(e) => onKey(id, e)}
      onKeyUp={(e) => { if (e.key === " ") e.preventDefault(); }}
      // Assistive technology can press a button without a pointer or a key.
      onClick={(e) => { if (e.detail === 0) onSelect(id); }}
    >
      <span className="isc-emoji" aria-hidden="true">{card.emoji}</span><span className="isc-name">{card.name}</span>
      {badge && <span className="isc-mark" aria-hidden="true"><CraftIcon name={badge} /></span>}
      {landing === "canonical" && <span className="isc-stamp" data-tone="pink" aria-hidden="true"><CraftIcon name="star" /> Real skill</span>}
      {landing === "first" && <span className="isc-stamp" data-tone="yellow" aria-hidden="true">First discovery</span>}
    </button>
  );
});
