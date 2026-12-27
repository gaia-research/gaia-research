"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import "./field-manual.css";

/*
 * The Method × Memory map: a concept map, not a benchmark. Two switches say
 * whether the agent follows the Orchestration Guide's method and whether it
 * carries the Agent Playbook's memory. Each combination lands it in a quadrant.
 */

type MapState = "none" | "method" | "memory" | "both";

const STATES: Record<MapState, { title: string; body: string }> = {
  none: {
    title: "A swarm of strangers",
    body: "Many agents, none of them know your rules. Tokens go to chatter and to re-explaining what “done” means.",
  },
  method: {
    title: "Right-sized, still a stranger",
    body: "The guide picks the cheapest rung that works. Every new session still asks how you want it done.",
  },
  memory: {
    title: "Remembers you, over-delegates",
    body: "Your rules carry across sessions, but work one agent could finish still fans out to many.",
  },
  both: {
    title: "Right-sized, and it remembers you",
    body: "One warm agent by default, climbing the ladder only when lanes pay for themselves, under rules you wrote once.",
  },
};

function stateOf(method: boolean, memory: boolean): MapState {
  if (method && memory) return "both";
  if (method) return "method";
  if (memory) return "memory";
  return "none";
}

// Where the agent stands in each quadrant of the 400×400 drawing (plot area 48..392 × 8..352).
const TOKEN_POS: Record<MapState, [number, number]> = {
  none: [196, 246],
  method: [292, 272],
  memory: [126, 104],
  both: [284, 112],
};

type Dots = readonly (readonly [number, number])[];
const SHARED_DOC_AGENTS: Dots = [[70, 150], [96, 162], [124, 156], [152, 164], [184, 150], [70, 122], [198, 120]];
const SWARM_AGENTS: Dots = [[84, 300], [120, 268], [156, 288], [176, 316], [112, 330]];

function Agents({ at }: { at: Dots }) {
  return at.map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="5" className="fm-agent" />);
}

function Switch({ tone, on, label, manual, onToggle }: { tone: "method" | "memory"; on: boolean; label: string; manual: string; onToggle: () => void }) {
  return (
    <button type="button" className="fm-switch" data-tone={tone} aria-pressed={on} onClick={onToggle}>
      <span className="lt-track" aria-hidden="true"><span className="lt-knob" /></span>
      <span className="fm-switch-text"><b>{label}</b><small>{manual}</small></span>
    </button>
  );
}

export default function FieldManual() {
  // The server renders the resolved state. With motion allowed, the map
  // rewinds and plays the crossing once, when it scrolls into view.
  const [method, setMethod] = useState(true);
  const [memory, setMemory] = useState(true);
  const [resting, setResting] = useState(true);
  const mapRef = useRef<HTMLElement>(null);
  const timers = useRef<number[]>([]);
  const touched = useRef(false);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const rewind = useCallback(() => {
    clearTimers();
    setResting(false);
    setMethod(false);
    setMemory(false);
  }, []);

  const play = useCallback(() => {
    rewind();
    timers.current = [
      window.setTimeout(() => setMethod(true), 900),
      window.setTimeout(() => setMemory(true), 2100),
      window.setTimeout(() => setResting(true), 2700),
    ];
  }, [rewind]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    rewind();
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      if (!touched.current) play();
    }, { threshold: 0.55 });
    observer.observe(map);
    return () => { observer.disconnect(); clearTimers(); };
  }, [play, rewind]);

  const toggle = (set: typeof setMethod) => {
    touched.current = true;
    clearTimers();
    setResting(true);
    set((on) => !on);
  };

  const state = stateOf(method, memory);
  const [x, y] = TOKEN_POS[state];

  return (
    <figure className="fm-map" ref={mapRef} aria-labelledby="fm-map-cap">
      <svg viewBox="0 0 400 400" role="img" aria-labelledby="fm-map-svg-title" className="fm-map-svg">
        <title id="fm-map-svg-title">{`Concept map. Horizontal axis: method, from the Orchestration Guide. Vertical axis: memory, from the Agent Playbook. Current position: ${STATES[state].title}.`}</title>
        <defs>
          <marker id="fm-arrow-x" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" className="fm-fill-method" /></marker>
          <marker id="fm-arrow-y" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" className="fm-fill-memory" /></marker>
        </defs>

        {/* Many agents, one shared document */}
        <g className="fm-q" data-on={state === "memory"}>
          <rect x="48" y="8" width="172" height="172" />
          <text x="60" y="30">Remembers you</text>
          <text x="60" y="46" className="fm-q-sub">over-delegates</text>
          <rect x="170" y="56" width="22" height="28" className="fm-doc" />
          <path d="M175 65h12M175 71h12M175 77h8" className="fm-doc-lines" />
          <Agents at={SHARED_DOC_AGENTS} />
        </g>
        <g className="fm-q" data-on={state === "both"}>
          <rect x="220" y="8" width="172" height="172" />
          <text x="232" y="30">Right-sized</text>
          <text x="232" y="46" className="fm-q-sub">remembers you</text>
          <rect x="342" y="56" width="22" height="28" className="fm-doc" />
          <path d="M347 65h12M347 71h12M347 77h8" className="fm-doc-lines" />
          <path d="M338 148l6 6 12-14" className="fm-check" />
        </g>
        {/* Every agent talks to every other */}
        <g className="fm-q" data-on={state === "none"}>
          <rect x="48" y="180" width="172" height="172" />
          <text x="60" y="202">A swarm</text>
          <text x="60" y="218" className="fm-q-sub">of strangers</text>
          <path d="M84 300 120 268M84 300 156 288M84 300 176 316M120 268 156 288M120 268 176 316M156 288 176 316M120 268 112 330M112 330 84 300M112 330 156 288M112 330 176 316" className="fm-chatter" />
          <Agents at={SWARM_AGENTS} />
        </g>
        <g className="fm-q" data-on={state === "method"}>
          <rect x="220" y="180" width="172" height="172" />
          <text x="232" y="202">Right-sized</text>
          <text x="232" y="218" className="fm-q-sub">still a stranger</text>
          <text x="350" y="330" className="fm-ask">?</text>
        </g>

        <line x1="48" y1="352" x2="392" y2="352" className="fm-ax-method" markerEnd="url(#fm-arrow-x)" />
        <line x1="48" y1="352" x2="48" y2="10" className="fm-ax-memory" markerEnd="url(#fm-arrow-y)" />
        <text x="392" y="380" textAnchor="end" className="fm-ax-label fm-fill-method">Method: the Orchestration Guide</text>
        <text x="-352" y="34" transform="rotate(-90)" className="fm-ax-label fm-fill-memory">Memory: the Agent Playbook</text>

        <g className="fm-token" style={{ transform: `translate(${x}px, ${y}px)` }}>
          <circle r="20" className="fm-token-halo" />
          <circle r="9" className="fm-token-core" />
        </g>
      </svg>

      <div className="fm-switches" role="group" aria-label="Give the agent a manual">
        <Switch tone="method" on={method} label="Method" manual="Orchestration Guide" onToggle={() => toggle(setMethod)} />
        <Switch tone="memory" on={memory} label="Memory" manual="Agent Playbook" onToggle={() => toggle(setMemory)} />
        <button type="button" className="fm-replay go" hidden={!resting} onClick={() => { touched.current = false; play(); }}><span>Replay</span></button>
      </div>

      <figcaption id="fm-map-cap" className="fm-readout" aria-live="polite">
        <strong>{STATES[state].title}</strong>
        <span>{STATES[state].body}</span>
      </figcaption>
    </figure>
  );
}
