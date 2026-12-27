import type { CSSProperties } from "react";
import { Pegs } from "@/components/Pegs";

/* The two pencil tests on /labs. They loop in CSS, and "Hold the drawings still" stops them. */

/** Two skills drift together and fuse: a starter recipe from the game. */
export function CraftDrawing() {
  return (
    <div className="lbx-sheet" aria-hidden="true">
      <Pegs />
      <span className="lbx-disc" data-side="a">code</span>
      <span className="lbx-disc" data-side="b">prompt</span>
      <span className="lbx-fused">/codegen</span>
    </div>
  );
}

const BARS = ["82%", "100%", "66%", "91%", "57%"];

/** A file loses weight. The bars shrink to scale: by as much as the file did. */
export function DietDrawing({ before, after }: { before: number; after: number }) {
  return (
    <div className="lbx-sheet" aria-hidden="true">
      <Pegs />
      <span className="lbx-bars" style={{ "--left": (after / before).toFixed(3) } as CSSProperties}>
        {BARS.map((height) => <i key={height} style={{ "--h": height } as CSSProperties} />)}
      </span>
      <span className="lbx-weight num"><b>{characters(before)}</b><b>{characters(after)}</b></span>
    </div>
  );
}

const characters = (count: number) => `${count.toLocaleString("en-US")} characters`;
