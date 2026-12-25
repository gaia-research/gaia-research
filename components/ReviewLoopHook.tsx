"use client";

import { useEffect, useId, useState } from "react";
import { onTabKeys } from "@/lib/tab-keys";
import "./review-loop.css";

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

const MODES: { id: ModeId; label: string }[] = [
  { id: "unbounded", label: "Unbounded Loop (Turn 20 Sadness)" },
  { id: "bounded", label: "Bounded + Waiver (Ships at Turn 2)" },
];

const BEAT_MS = 2400;

const CHECK = "M0.6 4 l3 3.2 5.6 -7";

/** A small mark drawn in the stage, in place of a typed one. */
function Mark({ d, x, y, color, weight = 1.3 }: { d: string; x: number; y: number; color: string; weight?: number }) {
  return (
    <path
      d={d}
      transform={`translate(${x} ${y})`}
      fill="none"
      stroke={color}
      strokeWidth={weight}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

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
  // The colour of the outcome, for lines and for lettering.
  const outcome = isRejected ? "var(--fig-red)" : isShipped ? "var(--fig-green)" : "var(--fig-amber)";
  const outcomeInk = isRejected ? "var(--tx-red)" : isShipped ? "var(--tx-green)" : undefined;
  const animateLoop = isPlaying && !reducedMotion;

  return (
    <section
      className="rlh-root"
      aria-labelledby={headingId}
      data-mode={mode}
      data-mood={current.leadMood}
      data-animate={animateLoop ? "true" : "false"}
    >
      <div className="rlh-head">
        <div className="rlh-title-wrap">
          <span className="rlh-kicker">Interactive Loop Sim · JS State Machine</span>
          <h2 id={headingId} className="rlh-title">
            The Turn-20 Rejection Spiral vs. Bounded Waiver
          </h2>
        </div>
        <div className="rlh-controls">
          <button type="button" className="rlh-btn" onClick={() => setIsPlaying((p) => !p)}>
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

      <div
        className="rlh-tabs"
        role="tablist"
        aria-label="Review loop mode"
        onKeyDown={(e) => onTabKeys(e, (i) => switchMode(MODES[i].id))}
      >
        {MODES.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`${headingId}-${id}`}
            aria-selected={mode === id}
            aria-controls={`${headingId}-panel`}
            tabIndex={mode === id ? 0 : -1}
            className="rlh-tab"
            onClick={() => switchMode(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`${headingId}-panel`} aria-labelledby={`${headingId}-${mode}`}>
        <div className="rlh-hud">
          <div className="rlh-pill">
            <span className="rlh-pill-k">Turn</span>
            <span className="rlh-pill-v">{mode === "unbounded" ? `${current.turn} / 20` : `${current.turn} / 3 max`}</span>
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

            role="img"
            aria-label={`Turn ${current.turn}: ${current.packetLabel}. ${current.reviewerNote}`}
            className="rlh-svg"
          >
            {/* Top PR -> Review arrow */}
            <path
              d="M 165 110 C 250 56, 390 56, 475 110"
              fill="none"
              stroke={isShipped ? "var(--fig-green)" : "var(--blue)"}
              strokeWidth="2.5"
              className="rlh-arc-flow rlh-sent"
            />
            <polygon className="rlh-sent-tip" points="477,112 465,109 472,100" fill={isShipped ? "var(--fig-green)" : "var(--blue)"} />

            {/* Bottom Reset / Return arrow */}
            <path
              d="M 475 215 C 390 272, 250 272, 165 215"
              fill="none"
              stroke={outcome}
              strokeWidth={isRejected ? "3" : "2"}
              className="rlh-arc-flow rlh-returned"
            />
            <polygon className="rlh-returned-tip" points="163,213 175,216 168,225" fill={outcome} />

            {/* Center Packet Badge */}
            <g transform="translate(190, 26)" className="rlh-packet">
              <rect
                width="260"
                height="34"
                rx="17"
                fill={isRejected ? "var(--pink-wash)" : isShipped ? "var(--fig-green-wash)" : "var(--paper)"}
                stroke={outcome}
                strokeWidth="1.5"
              />
              <text x="130" y="22" textAnchor="middle" fill={outcomeInk ?? "var(--tx-amber)"} fontSize="12" fontWeight="700">
                {current.packetLabel}
              </text>
            </g>

            {/* Left Character: Lead Agent */}
            <g
              transform={isRejected ? "translate(40, 118)" : "translate(40, 108)"}
              className={isRejected ? "rlh-lead" : "rlh-lead rlh-lead-bob"}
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
              <text x="63" y="102" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="700">
                Lead Agent
              </text>
            </g>

            {/* Lead speech bubble */}
            <g transform="translate(22, 266)" className="rlh-speech">
              <rect width="236" height="44" rx="8" fill="var(--paper)" stroke="var(--ink-3)" strokeWidth="1.2" />
              <text x="12" y="26" fill={outcomeInk ?? "var(--ink)"} fontSize="11.5">
                {current.leadSpeech}
              </text>
            </g>

            {/* Right Character: Strict Reviewer */}
            <g transform="translate(474, 108)" className="rlh-reviewer">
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
              <text x="63" y="102" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="700">
                Reviewer
              </text>
            </g>

            {/* Center Note / Stamp */}
            <g transform="translate(188, 126)" className="rlh-verdict">
              <rect
                width="264"
                height="82"
                rx="10"
                fill="var(--paper)"
                stroke={isRejected || isShipped ? outcome : "var(--ink-3)"}
                strokeWidth="1.5"
              />
              <text x="132" y="26" textAnchor="middle" fill="var(--ink-2)" fontSize="10.8">
                {current.actor === "gate" ? "LEAD DISPOSITION LEDGER" : "REVIEWER VERDICT"}
              </text>
              <foreignObject x="12" y="34" width="240" height="44">
                <div className="rlh-note">{current.reviewerNote}</div>
              </foreignObject>
            </g>

            {/* Turn 20 Stamp Overlay */}
            {isRejected && (
              <g transform="translate(242, 88)" className="rlh-stamp">
                <rect width="156" height="30" rx="6" fill="var(--fig-red-wash)" stroke="var(--fig-red)" strokeWidth="2" />
                <text x="78" y="20" textAnchor="middle" fill="var(--fig-red-deep)" fontSize="12.5" fontWeight="800">
                  REJECTED · TURN 20
                </text>
              </g>
            )}

            {/* Bounded Ship Stamp Overlay */}
            {isShipped && (
              <g transform="translate(242, 88)" className="rlh-stamp">
                <rect width="156" height="30" rx="6" fill="var(--fig-green-wash)" stroke="var(--fig-green)" strokeWidth="2" />
                <text x="70.7" y="20" textAnchor="middle" fill="var(--tx-green)" fontSize="12.5" fontWeight="800">
                  SHIPPED · TURN 2
                </text>
                <Mark d={CHECK} x={127} y={11.6} color="var(--tx-green)" weight={2} />
              </g>
            )}

            {/* How the loop ended, beside the reply */}
            <g className="rlh-outcome" fill={outcomeInk ?? "var(--ink-2)"}>
              {isRejected && <Mark d="M0.6 0.8 v3.4 h3.4 M1.2 4 a4.2 4.2 0 1 1 -0.2 3" x={322} y={282.6} color="var(--tx-red)" />}
              {isShipped && <Mark d={CHECK} x={304} y={284} color="var(--tx-green)" />}
              <text x={isRejected || isShipped ? 447 : 440} y="292" textAnchor="middle" fontSize="11.5">
                {isRejected
                  ? "Back to Turn 1 (0 blockers, 100% exhaustion)"
                  : isShipped
                    ? "Noncritical nit waived on record · release unblocked"
                    : "Click Step or Turn 20 to inspect the spiral"}
              </text>
            </g>
          </svg>
        </div>
      </div>

      <div className="rlh-caption">
        <span>Illustrative loop simulation: when every nit blocks merge, Turn 20 feels like Turn 1.</span>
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
