'use client';

import { FormEvent, useState } from 'react';
import { motion } from 'framer-motion';
import { brand, contact, ui } from '@/content';
import { Arrow, Magnetic, SectionHead, ease } from './ui';

export default function Contact() {
  const [budget, setBudget] = useState(contact.budgets[1]);
  const [sent, setSent] = useState(false);

  // opens the visitor's email app with the message filled in
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = `Service: ${f.get('service')}\nBudget: ${budget}\n\n${f.get('message')}\n\n${f.get('name')}\n${f.get('email')}`;
    location.href = `mailto:${brand.email}?subject=${encodeURIComponent('New project from ' + f.get('name'))}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <section id="contact" className="section grey">
      <div className="wrap">
        <SectionHead badge={contact.badge} title={contact.title} sub={contact.sub} />
        <div className="cgrid">
          <motion.form
            className="cform"
            onSubmit={submit}
            initial={{ opacity: 0, y: 60, filter: 'blur(10px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 1, ease }}
          >
            <a className="mailchip" href={`mailto:${brand.email}`}>&#9993; {brand.email}</a>
            <div className="two">
              <label>{ui.form.name}<input name="name" placeholder={ui.form.namePh} required /></label>
              <label>{ui.form.email}<input name="email" type="email" placeholder={ui.form.emailPh} required /></label>
            </div>
            <label>
              {ui.form.service}
              <select name="service" defaultValue="">
                <option value="" disabled>{ui.form.select}</option>
                {contact.services.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <fieldset>
              <legend>{ui.form.budget}</legend>
              <div className="budgets">
                {contact.budgets.map((b) => (
                  <button type="button" key={b} className={budget === b ? 'on' : ''} onClick={() => setBudget(b)}>
                    {budget === b && <motion.i layoutId="budget" className="bud-bg" transition={{ duration: 0.45, ease }} />}
                    <span>{b}</span>
                  </button>
                ))}
              </div>
            </fieldset>
            <label>{ui.form.vision}<textarea name="message" rows={4} placeholder={ui.form.visionPh} /></label>
            <Magnetic strength={0.15}>
              <button className="btn btn-dark submit" type="submit">
                {sent ? ui.form.thanks : ui.form.submit}
                <span className="btn-ar"><Arrow size={14} /></span>
              </button>
            </Magnetic>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
