'use client';

import { motion } from 'framer-motion';
import { compare } from '@/content';
import { Check, Cross, Reveal, SectionHead, ease } from './ui';

export default function Compare() {
  return (
    <section id="why" className="section">
      <div className="wrap">
        <SectionHead badge={compare.badge} title={compare.title} />
        <div className="compare">
          {compare.columns.map((c, ci) => (
            <div className="ccol" key={c.title}>
              <Reveal delay={ci * 0.12} className="chead">
                {c.title}
              </Reveal>
              <motion.div
                className={`cbody ${c.good ? 'good' : ''}`}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.9, ease, delay: ci * 0.12 + 0.1 }}
              >
                {c.items.map((it, i) => (
                  <motion.div
                    className="citem"
                    key={it}
                    initial={{ opacity: 0, x: -14 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, ease, delay: ci * 0.12 + 0.3 + i * 0.07 }}
                  >
                    <span className={c.good ? 'ok' : 'no'}>{c.good ? <Check size={20} /> : <Cross />}</span>
                    {it}
                  </motion.div>
                ))}
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
