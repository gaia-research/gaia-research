"use client";

import React, { useEffect, useState } from "react";

export function TiredBossMeme() {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = (matches: boolean) => {
      setReducedMotion(matches);
      if (matches) {
        setIsPlaying(false);
      }
    };
    sync(mq.matches);
    const onChange = (e: MediaQueryListEvent) => sync(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const showAnimated = isPlaying && !reducedMotion;

  return (
    <figure
      className="blog-post-figure"
      style={{
        maxWidth: "360px",
        margin: "18px auto 32px",
        padding: "12px",
        borderRadius: "12px",
        border: "1px solid var(--paper-under)",
        background: "var(--paper)",
      }}
    >
      <div
        style={{
          position: "relative",
          borderRadius: "8px",
          overflow: "hidden",
          background: "var(--paper)",
        }}
      >
        <img
          src={
            showAnimated
              ? "/assets/im-tired-boss-jaden-gpu.gif"
              : "/assets/im-tired-boss-jaden-gpu-poster.webp"
          }
          width={270}
          height={480}
          alt='Jaden Williams sweating as an overworked GPU saying "I&#39;m tired, boss."'
          style={{
            width: "100%",
            height: "auto",
            display: "block",
            borderRadius: "8px",
          }}
        />
      </div>
      <figcaption
        style={{
          marginTop: "10px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
          fontSize: "0.84rem",
          color: "var(--ink-2)",
        }}
      >
        <span>
          Your lead agent&apos;s GPU entering Turn 20 (
          <a
            href="https://www.youtube.com/shorts/mfCn1O1zZHI"
            target="_blank"
            rel="noreferrer"
          >
            Jaden Williams
          </a>
          ).
        </span>
        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          style={{
            minHeight: "30px",
            padding: "4px 10px",
            borderRadius: "999px",
            border: "1px solid var(--rule)",
            background: "var(--paper)",
            color: "var(--ink)",
            fontFamily: "var(--font-mono, monospace)",
            fontSize: "0.72rem",
            cursor: "pointer",
          }}
        >
          {showAnimated ? "Pause GIF" : "Play GIF"}
        </button>
      </figcaption>
    </figure>
  );
}

export default TiredBossMeme;
