'use client';

import { useEffect, useRef } from 'react';

/* a strip of grass you can touch: blades bend away from the pointer and spring back, butterflies drift about */
type Blade = { x: number; h: number; w: number; c: string; bend: number; vel: number; ph: number };
type Fly = { x: number; y: number; t: number; sp: number; hue: number; s: number };

export default function Grass() {
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = cv.current!;
    const ctx = c.getContext('2d')!;
    let W = 0, H = 0, dpr = 1, raf = 0, visible = false;
    let blades: Blade[] = [];
    const flies: Fly[] = [];
    const ptr = { x: -999, y: -999, on: false };
    const GH = 120; // grass height zone

    const build = () => {
      const r = c.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      c.width = W * dpr; c.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      blades = [];
      const step = W < 600 ? 3.4 : 4.2;
      for (let x = -6; x < W + 6; x += step) {
        const h = 48 + Math.random() * 62;
        const g = 0.55 + Math.random() * 0.45;
        const hue = 88 + Math.random() * 40;
        blades.push({ x: x + Math.random() * 3, h, w: 2.6 + Math.random() * 2.4, c: `hsl(${hue} 62% ${18 + g * 30}%)`, bend: 0, vel: 0, ph: Math.random() * 6.28 });
      }
      blades.sort((a, b) => a.h - b.h);
      if (!flies.length) {
        for (let i = 0; i < 5; i++) flies.push({ x: Math.random() * W, y: 30 + Math.random() * (H - GH - 20), t: Math.random() * 100, sp: 0.5 + Math.random() * 0.7, hue: [48, 330, 280, 20, 200][i], s: 5 + Math.random() * 3 });
      }
    };

    const frame = (time: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      ctx.clearRect(0, 0, W, H);
      const t = time / 1000;
      const base = H;
      for (const b of blades) {
        let target = Math.sin(t * 1.4 + b.x * 0.012 + b.ph * 0.2) * 3.5;
        if (ptr.on) {
          const dx = b.x - ptr.x;
          const near = ptr.y > base - GH - 40;
          if (near && Math.abs(dx) < 70) target += Math.sign(dx || 1) * (1 - Math.abs(dx) / 70) * b.h * 0.85;
        }
        b.vel += (target - b.bend) * 0.075;
        b.vel *= 0.8;
        b.bend += b.vel;
        const tipX = b.x + b.bend;
        const tipY = base - b.h + Math.abs(b.bend) * 0.18;
        ctx.fillStyle = b.c;
        ctx.beginPath();
        ctx.moveTo(b.x - b.w, base + 2);
        ctx.quadraticCurveTo(b.x - b.w * 0.4 + b.bend * 0.15, base - b.h * 0.6, tipX, tipY);
        ctx.quadraticCurveTo(b.x + b.w * 0.4 + b.bend * 0.15, base - b.h * 0.6, b.x + b.w, base + 2);
        ctx.fill();
      }
      for (const f of flies) {
        f.t += 0.016 * f.sp;
        let vx = Math.cos(f.t * 1.3) * 0.9 * f.sp + 0.25 * f.sp;
        let vy = Math.sin(f.t * 2.1) * 0.7;
        if (ptr.on) { const dx = f.x - ptr.x, dy = f.y - ptr.y, d = Math.hypot(dx, dy); if (d < 90) { vx += (dx / d) * 2.2; vy += (dy / d) * 2.2; } }
        f.x += vx; f.y += vy;
        if (f.x > W + 20) f.x = -20;
        if (f.x < -30) f.x = W + 10;
        f.y = Math.max(16, Math.min(H - GH + 20, f.y));
        const flap = Math.abs(Math.sin(t * 14 + f.hue));
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(Math.atan2(vy, vx) * 0.25);
        ctx.fillStyle = `hsl(${f.hue} 90% 66%)`;
        for (const sgn of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(sgn * f.s * 0.5 * flap, -f.s * 0.2, f.s * 0.62 * (0.25 + flap * 0.75), f.s * 0.8, sgn * 0.4, 0, 6.29);
          ctx.fill();
        }
        ctx.fillStyle = '#222';
        ctx.fillRect(-0.7, -f.s * 0.6, 1.4, f.s * 1.2);
        ctx.restore();
      }
    };

    const rel = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = true;
    };
    const off = () => { ptr.on = false; };
    c.addEventListener('pointermove', rel);
    c.addEventListener('pointerdown', rel);
    c.addEventListener('pointerleave', off);
    c.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') off(); });

    build();
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0 });
    io.observe(c);
    const ro = new ResizeObserver(() => build());
    ro.observe(c);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, []);

  return (
    <div className="grass" aria-hidden>
      <p className="grass-hint">Please do touch the grass</p>
      <canvas ref={cv} />
    </div>
  );
}
