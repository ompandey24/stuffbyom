'use client';

import { motion } from 'framer-motion';
import { brand, studio } from '@/content';
import { Arrow, Photo, Reveal, SectionHead, glowMove, ease } from './ui';

/* Apple style liquid glass cards on a plain white background */
export default function Studio() {
  return (
    <section id="studio" className="section studio-sec">
      <div className="wrap">
        <SectionHead badge={studio.badge} title={studio.title} sub={studio.text} />
        <div className="team">
          {studio.people.map((p, i) => (
            <motion.article
              key={p.role}
              className={`person lg ${p.here ? 'here' : 'soon'}`}
              onPointerMove={glowMove}
              initial={{ opacity: 0, y: 70, rotate: i % 2 ? 3 : -3, filter: 'blur(10px)' }}
              whileInView={{ opacity: 1, y: 0, rotate: 0, filter: 'blur(0px)' }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 1, ease, delay: i * 0.12 }}
              whileHover={{ y: -10 }}
            >
              <div className="pface">
                <Photo tone={p.tone} src={p.src} className="fill" />
                {!p.here && <span className="qm">?</span>}
                <span className={`pstat lg ${p.here ? 'on' : ''}`}>{p.here ? 'On the team' : 'Joining soon'}</span>
              </div>
              <h3>{p.role}</h3>
              <p className="pname">{p.name}</p>
              <p>{p.text}</p>
            </motion.article>
          ))}
        </div>
        <Reveal className="center" delay={0.2}>
          <a href={`mailto:${brand.email}?subject=Joining the team`} className="joinlink">
            {studio.join}
            <span><Arrow size={14} /></span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}
