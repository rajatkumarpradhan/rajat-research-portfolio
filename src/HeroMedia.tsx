import React, {useEffect, useRef, useState} from 'react';
import heroMp4 from './photos/tech-hero.mp4';
import heroWebm from './photos/tech-hero.webm';
import heroMobile from './photos/tech-hero-mobile.mp4';
import posterJpg from './photos/tech-hero-poster.jpg';
import posterWebp from './photos/tech-hero-poster.webp';

type NetworkInfo = {saveData?: boolean; effectiveType?: string; downlink?: number};

function connectionPrefersPoster() {
  const connection = (navigator as Navigator & {connection?: NetworkInfo}).connection;
  if (!connection) return false;
  if (connection.saveData) return true;
  if (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') return true;
  if (typeof connection.downlink === 'number' && connection.downlink > 0 && connection.downlink < 1.2) return true;
  return false;
}

export function HeroMedia({motion}: {motion: boolean}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [enableVideo, setEnableVideo] = useState(false);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.matchMedia('(max-width: 750px)').matches;
    setMobile(small);
    if (!motion || reduced || connectionPrefersPoster()) {
      setEnableVideo(false);
      return;
    }
    const start = () => setEnableVideo(true);
    const idle = window.requestIdleCallback?.bind(window);
    const id = idle ? idle(start, {timeout: 900}) : window.setTimeout(start, 280);
    return () => {
      if (idle && window.cancelIdleCallback) window.cancelIdleCallback(id as number);
      else window.clearTimeout(id as number);
    };
  }, [motion]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !enableVideo || !motion) return;
    video.play().catch(() => undefined);
  }, [enableVideo, motion]);

  return (
    <div className="hero-media">
      <picture>
        <source srcSet={posterWebp} type="image/webp" />
        <img className="hero-poster" src={posterJpg} alt="" />
      </picture>
      {enableVideo && (
        <video
          ref={videoRef}
          className="hero-video"
          poster={posterJpg}
          muted
          loop
          playsInline
          autoPlay={motion}
          preload="metadata"
          aria-hidden="true"
        >
          {!mobile && <source src={heroWebm} type="video/webm" />}
          <source src={mobile ? heroMobile : heroMp4} type="video/mp4" />
        </video>
      )}
    </div>
  );
}

export function BeachFilm({motion, src, poster}: {motion: boolean; src: string; poster: string}) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReady(true);
          observer.disconnect();
        }
      },
      {rootMargin: '240px'}
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="code-wave-film" ref={host} aria-hidden="true">
      {ready && motion ? (
        <video src={src} poster={poster} autoPlay={motion} muted loop playsInline preload="none" />
      ) : (
        <img src={poster} alt="" />
      )}
    </div>
  );
}
