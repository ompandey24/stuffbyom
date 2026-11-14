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

      <AnimatePresence>
        {open && (
          <motion.nav
            className="menu"
            initial={{ opacity: 0, y: -10, scale: 0.97, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -10, scale: 0.97, filter: 'blur(8px)' }}
            transition={{ duration: 0.45, ease }}
          >
            {navLinks.map(([label, href], i) => (
              <motion.a
                key={href}
                href={`${home}${href}`}
                onClick={() => setOpen(false)}
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, ease, delay: 0.05 + i * 0.04 }}
              >
                {label}
              </motion.a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
