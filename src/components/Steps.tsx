'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { brand, scales, steps } from '@/content';
import { Bolt, Photo, Reveal, SectionHead, glowMove, ease } from './ui';
import { Call, Chips, Folder, Timeline } from './Scales';
import Socials from './Socials';

const arts = [<Call key="c" />, <Folder key="f" />, <Timeline key="t" />, <Chips key="s" />];

/* "Simple steps, premium results" on top like the other headings, then your photo with the social dock beside the four step cards */
export default function Steps() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const shift = useTransform(scrollYProgress, [0, 1], ['-4%', '4%']);

  return (
    <section id="process" className="section steps2-sec">
      <div className="wrap">
        <SectionHead badge={steps.badge} title={steps.title} />
        <div className="steps2" ref={ref}>
          <div className="stleft">
            <motion.div
              className="stphoto" data-cursor={brand.name}
              initial={{ opacity: 0, y: 70, scale: 0.94, filter: 'blur(12px)' }}
              whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 1.1, ease }}
            >
              <motion.div className="stimg" style={{ y: shift }}>
                <Photo tone={steps.photo.tone} src={steps.photo.src} className="fill" />
              </motion.div>
              <motion.div className="stcap lg" onPointerMove={glowMove} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease, delay: 0.6 }}>
                <b>{steps.photo.hi}</b>
                <span>{steps.photo.text}</span>
              </motion.div>
            </motion.div>
            <Reveal delay={0.2}>
              <Socials />
            </Reveal>
          </div>

          <div className="pcards">
            {scales.cards.map((c, i) => (
              <motion.article
                key={c.title}
                className="pcard"
                initial={{ opacity: 0, y: 50, filter: 'blur(10px)' }}
                whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.9, ease, delay: (i % 2) * 0.12 }}
                whileHover={{ y: -6 }}
              >
                <span className="tag"><Bolt />{c.tag}</span>
                {arts[i]}
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
