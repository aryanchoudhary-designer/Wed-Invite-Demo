'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Opening from './Opening';
import { ArchPhoto, ArchOutline } from './Arch';
import DateReveal from './DateReveal';
import Timeline from './Timeline';
import Countdown from './Countdown';
import Rsvp from './Rsvp';
import FitText from './FitText';
import { WEDDING, mapUrl } from '@/lib/wedding';
import { fitAll } from '@/lib/fit';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Invitation() {
  const main = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const run = () => fitAll(main.current!);
    run(); document.fonts?.ready.then(run);
    const ro = new ResizeObserver(run); ro.observe(document.body);
    return () => ro.disconnect();
  }, []);
  const onOpen = useCallback(() => { document.documentElement.classList.remove('locked'); setOpen(true); }, []);

  useGSAP(() => {
    if (!open) return;
    const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // section reveals, staggered as they enter
    ScrollTrigger.batch('.rv', { start: 'top 88%', once: true, onEnter: (els: Element[]) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: .12, onStart() { els.forEach((e: Element) => e.classList.add('in')); } }) });
    if (rm) { document.querySelector('.inv')?.classList.add('in'); return; }
    // hero: photo drifts slower than the page
    gsap.to('.hero .arch-img', { attr: { y: -14 }, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    // invitation arch draws in
    gsap.from('.inv', { scale: .94, opacity: 0, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.inv', start: 'top 80%', onEnter: () => document.querySelector('.inv')?.classList.add('in') } });
    // venue photo: slow zoom out while in view
    gsap.fromTo('.vph img', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.vph', start: 'top bottom', end: 'bottom top', scrub: true } });
  }, { scope: main, dependencies: [open] });

  return (
    <>
      <Opening onOpen={onOpen} />
      <main ref={main}>
        <section className="s hero" id="hero">
          <p className="cap rv">Together with their families</p>
          <div className="arch rv"><ArchPhoto src="/assets/hero.jpg" id="heroclip" label="A bride and groom walking hand in hand through a palace courtyard lined with pastel flowers" /></div>
          <h1 className="names rv"><FitText>{WEDDING.groom.name}</FitText><i>&amp;</i><FitText>{WEDDING.bride.name}</FitText></h1>
          <p className="it rv">are getting married</p>
          <a className="scroll rv" href="#date">Scroll down<svg width="14" height="22" viewBox="0 0 14 22" aria-hidden="true"><path d="M7 1v18M1 13l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1" /></svg></a>
        </section>

        <DateReveal />

        <section className="s invite">
          <div className="inv">
            <ArchOutline />
            <div className="inv-tx">
              <p className="cap">You are invited to the wedding of</p>
              <p className="nm"><FitText>{WEDDING.groom.name}</FitText></p>
              <p className="it">son of {WEDDING.groom.parents}</p>
              <p className="with">with</p>
              <p className="nm"><FitText>{WEDDING.bride.name}</FitText></p>
              <p className="it">daughter of {WEDDING.bride.parents}</p>
            </div>
          </div>
          <div className="dear rv">
            <h2>Dear family &amp; friends</h2>
            <p className="txt">Some days are meant to be shared. Join us for four days of colour, music, laughter and love as two families become one.</p>
          </div>
        </section>

        <section className="s tl-s" id="events">
          <h2 className="rv">The Celebrations</h2>
          <p className="it rv">29 January — 1 February 2027</p>
          <Timeline />
        </section>

        <Countdown />

        <section className="s venue" id="venue">
          <h2 className="rv">Location</h2>
          <p className="cap rv">{WEDDING.venue.name}</p>
          <p className="it rv">{WEDDING.venue.address}</p>
          <figure className="vph rv"><img src="/assets/venue.jpg" alt="An ivory marble palace courtyard at dusk with a reflecting pool and pastel florals" /></figure>
          <a className="pill rv" href={mapUrl(`${WEDDING.venue.name} ${WEDDING.venue.address}`)} target="_blank" rel="noopener">Open in Maps</a>
        </section>

        <section className="s rsvp" id="rsvp">
          <h2 className="rv">Kindly Reply</h2>
          <p className="it rv">by {WEDDING.rsvpBy}</p>
          <Rsvp />
        </section>

        <footer className="s closing">
          <img className="garland" src="/assets/garland.jpg" alt="" />
          <p className="big">With love</p>
          <p className="cap">{WEDDING.groom.name} &amp; {WEDDING.bride.name} · {WEDDING.hashtag}</p>
          <div className="ct">
            {[WEDDING.groom, WEDDING.bride].map((p, i) => (
              <a key={i} href={`tel:${p.contact.phone.replace(/\s/g, '')}`}><i>{p.contact.name}, {i ? "bride's" : "groom's"} family</i>{p.contact.phone}</a>
            ))}
          </div>
        </footer>
      </main>
    </>
  );
}
