import React, {useEffect, useMemo, useRef, useState} from 'react';

export type PaletteProject = {name: string; tag: string; desc: string; url: string};

const SECTIONS = [
  {id: 'home', label: 'Home', hint: 'Cinematic opening'},
  {id: 'about', label: 'About', hint: 'Point of view'},
  {id: 'film', label: 'Showreel', hint: 'Scroll-driven fiber film'},
  {id: 'work', label: 'Work', hint: 'Featured projects'},
  {id: 'assistant', label: 'Assistant', hint: 'Ask and create'},
  {id: 'code-lab', label: 'Code Lab', hint: 'Build it here'},
  {id: 'beyond', label: 'Beyond work', hint: 'Photographs'},
  {id: 'connect', label: 'Connect', hint: 'Message and links'},
] as const;

export function Preloader({motion}: {motion: boolean}) {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (!motion || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return sessionStorage.getItem('rk-intro') !== '1';
  });

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => {
      sessionStorage.setItem('rk-intro', '1');
      setVisible(false);
    }, 980);
    return () => window.clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;
  return (
    <div className="preloader" role="status" aria-live="polite" aria-label="Opening the portfolio">
      <div className="preloader-mark">R<span>.</span></div>
      <p>RAJAT KUMAR PRADHAN</p>
      <span className="preloader-line" aria-hidden="true" />
    </div>
  );
}

export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${progress})`;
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
  }, []);
  return <div className="scroll-progress" aria-hidden="true"><div ref={bar} /></div>;
}

export function CustomCursor({enabled}: {enabled: boolean}) {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!enabled || !fine || reduced) {
      document.documentElement.classList.remove('has-cursor');
      return;
    }
    document.documentElement.classList.add('has-cursor');
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let rx = x;
    let ry = y;
    let raf = 0;
    const move = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };
    const tick = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', move, {passive: true});
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      document.documentElement.classList.remove('has-cursor');
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden="true" />
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  );
}

export function CountUp({value, className}: {value: number; className?: string}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setShown(value);
      return;
    }
    let frame = 0;
    const finish = window.setTimeout(() => setShown(value), 2600);
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      const start = performance.now();
      const duration = 1100;
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        setShown(Math.round(value * eased));
        if (t < 1) frame = requestAnimationFrame(tick);
        else window.clearTimeout(finish);
      };
      frame = requestAnimationFrame(tick);
    }, {threshold: 0.35});
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(finish);
    };
  }, [value]);

  return <span ref={ref} className={className} aria-label={String(value)}>{shown}</span>;
}

export function CommandPalette({
  open,
  onClose,
  onGo,
  onProject,
  onFilter,
  projects,
}: {
  open: boolean;
  onClose: () => void;
  onGo: (id: string) => void;
  onProject: (name: string) => void;
  onFilter: (filter: 'all' | 'cloud' | 'ootb' | 'ai') => void;
  projects: PaletteProject[];
}) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sections = SECTIONS.filter(item => !q || `${item.label} ${item.hint}`.toLowerCase().includes(q)).map(item => ({
      key: `section-${item.id}`,
      label: item.label,
      hint: item.hint,
      run: () => onGo(item.id),
    }));
    const filters = (
      [
        ['all', 'Show all featured projects'],
        ['cloud', 'Filter custom OCI projects'],
        ['ootb', 'Filter native OCI projects'],
        ['ai', 'Filter AI and data projects'],
      ] as const
    )
      .filter(([, label]) => !q || label.toLowerCase().includes(q) || 'filter'.includes(q))
      .map(([id, label]) => ({
        key: `filter-${id}`,
        label,
        hint: 'Project filter',
        run: () => onFilter(id),
      }));
    const matches = projects
      .filter(project => !q || `${project.name} ${project.tag} ${project.desc}`.toLowerCase().includes(q))
      .slice(0, 8)
      .map(project => ({
        key: project.url,
        label: project.name,
        hint: project.tag,
        run: () => onProject(project.name),
      }));
    return [...sections, ...filters, ...matches];
  }, [query, projects, onGo, onProject, onFilter]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(0);
    const timer = window.setTimeout(() => input.current?.focus(), 20);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  if (!open) return null;

  return (
    <div className="command-backdrop" onClick={onClose}>
      <div
        className="command-palette"
        role="dialog"
        aria-modal="true"
        aria-label="Jump to a section or search projects"
        onClick={event => event.stopPropagation()}
        onKeyDown={event => {
          if (event.key === 'Escape') {
            event.preventDefault();
            onClose();
          } else if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActive(index => Math.min(items.length - 1, index + 1));
          } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActive(index => Math.max(0, index - 1));
          } else if (event.key === 'Enter' && items[active]) {
            event.preventDefault();
            items[active].run();
            onClose();
          }
        }}
      >
        <label className="command-label" htmlFor="command-input">Search sections and projects</label>
        <input
          id="command-input"
          ref={input}
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Jump to a section or find a project"
          autoComplete="off"
        />
        <ul className="command-list" role="listbox">
          {items.map((item, index) => (
            <li key={item.key}>
              <button
                type="button"
                role="option"
                aria-selected={index === active}
                className={index === active ? 'active' : ''}
                onMouseEnter={() => setActive(index)}
                onClick={() => {
                  item.run();
                  onClose();
                }}
              >
                <strong>{item.label}</strong>
                <span>{item.hint}</span>
              </button>
            </li>
          ))}
          {items.length === 0 && <li className="command-empty">No section or featured project matches that search.</li>}
        </ul>
        <p className="command-foot">Esc to close · Enter to open · Ctrl or ⌘ K</p>
      </div>
    </div>
  );
}
