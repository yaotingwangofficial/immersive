"use client";

import { spatialPlayer, type AudioMode } from "@/lib/spatial-audio";
import { panorama } from "@/lib/panorama";
import { useEffect, useRef, useState } from "react";
import { media, paper } from "@/lib/resources";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type Clip = { file: string; title: string; heading: number };

export function ImmersiveHero({ clips }: { clips: Clip[] }) {
  const [index, setIndex] = useState(() => Math.max(0, clips.findIndex(clip => clip.file === "seaside")));
  const clip = clips[index];
  const failures = useRef(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [mode, setMode] = useState<AudioMode>("spatial");
  const audio = useRef<ReturnType<typeof spatialPlayer> | null>(null);
  const view = useRef({ yaw: 0, pitch: 0 });

  function orient(yaw: number, pitch: number) {
    view.current = { yaw, pitch };
    audio.current?.orient(yaw, pitch);
  }

  const canvas = useRef<HTMLCanvasElement>(null);
  const camera = useRef<ReturnType<typeof panorama>>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const touchToggle = useRef(-Infinity);
  const [exploring, setExploring] = useState(false);
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    const surface = canvas.current!;
    const video = videoRef.current!;
    function init() {
      camera.current = panorama(surface, video, orient);
      setInteractive(!!camera.current);
    }
    function lost(event: Event) {
      event.preventDefault();
      camera.current?.dispose();
      camera.current = null;
      orient(0, 0);
      setExploring(false);
      setInteractive(false);
    }
    init();
    surface.addEventListener("webglcontextlost", lost);
    surface.addEventListener("webglcontextrestored", init);
    return () => {
      audio.current?.dispose();
      audio.current = null;
      surface.removeEventListener("webglcontextlost", lost);
      surface.removeEventListener("webglcontextrestored", init);
      camera.current?.dispose();
    };
  }, []);

  useEffect(() => {
    camera.current?.setHeading(clip.heading);
  }, [clip.heading, interactive]);

  useEffect(() => {
    if (!muted && audio.current) {
      void audio.current.play(clip.file, clips[(index + 1) % clips.length].file);
    }
  }, [index, clip.file, clips, muted]);

  function resetView() {
    camera.current?.reset();
    setExploring(false);
  }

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

  function toggleSound() {
    const video = videoRef.current;
    if (!video) return;

    if (!muted) {
      audio.current?.mute();
      video.muted = true;
      setMuted(true);
      return;
    }
    try {
      audio.current ??= spatialPlayer(video, setMode);
      audio.current.orient(view.current.yaw, view.current.pitch);
    } catch {
      setMode("fixed");
      video.muted = false;
    }
    video.muted = false;
    setMuted(false);
    void video.play().catch(() => {
      audio.current?.mute();
      setMuted(true);
    });
  }

  return (
    <section className="immersive-hero" data-exploring={exploring} aria-label="OmniMerse immersive audiovisual research">
      <video
        ref={videoRef}
        className="immersive-hero-video"
        crossOrigin="anonymous"
        src={media + "/" + clip.file + ".mp4"}
        autoPlay
        muted={muted || mode === "spatial"}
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

      <canvas
        className="panorama"
        ref={canvas}
        tabIndex={interactive ? 0 : -1}
        aria-label="360° video. Drag or use the arrow keys to look around. Press Escape to reset."
        onPointerDown={e => {
          if (e.button !== 0 || !e.isPrimary) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
        }}
        onPointerMove={e => {
          const start = drag.current;
          if (!start || start.id !== e.pointerId) return;
          const dx = e.clientX - start.x;
          const dy = e.clientY - start.y;
          if (!exploring && Math.hypot(dx, dy) < 4) return;
          setExploring(true);
          camera.current?.turn(dx, dy);
          start.x = e.clientX;
          start.y = e.clientY;
        }}
        onLostPointerCapture={() => { drag.current = null; }}
        onDoubleClick={resetView}
        onKeyDown={e => {
          if (e.key === "Escape" || e.key === "Home") return resetView();
          const dx = e.key === "ArrowLeft" ? 48 : e.key === "ArrowRight" ? -48 : 0;
          const dy = e.key === "ArrowUp" ? 48 : e.key === "ArrowDown" ? -48 : 0;
          if (dx || dy) {
            e.preventDefault();
            setExploring(true);
            camera.current?.turn(dx, dy);
          }
        }}
      />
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
