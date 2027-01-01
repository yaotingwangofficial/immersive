"use client";

import { useRef, useState } from "react";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const videoUrl = "https://commons.wikimedia.org/wiki/Special:FilePath/Esino_Lario_360.webm";

export function ImmersiveHero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  function toggleSound() {
    const video = videoRef.current;
    if (!video) return;

    const nextMuted = !muted;
    video.muted = nextMuted;
    setMuted(nextMuted);

    if (!nextMuted) {
      void video.play().catch(() => setMuted(true));
    }
  }

  return (
    <section className="immersive-hero" aria-label="OmniMerse immersive audiovisual research">
      <video
        ref={videoRef}
        className="immersive-hero-video"
        src={videoUrl}
        autoPlay
        muted={muted}
        loop
        playsInline
        preload="metadata"
        poster={`${basePath}/visuals/hero-world.svg`}
        aria-hidden="true"
      />

      <div className="immersive-hero-overlay" />

      <div className="immersive-hero-content page-shell">
        <p className="immersive-hero-kicker">FUDAN CVL · RESEARCH SERIES</p>
        <h1>Creating immersive<br />audiovisual worlds.</h1>
        <p className="immersive-hero-description">
          Research at the intersection of sound, vision, and space.
        </p>
        <div className="immersive-hero-actions">
          <a className="immersive-button immersive-button-primary" href="#projects">
            Explore research <span aria-hidden="true">↗</span>
          </a>
          <a className="immersive-button immersive-button-secondary" href="#about">
            Discover the series <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>

      <div className="immersive-hero-meta">
        <p className="immersive-hero-attribution">
          Temporary 360° footage: <a href="https://commons.wikimedia.org/wiki/File:Esino_Lario_360.webm" target="_blank" rel="noreferrer">Esino Lario</a> by Jan Ainali · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>
        </p>
        <button
          className="immersive-sound-toggle"
          type="button"
          onClick={toggleSound}
          aria-pressed={!muted}
          aria-label={muted ? "Turn ambient sound on" : "Mute ambient sound"}
        >
          <span aria-hidden="true">{muted ? "◖" : "◗"}</span>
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
