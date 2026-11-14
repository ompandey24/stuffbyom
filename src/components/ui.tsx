'use client';

import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useRef } from 'react';
import type { ReactNode, CSSProperties } from 'react';
import { brand } from '@/content';

export const ease = [0.22, 1, 0.36, 1] as const;
/* the hero waits this long for the loader to finish on the first visit */

/* soft photo-like placeholders. Pass `src` to show a real image instead */
const tones: [string, string, string][] = [
  ['#f3d9bf', '#d9916a', '#8a4b33'],
  ['#f6c9a5', '#e0793d', '#7a3b1b'],
  ['#e8d8c8', '#2f7a57', '#12372a'],
  ['#cfe0ea', '#6f9fbd', '#2c4a5e'],
  ['#e9dfd2', '#c9a98a', '#6b5442'],
  ['#e6e2dd', '#b9a89a', '#5e4d43'],
  ['#d9e6d4', '#76a870', '#2f5330'],
  ['#efe3cf', '#b9c9a2', '#5d7048'],
  ['#e4ebf1', '#f0b27a', '#6a88a8'],
  ['#e9eef0', '#8c9aa3', '#3a4349'],
  ['#e6d6c6', '#9a7a5e', '#3a2c22'],
  ['#2a1a16', '#6a2f22', '#120a08'],
];

export function Photo({ src, tone = 0, className = '', style }: { src?: string; tone?: number; className?: string; style?: CSSProperties }) {
  const [a, b, c] = tones[tone % tones.length];
  return (
    <div
      className={`photo ${className}`}
      style={{
        background: src
          ? `center / cover no-repeat url("${src}")`
          : `radial-gradient(70% 55% at 50% 28%, ${a} 0%, transparent 70%), radial-gradient(60% 40% at 50% 75%, ${b}aa 0%, transparent 75%), linear-gradient(170deg, ${a}, ${b} 55%, ${c})`,
        ...style,
      }}
    />
  );
}

/* text with *stars* around the words that should be bold */
export function Rich({ text }: { text: string }) {
  return <>{text.split(/\*(.+?)\*/g).map((p, i) => (i % 2 ? <b key={i}>{p}</b> : p))}</>;
}

export function Reveal({ children, delay = 0, y = 30, className = '' }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, filter: 'blur(10px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

/* heading that blurs in word by word. *word* = lime marker, _word_ = italic serif */
export function Words({ text, className = '', delay = 0, now = false, as = 'h2' }: { text: string; className?: string; delay?: number; now?: boolean; as?: string }) {
  const Tag: any = as;
  const trigger = now
    ? { animate: { opacity: 1, y: 0, filter: 'blur(0px)' } }
    : { whileInView: { opacity: 1, y: 0, filter: 'blur(0px)' }, viewport: { once: true, margin: '-60px' } };
  return (
    <Tag className={className}>
      {text.split(' ').map((raw, i) => {
        let cls = 'w';
        let w = raw;
        if (/^\*.+\*\W?$/.test(raw)) { cls += ' mark'; w = raw.replace(/\*/g, ''); }
        else if (/^_.+_\W?$/.test(raw)) { cls += ' serif'; w = raw.replace(/_/g, ''); }
        return (
          <span key={i} className="w-clip">
            <motion.span
              className={cls}
              initial={{ opacity: 0, y: 24, filter: 'blur(12px)' }}
              {...trigger}
              transition={{ duration: 0.85, delay: delay + i * 0.06, ease }}
            >
              {w}
            </motion.span>{' '}
          </span>
        );
      })}
    </Tag>
  );
}

export function Badge({ children, icon = <Logo size={14} /> }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <Reveal className="badge-wrap">
      <span className="badge">
        {icon}
        {children}
      </span>
    </Reveal>
  );
}

export function SectionHead({ badge, title, sub, className = '' }: { badge: string; title: string; sub?: string; className?: string }) {
  return (
    <div className={`head ${className}`}>
      <Badge>{badge}</Badge>
      <Words text={title} className="h2" delay={0.1} />
      {sub && (
        <Reveal delay={0.3}>
          <p className="sub">{sub}</p>
        </Reveal>
      )}
    </div>
  );
}

/* wraps a button so it leans towards the pointer */
export function Magnetic({ children, strength = 0.3, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 14, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 14, mass: 0.4 });
  return (
    <motion.div
      ref={ref}
      className={`magnetic ${className}`}
      style={{ x: sx, y: sy }}
      onPointerMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/* icons */
export function Logo({ size = 24, custom = false }: { size?: number; custom?: boolean }) {
  // your own logo (set in the admin under "Name, email & links") replaces the star icon
  if (custom && brand.logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={brand.logo} alt="" aria-hidden draggable={false} className="brand-logo" style={{ height: size * 1.5, width: 'auto', maxWidth: size * 5, objectFit: 'contain', display: 'block' }} />;
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M2.5 3.2c4.5-.5 6.6 1.7 9.5 4.8 2.9-3.1 5-5.3 9.5-4.8.5 4.5-1.7 6.6-4.8 9.5 3.1 2.9 5.3 5 4.8 9.5-4.5.5-6.6-1.7-9.5-4.8-2.9 3.1-5 5.3-9.5 4.8-.5-4.5 1.7-6.6 4.8-9.5C4.2 9.8 2 7.7 2.5 3.2z" />
    </svg>
  );
}
export const Check = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <circle cx="10" cy="10" r="7.6" />
    <path d="m6.8 10.2 2.2 2.2 4.2-4.4" />
  </svg>
);
export const Cross = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
    <path d="m2 2 8 8M10 2l-8 8" />
  </svg>
);
export const Bolt = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M13.5 2 4 14h6.5L9.5 22 20 9.5h-6.8z" />
  </svg>
);
export const Heart = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M12 21s-8-4.9-8-11A4.6 4.6 0 0 1 12 7.2 4.6 4.6 0 0 1 20 10c0 6.1-8 11-8 11z" />
  </svg>
);
export const Star = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="m12 2 2.9 6.3 6.8.7-5.1 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.3 9l6.8-.7z" />
  </svg>
);
export const Arrow = ({ size = 15 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M5 12h14m-6-6 6 6-6 6" />
  </svg>
);
export const Icon = ({ name }: { name: string }) => {
  const paths: Record<string, ReactNode> = {
    phone: <><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></>,
    video: <><rect x="3" y="6.5" width="12" height="11" rx="2.5" /><path d="m15 10.5 5-3v9l-5-3z" /></>,
    mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>,
    ad: <><path d="M3 11v2l11 5V6z" /><path d="M17 9a3.5 3.5 0 0 1 0 6M6 14v5h3v-4" /></>,
    trend: <path d="m3 17 6-6 4 4 8-8M15 7h6v6" />,
    spark: <path d="m12 3 2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    bolt: <path d="M13 2 4 14h7l-1 8 9-12h-7z" />,
    scissors: <><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12" /></>,
    image: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="m3 16 5-5 4 4 3-3 6 6" /></>,
  };
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {paths[name] ?? paths.spark}
    </svg>
  );
};

/* makes the glass highlight follow the pointer. Put it on any element with the .lg class */
export const glowMove = (e: React.PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
};

/* views + likes pill shown on video cards (on hover) and in the video pop-up */
export const Stats = ({ views, likes, className = '' }: { views: string; likes?: string; className?: string }) => (
  <span className={`vstats ${className}`}>
    <span className="vs-i">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
      <b>{views}</b>
    </span>
    {likes && <span className="vs-i vs-h">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.5-4.6-9.6-9.1C.9 8.6 2.9 4.5 6.7 4.5c2.1 0 3.6 1.1 4.4 2.4h1.8c.8-1.3 2.3-2.4 4.4-2.4 3.8 0 5.8 4.1 4.3 7.4C19.5 16.4 12 21 12 21z" /></svg>
      <b>{likes}</b>
    </span>}
  </span>
);
