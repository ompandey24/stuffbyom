'use client';

import { useEffect, useRef, useState } from 'react';
import type { Video } from '@/content';
import { Photo } from './ui';
import { useVideoModal } from './VideoModal';

/* 3D slider that drifts slowly by itself and loops forever.
   Hover stops it, arrows step one video, drag or sideways scroll moves it, click the centre video to open it. */
export default function Showcase({ items, vertical = false }: { items: Video[]; vertical?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLDivElement | null)[]>([]);
  const st = useRef({ pos: 0, vel: 0, goal: null as number | null, hover: false, drag: null as null | { x: number; pos: number; t: number; v: number }, moved: false });
  const { open, node, openRef } = useVideoModal();
  const [playing, setPlaying] = useState<number | null>(null);
  const playRef = useRef<number | null>(null);
  playRef.current = playing;
  const last2 = useRef({ i: -1, t: 0 });
  const tmr = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const n = items.length;

  useEffect(() => {
    const s = st.current;
    const SPEED = vertical ? 0.2 : 0.14;
    const show = vertical ? 3.5 : 2.2;
    s.vel = SPEED;
    const list = () => els.current.filter(Boolean) as HTMLDivElement[];
    let w = list()[0]?.offsetWidth || 200;
    const gap = () => w * (vertical ? 1.06 : 0.9);
    const wrapD = (d: number) => { d = ((d % n) + n) % n; return d > n / 2 ? d - n : d; };
    const measure = () => { w = list()[0]?.offsetWidth || w; };
    addEventListener('resize', measure);

    const r = root.current!;
    const enter = (e: PointerEvent) => { s.hover = !!(e.target as HTMLElement).closest('.c3'); if (s.hover && s.goal === null) s.vel = 0; };
    const leave = () => (s.hover = false);
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('.arrow')) return;
      s.drag = { x: e.clientX, pos: s.pos, t: performance.now(), v: 0 }; s.moved = false; s.goal = null;
    };
    const move = (e: PointerEvent) => {
      if (!s.drag) return;
      const dx = e.clientX - s.drag.x, now = performance.now();
      if (Math.abs(dx) > 6) s.moved = true;
      const next = s.drag.pos - dx / gap();
      s.drag.v = (next - s.pos) / Math.max((now - s.drag.t) / 1000, 0.001); s.drag.t = now; s.pos = next;
    };
    const up = () => {
      if (!s.drag) return;
      s.vel = Math.max(-4, Math.min(4, s.drag.v)); s.drag = null;
      setTimeout(() => (s.moved = false), 50);
    };
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); s.goal = null; s.vel = 0; s.pos += e.deltaX / gap();
    };
    r.addEventListener('pointerover', enter);
    r.addEventListener('pointerleave', leave);
    r.addEventListener('pointerdown', down);
    r.addEventListener('wheel', wheel, { passive: false });
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);

    let last = performance.now(), raf = 0, vis = true;
    const io = new IntersectionObserver(([en]) => { vis = en.isIntersecting; }, { rootMargin: '200px' });
    io.observe(r);
    const frame = (t: number) => {
      const dt = Math.min((t - last) / 1000, 0.05); last = t;
      if (!vis) { raf = requestAnimationFrame(frame); return; }
      if (!s.drag) {
        if (s.goal !== null) {
          s.pos += (s.goal - s.pos) * Math.min(1, dt * 5);
          if (Math.abs(s.goal - s.pos) < 0.002) { s.pos = s.goal; s.goal = null; s.vel = 0; }
        } else {
          const target = s.hover || openRef.current || playRef.current != null ? 0 : SPEED;
          s.vel += (target - s.vel) * Math.min(1, dt * 2.5);
          s.pos += s.vel * dt;
        }
      }
      const g = gap();
      list().forEach((el, i) => {
        const d = wrapD(i - s.pos), a = Math.abs(d);
        el.style.transform = `translateX(${d * g}px) translateY(${a * a * 5}px) translateZ(${-a * a * 34}px) rotateY(${d * -11}deg)`;
        const o = Math.max(0, Math.min(1, show + 0.5 - a));
        el.style.opacity = String(o);
        el.style.zIndex = String(100 - Math.round(a * 10));
        el.style.pointerEvents = o < 0.3 ? 'none' : 'auto';
        el.classList.toggle('mid', a < 0.5);
      });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      removeEventListener('resize', measure);
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      r.removeEventListener('pointerover', enter);
      r.removeEventListener('pointerleave', leave);
      r.removeEventListener('pointerdown', down);
      r.removeEventListener('wheel', wheel);
    };
  }, [n, vertical, openRef]);

  const step = (k: number) => { const s = st.current; s.goal = Math.round(s.goal ?? s.pos) + k; };
  const click = (i: number) => {
    const s = st.current;
    if (s.moved) return;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine) { // phone: tap brings it to the middle, then plays or pauses in place, no pop-up
      let d = (((i - s.pos) % n) + n) % n; if (d > n / 2) d -= n;
      if (Math.abs(d) >= 0.5) { s.goal = s.pos + d; setPlaying(null); } else setPlaying((p) => (p === i ? null : i));
      return;
    }
    setPlaying(null); s.vel = 0; // laptop: a click anywhere on a video pops it open and plays
    open(items, i, els.current[i]!.getBoundingClientRect(), vertical);
  };
  return (
    <div className={`car3d ${vertical ? '' : 'wide'}`} ref={root} data-cursor="Drag">
      <div className="ring3">
        {items.map((v, i) => (
          <div key={i} className="c3" ref={(el) => { els.current[i] = el; }} onClick={() => click(i)} data-cursor={v.views ? `stats:${v.views}|${v.likes}` : undefined}>
            <div className="c3f">
              <div className="media">
                <Photo tone={v.tone} src={v.thumb} className="fill" />
                {playing === i && (v.embed ? (
                  <iframe className="inplay" src={`${v.embed}?autoplay=1`} allow="autoplay; fullscreen" allowFullScreen />
                ) : v.src ? (
                  <video className="inplay" src={v.src} autoPlay loop playsInline muted />
                ) : null)}
                <span className="pl"><i /></span>
                <span className="cap">{v.title}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <button className="arrow prev" aria-label="Previous" onClick={() => step(-1)}>&#8592;</button>
      <button className="arrow next" aria-label="Next" onClick={() => step(1)}>&#8594;</button>
      {node}
    </div>
  );
}
