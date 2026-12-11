'use client';
import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { WEDDING, mapUrl } from '@/lib/wedding';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** The scroll stepper: a gold line draws down the centre; each step lights up as the line reaches it. */
export default function Timeline() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const tl = root.current!;
    gsap.to('.tl-fill', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: tl, start: 'top 62%', end: 'bottom 62%', scrub: .6 } });
    gsap.utils.toArray<HTMLElement>('.step').forEach(step => {
      const ic = step.querySelector('.ic'), tx = step.querySelector('.tx'), node = step.querySelector('.node');
      const fromX = step.matches(':nth-child(odd)') ? -24 : 24;
      const t = gsap.timeline({ paused: true })
        .to(node, { backgroundColor: '#AE8848', borderColor: '#AE8848', boxShadow: '0 0 0 6px rgba(174,136,72,.14)', duration: .35 })
        .fromTo(tx, { autoAlpha: 0, x: fromX }, { autoAlpha: 1, x: 0, duration: .8, ease: 'power3.out' }, '<.05')
        .fromTo(ic, { autoAlpha: 0, scale: .86, y: 10 }, { autoAlpha: 1, scale: 1, y: 0, duration: 1, ease: 'power3.out' }, '<.12');
      ScrollTrigger.create({ trigger: node, start: 'top 62%', onEnter: () => t.play(), onLeaveBack: () => t.reverse() });
    });
  }, { scope: root });

  return (
    <div className="tl tl-gsap" id="tl" ref={root}>
      <div className="tl-track"><div className="tl-fill" /></div>
      {WEDDING.events.map(e => (
        <article className="step" key={e.name}>
          <div className="ic" style={{ backgroundPosition: e.icon }} role="img" aria-label={`${e.name} illustration`} />
          <span className="node" aria-hidden="true" />
          <div className="tx">
            <p className="it">{e.day}</p>
            <p className="tm">{e.time}</p>
            <p className="ev">{e.name}</p>
            <p className="it">{e.venue}</p>
            <a className="link" href={mapUrl(e.venue)} target="_blank" rel="noopener">Directions</a>
          </div>
        </article>
      ))}
    </div>
  );
}
