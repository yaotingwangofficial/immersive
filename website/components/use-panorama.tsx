"use client";

import { spatialPlayer, type AudioMode } from "@/lib/spatial-audio";
import { panorama } from "@/lib/panorama";
import { useEffect, useRef, useState } from "react";

export type Clip = { file: string; title: string; heading: number };

export function usePanorama(clip: Clip, next?: string) {
  const hero = next !== undefined;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [started, setStarted] = useState(hero);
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

  const [exploring, setExploring] = useState(false);
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    if (!started) return;
    const surface = canvas.current!;
    const video = videoRef.current!;
    function init() {
      camera.current = panorama(surface, video, orient, hero ? 0.52 : 0);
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
  }, [started, hero]);

  useEffect(() => {
    camera.current?.setHeading(clip.heading);
  }, [clip.heading, interactive]);

  useEffect(() => {
    if (!muted && audio.current) {
      void audio.current.play(clip.file, next);
    }
  }, [clip.file, next, muted, hero]);

  function resetView() {
    camera.current?.reset();
    setExploring(false);
  }

  // Claim playback in the user gesture, before starting an asynchronous FOA fetch.
  function claim() {
    document.dispatchEvent(new CustomEvent("omnimerse:play", { detail: videoRef.current }));
  }

  useEffect(() => {
    const video = videoRef.current!;
    function yieldPlayback(event: Event) {
      if ((event as CustomEvent).detail === video) return;
      if (!hero) video.pause();
      video.muted = true;
      audio.current?.dispose();
      audio.current = null;
      setMuted(true);
    }
    document.addEventListener("omnimerse:play", yieldPlayback);
    return () => document.removeEventListener("omnimerse:play", yieldPlayback);
  }, [hero]);

  function play(withSound: boolean) {
    const video = videoRef.current!;
    claim();
    setStarted(true);
    if (withSound && muted) {
      try {
        audio.current ??= spatialPlayer(video, setMode);
        audio.current.orient(view.current.yaw, view.current.pitch);
      } catch {
        setMode("fixed");
      }
      video.muted = false;
      setMuted(false);
    }
    void video.play().catch(error => {
      if (error.name === "AbortError") return;
      audio.current?.mute();
      setMuted(true);
    });
  }

  function toggleSound() {
    if (muted) return play(true);
    audio.current?.mute();
    videoRef.current!.muted = true;
    setMuted(true);
  }

  const surface = (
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
  );

  return {
    videoRef, canvas, surface, interactive, exploring, setExploring, resetView,
    started, play, muted, mode, toggleSound, videoMuted: muted || mode === "spatial"
  };
}
