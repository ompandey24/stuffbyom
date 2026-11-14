'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { longs, reels, ui } from '@/content';
import { Photo, Words, ease } from './ui';
import Nav from './Nav';
import { useVideoModal } from './VideoModal';

/* every video in one place, with a short form / long form switch */
export default function WorkPage() {
  const [type, setType] = useState<'short' | 'long'>('short');
  const { open, node } = useVideoModal();
  useEffect(() => {
    if (new URLSearchParams(location.search).get('type') === 'long') setType('long');
  }, []);
  const list = type === 'short' ? reels : longs;
  const vertical = type === 'short';

  return (
    <>
      <Nav home="/" />
      <main className="section works">
        <div className="wrap">
          <a href="/" className="backlink" data-cursor="" >
            <span aria-hidden>&#8592;</span> {ui.work.back}
          </a>
          <div className="head">
            <Words text={ui.work.title} className="h2" now />
            <div className="tabs">
              {(['short', 'long'] as const).map((t) => (
                <button key={t} className={type === t ? 'on' : ''} onClick={() => setType(t)}>
                  {type === t && <motion.i layoutId="tab" className="tab-bg" transition={{ duration: 0.5, ease }} />}
                  <span>{t === 'short' ? ui.work.tabShort : ui.work.tabLong}</span>
                </button>
              ))}
            </div>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={type}
              className={`wgrid ${vertical ? 'v' : ''}`}
              initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -20, filter: 'blur(8px)' }}
              transition={{ duration: 0.5, ease }}
            >
              {list.map((v, i) => (
                <motion.div
                  key={`${v.title}-${i}`}
                  className="wcard"
                  data-cursor="Play"
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease, delay: Math.min(i * 0.05, 0.5) }}
                  whileHover={{ y: -6 }}
                  onClick={(e) => open(list, i, (e.currentTarget as HTMLElement).getBoundingClientRect(), vertical)}
                >
                  <Photo tone={v.tone} src={v.thumb} className="fill" />
                  <span className="pl"><i /></span>
                  <span className="cap">{v.title}</span>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      {/* only while you work on your own PC (never in the published website): jump to this list in the admin */}
      {process.env.NODE_ENV === 'development' && (
        <a className="adm-edit" href={`http://localhost:4100/#${vertical ? 'reels' : 'longs'}`} target="_blank" rel="noreferrer" data-cursor="">
          &#9998; Add / remove {vertical ? 'short' : 'long'} videos
        </a>
      )}
      {node}
    </>
  );
}
