# Prabhsimran & Aarzoo — wedding invitation (Next.js + GSAP)

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

Deploy: push to GitHub and import the repo in Vercel (no settings needed).

## Edit the details
Everything (names, parents, dates, events, venue, WhatsApp number, contacts) is in `lib/wedding.ts`.

## Structure
- `components/Opening.tsx` — filmed envelope → camera sinks into the seal → light
- `components/Arch.tsx` — the cusped Mughal arch (photo frame + outline)
- `components/DateReveal.tsx` — three gold squares to scratch
- `components/Timeline.tsx` — GSAP ScrollTrigger stepper (line draws, steps light up)
- `components/Countdown.tsx`, `components/Rsvp.tsx` (RSVP → WhatsApp)
- `components/Invitation.tsx` — page assembly + section reveals and parallax
- `app/globals.css` — design tokens, type system and all styles
- `public/assets/` — film, photos, line-art and florals
