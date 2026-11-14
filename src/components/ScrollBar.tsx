'use client';

import { motion, useScroll, useSpring } from 'framer-motion';

/* thin lime line at the top that fills as you scroll */
export default function ScrollBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  return <motion.div className="scrollbar" style={{ scaleX }} />;
}
