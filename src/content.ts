// All the site text, links, videos and photos live in /data/site.json.
// Edit it from the admin panel (run Open-Admin.bat), no need to touch code.
// In headings: *word* gets a lime marker, _word_ is plain emphasis.
import site from '../data/site.json';

export type Video = { title: string; embed: string; src: string; thumb: string; tone: number; views: string; likes: string };
export type Chat = { kind: 'ig' | 'wa'; link?: string; lines: { text: string; mine?: boolean }[]; time?: string; img?: string };

export const brand = site.brand;
export const navLinks = site.navLinks as [string, string][];
export const hero = site.hero;
export const stats = site.stats;
export const tools = site.tools;
export const bigWords = site.bigWords;
export const compare = site.compare;
export const work = site.work;
export const reels = site.reels as Video[];
export const longs = site.longs as Video[];
export const FEATURED = Number(site.work.featured) || 8;
export const FEATURED_LONG = Number((site.work as { featuredLong?: number }).featuredLong) || 8;
export const services = site.services;
export const scales = site.scales;
export const studio = site.studio;
export const pricing = site.pricing;
export const faq = site.faq;
export const contact = site.contact;
export const cta = site.cta;
export const footer = site.footer;
export const clients = site.clients;
export const steps = site.steps;
export const socials = site.socials;
export const pinboard = site.pinboard;
export const ui = site.ui;
export const legal = site.legal;
