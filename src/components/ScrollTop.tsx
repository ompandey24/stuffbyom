'use client';

import { useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useSpring } from 'framer-motion';

/* small round button, bottom right. The ring fills as you scroll. Click goes back to the top. */
export default function ScrollTop() {
  const [show, setShow] = useState(false);
  const { scrollY, scrollYProgress } = useScroll();
  const ring = useSpring(scrollYProgress, { stiffness: 140, damping: 24, mass: 0.4 });
  useMotionValueEvent(scrollY, 'change', (v) => setShow(v > 420));

  const up = () => {
    const l = (window as unknown as { __lenis?: { scrollTo: (n: number, o?: object) => void } }).__lenis;
    if (l) l.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <motion.button
      type="button"
      className="stop"
      aria-label="Scroll to top"
      onClick={up}
      initial={false}
      animate={show ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.8, y: 10 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      style={{ pointerEvents: show ? 'auto' : 'none' }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.94 }}
      data-cursor=""
    >
      <svg viewBox="0 0 100 100" className="stop-ring" aria-hidden>
        <circle cx="50" cy="50" r="47" fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="6" />
        <motion.circle cx="50" cy="50" r="47" fill="none" stroke="#c8f542" strokeWidth="6" strokeLinecap="round" pathLength={1} style={{ pathLength: ring }} />
      </svg>
      <svg viewBox="0 0 24 24" className="stop-ar" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </motion.button>
  );
}
