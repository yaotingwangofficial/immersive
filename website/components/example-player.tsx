"use client";

import { useRef, useState } from "react";
import { media } from "@/lib/resources";
import { usePanorama, type Clip } from "./use-panorama";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

function Icon({ path }: { path: string }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );
}

export function ExamplePlayer({ clip }: { clip: Clip }) {
  const { videoRef, surface, interactive, resetView, started, play, muted, mode, toggleSound, videoMuted } = usePanorama(clip);
  const preferSound = useRef(true);
  const [paused, setPaused] = useState(true);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [failed, setFailed] = useState(false);

  async function fullscreen(container: HTMLElement) {
    if (expanded) return setExpanded(false);
    if (document.fullscreenElement) return document.exitFullscreen();
    try {
      await container.requestFullscreen();
    } catch {
      // Mobile browsers may only allow native fullscreen on the video itself.
      setExpanded(true);
    }
  }

  const status = paused ? "Paused" : muted ? "Muted" : mode === "loading" ? "Loading spatial audio…"
    : mode === "fixed" ? "Fixed binaural audio" : "Spatial audio";

  return (
    <div className="example-player" role="group" aria-label={clip.title} data-expanded={expanded}
      onKeyDown={e => { if (e.key === "Escape") setExpanded(false); }}>
      <video ref={videoRef} crossOrigin="anonymous" playsInline preload="none" muted={videoMuted}
        poster={base + "/posters/" + clip.file + ".jpg"} src={media + "/" + clip.file + ".mp4"}
        onPlay={() => setPaused(false)} onPause={() => setPaused(true)}
        onError={() => setFailed(true)}
        onDurationChange={e => setDuration(e.currentTarget.duration)}
        onTimeUpdate={e => setTime(e.currentTarget.currentTime)} />
      {surface}
      <span className="scene-status">{failed ? "Video unavailable" : started ? status : "360°"}</span>
      {!started || failed ? (
        <button type="button" className="scene-start" aria-label={"Play " + clip.title}
          onClick={() => {
            if (failed) videoRef.current!.load();
            setFailed(false);
            play(true);
          }}>
          <Icon path="M8 5l11 7-11 7Z" />
        </button>
      ) : (
        <div className="scene-controls">
          <button type="button" aria-label={paused ? "Play" : "Pause"}
            onClick={() => paused ? play(preferSound.current) : videoRef.current!.pause()}>
            <Icon path={paused ? "M7 4l12 8-12 8Z" : "M8 5v14m8-14v14"} />
          </button>
          <input type="range" aria-label="Seek" min={0} max={duration || 1} step={0.01} value={time}
            onChange={e => { videoRef.current!.currentTime = e.currentTarget.valueAsNumber; }} />
          <button type="button" aria-label={muted ? "Enable spatial audio" : "Mute"}
            onClick={() => { preferSound.current = muted; toggleSound(); }}>
            <Icon path={"M3 9h4l5-4v14l-5-4H3z " + (muted ? "M16 10l5 5m0-5-5 5" : "M16 8q4 4 0 8m3-11q7 7 0 14")} />
          </button>
          {interactive && <button type="button" aria-label="Reset view" title="Reset view" onClick={resetView}>
            <Icon path="M3 5v6h6M3 11a9 9 0 1 1 2 7" />
          </button>}
          <button type="button" aria-label="Toggle fullscreen"
            onClick={e => void fullscreen(e.currentTarget.closest(".example-player")!)}>
            <Icon path="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5" />
          </button>
        </div>
      )}
    </div>
  );
}
