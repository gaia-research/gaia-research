"use client";

import { useEffect, useState } from "react";

/** A looping GIF that can be paused, and that rests on its poster under reduced motion. */
export function TiredBossMeme() {
  const [isPlaying, setIsPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) setIsPlaying(false);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const showAnimated = isPlaying && !reducedMotion;

  return (
    <figure className="pa-meme">
      <img
        src={showAnimated ? "/assets/im-tired-boss-jaden-gpu.gif" : "/assets/im-tired-boss-jaden-gpu-poster.webp"}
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
        <button type="button" onClick={() => setIsPlaying((p) => !p)}>
          {showAnimated ? "Pause GIF" : "Play GIF"}
        </button>
      </figcaption>
    </figure>
  );
}
