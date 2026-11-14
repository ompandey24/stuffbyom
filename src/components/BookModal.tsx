'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { brand, ui } from '@/content';
import { Logo } from './ui';

/* Calendly in a pop-up over the page (like kyromedia.studio). Any element can open it with openBook(). */
export function openBook() {
  window.dispatchEvent(new Event('book:open'));
}

type L = { stop?: () => void; start?: () => void };

export default function BookModal() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    const on = () => setOpen(true);
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('book:open', on);
    addEventListener('keydown', key);
    return () => { removeEventListener('book:open', on); removeEventListener('keydown', key); };
  }, []);
  useEffect(() => {
    const l = (window as unknown as { __lenis?: L }).__lenis;
    if (open) { l?.stop?.(); document.documentElement.style.overflow = 'hidden'; }
    else { l?.start?.(); document.documentElement.style.overflow = ''; }
  }, [open]);

  if (!mounted || !brand.calendly) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="bkm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} onClick={() => setOpen(false)} data-cursor="Close">
          <motion.div
            className="bkm-box"
            initial={{ opacity: 0, y: 30, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            data-cursor=""
          >
            <div className="bkm-head">
              <span className="bkm-logo"><Logo size={16} custom /></span>
              <div className="bkm-t">
                <b>{ui.book.popupTitle}</b>
                <span>{ui.book.popupSub.replace('{name}', brand.name)}</span>
              </div>
              <button type="button" className="bkm-x" aria-label="Close" onClick={() => setOpen(false)}>&#10005;</button>
            </div>
            <iframe src={`${brand.calendly}?hide_gdpr_banner=1&embed_type=Inline`} title="Book a call" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
