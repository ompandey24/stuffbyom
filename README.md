# Video editor agency website

Next.js (App Router) + Framer Motion + Lenis smooth scroll. White theme with a lime accent.
Start: one editor. Built to grow into a studio.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Change the content

- **All text, prices, services, FAQ, links, Calendly:** `src/content.ts`
  - In headings, `*word*` gets a lime marker and `_word_` becomes italic serif.
  - Calendly: set `brand.calendly` to your link and the calendar shows in the contact section.
  - Videos: for every item in `reels` and `longs` set `embed` (YouTube/Vimeo embed link), `src` (mp4 in /public) and `thumb` (image).
  - Client chat screenshots: add `img: '/chats/1.png'` to a chat in `reviews.chats`.
- **Colours:** `src/app/extra.css` (`--acc` is the lime) and `src/app/globals.css`
- **Sections:** one file each in `src/components/`
- **All-work page:** `/work`

## Build for production

```bash
npm run build
npm start
```
