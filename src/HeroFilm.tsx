import React, {useEffect, useRef, useState} from 'react';

type FilmSources = {mp4: string; webm?: string};

function connectionHint() {
  const nav = navigator as Navigator & {connection?: {saveData?: boolean; effectiveType?: string}};
  return nav.connection;
}

export function HeroFilm({motion}: {motion: boolean}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [sources, setSources] = useState<FilmSources | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const conn = connectionHint();
    const saveData = Boolean(conn?.saveData);
    const slow = conn?.effectiveType === 'slow-2g' || conn?.effectiveType === '2g';
    const small = window.matchMedia('(max-width: 750px)').matches;
    if (!motion || reduced || saveData || slow) {
      setSources(null);
      return;
    }
    setSources(small ? {mp4: '/media/hero-tech-sm.mp4'} : {mp4: '/media/hero-tech.mp4', webm: '/media/hero-tech.webm'});
  }, [motion]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !sources) return;
    const play = () => {
      video.play().catch(() => undefined);
    };
    play();
    const onVis = () => {
      if (document.hidden) video.pause();
      else play();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [sources]);

  return (
    <div className="hero-film">
      <img className="hero-poster" src="/media/hero-tech-poster.jpg" alt="" />
      {sources && (
        <video
          ref={videoRef}
          className="hero-video"
          poster="/media/hero-tech-poster.jpg"
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
        >
          {sources.webm && <source src={sources.webm} type="video/webm" />}
          <source src={sources.mp4} type="video/mp4" />
        </video>
      )}
    </div>
  );
}

export function LazyLoopVideo({
  src,
  poster,
  motion,
  className,
}: {
  src: string;
  poster: string;
  motion: boolean;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      entries => entries.forEach(entry => setVisible(entry.isIntersecting)),
      {rootMargin: '120px'},
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (visible && motion) el.play().catch(() => undefined);
    else el.pause();
  }, [visible, motion]);

  return (
    <div ref={wrap} className={className}>
      <video ref={video} src={src} poster={poster} muted loop playsInline preload="none" />
    </div>
  );
}
