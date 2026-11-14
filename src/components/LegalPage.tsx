'use client';

import { brand, legal, ui } from '@/content';
import Nav from './Nav';

type Doc = { title: string; updated: string; intro: string; sections: { heading: string; text: string }[] };

/* a section's text: blank line = new paragraph, lines starting with "- " = a bullet list */
function Body({ text }: { text: string }) {
  const blocks = text.split(/\n\s*\n/);
  return (
    <>
      {blocks.map((b, i) => {
        const lines = b.split('\n');
        const items = lines.filter((l) => l.trim().startsWith('- '));
        const intro = lines.filter((l) => !l.trim().startsWith('- ')).join(' ');
        return (
          <div key={i}>
            {intro && <p>{intro}</p>}
            {items.length > 0 && <ul>{items.map((l, j) => <li key={j}>{l.trim().slice(2)}</li>)}</ul>}
          </div>
        );
      })}
    </>
  );
}

/* Privacy Policy and Terms & Conditions. The words come from the admin ("Privacy & Terms"). */
export default function LegalPage({ doc }: { doc: 'privacy' | 'terms' }) {
  const raw = legal[doc] as Doc;
  const fill = (t: string) => t.split('{name}').join(brand.name);
  const d: Doc = { ...raw, intro: fill(raw.intro), sections: raw.sections.map((s) => ({ heading: fill(s.heading), text: fill(s.text) })) };
  const other = doc === 'privacy' ? { label: legal.terms.title, href: '/terms/' } : { label: legal.privacy.title, href: '/privacy/' };
  return (
    <>
      <Nav home="/" />
      <main className="section legal">
        <div className="wrap">
          <a href="/" className="backlink" data-cursor="">
            <span aria-hidden>&#8592;</span> {ui.work.back}
          </a>
          <h1>{d.title}</h1>
          <p className="legal-up">Last updated: {d.updated}</p>
          <p className="legal-intro">{d.intro}</p>
          {d.sections.map((s, i) => (
            <section key={i}>
              <h2>{i + 1}. {s.heading}</h2>
              <Body text={s.text} />
            </section>
          ))}
          <div className="legal-links">
            <a className="btn btn-ghost" href={other.href}>{other.label}</a>
            <a className="btn btn-dark" href="/">{brand.name}</a>
          </div>
        </div>
      </main>
    </>
  );
}
