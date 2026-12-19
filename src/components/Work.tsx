'use client';

import Link from 'next/link';
import { FEATURED, FEATURED_LONG, longs, reels, work } from '@/content';
import { Arrow, Magnetic, Reveal, SectionHead } from './ui';
import Showcase from './Showcase';

export default function Work() {
  return (
    <section id="work" className="section work">
      <div className="wrap">
        <SectionHead badge={work.badge} title={work.title} />
      </div>

      <Reveal className="kind-wrap">
        <p className="kind"><i>&#10022;</i>{work.shortLabel}</p>
      </Reveal>
      <Showcase items={reels.slice(0, FEATURED)} vertical />
      <div className="more">
        <Magnetic>
          <Link href="/work?type=short" className="btn btn-dark">
            {work.more}
            <span className="btn-ar"><Arrow size={14} /></span>
          </Link>
        </Magnetic>
      </div>

      <Reveal className="kind-wrap second">
        <p className="kind"><i>&#10022;</i>{work.longLabel}</p>
      </Reveal>
      <Showcase items={longs.slice(0, FEATURED_LONG)} />
      <div className="more">
        <Magnetic>
          <Link href="/work?type=long" className="btn btn-dark">
            {work.more}
            <span className="btn-ar"><Arrow size={14} /></span>
          </Link>
        </Magnetic>
      </div>
    </section>
  );
}
