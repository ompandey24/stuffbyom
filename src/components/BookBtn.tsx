'use client';

import { openBook } from './BookModal';

/* lime pill, white dot on the right. On hover the dot fills the whole pill and the arrow slips out to the right while a new one slides in from the left. */
function ArrowI() {
  return (
    <svg viewBox="0 0 14 12" width="14" height="12" fill="none" stroke="#053627" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M8 11l5-5-5-5M13 6H0" />
    </svg>
  );
}

export default function BookBtn({ href, label, small = false }: { href: string; label: string; small?: boolean }) {
  return (
    <a href={href} className={`bk ${small ? 'sm' : ''}`} data-cursor="/emoji/hi.webp" onClick={(e) => { if (href.endsWith('#book')) { e.preventDefault(); openBook(); } }} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      <span className="bk-dot" aria-hidden>
        <span className="bk-a a1"><ArrowI /></span>
        <span className="bk-a a2"><ArrowI /></span>
      </span>
      <span className="bk-t">{label}</span>
    </a>
  );
}
