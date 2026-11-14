'use client';

import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { Stats } from './ui';

/* arrow cursor with a small label. Put data-cursor="Play" on any element to show the label next to the arrow. */
export default function Cursor() {
  const [on, setOn] = useState(false);
  const [label, setLabel] = useState('');
  const [hot, setHot] = useState(false);
  const [down, setDown] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ax = useSpring(x, { stiffness: 900, damping: 50, mass: 0.35 });
  const ay = useSpring(y, { stiffness: 900, damping: 50, mass: 0.35 });
  const lx = useSpring(x, { stiffness: 260, damping: 26, mass: 0.6 });
  const ly = useSpring(y, { stiffness: 260, damping: 26, mass: 0.6 });

  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setOn(true);
    document.documentElement.classList.add('has-cursor');
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target as HTMLElement;
      setLabel((t.closest('[data-cursor]') as HTMLElement | null)?.dataset.cursor || '');
      setHot(!!t.closest('a,button,summary,label,input,select,textarea,.pill,[data-cursor]'));
    };
    const dn = () => setDown(true);
    const up = () => setDown(false);
    addEventListener('pointermove', move);
    addEventListener('pointerdown', dn);
    addEventListener('pointerup', up);
    return () => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerdown', dn);
      removeEventListener('pointerup', up);
      document.documentElement.classList.remove('has-cursor');
    };
  }, [x, y]);

  if (!on) return null;
  return (
    <>
      <motion.div className="cur-arrow" style={{ x: ax, y: ay }}>
        <motion.svg
          width="30"
          height="32"
          viewBox="0 0 30 32"
          animate={{ scale: down ? 0.85 : hot ? 1.18 : 1, rotate: hot ? -8 : 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 22 }}
          style={{ transformOrigin: '6px 4px' }}
        >
          <path d="M6 3.5 6 24.5 11.2 19.6 14.9 27.6 18.6 26 14.9 18 22.2 17.4Z" fill="#0a0a0a" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
        </motion.svg>
      </motion.div>
      <motion.div className="cur-label" style={{ x: lx, y: ly }} animate={{ opacity: label ? 1 : 0, scale: label ? 1 : 0.6 }} transition={{ duration: 0.25 }}>
        {label.startsWith('/') ? (
          <img src={label} alt="" className="cur-img" />
        ) : label.startsWith('stats:') ? (
          <Stats views={`${label.slice(6).split('|')[0]} views`} className="cur-stats" />
        ) : label}
      </motion.div>
    </>
  );
}
