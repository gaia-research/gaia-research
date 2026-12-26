"use client";

import { memo, type Ref } from "react";
import { Icon } from "@/components/Icon";
import { allContributors } from "@/lib/craft/contributors";
import { getCurse, type ActiveCurse } from "@/lib/craft/curses";
import { CraftIcon, type CraftIconName } from "./CraftIcon";
import { CraftTooltip } from "./CraftTooltip";
import { isSeed, kindOf, type CardKind, type CraftCard } from "./game";
import type { DragHandlers } from "./useCraftDrag";

const MARKS: Partial<Record<CardKind, { icon: CraftIconName; name: string; title: string }>> = {
  canon: { icon: "star", name: "canonical skill", title: "Canonical: a real skill in the Gaia Skill Tree" },
  egg: { icon: "spark", name: "easter egg", title: "Easter egg: a surprise written by hand" },
  cursed: { icon: "hex", name: "cursed", title: "Cursed: Cleanse sweeps the gremlin out" },
  exp: { icon: "flask", name: "experimental", title: "Experimental: may not be a real skill" },
};

function Mark({ kind }: { kind?: CardKind }) {
  if (kind === "seed") return <span className="isc-seed" title="Seed primitive">seed</span>;
  const mark = kind && MARKS[kind];
  return mark ? <span className="isc-mark" role="img" aria-label={mark.name} title={mark.title}><CraftIcon name={mark.icon} /></span> : null;
}

interface ItemProps {
  card: CraftCard;
  fresh: boolean;
  drag: DragHandlers;
  onDrop: (cardId: string) => void;
  onDelete: (cardId: string) => void;
}

const Item = memo(function Item({ card, fresh, drag, onDrop, onDelete }: ItemProps) {
  const kind = kindOf(card);
  return (
    <li className="isc-item" data-kind={kind} data-fresh={fresh || undefined}>
      <button
        type="button" className="isc-item-btn" disabled={card.inert} title={card.blurb || card.name}
        aria-label={card.inert ? card.name : `Drop ${card.name} onto the canvas`}
        onPointerDown={(e) => drag.grab("card", card.id, e)} onPointerMove={drag.move} onPointerUp={drag.release} onPointerCancel={drag.cancel}
        onClick={(e) => { if (!drag.endedDrag(e)) onDrop(card.id); }}
      >
        <span className="isc-emoji" aria-hidden="true">{card.emoji}</span><span className="isc-name">{card.name}</span><Mark kind={kind} />
      </button>
      {!isSeed(card) && (
        <button type="button" className="isc-del" title={`Remove ${card.name} from inventory`} aria-label={`Remove ${card.name} from inventory`} onClick={() => onDelete(card.id)}>
          <Icon name="close" />
        </button>
      )}
    </li>
  );
});

interface Props {
  ref: Ref<HTMLElement>;
  expandButton: Ref<HTMLButtonElement>;
  cards: CraftCard[];
  curses: ActiveCurse[];
  discovered: number;
  buildersFound: number;
  newBuilder: boolean;
  /** The card a fusion has just added. */
  freshId?: string;
  query: string;
  expanded: boolean;
  drag: DragHandlers;
  onQuery: (query: string) => void;
  onExpand: () => void;
  onBuilders: () => void;
  onCleanse: () => void;
  onDrop: (cardId: string) => void;
  onDelete: (cardId: string) => void;
}

/** The skills made so far. On a phone it is a tray above the canvas that can open over it. */
export function Inventory({ ref, expandButton, cards, curses, discovered, buildersFound, newBuilder, freshId, query, expanded, drag, onQuery, onExpand, onBuilders, onCleanse, onDrop, onDelete }: Props) {
  const words = query.trim().toLowerCase();
  const shown = words ? cards.filter((c) => c.name.toLowerCase().includes(words) || c.blurb?.toLowerCase().includes(words)) : cards;
  const builders = allContributors().length;
  const cursed = curses.length > 0;

  return (
    <aside ref={ref} className="isc-inv" aria-label="Discovered skills inventory" data-expanded={expanded}>
      <header className="isc-inv-head">
        <div>
          <h2 className="isc-h">Inventory</h2>
          <CraftTooltip as="p" className="isc-count" tip="Skills you have made so far. The four seeds don't count.">
            <b className="num">{discovered}</b> <span>{discovered === 1 ? "discovery" : "discoveries"}</span>
          </CraftTooltip>
        </div>
        <button
          type="button" className="isc-pill" onClick={onBuilders} aria-haspopup="dialog" data-fresh={newBuilder || undefined}
          title="The people behind the real skills you find" aria-label={`Open the builder collection: ${buildersFound} of ${builders} found`}
        >
          <Icon name="layers" /> Builders <span className="num"><b>{buildersFound}</b>/{builders}</span>
        </button>
        <button ref={expandButton} type="button" className="isc-iconbtn isc-expand" onClick={onExpand} aria-expanded={expanded} aria-label={expanded ? "Collapse the inventory" : "Show the whole inventory"}>
          <Icon name={expanded ? "close" : "grid"} />
        </button>
      </header>

      <div className="isc-find">
        <label className="isc-search">
          <Icon name="search" />
          <input type="search" className="input" placeholder="Filter skills…" aria-label="Filter discovered skills" autoComplete="off" spellCheck={false} value={query} onChange={(e) => onQuery(e.target.value)} />
        </label>
        <CraftTooltip tip={cursed ? "Sweep out every active curse" : "Nothing cursed right now"}>
          {(describedBy) => (
            <button type="button" className="isc-quiet" onClick={onCleanse} disabled={!cursed} aria-label={cursed ? "Cleanse" : "No active curse"} aria-describedby={describedBy}>
              <CraftIcon name="broom" /> Cleanse
            </button>
          )}
        </CraftTooltip>
      </div>

      {cursed && (
        <ul className="isc-curses" aria-label="Active curses">
          {curses.map(({ id, remainingTriggers }) => {
            const curse = getCurse(id);
            return curse && (
              <li key={id} title={curse.effect}>
                <span aria-hidden="true">{curse.emoji}</span> {curse.name}{remainingTriggers !== null && <> <b className="num">× {remainingTriggers}</b></>}
              </li>
            );
          })}
        </ul>
      )}

      <ul className="isc-list" aria-label={`${shown.length} skills`}>
        {shown.map((card) => <Item key={card.id} card={card} fresh={card.id === freshId} drag={drag} onDrop={onDrop} onDelete={onDelete} />)}
        {shown.length === 0 && <li className="isc-none">Nothing here matches “{query}”. Fuse something new, or clear the filter.</li>}
      </ul>
    </aside>
  );
}
