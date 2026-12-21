'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { brand } from '@/content';

/* click-to-unzip intro. A zip file floats in the middle. Click it (or pull the zipper down), it unzips,
   then the white screen splits in two and the site is revealed behind it. */
const TOP = 8;
const LEN = 137; // how far the zipper can travel, in svg units

export default function Unzip() {
  const [phase, setPhase] = useState<'idle' | 'run' | 'open' | 'done'>('idle');
  const [p, setP] = useState(0);
  const pRef = useRef(0);
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef(false);
  const raf = useRef(0);

  const setProgress = (v: number) => { pRef.current = v; setP(v); };

  /* freeze the page while the intro is up */
  useEffect(() => {
    if (phase === 'done') {
      document.documentElement.style.overflow = '';
      (window as any).__lenis?.start();
      return;
    }
    document.documentElement.style.overflow = 'hidden';
    (window as any).__lenis?.stop();
  }, [phase]);

  const finish = useCallback(() => {
    setProgress(1);
    setTimeout(() => setPhase('open'), 350);
    setTimeout(() => setPhase('done'), 350 + 1300);
  }, []);

  /* auto unzip from wherever the zipper is now */
  const run = useCallback(() => {
    cancelAnimationFrame(raf.current);
    setPhase('run');
    const from = pRef.current;
    const t0 = performance.now();
    const dur = 1500 * (1 - from) + 200;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      setProgress(from + (1 - from) * e);
      if (k < 1) raf.current = requestAnimationFrame(tick);
      else finish();
    };
    raf.current = requestAnimationFrame(tick);
  }, [finish]);

  const skip = () => {
    cancelAnimationFrame(raf.current);
    setPhase('done');
  };

  /* pulling the zipper by hand */
  const onDown = (e: React.PointerEvent) => {
    if (phase !== 'idle') return;
    e.stopPropagation();
    drag.current = true;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current || !svgRef.current) return;
    const r = svgRef.current.getBoundingClientRect();
    const y = ((e.clientY - r.top) / r.height) * 200;
    setProgress(Math.max(0, Math.min(1, (y - TOP - 14) / LEN)));
  };
  const onUp = () => {
    if (!drag.current) return;
    drag.current = false;
    if (pRef.current > 0.9) { setPhase('run'); finish(); }
    else if (pRef.current > 0.04) run();
    else setProgress(0);
  };

  if (phase === 'done') return null;

  const y = TOP + p * LEN;
  const open = phase === 'open';
  const teeth: number[] = [];
  for (let i = 0; i < 26; i++) teeth.push(10 + i * 5.4);
  const pct = Math.round(p * 100);
  const label = phase === 'idle' ? (p > 0.04 ? 'Keep pulling…' : 'Click to unzip') : `Unzipping… ${pct}%`;

  return (
    <div className={`uz ${open ? 'is-open' : ''}`} role="dialog" aria-label="Intro">
      <div className="uz-half l" />
      <div className="uz-half r" />
      <div className="uz-stage">
        <button
          type="button"
          className={`uz-file ${phase !== 'idle' ? 'busy' : ''}`}
          aria-label="Unzip"
          onClick={() => { if (phase === 'idle' && !drag.current && pRef.current < 0.04) run(); }}
        >
          <svg ref={svgRef} viewBox="0 0 160 200" aria-hidden>
            <defs>
              <linearGradient id="uzP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#f1f1f4" /></linearGradient>
              <linearGradient id="uzM" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e5e5ea" /><stop offset=".5" stopColor="#a8a8ae" /><stop offset="1" stopColor="#d9d9de" /></linearGradient>
              <filter id="uzS" x="-30%" y="-20%" width="160%" height="150%"><feDropShadow dx="0" dy="10" stdDeviation="9" floodColor="#000" floodOpacity=".16" /></filter>
            </defs>
            <g className="uz-body" style={{ transform: open ? 'scale(1.15)' : undefined, opacity: open ? 0 : 1 }}>
              <path d="M12 12 Q12 4 20 4 H108 L148 44 V184 Q148 192 140 192 H20 Q12 192 12 184 Z" fill="url(#uzP)" stroke="rgba(0,0,0,.07)" filter="url(#uzS)" />
              <path d="M108 4 V36 Q108 44 116 44 H148 Z" fill="#e4e4e8" stroke="rgba(0,0,0,.06)" />
              <text x="80" y="170" textAnchor="middle" fontSize="21" fontWeight="600" fill="#8e8e93" letterSpacing=".5">ZIP</text>
              {/* opened seam, lime */}
              <rect x="74" y={TOP} width="12" height={Math.max(0, y - TOP)} rx="3" fill="var(--acc)" />
              {/* teeth only below the zipper */}
              {teeth.filter((t) => t > y + 8).map((t) => (
                <g key={t}>
                  <rect x="73.6" y={t} width="6.4" height="3.3" rx="1.1" fill="#3a3a3c" />
                  <rect x="80" y={t + 2.7} width="6.4" height="3.3" rx="1.1" fill="#3a3a3c" />
                </g>
              ))}
              {/* the zipper pull */}
              <g
                transform={`translate(80 ${y})`}
                style={{ cursor: phase === 'idle' ? 'grab' : 'default', touchAction: 'none' }}
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
              >
                <g className={phase === 'idle' && p === 0 ? 'uz-tab' : ''}>
                  <rect x="-5" y="15" width="10" height="19" rx="3.2" fill="url(#uzM)" stroke="rgba(0,0,0,.18)" strokeWidth=".6" />
                  <rect x="-2" y="19.5" width="4" height="7.5" rx="2" fill="#5a5a5f" />
                </g>
                <rect x="-8.5" y="-4" width="17" height="21" rx="4.5" fill="url(#uzM)" stroke="rgba(0,0,0,.2)" strokeWidth=".6" />
                <rect x="-3" y="1" width="6" height="8" rx="2.4" fill="#4a4a4f" />
                <rect x="-14" y="-10" width="28" height="48" fill="transparent" />
              </g>
            </g>
          </svg>
        </button>
        <p className="uz-name">{brand.name}-portfolio.zip</p>
        <p className="uz-hint" aria-live="polite">{label}</p>
      </div>
      {phase !== 'open' && <button type="button" className="uz-skip" onClick={skip}>Skip</button>}
    </div>
  );
}
