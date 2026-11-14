'use client';

import { motion } from 'framer-motion';
import { scales } from '@/content';
import { Bolt, Check, Photo, Reveal, SectionHead, ease } from './ui';

/* 1. strategy call: a video call tile and a chat that types itself in */
export function Call() {
  return (
    <div className="ill call">
      <div className="call-l">
        <div className="call-main">
          <Photo tone={0} className="fill" />
          <span className="who">
            <i />
            Smitha S.
          </span>
        </div>
        <div className="call-row">
          <Photo tone={1} className="fill" />
          <Photo tone={3} className="fill" />
        </div>
      </div>
      <div className="chat">
        {scales.chat.map((m, i) => (
          <motion.div
            key={i}
            className={`msg ${m.side}`}
            initial={{ opacity: 0, y: 14, scale: 0.9 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease, delay: 0.5 + i * 0.5 }}
          >
            <i className="av" style={{ background: i % 2 ? '#c98a5e' : '#34495e' }} />
            <span>{m.text}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* 2. send content: photos drift into the folder, one after another */
export function Folder() {
  const tiles = [
    { l: '8%', t: '48%', r: -12, d: 0 },
    { l: '72%', t: '18%', r: 8, d: 1.1 },
    { l: '74%', t: '62%', r: -10, d: 2.2 },
  ];
  return (
    <div className="ill folder-ill">
      <div className="folder">
        <i className="back" />
        <i className="tabb" />
        <i className="front" />
      </div>
      {tiles.map((t, i) => (
        <motion.span
          key={i}
          className="ftile"
          style={{ left: t.l, top: t.t, rotate: t.r }}
          animate={{
            x: ['0%', '0%', '-30%', '-90%'],
            y: ['0%', '0%', '-20%', '-70%'],
            scale: [1, 1, 0.85, 0.4],
            opacity: [0, 1, 1, 0],
            filter: ['blur(6px)', 'blur(0px)', 'blur(0px)', 'blur(6px)'],
          }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: t.d, times: [0, 0.2, 0.65, 1] }}
        >
          <Photo tone={[8, 4, 5][i]} className="fill" />
        </motion.span>
      ))}
    </div>
  );
}

/* 3. performance: a playhead sweeps a tiny editing timeline */
const bars = Array.from({ length: 58 }, (_, i) => Math.round(22 + Math.abs(Math.sin(i * 1.7) * 60) + ((i * 37) % 17)));
export function Timeline() {
  return (
    <div className="ill tl">
      <motion.span className="tl-pink" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, ease, delay: 0.3 }}>
        Rectangle
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="m3 11 18-8-8 18-2-8z" /></svg>
      </motion.span>
      <motion.span className="tl-blue" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, ease, delay: 0.45 }}>
        LUT V02
      </motion.span>
      <div className="tl-clips">
        <Photo tone={3} className="fill" />
        <b>+</b>
        <Photo tone={4} className="fill" />
      </div>
      <div className="wave">
        {bars.map((h, i) => (
          <i key={i} style={{ height: `${h}%` }} />
        ))}
        <motion.div className="wave-on" animate={{ width: ['4%', '96%'] }} transition={{ duration: 6, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}>
          {bars.map((h, i) => (
            <i key={i} style={{ height: `${h}%` }} />
          ))}
        </motion.div>
      </div>
      <motion.span className="playhead" animate={{ left: ['4%', '96%'] }} transition={{ duration: 6, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}>
        <i />
      </motion.span>
    </div>
  );
}

/* 4. organic scaling: result chips slide past in opposite directions */
export function Chips() {
  return (
    <div className="ill chips">
      {scales.chips.map((row, ri) => {
        const items = [...row, ...row, ...row, ...row];
        return (
          <div className="crow" key={ri}>
            <motion.div
              className="ctrack"
              animate={{ x: ri % 2 ? ['-50%', '0%'] : ['0%', '-50%'] }}
              transition={{ duration: 22 + ri * 4, repeat: Infinity, ease: 'linear' }}
              style={{ marginLeft: ri === 1 ? -40 : 0 }}
            >
              {items.map((t, i) => (
                <span className="cchip" key={i}>
                  <Check size={17} />
                  {t}
                </span>
              ))}
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}

const arts = [<Call key="c" />, <Folder key="f" />, <Timeline key="t" />, <Chips key="s" />];

export default function Scales() {
  return (
    <section id="how" className="section grey">
      <div className="wrap">
        <SectionHead badge={scales.badge} title={scales.title} />
        <div className="bento">
          {scales.cards.map((c, i) => (
            <Reveal key={c.title} delay={(i % 2) * 0.12} className="bcard-wrap">
              <motion.article className="bcard" whileHover={{ y: -6 }} transition={{ duration: 0.4, ease }}>
                <span className="tag">
                  <Bolt />
                  {c.tag}
                </span>
                {arts[i]}
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
