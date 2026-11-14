'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useMotionValue, useSpring, useTransform, useVelocity } from 'framer-motion';
import { pinboard } from '@/content';
import { Photo, SectionHead } from './ui';

/* Pinboard, built from the Framer one you sent. Same paper, same push pin, same springs:
   notes drop in (spring 230/19), turn (140/18), swing with your drag speed (260/16), go home after Shuffle or Tidy (160/20). */
const TILT = [-3, 2.4, -1.6, 3.2, -2.4, 1.6];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const GLOSS =
  'linear-gradient(180deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.16) 34%, rgba(255,255,255,0) 62%), radial-gradient(120% 70% at 0% 0%, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0) 55%), linear-gradient(0deg, rgba(0,0,0,0.035) 0%, rgba(0,0,0,0) 40%)';
const PAPER_SHADOW =
  'inset 0 1px 0 rgba(255,255,255,0.8), inset 0 0 0 1px rgba(255,255,255,0.4), inset 0 -1px 0 rgba(0,0,0,0.04), 0 1px 2px rgba(24,22,40,0.06), 0 8px 18px -6px rgba(24,22,40,0.16), 0 26px 44px -18px rgba(24,22,40,0.24)';

/* the 3D push pin from the Framer code */
function Pin({ color, s = 1 }: { color: string; s?: number }) {
  const px = (n: number) => `${(n * s).toFixed(2)}px`;
  return (
    <span aria-hidden className="wpin" style={{ top: px(20.28) }}>
      <span style={{ position: 'absolute', left: px(-2.5), top: px(-2.5), width: px(5), height: px(5), borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,0,0,0.55) 0, rgba(0,0,0,0.18) 45%, rgba(0,0,0,0) 72%)' }} />
      <span style={{ position: 'absolute', left: px(-7.02), top: px(-7.54), width: px(33.8), height: px(33.8), borderRadius: '50%', transform: 'scaleY(0.7) rotate(24deg)', background: 'radial-gradient(closest-side, rgba(0,0,0,0.36) 0%, rgba(0,0,0,0.2) 42%, rgba(0,0,0,0) 100%)' }} />
      <span style={{ position: 'absolute', left: 0, top: px(-1), width: px(6.283), height: px(2), transformOrigin: '0 50%', transform: 'rotate(-114.44deg)', background: 'linear-gradient(180deg, #FFFFFF 0%, #B5B9C0 50%, #6A6E75 100%)', borderRadius: px(1) }} />
      <span style={{ position: 'absolute', left: px(-15.6), top: px(-18.72), width: px(26), height: px(26), borderRadius: '50%', background: `radial-gradient(circle at 36% 30%, rgba(255,255,255,0.42) 0, rgba(255,255,255,0) 48%), radial-gradient(circle at 66% 74%, rgba(0,0,0,0.45) 0, rgba(0,0,0,0) 70%), ${color}`, boxShadow: 'inset 0 -1px 1.5px rgba(0,0,0,0.3), 0 1px 1.5px rgba(0,0,0,0.35)' }} />
      <span style={{ position: 'absolute', left: px(-12.48), top: px(-17.68), width: px(16.64), height: px(16.64), borderRadius: '50%', background: `linear-gradient(125deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0) 38%, rgba(0,0,0,0.38) 100%), ${color}`, boxShadow: '0 1.5px 1.5px rgba(0,0,0,0.32)' }} />
      <span style={{ position: 'absolute', left: px(-12.74), top: px(-19.5), width: px(15.08), height: px(15.08), borderRadius: '50%', background: `radial-gradient(circle at 38% 34%, rgba(255,255,255,0.62) 0, rgba(255,255,255,0.14) 42%, rgba(0,0,0,0.12) 100%), ${color}`, boxShadow: 'inset 0 -1px 1px rgba(0,0,0,0.28), inset 0 1px 1px rgba(255,255,255,0.55)' }} />
      <span style={{ position: 'absolute', left: px(-9.88), top: px(-16.9), width: px(5.2), height: px(5.2), borderRadius: '50%', transform: 'scaleX(1.4) rotate(-32deg)', background: 'radial-gradient(closest-side, rgba(255,255,255,0.9) 0, rgba(255,255,255,0) 100%)' }} />
    </span>
  );
}

type Slot = { x: number; y: number };
type NoteProps = {
  index: number;
  note: (typeof pinboard.notes)[number];
  slot: Slot;
  w: number;
  h: number;
  turn: number;
  homing: number;
  shown: boolean;
  coarse: boolean;
  z: number;
  area: React.RefObject<HTMLDivElement | null>;
  raise: (i: number) => void;
  hold: (on: boolean) => void;
};

function Note({ index, note, slot, w, h, turn, homing, shown, coarse, z, area, raise, hold }: NoteProps) {
  const dx = useMotionValue(0);
  const dy = useMotionValue(0);
  const rot = useMotionValue(turn);
  const vx = useVelocity(dx);
  const swing = useSpring(useTransform(vx, (v) => clamp(-v * 0.012, -14, 14)), { stiffness: 260, damping: 16, mass: 0.8 });
  const angle = useTransform([rot, swing], ([a, b]: number[]) => a + b);
  const first = useRef(true);

  useEffect(() => {
    const c = animate(rot, turn, { type: 'spring', stiffness: 140, damping: 18 });
    return () => c.stop();
  }, [turn, rot]);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const a = animate(dx, 0, { type: 'spring', stiffness: 160, damping: 20 });
    const b = animate(dy, 0, { type: 'spring', stiffness: 160, damping: 20 });
    return () => { a.stop(); b.stop(); };
  }, [homing, dx, dy]);

  return (
    <div className="wslot" style={{ left: slot.x, top: slot.y, width: w, height: h, zIndex: z }}>
      <motion.div
        className="wnote"
        initial={{ opacity: 0, scale: 1.16 }}
        animate={shown ? { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 230, damping: 19, delay: index * 0.09 } } : { opacity: 0, scale: 1.16 }}
        style={{ x: dx, y: dy, rotate: angle }}
        drag={!coarse}
        dragMomentum={false}
        dragElastic={0.06}
        
        onDragStart={() => { raise(index); hold(true); }}
        onDragEnd={() => hold(false)}
        whileDrag={{ cursor: 'grabbing' }}
        data-cursor={coarse ? undefined : 'Drag'}
      >
        <div className="wpaper" style={{ boxShadow: PAPER_SHADOW }}>
          {note.img ? (
            <img className="wimg" src={note.img} alt="Client message" draggable={false} />
          ) : (
            <blockquote>&ldquo;{note.quote}&rdquo;</blockquote>
          )}
          {(note.name || note.role || note.src) && (
          <div className="wwho">
            <span className="wav">
              <Photo tone={note.tone} src={note.src} className="fill" />
            </span>
            <span className="wname">
              <b>{note.name}</b>
              <span>{note.role}</span>
            </span>
          </div>
          )}
        </div>
        <Pin color={note.color} />
      </motion.div>
    </div>
  );
}

export default function Testimonials() {
  const notes = pinboard.notes;
  const n = notes.length;
  const board = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(0);
  const [coarse, setCoarse] = useState(false);
  const [holding, setHolding] = useState(false);
  const [order, setOrder] = useState<number[]>(() => [...Array(n).keys()]);
  const [jit, setJit] = useState<{ dx: number; dy: number; turn: number }[]>(() => notes.map((_, i) => ({ dx: 0, dy: 0, turn: TILT[i % 6] })));
  const [homing, setHoming] = useState(0);
  const [z, setZ] = useState<number[]>(() => notes.map((_, i) => i + 1));
  const zTop = useRef(n + 1);
  const hover = useRef(false);
  const inView = useInView(board, { margin: '-15% 0px' });
  const [shown, setShown] = useState(false);

  useEffect(() => {
    setCoarse(matchMedia('(pointer: coarse)').matches);
    const el = board.current!;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  useEffect(() => { if (inView) setShown(true); }, [inView]);

  // layout: a grid of slots inside the board, 1 to 3 columns
  const inset = W < 600 ? 18 : 28;
  const innerW = Math.max(0, W - inset * 2);
  const cols = W < 600 ? 1 : W < 940 ? 2 : 3;
  const gap = W < 600 ? 22 : 28;
  const nw = Math.min(320, Math.max(230, (innerW - gap * (cols - 1)) / cols));
  const nh = W < 600 ? 270 : 286;
  const rows = Math.ceil(n / cols);
  const headH = 0;
  const H = inset + headH + rows * (nh + gap) - gap + 74;
  const slotXY = (slot: number): Slot => {
    const r = Math.floor(slot / cols);
    const inRow = Math.min(cols, n - r * cols);
    const rowW = inRow * nw + (inRow - 1) * gap;
    return { x: (innerW - rowW) / 2 + (slot % cols) * (nw + gap), y: r * (nh + gap) };
  };

  const shuffle = useCallback(() => {
    setOrder([...Array(n).keys()].sort(() => Math.random() - 0.5));
    setJit(notes.map(() => ({ dx: (Math.random() - 0.5) * 26, dy: (Math.random() - 0.5) * 22, turn: (Math.random() - 0.5) * 12 })));
    setHoming((h) => h + 1);
  }, [n, notes]);
  const tidy = () => {
    setOrder([...Array(n).keys()]);
    setJit(notes.map(() => ({ dx: 0, dy: 0, turn: 0 })));
    setHoming((h) => h + 1);
  };
  // they swap places on their own, unless somebody is holding a note or has the pointer on the board
  useEffect(() => {
    if (!inView || cols === 1) return; // on a phone the notes only move when you tap Shuffle
    const t = setInterval(() => { if (!hover.current && !holding) shuffle(); }, 8000);
    return () => clearInterval(t);
  }, [inView, holding, shuffle, cols]);

  const raise = (i: number) => { zTop.current += 1; const v = zTop.current; setZ((p) => p.map((q, k) => (k === i ? v : q))); };

  return (
    <section id="reviews" className="section">
      <div className="wrap">
        <SectionHead badge={pinboard.badge} title={pinboard.title} sub={pinboard.sub} />
        <div className="wall" ref={board} style={{ height: W ? H : 700 }} onPointerEnter={() => (hover.current = true)} onPointerLeave={() => (hover.current = false)}>
                    <div className="warea" ref={area} style={{ left: inset, right: inset, top: inset + headH, bottom: inset }}>
            {W > 0 &&
              notes.map((nt, i) => {
                const slot = slotXY(order.indexOf(i));
                const j = jit[i];
                return (
                  <Note
                    key={i}
                    index={i}
                    note={nt}
                    slot={{ x: slot.x + j.dx, y: slot.y + j.dy }}
                    w={nw}
                    h={nh}
                    turn={j.turn}
                    homing={homing}
                    shown={shown}
                    coarse={coarse}
                    z={z[i]}
                    area={area}
                    raise={raise}
                    hold={setHolding}
                  />
                );
              })}
          </div>

          <div className="wtools">
            <button onClick={shuffle}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 3h5v5" /><path d="M4 20 21 3" /><path d="M21 16v5h-5" /><path d="m15 15 6 6" /><path d="M4 4l5 5" /></svg>
              Shuffle
            </button>
            <button onClick={tidy}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
              Tidy
            </button>
          </div>
        </div>
        {pinboard.brands && pinboard.brands.length > 0 && (
          <div className="brands">
            <p>{pinboard.brandsTitle}</p>
            <div className="brand-row">
              {pinboard.brands.map((b) => <span key={b}>{b}</span>)}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
