"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { CraftIcon } from "./CraftIcon";
import { builderOf, clamp, isReal, type CraftCard, type Rect } from "./game";

function Tag({ title, children }: { title: string; children: ReactNode }) {
  return <span className="isc-tag" title={title}>{children}</span>;
}

interface Props {
  card: CraftCard;
  /** The piece it explains, and the canvas it lies on. */
  piece: () => { rect: Rect; stage: DOMRect } | undefined;
  selected: boolean;
  onClose: () => void;
  onSelect: () => void;
  onRemove: () => void;
}

/** What a piece is, and for a real skill the way to its page in the Skill Tree. */
export function PieceDetails({ card, piece, selected, onClose, onSelect, onRemove }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const real = isReal(card);
  const builder = builderOf(card);
  const egg = card.tier === "easteregg" && !card.inert && !card.cursed;
  const experimental = card.experimental && !card.cursed;

  // Beside the piece where there is room, otherwise pinned inside the sheet. The
  // top layer keeps the slip readable above the companion. It is placed once:
  // whatever moves the piece also closes the slip.
  useLayoutEffect(() => {
    const slip = ref.current;
    const place = piece();
    if (!slip || !place) return;
    slip.showPopover();
    const { rect: r, stage } = place;
    const { offsetWidth: w, offsetHeight: h } = slip;
    const below = r.y + r.h + 10, above = r.y - h - 10;
    const right = r.x + r.w + 10, left = r.x - w - 10;
    let x = clamp(r.x + r.w / 2 - w / 2, 8, stage.width - w - 8);
    let y = below;
    if (below + h >= stage.height - 8) {
      if (above > 8) y = above;
      else {
        y = clamp(below, 8, stage.height - h - 8);
        if (right + w < stage.width) x = right;
        else if (left > 8) x = left;
      }
    }
    slip.style.left = `${stage.left + x}px`;
    slip.style.top = `${clamp(stage.top + y, 8, window.innerHeight - h - 8)}px`;
    closeButton.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div ref={ref} className="isc-pop" popover="manual" role="dialog" aria-label={`${card.name} details`} data-canon={real}>
      <div className="isc-pop-head">
        <span className="isc-emoji" aria-hidden="true">{card.emoji}</span><h3>{card.name}</h3>
        <button ref={closeButton} type="button" className="isc-iconbtn" onClick={onClose} aria-label={`Close ${card.name} details`}><Icon name="close" /></button>
      </div>
      {(card.isFirstDiscovery || real || egg || card.cursed || experimental) && (
        <div className="isc-tags">
          {card.isFirstDiscovery && <Tag title="Nobody had found this combo before you."><CraftIcon name="spark" /> First discovery</Tag>}
          {real && <Tag title="Verified in the Gaia Skill Tree."><CraftIcon name="star" /> Real skill</Tag>}
          {egg && <Tag title="A surprise written by hand."><CraftIcon name="spark" /> Easter egg</Tag>}
          {card.cursed && <Tag title="Cleanse sweeps the gremlin out."><CraftIcon name="hex" /> Cursed</Tag>}
          {experimental && <Tag title="AI made this one up. It may not be a real skill, so you be the judge."><CraftIcon name="flask" /> Experimental</Tag>}
        </div>
      )}
      {real && card.skillTitle && <p className="isc-real"><span>In the Skill Tree as</span> <b>{card.skillTitle}</b></p>}
      {/* The registry cuts long descriptions short. */}
      {card.description && <p>{card.description}{/[.!?…)]$/.test(card.description) ? "" : "…"}</p>}
      {real && builder && <p className="isc-cred">Built by <b>@{builder}</b>, verified in the Gaia Skill Tree.</p>}
      {card.blurb && card.blurb !== card.description && <p className="isc-blurb">{card.blurb}</p>}
      {real && <a className="btn btn-ink out" href={card.skillTreeUrl} target="_blank" rel="noreferrer">Open in the Skill Tree <Icon name="out" /></a>}
      <div className="isc-pop-foot">
        {!card.inert && <button type="button" className="isc-quiet" aria-pressed={selected} onClick={onSelect}>Select to fuse</button>}
        <button type="button" className="isc-quiet" onClick={onRemove}>Remove from canvas</button>
      </div>
    </div>
  );
}
