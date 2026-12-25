"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Icon } from "@/components/Icon";
import { announce } from "@/lib/announce";
import { allContributors } from "@/lib/craft/contributors";
import { AboutModal } from "./AboutModal";
import { ContributorCollection } from "./ContributorCollection";
import { CraftIcon } from "./CraftIcon";
import { CraftTooltip } from "./CraftTooltip";
import { FusionCount } from "./FusionCount";
import {
  askForge, estimate, freeSpot, isReal, isSeed, land, loadGame, midpoint, newGame, pointOf, rectAt, savedCards, sideBySide, STORAGE, uid, write,
  type Game, type Landing, type Point, type Rect,
} from "./game";
import { useExpiry, useHandler, useMediaQuery } from "./hooks";
import { HowToPlay } from "./HowToPlay";
import { Inventory } from "./Inventory";
import { Piece, placeAt } from "./Piece";
import { PieceDetails } from "./PieceDetails";
import { useCraftDrag, type Drag } from "./useCraftDrag";

/** Arrow-key step in px; Shift makes it three times as long. */
const NUDGE = 12;
const NUDGES: Record<string, readonly [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

interface Toast { text: string; mark?: ReactNode; tone?: "pink" | "yellow" }
type Pair = readonly [string, string];

const emoji = (e: string) => <span aria-hidden="true">{e}</span>;
const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const without = (ids: string[], gone: string) => ids.filter((id) => id !== gone);

/**
 * The game's table: the inventory, the Forge bar, the canvas and its controls.
 * The rules and the saved state are in game.ts, dragging is in useCraftDrag.ts.
 */
export function CraftCanvas({ children: title }: { children: ReactNode }) {
  // ── The game, and the copy of it that is always current ───────────────────
  const [game, setGame] = useState(newGame);
  const [loaded, setLoaded] = useState(false);
  const current = useRef(game);
  const update = (change: Partial<Game>) => {
    current.current = { ...current.current, ...change };
    setGame(current.current);
  };

  useEffect(() => { update(loadGame()); setLoaded(true); }, []);
  useEffect(() => { if (loaded) write(STORAGE.cards, savedCards(game.cards)); }, [loaded, game.cards]);
  useEffect(() => { if (loaded) write(STORAGE.curses, game.curses); }, [loaded, game.curses]);
  useEffect(() => { if (loaded) write(STORAGE.builders, game.builders); }, [loaded, game.builders]);
  useEffect(() => { if (loaded) write(STORAGE.canvas, game.nodes); }, [loaded, game.nodes]);

  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  // ── What is on the table for now ──────────────────────────────────────────
  const [selected, setSelected] = useState<string[]>([]);
  /** Pieces in the order they were last handled, the topmost last. */
  const [raised, setRaised] = useState<string[]>([]);
  const [details, setDetails] = useState<string | null>(null);
  const [fusing, setFusing] = useState<{ pair: Pair; at: Point } | null>(null);
  const [failed, setFailed] = useState<{ pair: Pair; names: Pair; at: Point } | null>(null);
  const [landed, setLanded] = useState<{ node: string; card: string; how: Landing } | null>(null);
  const [newBuilder, setNewBuilder] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const [query, setQuery] = useState("");
  const [resetArmed, setResetArmed] = useState(false);
  const [dialog, setDialog] = useState<"help" | "credits" | "builders" | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [trayHeight, setTrayHeight] = useState(0);
  const phone = useMediaQuery("(max-width: 820px)");

  // Friday Afternoon Mode runs every fusion animation at a quarter speed.
  const pace = game.curses.some((c) => c.id === "friday-deploy") ? 4 : 1;
  const busy = fusing !== null;
  const playing = game.nodes.length > 0;
  const discovered = game.cards.filter((c) => !isSeed(c) && !c.inert).length;

  useExpiry(toast, toast?.tone ? 4200 : 2600, () => setToast(null));
  useExpiry(landed, 1700 * pace, () => setLanded(null));
  useExpiry(newBuilder, 950, () => setNewBuilder(false));
  useExpiry(resetArmed, 4000, () => setResetArmed(false));

  // ── Elements that are measured or focused ─────────────────────────────────
  const stage = useRef<HTMLDivElement>(null);
  const pieces = useRef(new Map<string, HTMLButtonElement>());
  const inventory = useRef<HTMLElement>(null);
  const expandButton = useRef<HTMLButtonElement>(null);
  const forge = useRef<HTMLDivElement>(null);
  const fuseButton = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  const setPieceRef = useHandler((id: string, el: HTMLButtonElement | null) => {
    if (el) pieces.current.set(id, el);
    else pieces.current.delete(id);
  });
  const stageRect = () => stage.current?.getBoundingClientRect() ?? new DOMRect();
  const stageSize = () => { const { width: w, height: h } = stageRect(); return { w, h }; };

  function pieceRects() {
    const box = stageSize();
    const rects = new Map<string, Rect>();
    for (const node of current.current.nodes) {
      const el = pieces.current.get(node.instanceId);
      if (el) rects.set(node.instanceId, rectAt(node, { w: el.offsetWidth, h: el.offsetHeight }, box));
    }
    return rects;
  }

  const focusPiece = (id: string) => pieces.current.get(id)?.focus({ preventScroll: true });
  const focusInventory = () => inventory.current?.querySelector<HTMLElement>(".isc-list button")?.focus({ preventScroll: true });

  const nodeOf = (id: string) => current.current.nodes.find((n) => n.instanceId === id);
  const cardOf = (id: string) => { const node = nodeOf(id); return node && current.current.cards.find((c) => c.id === node.cardId); };

  // ── Pieces ────────────────────────────────────────────────────────────────
  const raise = (id: string) => setRaised((ids) => [...without(ids, id), id]);

  function spawn(cardId: string, at?: Point): string | undefined {
    const { cards, nodes } = current.current;
    const card = cards.find((c) => c.id === cardId);
    if (!card || card.inert) return;
    setFailed(null);
    const id = uid();
    const headroom = phone ? 132 : 96; // the title printed on the sheet
    const spot = at ?? freeSpot(estimate(card), [...pieceRects().values()], stageSize(), headroom);
    update({ nodes: [...nodes, { instanceId: id, cardId, ...spot }] });
    raise(id);
    announce(`${card.name} dropped on the canvas.`);
    return id;
  }

  function moveTo(id: string, at: Point) {
    update({ nodes: current.current.nodes.map((n) => (n.instanceId === id ? { ...n, ...at } : n)) });
  }

  /** Take pieces off the canvas. Their skills stay in the inventory. */
  function removePieces(gone: (id: string) => boolean) {
    update({ nodes: current.current.nodes.filter((n) => !gone(n.instanceId)) });
    setSelected((ids) => ids.filter((id) => !gone(id)));
    setDetails((id) => (id && gone(id) ? null : id));
    setFailed((f) => (f?.pair.some(gone) ? null : f));
  }

  const toggleSelect = useHandler((id: string) => {
    if (cardOf(id)?.inert) {
      setToast({ text: "That is only a sidecar. Nothing to fuse.", mark: emoji("☸️") });
      return;
    }
    // Two at most: a third takes the place of the first.
    setSelected((ids) => (ids.includes(id) ? without(ids, id) : [...ids.slice(-1), id]));
  });

  function openDetails(id: string) {
    setToast(null);
    setDetails(id);
  }
  function closeDetails(restoreFocus = true) {
    if (!details) return;
    if (restoreFocus) focusPiece(details);
    setDetails(null);
  }

  const onPieceKey = useHandler((id: string, e: KeyboardEvent) => {
    const node = nodeOf(id);
    if (!node || busy) return;
    const nudge = NUDGES[e.key];
    if (nudge) {
      const step = e.shiftKey ? NUDGE * 3 : NUDGE;
      const box = stageSize();
      const rect = pieceRects().get(id);
      if (!rect) return;
      moveTo(id, pointOf({ ...rect, x: rect.x + nudge[0] * step, y: rect.y + nudge[1] * step }, box));
      setFailed(null);
      closeDetails(false);
    } else if (e.key === "Enter" || e.key === " ") {
      if (!e.repeat) toggleSelect(id);
    } else if (e.key.toLowerCase() === "i" && !e.ctrlKey && !e.metaKey) {
      openDetails(id);
    } else if (e.key === "Delete" || e.key === "Backspace") {
      const at = current.current.nodes.indexOf(node);
      flushSync(() => removePieces((n) => n === id));
      const { nodes } = current.current;
      if (nodes.length) focusPiece(nodes[Math.min(at, nodes.length - 1)].instanceId);
      else focusInventory();
    } else return;
    e.preventDefault();
  });

  // ── Fusion ────────────────────────────────────────────────────────────────
  async function fuse(pair: Pair, at: Point) {
    const [a, b] = pair.map(cardOf);
    if (busy || !a || !b || pair[0] === pair[1]) return;
    if (a.inert || b.inert) {
      setToast({ text: "A sidecar only runs 'sleep infinity'. It won't fuse.", mark: emoji("☸️") });
      return;
    }
    const held = [...pair.map((id) => pieces.current.get(id)), fuseButton.current].some((el) => el?.contains(document.activeElement));
    setFailed(null);
    setDetails(null);
    setSelected([]);
    setFusing({ pair, at });
    announce(`Fusing ${a.name} with ${b.name}…`);

    // The two pieces slide into register, one printed pink and one blue, while the forge works.
    const [result] = await Promise.all([askForge(a.name, b.name).catch(() => null), sleep(reducedMotion() ? 0 : 420 * pace)]);
    if (!mounted.current) return;

    if (!result) {
      const rects = pieceRects();
      const [ra, rb] = pair.map((id) => rects.get(id));
      flushSync(() => {
        setFusing(null);
        if (!ra || !rb) return;
        const spots = sideBySide(at, ra, rb, stageSize());
        moveTo(pair[0], spots.a);
        moveTo(pair[1], spots.b);
        setFailed({ pair, names: [a.name, b.name], at: spots.note });
      });
      if (held) focusPiece(pair[1]);
      announce(`${a.name} and ${b.name} did not fuse. Both are still on the canvas. Try again.`);
      return;
    }

    const { game: next, card, shown, node, landing, isNew, curse, news, unlocked } = land(current.current, pair, at, result);
    flushSync(() => {
      update(next);
      setFusing(null);
      setLanded({ node: node.instanceId, card: shown.id, how: landing });
      setNewBuilder(!!unlocked);
      raise(node.instanceId);
    });
    if (held) focusPiece(node.instanceId);

    // The companion reacts to this.
    window.dispatchEvent(new CustomEvent("isc:fused", {
      detail: { tier: card.tier, canonical: isReal(card), firstDiscovery: !!card.isFirstDiscovery, cursed: !!card.cursed, isNew, builderUnlock: !!unlocked },
    }));

    if (unlocked) setToast({ text: `${shown.name} is real, and @${unlocked} built it. New builder card.`, mark: <Icon name="layers" />, tone: "pink" });
    else if (isReal(card)) setToast({ text: `${shown.name} is a real skill. Tap it for its Skill Tree page.`, mark: <CraftIcon name="star" /> });
    else if (card.isFirstDiscovery) setToast({ text: `First discovery: ${shown.name}. Nobody had this combo before you.`, mark: <CraftIcon name="star" /> });
    else if (curse) setToast({ text: `${curse.name}: ${curse.blurb}`, mark: emoji(curse.emoji), tone: "yellow" });
    else if (card.tier === "easteregg" && !card.cursed) setToast({ text: `Easter egg: ${shown.name}. Nice find.`, mark: <CraftIcon name="spark" /> });
    else if (news === "card-lost") setToast({ text: "MongoDB says: write acknowledged. (it was not)", mark: emoji("🥭") });
    else if (news === "oops-spent") setToast({ text: "Oops Commit is spent. History restored.", mark: emoji("💣") });

    announce(`${a.name} + ${b.name} makes ${shown.name}. ${card.isFirstDiscovery ? "First discovery! " : ""}${card.experimental ? "Experimental fusion. " : ""}${isNew ? "New skill added to inventory." : "Already discovered."} Tap it to see details.`);
  }

  function fuseSelected() {
    const [a, b] = selected;
    const node = b && nodeOf(b);
    if (a && node) void fuse([a, b], node);
  }

  // ── Dragging ──────────────────────────────────────────────────────────────
  const { drag, ghost, handlers } = useCraftDrag({
    enabled: !busy,
    stage: stageRect,
    rects: pieceRects,
    onLift(lifted) {
      setFailed(null);
      setDetails(null);
      if (lifted.kind === "piece") raise(lifted.id);
    },
    onTap(id, shift) {
      if (shift) toggleSelect(id);
      else if (details === id) closeDetails();
      else openDetails(id);
    },
    onDrop(dropped) {
      const id = dropped.kind === "piece" ? dropped.id : dropped.inside ? spawn(dropped.id, dropped.at) : undefined;
      if (!id) return;
      collapse();
      moveTo(id, dropped.at);
      const target = dropped.over && nodeOf(dropped.over);
      if (target) void fuse([id, target.instanceId], midpoint(dropped.at, target));
    },
  });

  /** How a piece is drawn while it moves, waits under another one, or fuses. */
  function moving(id: string, active: Drag | null) {
    if (fusing?.pair.includes(id)) return { ...fusing.at, fusing: true, ink: fusing.pair[0] === id ? "pink" : "blue" } as const;
    if (active?.over === id) return { ink: "blue" } as const;
    if (active?.kind === "piece" && active.id === id) return { ...active.at, lifted: true, ink: active.over ? "pink" : undefined } as const;
    return {};
  }

  // ── Controls ──────────────────────────────────────────────────────────────
  const dropFromInventory = useHandler((cardId: string) => { spawn(cardId); collapse(); });

  function collapse() {
    if (!expanded) return;
    setExpanded(false);
    setQuery(""); // the closed tray has no search box to show a filter in
  }

  /** The large pieces on the empty sheet land where they were pressed. */
  function dropFirst(cardId: string, from: HTMLElement, byKeyboard: boolean) {
    const box = stageRect();
    const { x, y, width: w, height: h } = from.getBoundingClientRect();
    const id = flushSync(() => spawn(cardId, pointOf({ x: x - box.x, y: y - box.y, w, h }, { w: box.width, h: box.height })));
    if (id && byKeyboard) focusPiece(id);
  }

  const deleteCard = useHandler((cardId: string) => {
    flushSync(() => {
      // Listed first: once the pieces are off the canvas nothing can look them up.
      const ids = new Set(current.current.nodes.filter((n) => n.cardId === cardId).map((n) => n.instanceId));
      removePieces((id) => ids.has(id));
      update({ cards: current.current.cards.filter((c) => c.id !== cardId || isSeed(c)) });
    });
    focusInventory();
  });

  function cleanse() {
    update({ curses: [] });
    setToast({ text: "Cleansed. Milim swept the gremlins out.", mark: <CraftIcon name="broom" /> });
    announce("All curses cleansed.");
  }

  function tidy() {
    const noise = new Set(game.nodes.map((n) => n.instanceId).filter((id) => {
      const card = cardOf(id);
      return card && (card.experimental || card.passesSkillCheck === false || card.inert);
    }));
    if (!noise.size) {
      setToast({ text: "Nothing experimental to tidy." });
      return;
    }
    removePieces((id) => noise.has(id));
    setToast({ text: `Swept ${noise.size} experimental piece${noise.size === 1 ? "" : "s"} off the canvas.` });
    announce(`Tidied ${noise.size} cards from canvas.`);
  }

  function clear() {
    removePieces(() => true);
    setToast({ text: "Canvas cleared. Your discoveries are safe." });
    announce("Canvas cleared. Inventory and curses kept.");
    focusInventory();
  }

  function reset() {
    setResetArmed(!resetArmed);
    if (!resetArmed) return;
    removePieces(() => true);
    update(newGame());
    setQuery("");
    setToast({ text: "Everything wiped. Back to the four seeds." });
    announce("Progress reset to the four seed skills.");
  }

  function expand() {
    // The tray leaves the grid when it opens, so its row keeps the height it had.
    setTrayHeight(inventory.current?.offsetHeight ?? 0);
    setExpanded(true);
  }

  function openDialog(name: "help" | "credits" | "builders") {
    if (menuOpen) menuButton.current?.focus(); // so that focus has somewhere to come back to
    setMenuOpen(false);
    setDialog(name);
  }
  const closeDialog = () => setDialog(null);

  // On a phone the controls are a menu in the top layer, just above the Forge bar.
  useLayoutEffect(() => {
    const el = menu.current;
    if (!el || !phone) return;
    if (menuOpen) {
      el.style.bottom = `${window.innerHeight - (forge.current?.getBoundingClientRect().top ?? 0) + 4}px`;
      el.showPopover();
    } else if (el.matches(":popover-open")) el.hidePopover();
  }, [phone, menuOpen]);

  useEffect(() => { setMenuOpen(false); setExpanded(false); }, [phone]);

  // Escape closes one thing at a time; a press elsewhere, a scroll or a resize closes what floats.
  const onEscape = useHandler((e: globalThis.KeyboardEvent) => {
    if (e.key !== "Escape" || dialog) return;
    if (details) closeDetails();
    else if (menuOpen) { setMenuOpen(false); menuButton.current?.focus(); }
    else if (expanded) { collapse(); expandButton.current?.focus(); }
  });
  const onPressElsewhere = useHandler((e: PointerEvent) => {
    const at = e.target instanceof Element ? e.target : null;
    if (at?.closest(".gaia-web-pet")) return; // the companion is not part of the game
    if (!at?.closest(".isc-pop, .isc-node")) closeDetails(false);
    if (!at?.closest(".isc-foot, .isc-more")) setMenuOpen(false);
  });
  const closeFloating = useHandler(() => { closeDetails(false); setMenuOpen(false); });
  useEffect(() => {
    const leaving = new AbortController();
    const { signal } = leaving;
    window.addEventListener("keydown", onEscape, { signal });
    document.addEventListener("pointerdown", onPressElsewhere, { signal });
    window.addEventListener("scroll", closeFloating, { passive: true, signal });
    window.addEventListener("resize", closeFloating, { signal });
    return () => leaving.abort();
  }, [onEscape, onPressElsewhere, closeFloating]);

  // ── The table ─────────────────────────────────────────────────────────────
  const detailsCard = details ? cardOf(details) : undefined;
  const ghostCard = drag?.kind === "card" ? game.cards.find((c) => c.id === drag.id) : undefined;
  const credits = (
    <CraftTooltip className="isc-credits" muted={phone} tip="Whose idea this was, who built it and who wrote the skills.">
      {(describedBy) => <button type="button" className="isc-quiet" onClick={() => openDialog("credits")} aria-haspopup="dialog" aria-label="Credits and background" aria-describedby={describedBy}>Credits</button>}
    </CraftTooltip>
  );

  return (
    <section
      className="isc field-method" aria-label="Infinite Skill Craft fusion sandbox" data-peg="blue"
      data-playing={playing} data-dragging={drag ? true : undefined}
      style={{ "--pace": pace, "--tray": trayHeight ? `${trayHeight}px` : undefined } as CSSProperties}
    >
      <div className="isc-table">
        {title}

        <Inventory
          ref={inventory} expandButton={expandButton} cards={game.cards} curses={game.curses} discovered={discovered}
          buildersFound={Object.keys(game.builders).length} newBuilder={newBuilder} freshId={landed?.card} query={query} expanded={expanded} drag={handlers}
          onQuery={setQuery} onExpand={expanded ? collapse : expand} onBuilders={() => openDialog("builders")} onCleanse={cleanse} onDrop={dropFromInventory} onDelete={deleteCard}
        />

        <div className="isc-forge" ref={forge}>
          <h2 className="isc-h">The Forge</h2>
          <div className="isc-slots" aria-live="polite">
            {selected.length === 0 && <span className="isc-hint">Drag one piece onto another, or select two.</span>}
            {selected.map((id, i) => {
              const card = cardOf(id);
              return card && [
                i === 1 && <Icon key="plus" name="plus" />,
                <span key={id} className="isc-slot" data-slot={i + 1}>{emoji(card.emoji)} {card.name}</span>,
              ];
            })}
          </div>
          <button
            ref={fuseButton} type="button" className="btn btn-primary isc-fuse" onClick={fuseSelected} disabled={selected.length !== 2 || busy}
            title={selected.length === 2 ? "Fuse the two selected pieces" : "Select two pieces on the canvas first"}
          >
            <span>{busy ? "Fusing…" : "Fuse selected"}</span> <CraftIcon name="spark" />
          </button>
          <button ref={menuButton} type="button" className="isc-iconbtn isc-more" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="isc-controls" aria-label="Lab and canvas controls"><Icon name="list" /></button>
          <div className="isc-lab" role="toolbar" aria-label="Lab controls">
            <CraftTooltip className="isc-help" tip="The three steps again, and what an agent skill is.">
              {(describedBy) => <button type="button" className="isc-quiet" onClick={() => openDialog("help")} aria-haspopup="dialog" aria-label="How to play, and what a skill is" aria-describedby={describedBy}><CraftIcon name="help" /> How to play</button>}
            </CraftTooltip>
            {credits}
          </div>
        </div>

        <div className="isc-sheet">
          <span className="isc-pegs" aria-hidden="true"><i /><i /><i /></span>
          <span className="isc-corners" aria-hidden="true"><i /><i /><i /><i /></span>
          <FusionCount />

          <div
            ref={stage} className="isc-stage" role="group" aria-label="Fusion canvas. Drop skills here and drag one onto another to fuse them."
            data-receiving={(drag?.kind === "card" && drag.inside) || undefined}
          >
            {!playing && <EmptyCanvas fresh={discovered === 0} onDrop={dropFirst} />}
            {game.nodes.map(({ instanceId: id, cardId, nx, ny }) => {
              const card = game.cards.find((c) => c.id === cardId);
              const slot = selected.indexOf(id) + 1 || undefined;
              return card && (
                <Piece
                  key={id} id={id} card={card} nx={nx} ny={ny} z={raised.indexOf(id) + 1} slot={slot} landing={landed?.node === id ? landed.how : undefined}
                  {...moving(id, drag)} drag={handlers} onRef={setPieceRef} onKey={onPieceKey} onSelect={toggleSelect}
                />
              );
            })}
            {failed && (
              <div className="isc-miss" style={placeAt(failed.at)}>
                <CraftIcon name="flask" />
                <span>The forge sputtered. <b>{failed.names[0]} + {failed.names[1]}</b> did not fuse.</span>
                <button type="button" className="isc-quiet" onClick={() => void fuse(failed.pair, failed.at)}>Try again</button>
                <button type="button" className="isc-del" aria-label="Dismiss this note" onClick={() => { setFailed(null); focusPiece(failed.pair[1]); }}><Icon name="close" /></button>
              </div>
            )}
          </div>

          {details && detailsCard && (
            <PieceDetails
              key={details} card={detailsCard} selected={selected.includes(details)}
              piece={() => { const rect = pieceRects().get(details); return rect && { rect, stage: stageRect() }; }}
              onClose={closeDetails}
              onSelect={() => { closeDetails(); toggleSelect(details); }}
              onRemove={() => { removePieces((id) => id === details); focusInventory(); }}
            />
          )}

          <div role="status" aria-live="polite">
            {toast && <div key={toast.text} className="isc-toast" data-tone={toast.tone ?? "ink"}>{toast.mark}<span>{toast.text}</span></div>}
          </div>
        </div>

        <div ref={menu} className="isc-foot" id="isc-controls" data-open={menuOpen} popover={phone ? "manual" : undefined}>
          <p className="isc-hint"><b>Tap a piece</b> for its details<span className="isc-mouse-only">, or <b>Shift-click</b> to select it</span>. Curses are cosmetic, and Cleanse always lifts them.</p>
          <div className="isc-foot-controls">
            <CraftTooltip muted={phone} tip={<>Takes experimental <CraftIcon name="flask" /> and noise pieces off the canvas. Real skills <CraftIcon name="star" /> and seeds stay.</>}>
              {(describedBy) => <button type="button" className="isc-quiet" onClick={tidy} disabled={!playing} aria-describedby={describedBy}>Tidy up</button>}
            </CraftTooltip>
            <CraftTooltip muted={phone} tip="Takes every piece off the canvas. Your inventory stays.">
              {(describedBy) => <button type="button" className="isc-quiet" onClick={clear} disabled={!playing} aria-describedby={describedBy}>Clear canvas</button>}
            </CraftTooltip>
            <CraftTooltip muted={phone} tip={resetArmed ? "Click again to wipe everything." : "Wipes the inventory, builders, canvas and curses. You start over with the four seeds."}>
              {(describedBy) => (
                <button type="button" className="isc-quiet isc-reset" onClick={reset} data-armed={resetArmed} aria-label={resetArmed ? "Confirm: wipe all progress" : "Reset all progress"} aria-describedby={describedBy}>
                  {resetArmed ? "Really wipe it all?" : "Reset progress"}
                </button>
              )}
            </CraftTooltip>
          </div>
          {/* On a phone the credits move here from the Forge bar (craft.css). */}
          <div className="isc-lab">{credits}</div>
        </div>
      </div>

      {ghostCard && drag?.kind === "card" && (
        <div ref={ghost} className="isc-piece isc-ghost" data-ink={drag.over ? "pink" : undefined} style={{ "--x": `${drag.x}px`, "--y": `${drag.y}px` } as CSSProperties}>
          <span className="isc-emoji">{ghostCard.emoji}</span><span className="isc-name">{ghostCard.name}</span>
        </div>
      )}

      <HowToPlay open={dialog === "help"} onClose={closeDialog} />
      <AboutModal open={dialog === "credits"} onClose={closeDialog} />
      <ContributorCollection open={dialog === "builders"} onClose={closeDialog} builders={game.builders} />
    </section>
  );
}

const FIRST_PAIR = [{ id: "prompt", emoji: "🧠" }, { id: "code", emoji: "⚙️" }];

/** The empty sheet offers the first two pieces, large, already printing over each other. */
function EmptyCanvas({ fresh, onDrop }: { fresh: boolean; onDrop: (cardId: string, from: HTMLElement, byKeyboard: boolean) => void }) {
  return (
    <div className="isc-empty">
      <div className="isc-empty-pair">
        {FIRST_PAIR.map((piece) => (
          <button key={piece.id} type="button" className="isc-big" aria-label={`Drop /${piece.id} onto the canvas`} onClick={(e) => onDrop(piece.id, e.currentTarget, e.detail === 0)}>
            {emoji(piece.emoji)}/{piece.id}
          </button>
        ))}
      </div>
      <div className="isc-empty-copy">
        <p className="isc-empty-head">{fresh ? "Start with these two." : "All clear."}</p>
        <p>{fresh ? <>Drop <b>/prompt</b> and <b>/code</b>, then drag one onto the other. They make <b>/codegen</b>.</> : "Your discoveries are safe in the inventory. Pick any two and go again."}</p>
        <p className="isc-empty-more">Every real skill has a builder behind it. Collect all&nbsp;{allContributors().length}.</p>
      </div>
    </div>
  );
}
