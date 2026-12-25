"use client";

import React, { useEffect, useId, useState } from "react";

type ModeId = "unbounded" | "bounded";

interface LoopBeat {
  turn: number;
  actor: "lead" | "reviewer" | "gate";
  packetLabel: string;
  packetTone: "info" | "warn" | "danger" | "success";
  reviewerNote: string;
  leadSpeech: string;
  leadMood: "hopeful" | "sweating" | "devastated" | "proud";
  blockers: string;
  nits: string;
  moodLabel: string;
}

const UNBOUNDED_BEATS: LoopBeat[] = [
  {
    turn: 1,
    actor: "reviewer",
    packetLabel: "TURN 1 · 1 blocker + 2 nits",
    packetTone: "warn",
    reviewerNote: "Fix missing null check in parseSession(). Also rename `res`?",
    leadSpeech: "Fair catch! Fixing the null check now.",
    leadMood: "hopeful",
    blockers: "1 -> 0",
    nits: "2 open",
    moodLabel: "Optimistic",
  },
  {
    turn: 4,
    actor: "reviewer",
    packetLabel: "TURN 4 · helper extracted",
    packetTone: "warn",
    reviewerNote: "Extracted buildHeaders() looks good, but add 4 edge-case unit tests?",
    leadSpeech: "Okay, tests added. Surely this ships...",
    leadMood: "sweating",
    blockers: "0",
    nits: "4 open",
    moodLabel: "Sweating",
  },
  {
    turn: 12,
    actor: "reviewer",
    packetLabel: "TURN 12 · helper renamed",
    packetTone: "warn",
    reviewerNote: "buildSessionHeaders() is clearer. Could we split it into two files?",
    leadSpeech: "14 files touched for a 6-line helper...",
    leadMood: "sweating",
    blockers: "0",
    nits: "5 open",
    moodLabel: "Fraying",
  },
  {
    turn: 19,
    actor: "lead",
    packetLabel: "TURN 19 · CI green · 0 blockers",
    packetTone: "info",
    reviewerNote: "3-line nit cleanup pushed. All 304 tests pass. Ready to ship?",
    leadSpeech: "All green. Please just let me merge.",
    leadMood: "sweating",
    blockers: "0",
    nits: "1 left",
    moodLabel: "Praying",
  },
  {
    turn: 20,
    actor: "reviewer",
    packetLabel: "TURN 20 · REJECTED",
    packetTone: "danger",
    reviewerNote: "CHANGES REQUESTED: rename `res` -> `sessionResponse` for clarity?",
    leadSpeech: "Not again... redoing from Turn 1...",
    leadMood: "devastated",
    blockers: "0",
    nits: "∞ loop",
    moodLabel: "Devastated",
  },
];

const BOUNDED_BEATS: LoopBeat[] = [
  {
    turn: 1,
    actor: "reviewer",
    packetLabel: "TURN 1 · 1 blocker fixed",
    packetTone: "warn",
    reviewerNote: "Blocker: missing null check in parseSession(). Nit: rename `res`.",
    leadSpeech: "Fixing the blocker + adding regression test.",
    leadMood: "hopeful",
    blockers: "1 -> 0",
    nits: "1 logged",
    moodLabel: "Focused",
  },
  {
    turn: 2,
    actor: "gate",
    packetLabel: "TURN 2 · WAIVED & SHIPPED",
    packetTone: "success",
    reviewerNote: "S1 FIXED & tested. S2 [nit] waived in ledger (ID, risk, owner).",
    leadSpeech: "Zero blockers. Clean diff. Shipping now!",
    leadMood: "proud",
    blockers: "0",
    nits: "1 waived",
    moodLabel: "Shipped",
  },
];

const BEAT_MS = 2400;

export function ReviewLoopHook() {
  const headingId = useId();
  const [mode, setMode] = useState<ModeId>("unbounded");
  // Default to Turn 20 frame if reduced motion is enabled; otherwise animate from Turn 1.
  const [beatIndex, setBeatIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  const beats = mode === "unbounded" ? UNBOUNDED_BEATS : BOUNDED_BEATS;
  const safeIndex = Math.min(beatIndex, beats.length - 1);
  const current = beats[safeIndex];

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = (matches: boolean) => {
      setReducedMotion(matches);
      if (matches) {
        setIsPlaying(false);
        setBeatIndex(UNBOUNDED_BEATS.length - 1);
      }
    };
    sync(mq.matches);
    const onChange = (e: MediaQueryListEvent) => sync(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!isPlaying || reducedMotion) return;
    const id = window.setInterval(() => {
      setBeatIndex((prev) => (prev + 1) % beats.length);
    }, BEAT_MS);
    return () => window.clearInterval(id);
  }, [isPlaying, reducedMotion, beats.length]);

  const switchMode = (next: ModeId) => {
    setMode(next);
    setBeatIndex(next === "unbounded" && !isPlaying ? UNBOUNDED_BEATS.length - 1 : 0);
  };

  const stepNext = () => {
    setIsPlaying(false);
    setBeatIndex((prev) => (prev + 1) % beats.length);
  };

  const jumpToPunchline = () => {
    setMode("unbounded");
    setIsPlaying(false);
    setBeatIndex(UNBOUNDED_BEATS.length - 1);
  };

  const isRejected = current.leadMood === "devastated";
  const isShipped = current.leadMood === "proud";
  const animateLoop = isPlaying && !reducedMotion;

  return (
    <section
      className="rlh-root"
      aria-labelledby={headingId}
      data-mode={mode}
      data-mood={current.leadMood}
      data-animate={animateLoop ? "true" : "false"}
    >
      <style>{`
        .rlh-root {
          --rlh-bg: var(--paper);
          --rlh-surface: var(--paper);
          --rlh-border: var(--paper-under);
          --rlh-ink: var(--ink);
          --rlh-muted: var(--ink-2);
          --rlh-dim: var(--ink-2);
          --rlh-blue: var(--blue);
          --rlh-pink: var(--pink);
          --rlh-amber: var(--fig-amber);
          --rlh-red: var(--fig-red);
          --rlh-green: var(--fig-green);

          margin: 24px 0 18px;
          border-radius: 12px;
          border: 1px solid var(--rlh-border);
          background:
            radial-gradient(100% 80% at 12% 0%, color-mix(in oklch, var(--blue) 8%, transparent) 0%, transparent 55%),
            radial-gradient(100% 80% at 90% 0%, color-mix(in oklch, var(--pink) 8%, transparent) 0%, transparent 55%),
            linear-gradient(180deg, var(--paper) 0%, var(--paper) 100%);
          color: var(--rlh-ink);
          overflow: hidden;
          box-shadow: 0 18px 42px color-mix(in oklch, var(--ink) 15%, transparent);
        }

        .rlh-head {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 12px 16px;
          border-bottom: 1px solid var(--rlh-border);
          background: color-mix(in oklch, var(--paper) 72%, transparent);
        }

        .rlh-title-wrap {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .rlh-kicker {
          font-family: var(--font-mono, monospace);
          font-size: 0.7rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--rlh-pink);
        }

        .rlh-title {
          margin: 0;
          font-size: 0.98rem;
          font-weight: 700;
          color: var(--rlh-ink);
          line-height: 1.3;
        }

        .rlh-controls {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .rlh-btn {
          min-height: 32px;
          padding: 4px 10px;
          border-radius: 999px;
          border: 1px solid var(--rule);
          background: var(--paper);
          color: var(--rlh-ink);
          font-family: var(--font-mono, monospace);
          font-size: 0.72rem;
          cursor: pointer;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }

        .rlh-btn:hover {
          border-color: var(--rlh-blue);
          background: var(--blue-wash);
        }

        .rlh-btn:focus-visible {
          outline: 2px solid var(--rlh-blue);
          outline-offset: 2px;
        }

        .rlh-tabs {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          padding: 10px 16px;
          border-bottom: 1px solid var(--rlh-border);
          background: color-mix(in oklch, var(--paper) 50%, transparent);
        }

        .rlh-tab {
          padding: 8px 10px;
          border-radius: 8px;
          border: 1px solid var(--rlh-border);
          background: var(--paper);
          color: var(--rlh-muted);
          font-family: var(--font-mono, monospace);
          font-size: 0.76rem;
          font-weight: 600;
          text-align: left;
          cursor: pointer;
          transition: border-color 0.2s ease, background-color 0.2s ease, color 0.2s ease;
        }

        .rlh-tab[aria-selected="true"] {
          border-color: var(--rlh-pink);
          background: color-mix(in oklch, var(--pink) 12%, transparent);
          color: var(--rlh-ink);
        }

        .rlh-root[data-mode="bounded"] .rlh-tab[aria-selected="true"] {
          border-color: var(--rlh-green);
          background: color-mix(in oklch, var(--fig-green) 12%, transparent);
        }

        .rlh-hud {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 8px;
          padding: 10px 16px 0;
        }

        @media (max-width: 520px) {
          .rlh-hud {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        .rlh-pill {
          padding: 6px 8px;
          border-radius: 6px;
          border: 1px solid var(--rlh-border);
          background: color-mix(in oklch, var(--paper) 75%, transparent);
          min-width: 0;
        }

        .rlh-pill-k {
          display: block;
          font-family: var(--font-mono, monospace);
          font-size: 0.62rem;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: var(--rlh-dim);
        }

        .rlh-pill-v {
          display: block;
          font-family: var(--font-mono, monospace);
          font-size: 0.78rem;
          font-weight: 700;
          color: var(--rlh-ink);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .rlh-root[data-mood="devastated"] .rlh-pill-mood .rlh-pill-v {
          color: var(--rlh-red);
        }

        .rlh-root[data-mood="proud"] .rlh-pill-mood .rlh-pill-v {
          color: var(--rlh-green);
        }

        .rlh-stage {
          padding: 10px 16px 6px;
        }

        .rlh-svg {
          width: 100%;
          height: auto;
          display: block;
          border-radius: 8px;
          border: 1px solid var(--rlh-border);
          background: var(--paper);
        }

        .rlh-caption {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 8px 16px 12px;
          font-size: 0.82rem;
          color: var(--rlh-muted);
          border-top: 1px solid color-mix(in oklch, var(--paper-under) 65%, transparent);
        }

        .rlh-dots {
          display: inline-flex;
          gap: 5px;
          align-items: center;
        }

        .rlh-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          border: 0;
          padding: 0;
          background: var(--rule);
          cursor: pointer;
        }

        .rlh-dot[aria-current="step"] {
          background: var(--rlh-pink);
          transform: scale(1.2);
        }

        .rlh-root[data-mode="bounded"] .rlh-dot[aria-current="step"] {
          background: var(--rlh-green);
        }

        @keyframes rlh-flow {
          to {
            stroke-dashoffset: -44;
          }
        }

        @keyframes rlh-bob {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-4px);
          }
        }

        @keyframes rlh-tear {
          0% {
            opacity: 0;
            transform: translateY(0px);
          }
          25% {
            opacity: 0.95;
          }
          100% {
            opacity: 0;
            transform: translateY(22px);
          }
        }

        @keyframes rlh-stamp {
          0% {
            opacity: 0;
            transform: scale(1.28) rotate(-10deg);
          }
          100% {
            opacity: 1;
            transform: scale(1) rotate(-6deg);
          }
        }

        @media (prefers-reduced-motion: no-preference) {
          .rlh-root[data-animate="true"] .rlh-arc-flow {
            stroke-dasharray: 8 8;
            animation: rlh-flow 1.4s linear infinite;
          }
          .rlh-root[data-animate="true"] .rlh-lead-bob {
            animation: rlh-bob 2.2s ease-in-out infinite;
          }
          .rlh-root[data-animate="true"] .rlh-tear-drop {
            animation: rlh-tear 1.5s ease-in infinite;
          }
          .rlh-root[data-animate="true"] .rlh-stamp-pop {
            transform-box: fill-box;
            transform-origin: center;
            animation: rlh-stamp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
        }
      `}</style>

      <div className="rlh-head">
        <div className="rlh-title-wrap">
          <span className="rlh-kicker">Interactive Loop Sim · JS State Machine</span>
          <h2 id={headingId} className="rlh-title">
            The Turn-20 Rejection Spiral vs. Bounded Waiver
          </h2>
        </div>
        <div className="rlh-controls">
          <button
            type="button"
            className="rlh-btn"
            onClick={() => setIsPlaying((p) => !p)}
          >
            {isPlaying && !reducedMotion ? "Pause" : "Play"}
          </button>
          <button type="button" className="rlh-btn" onClick={stepNext}>
            Step
          </button>
          <button type="button" className="rlh-btn" onClick={jumpToPunchline}>
            Turn 20
          </button>
        </div>
      </div>

      <div className="rlh-tabs" role="tablist" aria-label="Review loop mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "unbounded"}
          className="rlh-tab"
          onClick={() => switchMode("unbounded")}
        >
          Unbounded Loop (Turn 20 Sadness)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "bounded"}
          className="rlh-tab"
          onClick={() => switchMode("bounded")}
        >
          Bounded + Waiver (Ships at Turn 2)
        </button>
      </div>

      <div className="rlh-hud">
        <div className="rlh-pill">
          <span className="rlh-pill-k">Turn</span>
          <span className="rlh-pill-v">
            {mode === "unbounded" ? `${current.turn} / 20` : `${current.turn} / 3 max`}
          </span>
        </div>
        <div className="rlh-pill">
          <span className="rlh-pill-k">Blockers</span>
          <span className="rlh-pill-v">{current.blockers}</span>
        </div>
        <div className="rlh-pill">
          <span className="rlh-pill-k">Nits</span>
          <span className="rlh-pill-v">{current.nits}</span>
        </div>
        <div className="rlh-pill rlh-pill-mood">
          <span className="rlh-pill-k">Lead Mood</span>
          <span className="rlh-pill-v">{current.moodLabel}</span>
        </div>
      </div>

      <div className="rlh-stage">
        <svg
          viewBox="0 0 640 330"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={`Turn ${current.turn}: ${current.packetLabel}. ${current.reviewerNote}`}
          className="rlh-svg"
        >
          {/* Subtle grid */}
          <defs>
            <pattern id="rlh-grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke="var(--paper-under)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="640" height="330" fill="url(#rlh-grid)" />

          {/* Top PR -> Review arrow */}
          <path
            d="M 165 110 C 250 56, 390 56, 475 110"
            fill="none"
            stroke={isShipped ? "var(--fig-green)" : "var(--blue)"}
            strokeWidth="2.5"
            className="rlh-arc-flow"
          />
          <polygon
            points="477,112 465,109 472,100"
            fill={isShipped ? "var(--fig-green)" : "var(--blue)"}
          />

          {/* Bottom Reset / Return arrow */}
          <path
            d="M 475 215 C 390 272, 250 272, 165 215"
            fill="none"
            stroke={isRejected ? "var(--fig-red)" : isShipped ? "var(--fig-green)" : "var(--fig-amber)"}
            strokeWidth={isRejected ? "3" : "2"}
            className="rlh-arc-flow"
          />
          <polygon
            points="163,213 175,216 168,225"
            fill={isRejected ? "var(--fig-red)" : isShipped ? "var(--fig-green)" : "var(--fig-amber)"}
          />

          {/* Center Packet Badge */}
          <g transform="translate(190, 26)">
            <rect
              width="260"
              height="34"
              rx="17"
              fill={
                isRejected
                  ? "var(--pink-wash)"
                  : isShipped
                  ? "var(--fig-green-wash)"
                  : "var(--paper)"
              }
              stroke={
                isRejected
                  ? "var(--fig-red)"
                  : isShipped
                  ? "var(--fig-green)"
                  : "var(--fig-amber)"
              }
              strokeWidth="1.5"
            />
            <text
              x="130"
              y="22"
              textAnchor="middle"
              fill={
                isRejected
                  ? "var(--fig-red-soft)"
                  : isShipped
                  ? "var(--fig-green-soft)"
                  : "var(--yellow)"
              }
              fontSize="12"
              fontWeight="700"
              fontFamily="var(--font-mono, monospace)"
            >
              {current.packetLabel}
            </text>
          </g>

          {/* Left Character: Lead Agent */}
          <g
            transform={isRejected ? "translate(40, 118)" : "translate(40, 108)"}
            className={isRejected ? undefined : "rlh-lead-bob"}
          >
            <rect
              x="0"
              y="0"
              width="126"
              height="122"
              rx="14"
              fill="var(--paper)"
              stroke={isRejected ? "var(--fig-red)" : isShipped ? "var(--fig-green)" : "var(--blue)"}
              strokeWidth="2"
            />
            {/* Cute blob/agent face */}
            <circle
              cx="63"
              cy="52"
              r="30"
              fill={isRejected ? "var(--paper-under)" : "var(--blue)"}
              fillOpacity={isRejected ? "0.95" : "0.22"}
              stroke={isRejected ? "var(--fig-red)" : "var(--blue)"}
              strokeWidth="2"
            />
            {/* Eyes by mood */}
            {current.leadMood === "devastated" && (
              <>
                <line x1="46" y1="47" x2="57" y2="47" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="51.5" y1="47" x2="51.5" y2="55" stroke="var(--blue)" strokeWidth="2" strokeLinecap="round" />
                <line x1="69" y1="47" x2="80" y2="47" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="74.5" y1="47" x2="74.5" y2="55" stroke="var(--blue)" strokeWidth="2" strokeLinecap="round" />
                <path d="M 54 67 Q 63 59 72 67" fill="none" stroke="var(--fig-red-soft)" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="51.5" cy="56" r="2.8" fill="var(--blue)" className="rlh-tear-drop" />
              </>
            )}
            {current.leadMood === "sweating" && (
              <>
                <circle cx="52" cy="48" r="3" fill="var(--ink)" />
                <circle cx="74" cy="48" r="3" fill="var(--ink)" />
                <line x1="55" y1="63" x2="71" y2="63" stroke="var(--ink-2)" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M 86 34 Q 91 41 86 45 Q 81 41 86 34 Z" fill="var(--blue)" />
              </>
            )}
            {current.leadMood === "hopeful" && (
              <>
                <circle cx="52" cy="48" r="3.2" fill="var(--ink)" />
                <circle cx="74" cy="48" r="3.2" fill="var(--ink)" />
                <path d="M 55 60 Q 63 67 71 60" fill="none" stroke="var(--blue)" strokeWidth="2.4" strokeLinecap="round" />
              </>
            )}
            {current.leadMood === "proud" && (
              <>
                <path d="M 47 50 Q 52 43 57 50" fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M 69 50 Q 74 43 79 50" fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M 53 60 Q 63 70 73 60" fill="none" stroke="var(--fig-green)" strokeWidth="2.6" strokeLinecap="round" />
              </>
            )}
            <text
              x="63"
              y="102"
              textAnchor="middle"
              fill="var(--ink)"
              fontSize="12"
              fontWeight="700"
              fontFamily="var(--font-mono, monospace)"
            >
              Lead Agent
            </text>
          </g>

          {/* Lead speech bubble */}
          <g transform="translate(22, 248)">
            <rect width="236" height="44" rx="8" fill="var(--paper)" stroke="var(--rule)" strokeWidth="1.2" />
            <text
              x="12"
              y="26"
              fill={isRejected ? "var(--fig-red-soft)" : isShipped ? "var(--fig-green-soft)" : "var(--ink)"}
              fontSize="11.5"
              fontFamily="var(--font-mono, monospace)"
            >
              {current.leadSpeech}
            </text>
          </g>

          {/* Right Character: Strict Reviewer */}
          <g transform="translate(474, 108)">
            <rect
              x="0"
              y="0"
              width="126"
              height="122"
              rx="14"
              fill="var(--paper)"
              stroke={isShipped ? "var(--fig-green)" : "var(--pink)"}
              strokeWidth="2"
            />
            <circle
              cx="63"
              cy="52"
              r="30"
              fill="var(--pink)"
              fillOpacity="0.18"
              stroke={isShipped ? "var(--fig-green)" : "var(--pink)"}
              strokeWidth="2"
            />
            {/* Magnifying glasses / strict eyes */}
            <circle cx="51" cy="49" r="7" fill="none" stroke="var(--ink)" strokeWidth="2" />
            <circle cx="75" cy="49" r="7" fill="none" stroke="var(--ink)" strokeWidth="2" />
            <line x1="58" y1="49" x2="68" y2="49" stroke="var(--ink)" strokeWidth="2" />
            <circle cx="51" cy="49" r="2" fill="var(--ink)" />
            <circle cx="75" cy="49" r="2" fill="var(--ink)" />
            <line x1="56" y1="64" x2="70" y2="62" stroke="var(--pink)" strokeWidth="2.2" strokeLinecap="round" />
            <text
              x="63"
              y="102"
              textAnchor="middle"
              fill="var(--ink)"
              fontSize="12"
              fontWeight="700"
              fontFamily="var(--font-mono, monospace)"
            >
              Reviewer
            </text>
          </g>

          {/* Center Note / Stamp */}
          <g transform="translate(188, 126)">
            <rect
              width="264"
              height="82"
              rx="10"
              fill="var(--paper)"
              stroke={isRejected ? "var(--fig-red)" : isShipped ? "var(--fig-green)" : "var(--rule)"}
              strokeWidth="1.5"
            />
            <text
              x="132"
              y="26"
              textAnchor="middle"
              fill="var(--ink-2)"
              fontSize="10.5"
              fontFamily="var(--font-mono, monospace)"
            >
              {current.actor === "gate" ? "LEAD DISPOSITION LEDGER" : "REVIEWER VERDICT"}
            </text>
            <foreignObject x="12" y="34" width="240" height="44">
              <div
                style={{
                  color: "var(--ink)",
                  fontSize: "12px",
                  lineHeight: "1.35",
                  textAlign: "center",
                  fontFamily: "var(--font-mono, monospace)",
                }}
              >
                {current.reviewerNote}
              </div>
            </foreignObject>
          </g>

          {/* Turn 20 Stamp Overlay */}
          {isRejected && (
            <g transform="translate(242, 88)" className="rlh-stamp-pop">
              <rect
                width="156"
                height="30"
                rx="6"
                fill="var(--fig-red-wash)"
                stroke="var(--fig-red)"
                strokeWidth="2"
              />
              <text
                x="78"
                y="20"
                textAnchor="middle"
                fill="var(--fig-red-deep)"
                fontSize="12.5"
                fontWeight="800"
                fontFamily="var(--font-mono, monospace)"
              >
                REJECTED · TURN 20
              </text>
            </g>
          )}

          {/* Bounded Ship Stamp Overlay */}
          {isShipped && (
            <g transform="translate(242, 88)" className="rlh-stamp-pop">
              <rect
                width="156"
                height="30"
                rx="6"
                fill="var(--fig-green-wash)"
                stroke="var(--fig-green)"
                strokeWidth="2"
              />
              <text
                x="78"
                y="20"
                textAnchor="middle"
                fill="var(--fig-green-deep)"
                fontSize="12.5"
                fontWeight="800"
                fontFamily="var(--font-mono, monospace)"
              >
                SHIPPED · TURN 2 ✓
              </text>
            </g>
          )}

          {/* Reset loop indicator at Turn 20 */}
          <text
            x="320"
            y="309"
            textAnchor="middle"
            fill={isRejected ? "var(--fig-red-soft)" : isShipped ? "var(--fig-green-soft)" : "var(--ink-3)"}
            fontSize="11.5"
            fontFamily="var(--font-mono, monospace)"
          >
            {isRejected
              ? "↺ Back to Turn 1 (0 blockers, 100% exhaustion)"
              : isShipped
              ? "✓ Noncritical nit waived on record · release unblocked"
              : "Click Step or Turn 20 to inspect the spiral"}
          </text>
        </svg>
      </div>

      <div className="rlh-caption">
        <span>
          Illustrative loop simulation: when every nit blocks merge, Turn 20 feels like Turn 1.
        </span>
        <div className="rlh-dots" aria-label="Animation steps">
          {beats.map((b, idx) => (
            <button
              key={b.turn}
              type="button"
              className="rlh-dot"
              aria-label={`Show Turn ${b.turn}`}
              aria-current={idx === safeIndex ? "step" : undefined}
              onClick={() => {
                setIsPlaying(false);
                setBeatIndex(idx);
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default ReviewLoopHook;
