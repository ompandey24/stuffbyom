'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { brand, cta, footer, socials, ui } from '@/content';
import BookBtn from './BookBtn';
import Grass from './Grass';
import { Arrow, Magnetic, Reveal, Words, ease } from './ui';

/* each letter of the big name rises as you scroll down, and sinks back as you scroll up */
function Letter({ ch, i, n, p }: { ch: string; i: number; n: number; p: MotionValue<number> }) {
  const a = (i / n) * 0.45;
  const y = useTransform(p, [a, a + 0.5], ['115%', '0%']);
  const o = useTransform(p, [a, a + 0.35], [0, 1]);
  return <motion.span className="gl" style={{ y, opacity: o }}>{ch}</motion.span>;
}

export default function Footer() {
  const bar = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: bar, offset: ['start end', 'end end'] });
  return (
    <footer className="footer">
      <motion.div className="wrap cta-in" initial={{ opacity: 0, y: 80 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, amount: 0.25 }} transition={{ duration: 0.9, ease }}>
        <Words text={cta.title} className="h2 big" />
        <Reveal delay={0.25}>
          <p className="sub">{cta.text}</p>
        </Reveal>
        <Reveal delay={0.4} className="row">
          <Magnetic>
            <BookBtn href="#book" label={ui.book.button} />
          </Magnetic>
          <Magnetic>
            <a href={`mailto:${brand.email}`} className="btn btn-ghost" data-cursor="/emoji/hi.webp">{brand.email}</a>
          </Magnetic>
        </Reveal>
      </motion.div>

      <motion.div className="wrap fcols" initial={{ opacity: 0, y: 70 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, amount: 0.3 }} transition={{ duration: 0.9, ease }}>
        <div>
          <h4>{ui.footer.studio}</h4>
          {footer.company.map((l) => (
            <a key={l} href={`#${l.toLowerCase()}`}>{l}</a>
          ))}
        </div>
        <div>
          <h4>{ui.footer.legal}</h4>
          {footer.legal.map((l) => (
            <a key={l.label} href={l.href}>{l.label}</a>
          ))}
        </div>
        <div>
          <h4>{ui.footer.follow}</h4>
          {socials.filter((s) => s.href && s.icon !== 'email').map((s) => (
            <a key={s.name} href={s.href} target="_blank" rel="noreferrer">{s.name}</a>
          ))}
        </div>
        <div>
          <h4>{ui.footer.contact}</h4>
          <a href={`mailto:${brand.email}`}>{brand.email}</a>
          {brand.whatsapp ? <a href={brand.whatsapp} target="_blank" rel="noreferrer">{ui.footer.whatsapp}</a> : null}
        </div>
      </motion.div>

      <div className="legalbar" ref={bar}>
        <div className="nm">
          <span className="giant" style={{ ['--n' as string]: brand.name.length }}>{brand.name.split('').map((c, i) => <Letter key={i} ch={c} i={i} n={brand.name.length} p={scrollYProgress} />)}</span>
          <Grass />
        </div>
        <span className="copy">&copy; {new Date().getFullYear()} {brand.name}. All rights reserved.</span>
      </div>
    </footer>
  );
}

