"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import "./recording.css";

type Props = { src: string; alt: string; width: number; height: number };

/**
 * A looping GIF with a way to stop it. Paused, it is a canvas holding the first
 * frame. It starts paused for readers who ask for less motion.
 */
export function Recording({ src, alt, width, height }: Props) {
  const image = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [choice, setChoice] = useState<"play" | "pause">();
  const reduced = useReducedMotion();
  const paused = loaded && (choice ? choice === "pause" : reduced);

  // The picture may have arrived before this component was listening.
  useEffect(() => { if (image.current?.complete && image.current.naturalWidth) setLoaded(true); }, []);
  useEffect(() => {
    if (paused && image.current) canvas.current?.getContext("2d")?.drawImage(image.current, 0, 0, width, height);
  }, [paused, width, height]);

  return (
    <div className="recording">
      <img ref={image} src={src} alt={alt} width={width} height={height} hidden={paused} onLoad={() => setLoaded(true)} />
      <canvas ref={canvas} width={width} height={height} role="img" aria-label={alt} hidden={!paused} />
      <button type="button" aria-label={paused ? "Play the recording" : "Pause the recording"} onClick={() => setChoice(paused ? "play" : "pause")}>
        {paused ? <Icon name="play" /> : <svg className="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" /></svg>}
        {paused ? "Play" : "Pause"}
      </button>
    </div>
  );
}
