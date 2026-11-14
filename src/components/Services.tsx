'use client';

import { useEffect, useRef } from 'react';
import { services } from '@/content';
import { Icon, SectionHead } from './ui';

type Body = { el: HTMLElement; x: number; y: number; vx: number; vy: number; a: number; va: number; w: number; h: number; held: boolean; delay: number };

/* the pills drop into the box, bounce and pile up. You can grab them and throw them around. */
function Pit() {
  const pit = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = pit.current!;
    const bodies: Body[] = [...box.querySelectorAll<HTMLElement>('.pill')].map((el, i) => ({ el, x: 0, y: -200, vx: 0, vy: 0, a: 0, va: 0, w: 0, h: 52, held: false, delay: i * 0.12 }));
    let on = false, t = 0, raf = 0, last = performance.now();
    let held: null | { b: Body; dx: number; dy: number; px: number; py: number; t: number } = null;

    const drop = () => {
      const W = box.clientWidth;
      bodies.forEach((b) => {
        b.w = b.el.offsetWidth;
        b.x = Math.random() * Math.max(10, W - b.w);
        b.y = -80 - Math.random() * 200;
        b.vx = (Math.random() - 0.5) * 120; b.vy = 0;
        b.a = (Math.random() - 0.5) * 20; b.va = (Math.random() - 0.5) * 60;
      });
      on = true; t = 0;
    };
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting && !on) { drop(); } }, { threshold: 0.3 });
    io.observe(box);

    const down = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest('.pill') as HTMLElement | null;
      if (!el) return;
      const b = bodies.find((o) => o.el === el)!, r = el.getBoundingClientRect();
      held = { b, dx: e.clientX - r.left, dy: e.clientY - r.top, px: e.clientX, py: e.clientY, t: performance.now() };
      b.held = true; b.vx = b.vy = 0; el.style.zIndex = '5';
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!held) return;
      const r = box.getBoundingClientRect(), now = performance.now(), dt = Math.max((now - held.t) / 1000, 0.001);
      held.b.vx = (e.clientX - held.px) / dt; held.b.vy = (e.clientY - held.py) / dt;
      held.px = e.clientX; held.py = e.clientY; held.t = now;
      held.b.x = e.clientX - r.left - held.dx; held.b.y = e.clientY - r.top - held.dy;
    };
    const release = () => { if (held) { held.b.held = false; held.b.el.style.zIndex = ''; held = null; } };
    box.addEventListener('pointerdown', down);
    box.addEventListener('pointermove', move);
    box.addEventListener('pointerup', release);
    box.addEventListener('pointercancel', release);
    const resize = () => { if (on) drop(); };
    addEventListener('resize', resize);

    const sim = (now: number) => {
      // small fixed steps, so a slow phone still sees the pills fall at normal speed
      let acc = Math.min((now - last) / 1000, 0.25); last = now;
      if (on) {
        const W = box.clientWidth, H = box.clientHeight;
        while (acc > 0) {
        const dt = Math.min(acc, 1 / 60); acc -= dt; t += dt;
        bodies.forEach((b) => { b.va *= 0.985; b.a = Math.max(-14, Math.min(14, b.a)); });
        bodies.forEach((b) => {
          if (!b.held && t > b.delay) {
            b.vy += 2200 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
            if (b.y + b.h > H - 10) { b.y = H - 10 - b.h; b.vy *= -0.38; b.vx *= 0.8; b.va *= 0.6; if (Math.abs(b.vy) < 40) b.vy = 0; }
            if (b.x < 8) { b.x = 8; b.vx *= -0.5; } else if (b.x + b.w > W - 8) { b.x = W - 8 - b.w; b.vx *= -0.5; }
          }
        });
        for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
          const p = bodies[i], q = bodies[j];
          const ox = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x), oy = Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y);
          if (ox <= 0 || oy <= 0) continue;
          if (oy < ox) {
            const up = p.y < q.y ? p : q, dn = up === p ? q : p;
            if (!up.held) { up.y -= oy; if (up.vy > 0) up.vy *= -0.25; up.va *= 0.7; } else if (!dn.held) dn.y += oy;
          } else {
            const s = p.x < q.x ? -1 : 1;
            if (!p.held) p.x += (s * ox) / 2;
            if (!q.held) q.x -= (s * ox) / 2;
            const v = (p.vx + q.vx) / 2; p.vx = q.vx = v;
          }
        }
        }
        bodies.forEach((b) => {
          b.el.style.transform = `translate(${b.x}px,${b.y}px) rotate(${b.a}deg)`;
        });
      }
      raf = requestAnimationFrame(sim);
    };
    raf = requestAnimationFrame(sim);
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      removeEventListener('resize', resize);
      box.removeEventListener('pointerdown', down); box.removeEventListener('pointermove', move);
      box.removeEventListener('pointerup', release); box.removeEventListener('pointercancel', release);
    };
  }, []);

  return (
    <div className="pit" ref={pit} data-cursor="Drag">
      {services.items.map((s) => (
        <span className="pill" key={s.name}>
          <i><Icon name={s.icon} /></i>
          {s.name}
        </span>
      ))}
    </div>
  );
}

export default function Services() {
  return (
    <section id="services" className="section grey services-sec">
      <div className="wrap">
        <SectionHead badge={services.badge} title={services.title} sub={services.sub} />
        <Pit />
      </div>
    </section>
  );
}
