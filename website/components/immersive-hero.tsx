"use client";

import { usePanorama, type Clip } from "./use-panorama";
import { useRef, useState } from "react";
import { media, paper } from "@/lib/resources";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function ImmersiveHero({ clips }: { clips: Clip[] }) {
  const [index, setIndex] = useState(() => Math.max(0, clips.findIndex(clip => clip.file === "seaside")));
  const clip = clips[index];
  const failures = useRef(0);
  const touchToggle = useRef(-Infinity);
  const { videoRef, canvas, surface, interactive, exploring, setExploring, resetView,
    muted, mode, toggleSound, videoMuted } = usePanorama(clip, clips[(index + 1) % clips.length].file);

  function toggleView() {
    if (exploring) resetView();
    else {
      setExploring(true);
      canvas.current?.focus({ preventScroll: true });
    }
  }

  function advance() {
    setIndex(current => (current + 1) % clips.length);
  }

  return (
    <section className="immersive-hero" data-exploring={exploring} aria-label="OmniMerse immersive audiovisual research">
      <video
        ref={videoRef}
        className="immersive-hero-video"
        crossOrigin="anonymous"
        src={media + "/" + clip.file + ".mp4"}
        autoPlay
        muted={videoMuted}
        onEnded={advance}
        onPlaying={() => { failures.current = 0; }}
        onError={() => {
          if (++failures.current < clips.length) advance();
        }}
        playsInline
        preload="metadata"
        poster={`${basePath}/visuals/hero-world.svg`}
        aria-hidden="true"
      />

      {surface}
      <div className="immersive-hero-overlay" />

      <div className="immersive-hero-content page-shell">
        <p className="immersive-hero-kicker">FUDAN CVL</p>
        <h1>OmniMerse</h1>
        <p className="immersive-hero-description">
          Immersive Audio-Video Generation from Text
        </p>
        <div className="immersive-hero-actions">
          <a className="immersive-button immersive-button-primary" href={paper}>
            Read the paper <span aria-hidden="true">↗</span>
          </a>
          <a className="immersive-button immersive-button-secondary" href="#examples">
            Watch examples <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>

      {interactive && (
        <button className="panorama-control" type="button"
          onPointerUp={e => {
            // A touch drag can suppress the next synthetic click on mobile.
            if (e.pointerType !== "touch" || !e.isPrimary) return;
            const target = document.elementFromPoint(e.clientX, e.clientY);
            if (!e.currentTarget.contains(target)) return;
            touchToggle.current = e.timeStamp;
            toggleView();
          }}
          onClick={e => {
            if (e.detail === 0 || e.timeStamp - touchToggle.current > 500) toggleView();
          }}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 17C4 16 1 14 1 11s5-6 11-6 11 3 11 6-3 5-8 6M6 13l4 4-4 3" />
          </svg>
          {exploring ? "Reset view" : "Drag to explore 360°"}
        </button>
      )}
      <div className="immersive-hero-meta">
        <p className="immersive-hero-attribution">
          {clip.title} · {muted ? "Spatial audio" : mode === "fixed" ? "Fixed binaural audio" :
            mode === "loading" ? "Loading spatial audio…" : "Spatial audio · Headphones recommended"}
        </p>
        <button
          className="immersive-sound-toggle"
          type="button"
          onClick={toggleSound}
          aria-pressed={!muted}
          aria-label={muted ? "Turn spatial audio on" : "Mute audio"}
        >
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9h4l5-4v14l-5-4H3z" />
            <path d={muted ? "M16 10l5 5m0-5-5 5" : "M16 8q4 4 0 8m3-11q7 7 0 14"} />
          </svg>
          {muted ? "Sound off" : "Sound on"}
        </button>
      </div>

      <a className="immersive-scroll-cue" href="#about">
        <span>SCROLL TO EXPLORE</span>
        <span aria-hidden="true">↓</span>
      </a>
    </section>
  );
}
