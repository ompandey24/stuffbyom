'use client';

import { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { brand, socials } from '@/content';

/* simple logos. Swap any of them for your own SVG if you like. */
const logos: Record<string, React.ReactNode> = {
  instagram: <><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.9" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.9" /><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" /></>,
  linkedin: <path fill="currentColor" d="M5.2 9h3.1v10H5.2zM6.7 4.2a1.8 1.8 0 1 1 0 3.600 1.8 1.8 0 0 1 0-3.600zM10.400 9h3v1.400c.5-.9 1.600-1.700 3.200-1.700 3 0 3.700 2 3.700 4.600V19h-3.100v-5.300c0-1.300 0-2.800-1.700-2.800s-2 1.300-2 2.700V19h-3.100z" />,
  facebook: <path fill="currentColor" d="M13.500 21v-7.500h2.600l.4-3h-3V8.600c0-.9.300-1.500 1.600-1.500h1.600V4.400c-.3 0-1.200-.1-2.300-.1-2.300 0-3.900 1.400-3.900 4v2.200H8v3h2.500V21z" />,
  x: <path fill="currentColor" d="M17.800 3.500h3L14.200 11l7.800 9.500h-6.100l-4.800-5.800-5.500 5.800H2.600l7-7.700L2.100 3.500h6.200l4.300 5.300zm-1.100 15.200h1.700L7.400 5.200H5.600z" />,
  email: <><rect x="3" y="5.5" width="18" height="13" rx="3" fill="none" stroke="currentColor" strokeWidth="1.9" /><path d="m4 8 8 5.500L20 8" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></>,
  youtube: <><rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="none" stroke="currentColor" strokeWidth="1.9" /><path fill="currentColor" d="m10.300 9.200 5 2.800-5 2.800z" /></>,
  tiktok: <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M14 4v10.200a3.600 3.600 0 1 1-3.600-3.600M14 4c.3 2.400 1.800 3.800 4.200 4" />,
  behance: <path fill="currentColor" d="M3 6.500h5.200c1.900 0 3 .9 3 2.400 0 1-.5 1.700-1.400 2 1.200.3 1.900 1.100 1.900 2.400 0 1.800-1.300 2.800-3.400 2.800H3zm2.200 3.700h2.400c.8 0 1.300-.3 1.300-1s-.5-1-1.300-1H5.200zm0 4.700h2.700c.9 0 1.400-.4 1.400-1.100s-.5-1.200-1.400-1.200H5.200zM15.300 8h4.400v1.200h-4.400zm2.200 2.200c2.100 0 3.300 1.500 3.300 3.700h-5.200c.1 1.100.8 1.700 1.900 1.700.7 0 1.300-.3 1.500-.9h1.700c-.3 1.400-1.600 2.300-3.200 2.300-2.200 0-3.700-1.500-3.700-3.600s1.500-3.200 3.700-3.200zm-1.600 3h3.100c-.1-1-.7-1.600-1.600-1.600s-1.400.5-1.500 1.600z" />,
  whatsapp: <path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />,
  telegram: <path fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" d="M20.500 4 3.400 10.700c-.7.300-.7 1.300.1 1.500l4.200 1.300 1.600 5c.2.600.9.800 1.400.3l2.400-2.300 4.300 3.200c.5.400 1.200.1 1.400-.5L21.800 5c.2-.7-.5-1.300-1.300-1zM8 13.400l9.500-6-7 7.400-.4 3.100z" />,
  pinterest: <path fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" d="M12 3.500a8.500 8.500 0 0 0-3.100 16.400c-.1-.7-.1-1.800 0-2.600l1-4.300s-.3-.5-.3-1.300c0-1.200.7-2.100 1.600-2.100.7 0 1.100.5 1.100 1.200 0 .7-.5 1.800-.7 2.800-.2.8.4 1.500 1.200 1.500 1.500 0 2.700-1.600 2.700-3.900 0-2-1.500-3.500-3.600-3.500-2.400 0-3.900 1.800-3.900 3.700 0 .7.300 1.500.6 1.900M10 21l1-4" />,
};

function Icon({ s, mx }: { s: (typeof socials)[number]; mx: MotionValue<number> }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const dist = useTransform(mx, (v) => {
    const b = ref.current?.getBoundingClientRect();
    return b ? v - (b.left + b.width / 2) : 999;
  });
  // the WhatsApp icon uses the WhatsApp link from "Name, email & links"
  const link = s.icon === 'whatsapp' ? brand.whatsapp : s.href;
  const handle = s.icon === 'email' ? brand.email : s.handle;
  const scale = useSpring(useTransform(dist, [-90, 0, 90], [1, 1.55, 1]), { mass: 0.1, stiffness: 220, damping: 14 });
  const lift = useSpring(useTransform(dist, [-90, 0, 90], [0, -10, 0]), { mass: 0.1, stiffness: 220, damping: 14 });
  return (
    <span className="dkw">
    <motion.a
      ref={ref}
      className="dk"
      href={link || (s.icon === 'email' ? `mailto:${brand.email}` : '#')}
      target={link ? '_blank' : undefined}
      rel="noopener noreferrer"
      aria-label={s.name}
      title={s.name}
      style={{ scale, y: lift }}
      onClick={(e) => { if (!link && s.icon !== 'email') e.preventDefault(); }}
      data-cursor={s.name}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>{logos[s.icon]}</svg>
    </motion.a>
    {handle ? <span className="dk-tip"><small>{s.name}</small>{handle}</span> : null}
    </span>
  );
}

/* Apple dock style row of social icons: they grow as the pointer gets close */
export default function Socials() {
  const mx = useMotionValue(-9999);
  return (
    <div className="dock lg" onPointerMove={(e) => e.pointerType === 'mouse' && mx.set(e.clientX)} onPointerLeave={() => mx.set(-9999)}>
      {socials.map((s) => (
        <Icon key={s.name} s={s} mx={mx} />
      ))}
    </div>
  );
}
