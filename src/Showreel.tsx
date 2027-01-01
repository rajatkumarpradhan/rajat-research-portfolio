import React, {useEffect, useRef, useState} from 'react';

function connectionHint() {
  const nav = navigator as Navigator & {connection?: {saveData?: boolean; effectiveType?: string}};
  return nav.connection;
}

export function Showreel({motion}: {motion: boolean}) {
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [mode, setMode] = useState<'poster' | 'mobile' | 'scrub'>('poster');
  const [ready, setReady] = useState(false);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const conn = connectionHint();
    const saveData = Boolean(conn?.saveData);
    const slow = conn?.effectiveType === 'slow-2g' || conn?.effectiveType === '2g';
    const small = window.matchMedia('(max-width: 750px)').matches;
    if (!motion || reduced || saveData || slow) {
      setMode('poster');
      return;
    }
    setMode(small ? 'mobile' : 'scrub');
  }, [motion]);

  useEffect(() => {
    const host = section.current;
    if (!host || mode === 'poster') return;
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      {rootMargin: '240px'},
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, [mode]);

  useEffect(() => {
    const el = video.current;
    if (!el || mode === 'poster' || !near) return;
    const onReady = () => setReady(true);
    el.addEventListener('loadeddata', onReady);
    if (el.readyState >= 2) setReady(true);
    return () => el.removeEventListener('loadeddata', onReady);
  }, [mode, near]);

  useEffect(() => {
    if (mode !== 'mobile') return;
    const el = video.current;
    const host = section.current;
    if (!el || !host) return;
    const observer = new IntersectionObserver(
      entries => {
        const visible = entries.some(entry => entry.isIntersecting);
        if (visible) el.play().catch(() => undefined);
        else el.pause();
      },
      {rootMargin: '80px'},
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, [mode, near]);

  useEffect(() => {
    if (mode !== 'scrub' || !near) return;
    const host = section.current;
    const el = video.current;
    if (!host || !el) return;
    let raf = 0;
    const update = () => {
      const rect = host.getBoundingClientRect();
      const travel = Math.max(1, host.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / travel));
      if (el.duration && Number.isFinite(el.duration)) {
        const next = progress * Math.max(0, el.duration - 0.05);
        if (Math.abs(el.currentTime - next) > 0.04) el.currentTime = next;
      }
      host.style.setProperty('--reel-progress', progress.toFixed(3));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [mode, near, ready]);

  return (
    <section id="film" ref={section} className={`showreel showreel-${mode}`} aria-label="Scroll-driven fiber showreel">
      <div className="showreel-pin">
        <img className="showreel-poster" src="/media/showreel-poster.jpg" alt="" />
        {mode !== 'poster' && near && (
          <video
            ref={video}
            className={ready ? 'showreel-video ready' : 'showreel-video'}
            src={mode === 'mobile' ? '/media/showreel-sm.mp4' : '/media/showreel.mp4'}
            poster="/media/showreel-poster.jpg"
            muted
            playsInline
            loop={mode === 'mobile'}
            preload="metadata"
          />
        )}
        <div className="showreel-shade" aria-hidden="true" />
        <div className="showreel-copy">
          <span>SHOWREEL / FIBER STUDY</span>
          <h2>Scroll through<br /><em>the film.</em></h2>
          <p>A close study of fiber-optic light. Rajat’s published projects are independent experiments, not a live network deployment.</p>
          <div className="showreel-meter" aria-hidden="true"><i /></div>
        </div>
      </div>
    </section>
  );
}
