# Prabhsimran & Aarzoo — wedding invitation (Next.js + GSAP)

```bash
npm install
npm run dev      # http://localhost:3000
```
Deploy: import this repo in Vercel, default settings.

## How it's built
- `markup/invitation.html` — the page (sections, text, images). After editing it run `npm run markup`.
- `lib/invitation.js` — every interaction and animation (GSAP 3.15: ScrollSmoother, ScrollTrigger, SplitText, DrawSVG). Timeline events, wedding date and WhatsApp number are at the top of this file.
- `app/globals.css` — design tokens, the type system and all styles.
- `public/fonts` — Great Vibes, Cinzel and Cormorant, self-hosted (same rendering on every device).
- `public/assets` — film, photographs, line-art and florals.

## Motion
Smooth scrolling; script headings and names write themselves in; body copy rises line by line; arched photos open from the ground up;
the invitation arch draws itself as you scroll; the celebrations timeline line is drawn by the scroll and each step lights up;
countdown digits roll; date squares are scratched to reveal, with a sparkle and an add-to-calendar link. Reduced-motion is respected.
