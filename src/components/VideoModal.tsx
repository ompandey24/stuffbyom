'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { Video } from '@/content';
import { Photo, Stats } from './ui';

type Open = { list: Video[]; i: number; rect: DOMRect; vertical: boolean };

/* The pop is built from the numbers in the Framer gallery you sent:
   spring stiffness 110 / damping 19 ("balanced"), backdrop rgba(255,255,255,0.8), the card lifts 5% of the screen up
   to make room for the caption, radius ends at 10px, shadow 0 29px 64px at 20%, caption fades in near the end. */
export function useVideoModal() {
  const [s, setS] = useState<Open | null>(null);
  const openRef = useRef(false);
  openRef.current = !!s;
  const open = useCallback((list: Video[], i: number, rect: DOMRect, vertical: boolean) => setS({ list, i, rect, vertical }), []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setS(null);
      if (e.key === 'ArrowRight') setS((p) => (p ? { ...p, i: (p.i + 1) % p.list.length } : p));
      if (e.key === 'ArrowLeft') setS((p) => (p ? { ...p, i: (p.i - 1 + p.list.length) % p.list.length } : p));
    };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, []);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const step = (d: number) => setS((p) => (p ? { ...p, i: (p.i + d + p.list.length) % p.list.length } : p));
  // rendered into <body>, because the 3D slider would otherwise trap and clip it
  const node = mounted
    ? createPortal(<AnimatePresence>{s && <Modal key="modal" s={s} close={() => setS(null)} step={step} />}</AnimatePresence>, document.body)
    : null;
  return { open, node, openRef };
}

const SPRING = { type: 'spring' as const, stiffness: 110, damping: 19, mass: 1 };

function Modal({ s, close, step }: { s: Open; close: () => void; step: (d: number) => void }) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const min = Math.min(vw, vh);
  const shift = min * 0.05;
  let W: number, H: number;
  if (s.vertical) {
    H = Math.min(vh * 0.62, 620);
    W = (H * 9) / 16;
    if (W > vw * 0.86) { W = vw * 0.86; H = (W * 16) / 9; }
  } else {
    W = Math.min(vw * 0.9, 920, ((vh * 0.56) * 16) / 9);
    H = (W * 9) / 16;
  }
  const from = {
    x: s.rect.left + s.rect.width / 2 - vw / 2,
    y: s.rect.top + s.rect.height / 2 - vh / 2,
    scale: s.rect.width / W,
  };
  const v = s.list[s.i];
  const narrow = vw < 700;
  const btn = { position: 'absolute' as const, width: 44, height: 44, borderRadius: '50%', display: 'grid', placeItems: 'center', background: '#fff', color: '#111', border: '1px solid rgba(0,0,0,0.12)', boxShadow: '0 6px 16px rgba(0,0,0,0.12)', pointerEvents: 'auto' as const, zIndex: 1200, fontSize: 18 };

  return (
    <div className="xp" data-cursor="Close" onClick={close} style={{ cursor: 'zoom-out' }}>
      <motion.div className="xp-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: 'easeOut' }} />
      <motion.div
        className="xp-box"
        style={{ width: W, height: H }}
        initial={{ ...from, borderRadius: 3, boxShadow: '0 3px 10px rgba(0,0,0,0)' }}
        animate={{ x: 0, y: -shift, scale: 1, borderRadius: 10, boxShadow: '0 29px 64px rgba(0,0,0,0.2)' }}
        exit={{ ...from, borderRadius: 3, boxShadow: '0 3px 10px rgba(0,0,0,0)' }}
        transition={SPRING}
        onClick={(e) => e.stopPropagation()}
        data-cursor=""
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={s.i} className="xp-media" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            {v.embed ? (
              <iframe src={`${v.embed}?autoplay=1`} allow="autoplay; fullscreen" allowFullScreen />
            ) : v.src ? (
              <video src={v.src} controls autoPlay playsInline loop />
            ) : (
              <>
                <Photo tone={v.tone} className="fill" />
                <div className="xp-empty">Add this video's link in content.ts</div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <motion.div
        className="xp-cap"
        style={{ top: `calc(50% + ${H / 2 - shift + min * 0.024}px)` }}
        initial={{ opacity: 0, y: min * 0.014 }}
        animate={{ opacity: 1, y: 0, transition: { delay: 0.38, duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
        exit={{ opacity: 0, transition: { duration: 0.12 } }}
        onClick={(e) => e.stopPropagation()}
      >
        <b>{v.title}</b>
        <span>{s.vertical ? 'Short form' : 'Long form'}</span>
        {v.views ? <Stats views={v.views} likes={v.likes} /> : null}
      </motion.div>

      <motion.div className="xp-chrome" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.4, duration: 0.35 } }} exit={{ opacity: 0, transition: { duration: 0.1 } }}>
        {s.list.length > 1 && (
          <>
            <button aria-label="Previous" style={{ ...btn, left: narrow ? 8 : `calc(50% - ${W / 2 + min * 0.03}px - 44px)`, top: `calc(50% - ${shift}px - 22px)` }} onClick={(e) => { e.stopPropagation(); step(-1); }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button aria-label="Next" style={{ ...btn, right: narrow ? 8 : undefined, left: narrow ? undefined : `calc(50% + ${W / 2 + min * 0.03}px)`, top: `calc(50% - ${shift}px - 22px)` }} onClick={(e) => { e.stopPropagation(); step(1); }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </>
        )}
        <button aria-label="Close" style={{ ...btn, width: 34, height: 34, left: `calc(50% + ${W / 2}px - 46px)`, top: `calc(50% - ${H / 2 + shift}px + 12px)` }} onClick={(e) => { e.stopPropagation(); close(); }}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
        </button>
      </motion.div>
    </div>
  );
}
