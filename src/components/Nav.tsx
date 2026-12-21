'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { brand, navLinks, ui } from '@/content';
import { Arrow, Logo, ease } from './ui';
import ThemeToggle from './ThemeToggle';
import BookBtn from './BookBtn';

export default function Nav({ home = '' }: { home?: string }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 30));

  return (
    <motion.header
      className={`nav ${scrolled ? 'scrolled' : ''} ${open ? 'open' : ''}`}
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 1, ease, delay: 0.2 }}
    >
      <div className="nv-head">
        <a href={`${home}#top`} className="logo" onClick={() => setOpen(false)}>
          <Logo size={22} custom />
          {brand.name}
        </a>
        <div className="nav-r">
          <ThemeToggle />
          <span className="nav-bk"><BookBtn href={`${home}#book`} label={ui.book.button} small /></span>
          <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <motion.span animate={open ? { y: 3.5, rotate: 45 } : { y: 0, rotate: 0 }} transition={{ duration: 0.4, ease }} />
            <motion.span animate={open ? { y: -3.5, rotate: -45 } : { y: 0, rotate: 0 }} transition={{ duration: 0.4, ease }} />
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.nav
            className="nv-links"
            data-lenis-prevent
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            transition={{ duration: 0.6, ease }}
          >
            <div className="nv-in">
              {navLinks.map(([label, href], i) => (
                <div key={href}>
                  {i > 0 && <div className="nv-line" />}
                  <motion.a
                    className="nv-item"
                    href={`${home}${href}`}
                    onClick={() => setOpen(false)}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 14 }}
                    transition={{ duration: 0.55, ease, delay: 0.12 + i * 0.06 }}
                  >
                    <span className="nv-i">{String(i + 1).padStart(2, '0')}</span>
                    <span className="nv-l">{label}</span>
                    <span className="nv-a">
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M3 11L11 3M3 3H11V11" /></svg>
                    </span>
                  </motion.a>
                </div>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
