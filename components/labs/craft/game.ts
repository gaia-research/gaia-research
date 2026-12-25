/**
 * The state of an Infinite Skill Craft game and everything that changes it, with
 * no DOM and no React: CraftCanvas is the view over this file.
 *
 * Conceptual ancestor: Neal Agarwal's Infinite Craft (https://neal.fun/infinite-craft/).
 * Original implementation.
 */
import { isKnownContributor } from "@/lib/craft/contributors";
import { getCurse, makeActiveCurse, type ActiveCurse } from "@/lib/craft/curses";
import type { FusionResult, SkillCard } from "@/lib/craft/types";

// ── Shapes. The first four are written to localStorage: add fields, never rename them. ──

export interface CraftCard extends SkillCard {
  /** The name matches a real Gaia Skill Tree skill. */
  passesSkillCheck?: boolean;
  /** Its page there, when the result is canonical and resolvable. */
  skillTreeUrl?: string;
  isFirstDiscovery?: boolean;
  experimental?: boolean;
  cursed?: boolean;
  /** Sidecar noise from the kubernetes curse: it cannot be fused, only deleted. */
  inert?: boolean;
}

/** One piece on the canvas. Several can show the same card. */
export interface CanvasNode {
  instanceId: string;
  cardId: string;
  /** The piece's centre, as a share of the canvas. */
  nx: number;
  ny: number;
}

/** What the player has found from one builder. */
export interface UnlockedBuilder {
  /** Unix-ms of the first canonical skill found from this builder. */
  firstAt: number;
  /** How many distinct canonical skills were found. */
  found: number;
}

export type Builders = Record<string, UnlockedBuilder>;

export interface Game {
  cards: CraftCard[];
  nodes: CanvasNode[];
  curses: ActiveCurse[];
  builders: Builders;
  /** Distinct canonical skill names seen per builder, so a repeat never counts twice. Not stored. */
  seen: Record<string, readonly string[]>;
}

export type Point = Pick<CanvasNode, "nx" | "ny">;

/** The four skills everything is made from: always in the inventory, never deletable. */
export const SEED_CARDS: readonly CraftCard[] = [
  { id: "prompt", name: "/prompt", emoji: "🧠", blurb: "I ask the big model to think, boss. That's the whole trick.", description: "Ask a language model to reason or generate.", tier: "canonical" },
  { id: "code", name: "/code", emoji: "⚙️", blurb: "The hands of the agent, boss — I run the code and trust the sandbox.", description: "Execute code — the hands of the agent.", tier: "canonical" },
  { id: "web", name: "/web", emoji: "🌐", blurb: "I reach the live internet, boss. Fresh bytes, no cache excuses.", description: "Reach the live internet.", tier: "canonical" },
  { id: "data", name: "/data", emoji: "📊", blurb: "Structured stuff to chew on, boss — rows, docs, embeddings, all of it.", description: "Structured information to work over.", tier: "canonical" },
];
const SEED_IDS = new Set(SEED_CARDS.map((c) => c.id));

export const isSeed = (card: CraftCard) => SEED_IDS.has(card.id);
/** A real skill with a page to link to. */
export const isReal = (card: CraftCard) => card.tier === "canonical" && !!card.skillTreeUrl;
export const newGame = (): Game => ({ cards: [...SEED_CARDS], nodes: [], curses: [], builders: {}, seen: {} });

export const uid = () => `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
export const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));
export const share = (v: number) => clamp(v, 0, 1);

/** Saved cards from before `contributor` existed still carry the handle in their link. */
export function builderOf(card: CraftCard): string | undefined {
  return card.contributor ?? card.skillTreeUrl?.match(/#explorer\/([^/]+)\/[^/]+$/)?.[1];
}

export type CardKind = "seed" | "canon" | "egg" | "cursed" | "exp" | "inert";

export function kindOf(card: CraftCard): CardKind | undefined {
  if (card.inert) return "inert";
  if (card.cursed) return "cursed";
  if (card.tier === "easteregg") return "egg";
  if (card.experimental) return "exp";
  if (isSeed(card)) return "seed";
  return card.tier === "canonical" ? "canon" : undefined;
}

// ── Saved games ──────────────────────────────────────────────────────────────

export const STORAGE = {
  cards: "gaia.craft.cards.v1",
  curses: "gaia.craft.curses.v1",
  canvas: "gaia.craft.canvas.v1",
  builders: "gaia.craft.builders.v1",
} as const;

function read(key: string): unknown {
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

export function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch { /* private mode or full: progress lasts for the page */ }
}

const list = <T,>(value: unknown): T[] => (Array.isArray(value) ? value.filter(Boolean) : []);
const positive = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v > 0;

/** Read the saved game, dropping anything damaged or no longer known. */
export function loadGame(): Game {
  const cards: CraftCard[] = [...SEED_CARDS];
  for (const card of list<CraftCard>(read(STORAGE.cards))) {
    if (card.id && card.name && !cards.some((c) => c.name === card.name || c.id === card.id)) cards.push(card);
  }

  const builders: Builders = {};
  for (const [handle, saved] of Object.entries((read(STORAGE.builders) ?? {}) as Record<string, Partial<UnlockedBuilder> | null>)) {
    if (!isKnownContributor(handle)) continue;
    builders[handle] = {
      firstAt: positive(saved?.firstAt) ? saved.firstAt : Date.now(),
      found: positive(saved?.found) ? Math.max(1, Math.floor(saved.found)) : 1,
    };
  }

  const seen: Record<string, string[]> = {};
  for (const card of cards) {
    const handle = card.tier === "canonical" ? builderOf(card) : undefined;
    if (handle && isKnownContributor(handle)) (seen[handle] ??= []).push(card.name);
  }

  const ids = new Set(cards.map((c) => c.id));
  return {
    cards,
    builders,
    seen,
    curses: list<ActiveCurse>(read(STORAGE.curses)).filter((c) => getCurse(c.id)),
    nodes: list<CanvasNode>(read(STORAGE.canvas))
      .filter((n) => typeof n.instanceId === "string" && ids.has(n.cardId) && Number.isFinite(n.nx) && Number.isFinite(n.ny))
      .map(({ instanceId, cardId, nx, ny }) => ({ instanceId, cardId, nx: share(nx), ny: share(ny) })),
  };
}

/** The seeds are added again on load, so they are not stored. */
export const savedCards = (cards: CraftCard[]) => cards.filter((c) => !isSeed(c));

// ── Fusion ───────────────────────────────────────────────────────────────────

/** A pair the forge has never seen goes to a language model, so it gets time to answer. */
const FORGE_TIMEOUT = 30_000;

export async function askForge(a: string, b: string): Promise<FusionResult> {
  const res = await fetch("/labs/infinite-skill-craft/api/fuse", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ a, b }),
    signal: AbortSignal.timeout(FORGE_TIMEOUT),
  });
  if (!res.ok) throw new Error(`fuse ${res.status}`);
  return res.json();
}

/** A curse that has just done something worth a line of feedback. */
export type CurseNews = "oops-spent" | "card-lost";

/** Let the active curses at a fresh card. All cosmetic, all cleansable. */
function applyCurses({ cards, curses }: Game, fresh: CraftCard) {
  const active = (id: string) => curses.some((c) => c.id === id);
  let card = fresh;
  let left = curses;
  let lost: string | undefined;
  let news: CurseNews | undefined;
  const sidecars: CraftCard[] = [];

  if (active("parse-html-with-regex") && Math.random() < 0.05) {
    card = { ...card, id: uid(), name: "/eldritch", emoji: "🐙", blurb: "ERROR: eldritch — the Old Ones reject your inputs, boss.", cursed: true };
  }

  const oops = curses.find((c) => c.id === "force-push-main")?.remainingTriggers ?? 0;
  if (oops > 0) {
    card = { ...card, name: `${card.name}-oops`, emoji: `💥${card.emoji}` };
    left = curses
      .map((c) => (c.id === "force-push-main" ? { ...c, remainingTriggers: oops - 1 } : c))
      .filter((c) => c.remainingTriggers !== 0);
    if (oops === 1) news = "oops-spent";
  }

  if (active("undefined-is-not-a-function") && Math.random() < 0.1) {
    card = { ...card, blurb: `Actual value: ${card.name}, boss.`, name: "undefined", emoji: "🫥" };
  }

  if (active("kubernetes-for-todo-app")) {
    for (let i = 1; i <= 5; i++) {
      sidecars.push({ id: uid(), name: `/sidecar-${i}`, emoji: "☸️", blurb: "Unnecessary infrastructure, boss.", tier: "easteregg", inert: true, cursed: true });
    }
  }

  if (active("mongodb-is-web-scale") && Math.random() < 0.15) {
    const candidates = cards.filter((c) => !isSeed(c) && !c.inert);
    lost = candidates[Math.floor(Math.random() * candidates.length)]?.id;
    if (lost) news = "card-lost";
  }

  return { card, curses: left, sidecars, lost, news };
}

/** Collect the real builder behind a canonical skill. */
function collect({ builders, seen }: Game, card: CraftCard) {
  const handle = card.tier === "canonical" ? builderOf(card) : undefined;
  if (!handle || !isKnownContributor(handle)) return { builders, seen };
  const names = seen[handle] ?? [];
  const known = builders[handle];
  const distinct = !names.includes(card.name);
  if (known && !distinct) return { builders, seen };
  return {
    builders: { ...builders, [handle]: known ? { ...known, found: known.found + 1 } : { firstAt: Date.now(), found: 1 } },
    seen: distinct ? { ...seen, [handle]: [...names, card.name] } : seen,
    unlocked: known ? undefined : handle,
  };
}

export type Landing = "canonical" | "first" | "egg" | "plain";

/** Replace two pieces with what they made. */
export function land(game: Game, [a, b]: readonly [string, string], drop: Point, result: FusionResult) {
  const { curseId, ...facts } = result;
  const { card, curses, sidecars, lost, news } = applyCurses(game, {
    ...facts,
    id: uid(),
    experimental: result.experimental ?? !result.passesSkillCheck,
    discoveredAt: Date.now(),
  });

  // The first discovery of a name keeps its card.
  const isNew = !game.cards.some((c) => c.name === card.name);
  const cards = game.cards.filter((c) => c.id !== lost);
  for (const c of [card, ...sidecars]) if (!cards.some((k) => k.name === c.name)) cards.push(c);
  const shown = cards.find((c) => c.name === card.name) ?? card;

  // A curse armed by this result starts with the next fusion.
  const curse = result.cursed && curseId ? getCurse(curseId) : undefined;
  const armed = curse && !game.curses.some((c) => c.id === curse.id) ? [...curses, makeActiveCurse(curse.id)] : curses;

  const { unlocked, ...collection } = collect(game, card);
  const node: CanvasNode = { instanceId: uid(), cardId: shown.id, nx: share(drop.nx), ny: share(drop.ny) };
  const landing: Landing = isReal(card) ? "canonical" : card.isFirstDiscovery ? "first" : card.tier === "easteregg" ? "egg" : "plain";

  const next: Game = {
    ...collection,
    cards,
    curses: armed,
    nodes: [...game.nodes.filter((n) => n.instanceId !== a && n.instanceId !== b && n.cardId !== lost), node],
  };
  return { game: next, card, shown, node, landing, isNew, curse, news, unlocked };
}

// ── Geometry, in pixels from the canvas's top left corner ────────────────────

export interface Size { w: number; h: number }
export interface Rect extends Size { x: number; y: number }

const EDGE = 6;
export const centre = (r: Rect) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

/** Where a piece lies: centred on its point and kept whole. craft.css places it by the same rule. */
export function rectAt({ nx, ny }: Point, { w, h }: Size, box: Size): Rect {
  return { x: clamp(nx * box.w - w / 2, EDGE, box.w - w - EDGE), y: clamp(ny * box.h - h / 2, EDGE, box.h - h - EDGE), w, h };
}

export function pointOf(rect: Rect, box: Size): Point {
  const { x, y } = centre(rect);
  return { nx: share(x / box.w), ny: share(y / box.h) };
}

export const midpoint = (a: Point, b: Point): Point => ({ nx: (a.nx + b.nx) / 2, ny: (a.ny + b.ny) / 2 });

const overlaps = (a: Rect, b: Rect, pad: number) => a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y;

/** Which piece a dragged one is over: the nearest it touches. */
export function hitBy(rect: Rect, others: Iterable<readonly [string, Rect]>): string | null {
  const from = centre(rect);
  let best: string | null = null;
  let distance = Infinity;
  for (const [id, other] of others) {
    if (!overlaps(rect, other, -4)) continue;
    const at = centre(other);
    const d = Math.hypot(from.x - at.x, from.y - at.y);
    if (d < distance) { best = id; distance = d; }
  }
  return best;
}

/** About how large a piece will be, before it exists. */
export const estimate = (card: CraftCard): Size => ({ w: 64 + card.name.length * 9, h: 46 });

/** A free place near the middle, found along a spiral, so that repeated clicks never pile up. */
export function freeSpot(size: Size, taken: readonly Rect[], box: Size, headroom: number): Point {
  for (let i = 0; i < 160; i++) {
    const r = 28.9 * Math.sqrt(i);
    const angle = i * 2.39996;
    const x = box.w * 0.44 + Math.cos(angle) * r * 1.45;
    const y = box.h * 0.46 + Math.sin(angle) * r;
    const rect: Rect = { ...size, x: x - size.w / 2, y: y - size.h / 2 };
    const right = rect.x + rect.w, bottom = rect.y + rect.h;
    if (rect.x < 8 || rect.y < headroom || right > box.w - 8 || bottom > box.h - 8) continue;
    if (right > box.w - 200 && bottom > box.h - 165) continue; // the companion's corner
    if (!taken.some((t) => overlaps(rect, t, 14))) return { nx: x / box.w, ny: y / box.h };
  }
  return { nx: 0.3 + Math.random() * 0.35, ny: 0.35 + Math.random() * 0.4 };
}

/** Set two pieces beside each other near `at`, or one above the other where that is too wide. */
export function sideBySide(at: Point, a: Size, b: Size, box: Size): { a: Point; b: Point; note: Point } {
  const GAP = 14;
  const NOTE_ROOM = 170; // for the note under them, above the companion
  const total = a.w + GAP + b.w;
  const y = clamp(at.ny * box.h, 30, box.h - NOTE_ROOM);
  const ny = y / box.h;
  if (total >= box.w - 16) return { a: { nx: 0.5, ny }, b: { nx: 0.5, ny: (y - 54) / box.h }, note: { nx: 0.5, ny } };
  const left = clamp(at.nx * box.w - total / 2, 8, box.w - total - 8);
  return {
    a: { nx: (left + a.w / 2) / box.w, ny },
    b: { nx: (left + a.w + GAP + b.w / 2) / box.w, ny },
    note: { nx: (left + total / 2) / box.w, ny },
  };
}
