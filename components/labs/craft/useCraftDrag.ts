import { useMemo, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { hitBy, pointOf, rectAt, type Point, type Rect, type Size } from "./game";
import { useLatest } from "./hooks";

/** A pointer that moves this far or less, in px, is a tap. */
const TAP_SLOP = 6;

export type Drag =
  | { kind: "piece"; id: string; at: Point; over: string | null }
  | { kind: "card"; id: string; at: Point; over: string | null; x: number; y: number; inside: boolean };

interface Grab {
  kind: Drag["kind"];
  id: string;
  pointerId: number;
  startX: number;
  startY: number;
  /** From the piece's top left corner to the pointer. */
  offset: { x: number; y: number };
  shift: boolean;
  drag: Drag | null;
}

interface Options {
  /** False while a fusion runs: nothing can be picked up. */
  enabled: boolean;
  stage: () => DOMRect;
  /** Every piece on the canvas and where it lies. */
  rects: () => Map<string, Rect>;
  onLift: (drag: Drag) => void;
  onTap: (pieceId: string, shift: boolean) => void;
  onDrop: (drag: Drag) => void;
}

/**
 * Moves pieces on the canvas, and pulls new ones out of the inventory, with one
 * pointer: mouse, finger or pen. The element pressed captures the pointer, so it
 * needs `move`, `release` and `cancel` as handlers beside `grab`.
 */
export function useCraftDrag(options: Options) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const latest = useLatest(options);
  const ghost = useRef<HTMLDivElement>(null);
  const grabbed = useRef<Grab | null>(null);
  const moved = useRef(false);

  const handlers = useMemo(() => {
    const held = (e: PointerEvent) => (grabbed.current?.pointerId === e.pointerId ? grabbed.current : null);

    function drop(e: PointerEvent) {
      const grab = held(e);
      grabbed.current = null;
      setDrag(null);
      return grab;
    }

    return {
      grab(kind: Drag["kind"], id: string, e: PointerEvent<HTMLElement>) {
        if (!e.isPrimary || e.button !== 0 || !latest.current.enabled) return;
        const box = latest.current.stage();
        const rect = kind === "piece" ? latest.current.rects().get(id) : undefined;
        moved.current = false;
        grabbed.current = {
          kind, id, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, shift: e.shiftKey, drag: null,
          offset: { x: e.clientX - box.left - (rect?.x ?? 0), y: e.clientY - box.top - (rect?.y ?? 0) },
        };
        e.currentTarget.setPointerCapture(e.pointerId);
      },

      move(e: PointerEvent) {
        const grab = held(e);
        if (!grab) return;
        const { clientX: x, clientY: y } = e;
        if (!grab.drag && Math.hypot(x - grab.startX, y - grab.startY) <= TAP_SLOP) return;

        const { stage, rects, onLift } = latest.current;
        const bounds = stage();
        const box: Size = { w: bounds.width, h: bounds.height };
        const others = rects();
        const lifting = !grab.drag;
        if (grab.kind === "piece") {
          const size = others.get(grab.id);
          if (!size) return;
          others.delete(grab.id);
          const free = { ...size, x: x - bounds.left - grab.offset.x, y: y - bounds.top - grab.offset.y };
          const rect = rectAt(pointOf(free, box), size, box);
          grab.drag = { kind: "piece", id: grab.id, at: pointOf(rect, box), over: hitBy(rect, others) };
        } else {
          // The ghost is centred on the pointer. Before it is drawn, a typical size stands in.
          const size: Size = { w: ghost.current?.offsetWidth ?? 120, h: ghost.current?.offsetHeight ?? 46 };
          const rect: Rect = { ...size, x: x - bounds.left - size.w / 2, y: y - bounds.top - size.h / 2 };
          const inside = x > bounds.left && x < bounds.right && y > bounds.top && y < bounds.bottom;
          grab.drag = { kind: "card", id: grab.id, at: pointOf(rect, box), over: inside ? hitBy(rect, others) : null, x, y, inside };
        }
        moved.current = true;
        if (lifting) onLift(grab.drag);
        setDrag(grab.drag);
      },

      release(e: PointerEvent) {
        const grab = drop(e);
        if (grab?.drag) latest.current.onDrop(grab.drag);
        else if (grab?.kind === "piece") latest.current.onTap(grab.id, grab.shift);
      },

      /** The browser took the pointer, for example to scroll: put everything back. */
      cancel(e: PointerEvent) {
        drop(e);
      },

      /** True for the click a browser sends after a drag. */
      endedDrag: (e: MouseEvent) => moved.current && e.detail !== 0,
    };
  }, [latest]);

  return { drag, ghost, handlers };
}

export type DragHandlers = ReturnType<typeof useCraftDrag>["handlers"];
