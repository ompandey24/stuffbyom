'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/* "Hello" in ten languages, 0.3s each, then the white panel lifts away */
const WORDS = ['Hello', 'Bonjour', 'Ciao', 'Olá', 'やあ', 'Hallo', 'Guten tag', 'Hola', 'नमस्ते', '안녕하세요'];
const HOLD = 300;

export default function Words() {
  const [i, setI] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (gone) {
      document.documentElement.style.overflow = '';
      (window as any).__lenis?.start();
      return;
    }
    document.documentElement.style.overflow = 'hidden';
    (window as any).__lenis?.stop();
  }, [gone]);

  useEffect(() => {
    if (leaving) return;
    const t = setTimeout(() => (i >= WORDS.length - 1 ? setLeaving(true) : setI((v) => v + 1)), HOLD);
    return () => clearTimeout(t);
  }, [i, leaving]);

  if (gone) return null;

  return (
    <AnimatePresence onExitComplete={() => setGone(true)}>
      {!leaving && (
        <motion.div
          className="wp"
          role="status"
          aria-label="Loading"
          exit={{ y: '-100%' }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="wp-row">
            <span className="wp-dot" />
            <AnimatePresence mode="wait">
              <motion.span
                key={WORDS[i]}
                className="wp-word"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.12, ease: 'easeOut' }}
              >
                {WORDS[i]}
              </motion.span>
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
