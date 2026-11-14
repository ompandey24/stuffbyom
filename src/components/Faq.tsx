'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { faq } from '@/content';
import { SectionHead, ease } from './ui';

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="section">
      <div className="wrap">
        <SectionHead badge={faq.badge} title={faq.title} />
        <motion.div
          className="faqbox"
          initial={{ opacity: 0, y: 50, filter: 'blur(10px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 1, ease }}
        >
          {faq.items.map((it, i) => {
            const on = open === i;
            return (
              <motion.div className="fitem" key={it.q} layout transition={{ duration: 0.5, ease }}>
                <button className="fq" onClick={() => setOpen(on ? null : i)} aria-expanded={on}>
                  {it.q}
                  <motion.span className="fplus" animate={{ rotate: on ? 135 : 0 }} transition={{ duration: 0.5, ease }}>
                    <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round"><path d="M7 1.500v11M1.500 7h11" /></svg>
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div
                      className="fa"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease }}
                    >
                      <p>{it.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
