'use client';

import { motion } from 'framer-motion';
import { pricing } from '@/content';
import { Check, Heart, SectionHead, ease } from './ui';

export default function Pricing() {
  return (
    <section id="pricing" className="section">
      <div className="wrap">
        <SectionHead badge={pricing.badge} title={pricing.title} />
        <div className="plans">
          {pricing.plans.map((p, i) => (
            <motion.article
              key={p.name}
              className={`plan ${p.featured ? 'hot' : ''}`}
              initial={{ opacity: 0, y: 60, filter: 'blur(10px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 1, ease, delay: i * 0.14 }}
              whileHover={{ y: -8 }}
            >
              <div className="ptop">
                <h3>{p.name}</h3>
                {p.featured && (
                  <motion.span className="pheart" animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1.8, repeat: Infinity }}>
                    <Heart size={16} />
                  </motion.span>
                )}
              </div>
              <p className="pdesc">{p.text}</p>
              <div className="price">
                <b>{p.price}</b>
                <span> / per month</span>
              </div>
              <ul>
                {p.features.map((f, fi) => (
                  <motion.li
                    key={f}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, ease, delay: i * 0.14 + 0.35 + fi * 0.07 }}
                  >
                    <Check size={19} />
                    {f}
                  </motion.li>
                ))}
              </ul>
              <motion.a href="#contact" className={`btn ${p.featured ? 'btn-white' : 'btn-line'}`} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                {p.cta}
              </motion.a>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
