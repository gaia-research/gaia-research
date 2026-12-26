"use client";

import { useEffect, useState } from "react";

const KEY = "gaia:light";
export const LIGHT_CHANGE = "gaia:light-change";

/** "Show the work": the working layer (receipts, tethers, sources) shows through, or the sheet stands alone. */
export function LightSwitch() {
  const [on, setOn] = useState(true);
  useEffect(() => setOn(document.documentElement.dataset.light !== "off"), []);

  function toggle() {
    const next = !on;
    setOn(next);
    document.documentElement.dataset.light = next ? "on" : "off";
    try { localStorage.setItem(KEY, next ? "on" : "off"); } catch { /* private mode: lasts for the page */ }
    window.dispatchEvent(new CustomEvent(LIGHT_CHANGE, { detail: { on: next } }));
  }

  return (
    <button className="lt-switch" type="button" aria-pressed={on} onClick={toggle} title="Show the working layer: receipts, sources and stage marks">
      <span>Show the work</span><span className="lt-track" aria-hidden="true"><span className="lt-knob" /></span>
    </button>
  );
}
