"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";

/** A video that asks nothing of its host until the reader presses play. */
export function VideoFacade({ src, title }: { src: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => { if (playing) frame.current?.focus(); }, [playing]);

  if (playing) {
    const url = new URL(src);
    url.searchParams.set("autoplay", "1");
    return (
      <iframe
        ref={frame}
        src={url.href}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    );
  }
  return (
    <button type="button" className="video-facade" aria-label={`Play video: ${title}`} onClick={() => setPlaying(true)}>
      <span className="video-facade-play" aria-hidden="true"><Icon name="play" /></span>
      <span className="video-facade-text"><b>{title}</b><small>Plays from YouTube. Nothing loads from there until you press play.</small></span>
    </button>
  );
}
