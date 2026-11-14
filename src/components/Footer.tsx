'use client';

import { motion } from 'framer-motion';
import { brand, cta, footer, socials, ui } from '@/content';
import BookBtn from './BookBtn';
import { Arrow, Magnetic, Reveal, Words, ease } from './ui';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap cta-in">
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
      </div>

      <motion.div className="wrap fcols" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.9, ease }}>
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

      <div className="legalbar">
        <span>&copy; {new Date().getFullYear()} {brand.name}. All rights reserved.</span>
        <span className="giant" style={{ ['--n' as string]: brand.name.length }}>{brand.name}</span>
      </div>
    </footer>
  );
}
