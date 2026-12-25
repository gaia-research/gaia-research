"use client";

import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** A looping GIF that can be paused, and that rests on its poster under reduced motion. */
export function TiredBossMeme() {
  // Plays by itself unless the reader asks for less motion; their own press wins.
  const reducedMotion = useReducedMotion();
  const [choice, setChoice] = useState<boolean | null>(null);
  const isPlaying = choice ?? !reducedMotion;

  return (
    <figure className="pa-meme">
      <img
        src={isPlaying ? "/assets/im-tired-boss-jaden-gpu.gif" : "/assets/im-tired-boss-jaden-gpu-poster.webp"}
        width={270}
        height={480}
        alt='Jaden Williams sweating as an overworked GPU saying "I&#39;m tired, boss."'
      />
      <figcaption>
        <span>
          Your lead agent&apos;s GPU entering Turn 20 (
          <a href="https://www.youtube.com/shorts/mfCn1O1zZHI" target="_blank" rel="noreferrer">
            Jaden Williams
          </a>
          ).
        </span>
        <button type="button" onClick={() => setChoice(!isPlaying)}>
          {isPlaying ? "Pause GIF" : "Play GIF"}
        </button>
      </figcaption>
    </figure>
  );
}
