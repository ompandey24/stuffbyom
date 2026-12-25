'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { brand, clients, hero, stats, ui } from '@/content';
import { Words, Photo, Heart, Check, Arrow, Magnetic, Rich, ease } from './ui';

/* "Hurry, only 3 slots left this month": plain line with a pulsing dot */
function Slots({ base }: { base: number }) {
  return (
    <motion.p className="slots" initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.9, ease, delay: base }}>
      <i className="slot-dot" />
      <span>
        <Rich text={ui.hero.slots.replace('{n}', String(hero.slots))} />
      </span>
    </motion.p>
  );
}

/* clients in a line, your logo in the middle. Each tile pops on hover or tap (spring like the Framer team grid). */
function Clients({ base }: { base: number }) {
  const [hover, setHover] = useState<number | null>(null);
  useEffect(() => {
    const off = (e: PointerEvent) => { if (!(e.target as HTMLElement).closest?.('.ctile')) setHover(null); };
    window.addEventListener('pointerdown', off);
    return () => window.removeEventListener('pointerdown', off);
  }, []);
  const half = Math.ceil(clients.list.length / 2);
  const left = clients.list.slice(0, half);
  const right = clients.list.slice(half);
  const pop = { type: 'spring' as const, stiffness: 260, damping: 19, mass: 0.9 };
  const tile = (c: (typeof clients.list)[number], i: number, k: number) => (
    <motion.button
      type="button"
      key={c.name}
      className="ctile"
      aria-label={`${c.name} Â· ${c.role}`}
      style={{ zIndex: hover === i ? 10 : 1 }}
      initial={{ opacity: 0, y: 12, scale: 0.65 }}
      animate={{ opacity: 1, y: hover === i ? -9 : 0, scale: hover === i ? 1.2 : 1 }}
      transition={hover === null || hover === i ? pop : { ...pop, delay: 0 }}
      whileInView={undefined}
      onHoverStart={() => setHover(i)}
      onHoverEnd={() => setHover(null)}
      onTap={() => setHover(i)}
      data-cursor=""
    >
      <span className="ctile-in"><Photo tone={c.tone} src={c.src} className="fill" /></span>
      <motion.i
        className="emo emoji"
        initial={{ scale: 0, rotate: -40 }}
        animate={{ scale: hover === i ? 1.35 : 1, rotate: hover === i ? 10 : 0, y: hover === i ? -3 : 0 }}
        transition={{ type: 'spring', stiffness: 380, damping: 14, delay: hover === null ? base + 0.35 + i * 0.1 : 0 }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={c.img} alt="" draggable={false} />
      </motion.i>
      <AnimatePresence>
        {hover === i && (
          <motion.span className="tip" initial={{ opacity: 0, y: -6, scale: 0.85 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.85 }} transition={{ duration: 0.25, ease }}>
            {c.name} &bull; {c.role}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
  return (
    <motion.div className="proof" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: base }}>
      <div className="cline">
        {clients.center.src ? (
          <>
            {left.map((c, i) => tile(c, i, i))}
            <motion.span className="ctile mid" initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18, delay: base + 0.15 }} aria-label={brand.name}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={clients.center.src} alt={brand.name} />
            </motion.span>
            {right.map((c, i) => tile(c, half + i, i))}
          </>
        ) : (
          clients.list.map((c, i) => tile(c, i, i))
        )}
      </div>
      <p>
        <b>{clients.count}</b>
        {clients.label}
      </p>
    </motion.div>
  );
}
/* On a big screen three phones. On a phone only the middle one, shown whole. */
function Cta({ href, label, emoji, cls }: { href: string; label: string; emoji: string; cls: string }) {
  return (
    <a href={href} className={`btn ${cls} sbtn`} data-cursor={cls === 'btn-lime' ? '/emoji/hi.webp' : undefined}>
      <span className="sb-l emoji" aria-hidden>{emoji.startsWith('/') ? <img src={emoji} alt="" draggable={false} /> : emoji}</span>
      <span className="sb-t">{label}</span>
      <span className="sb-r"><span className="btn-ar"><Arrow size={14} /></span></span>
    </a>
  );
}

function Phone({ side, tone, src, delay }: { side: 'left' | 'mid' | 'right'; tone: number; src?: string; delay: number }) {
  const rest = side === 'left' ? { x: 0, rotate: -7 } : side === 'right' ? { x: 0, rotate: 8 } : { x: 0, rotate: 0 };
  const from = side === 'left' ? { x: 150, rotate: 0 } : side === 'right' ? { x: -150, rotate: 0 } : { x: 0, rotate: 0 };
  return (
    <motion.div className={`phone ${side}`} initial={{ y: 200, opacity: 0, ...from }} animate={{ y: 0, opacity: 1, ...rest }} transition={{ duration: 1.3, ease, delay }}>
      <div className="screen">
        <Photo tone={tone} src={src} className="fill" />
        {side === 'mid' && <i className="island" />}
        <span className="rec"><i />REC</span>
      </div>
    </motion.div>
  );
}

/* extra tilted phones on very wide screens. n = 1..3 counted outward from the centre, left or right. Hidden on small screens. */
const XROT: Record<string, number> = { l1: -9, l2: -6, l3: -10, r1: 10, r2: 7, r3: 11 };
function ExtraPhone({ side, n, src, tone, delay }: { side: 'l' | 'r'; n: number; src?: string; tone: number; delay: number }) {
  const key = `${side}${n}`;
  return (
    <motion.div className={`phone xtra x${key}`} initial={{ y: 200, opacity: 0, rotate: 0 }} animate={{ y: 0, opacity: 1, rotate: XROT[key] }} transition={{ duration: 1.3, ease, delay }}>
      <div className="screen">
        <Photo tone={tone} src={src} className="fill" />
        <span className="rec"><i />REC</span>
      </div>
    </motion.div>
  );
}

export default function Hero() {
  const extra = ((hero as unknown as { extra?: { src: string; tone: number }[] }).extra) ?? [];
  const ref = useRef<HTMLElement>(null);
  const base = 0.15;
  const b = base;
  const run = true;
  const loopA = [...stats, ...stats, ...stats, ...stats];

  return (
    <section id="top" className="hero" ref={ref}>
      <div className="wrap hero-in">
        {run && <Slots base={b + 0.1} />}
        {run ? <Words text={hero.title} className="h1" now delay={b + 0.2} as="h1" /> : <h1 className="h1" style={{ visibility: 'hidden' }}>{hero.title.replace(/[*_]/g, '')}</h1>}
        {run && (
          <>
            <Clients base={b + 0.85} />
            <motion.div className="hero-cta" initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.9, ease, delay: b + 1 }}>
              <Magnetic>
                <Cta href="#contact" label={hero.primary} emoji="ðŸ“ž" cls="btn-lime" />
              </Magnetic>
              <Magnetic>
                <Cta href="#contact" label={hero.secondary} emoji="/emoji/folder.webp" cls="btn-ghost" />
              </Magnetic>
            </motion.div>
            <motion.p className="hero-note" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: b + 1.2 }}>
              <Rich text={ui.hero.note} />
            </motion.p>
          </>
        )}

        {run && (
          <div className="phones">
            <Phone side="left" tone={hero.phones[0]?.tone ?? 1} src={hero.phones[0]?.src} delay={b + 1.1} />
            <Phone side="right" tone={hero.phones[2]?.tone ?? 3} src={hero.phones[2]?.src} delay={b + 1.1} />
            {extra.slice(0, 3).map((p, i) => <ExtraPhone key={`l${i}`} side="l" n={i + 1} src={p.src} tone={p.tone} delay={b + 1.3 + i * 0.12} />)}
            {extra.slice(3, 6).map((p, i) => <ExtraPhone key={"r" + i} side="r" n={i + 1} src={p.src} tone={p.tone} delay={b + 1.3 + i * 0.12} />)}
            <Phone side="mid" tone={hero.phones[1]?.tone ?? 2} src={hero.phones[1]?.src} delay={b + 0.9} />
            <motion.span className="chip c1" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: b + 1.9, duration: 0.7, ease }}>
              <motion.span className="chip-in" animate={{ y: [0, -7, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
                <i className="ico heart"><Heart size={14} /></i>
                {hero.chips[0]}
              </motion.span>
            </motion.span>
            <motion.span className="chip c2" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: b + 2.05, duration: 0.7, ease }}>
              <motion.span className="chip-in" animate={{ y: [0, 7, 0] }} transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}>
                <i className="ico globe">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></svg>
                </i>
                {hero.chips[1]}
              </motion.span>
            </motion.span>
          </div>
        )}
      </div>

      <div className="strip">
        <div className="marquee">
          <motion.div className="track" animate={{ x: ['0%', '-50%'] }} transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}>
            {loopA.map((s, i) => (
              <span className="pill" key={i}>
                <Check size={17} />
                {s}
              </span>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}


