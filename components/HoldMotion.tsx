"use client";

import { useEffect, useState } from "react";

const KEY = "gaia:still";

/** One remembered control that stops every looping drawing on the site. */
export function HoldMotion({ className = "go" }: { className?: string }) {
  const [still, setStill] = useState(false);
  useEffect(() => setStill(document.documentElement.dataset.still === "true"), []);

  function toggle() {
    const next = !still;
    setStill(next);
    document.documentElement.dataset.still = String(next);
    try { localStorage.setItem(KEY, next ? "1" : "0"); } catch { /* private mode: lasts for the page */ }
  }

  return (
    <button type="button" className={`${className} hold-motion`} aria-pressed={still} onClick={toggle}>
      <span>{still ? "Let the drawings move" : "Hold the drawings still"}</span>
    </button>
  );
}
