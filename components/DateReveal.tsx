'use client';
import { useEffect, useRef, useState } from 'react';
import { WEDDING } from '@/lib/wedding';

function paintFoil(cv: HTMLCanvasElement) {
  const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.max(1, Math.round(r.width * d)); cv.height = Math.max(1, Math.round(r.height * d));
  const x = cv.getContext('2d')!, W = cv.width, H = cv.height;
  const g = x.createLinearGradient(0, 0, W, H);
  ([[0, '#E9D7B4'], [.35, '#F6ECD8'], [.55, '#DCC394'], [.8, '#F1E3C6'], [1, '#D6BB8A']] as const).forEach(([o, c]) => g.addColorStop(o, c));
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const img = x.getImageData(0, 0, W, H), p = img.data;
  for (let i = 0; i < p.length; i += 4) { const n = (Math.random() - .5) * 14; p[i] += n; p[i + 1] += n; p[i + 2] += n * .8; }
  x.putImageData(img, 0, 0);
  return x;
}

function Square({ value, label, wide, done, onDone }: { value: string; label: string; wide?: boolean; done: boolean; onDone: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const cb = useRef(onDone); cb.current = onDone;
  useEffect(() => {
    const onDone = () => cb.current();
    const c = cv.current!; let x = paintFoil(c), down = false, last: [number, number] = [0, 0], n = 0;
    const pt = (e: PointerEvent): [number, number] => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
    const ratio = () => { const d = x.getImageData(0, 0, c.width, c.height).data; let k = 0, t = 0; for (let i = 3; i < d.length; i += 64) { t++; if (d[i] < 40) k++; } return k / t; };
    const scratch = (a: [number, number], b: [number, number]) => { x.globalCompositeOperation = 'destination-out'; x.lineCap = 'round'; x.lineWidth = c.width * .24; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); if (++n % 6 === 0 && ratio() > .45) onDone(); };
    const pd = (e: PointerEvent) => { down = true; last = pt(e); c.setPointerCapture(e.pointerId); scratch(last, [last[0] + .1, last[1]]); };
    const pm = (e: PointerEvent) => { if (!down) return; const p = pt(e); scratch(last, p); last = p; };
    const pu = () => { down = false; if (ratio() > .3) onDone(); };
    const rs = () => { x = paintFoil(c); };
    c.addEventListener('pointerdown', pd); c.addEventListener('pointermove', pm); c.addEventListener('pointerup', pu); c.addEventListener('pointercancel', pu);
    addEventListener('resize', rs);
    return () => { c.removeEventListener('pointerdown', pd); c.removeEventListener('pointermove', pm); c.removeEventListener('pointerup', pu); c.removeEventListener('pointercancel', pu); removeEventListener('resize', rs); };
  }, []);
  return (
    <div className={`sq${done ? ' done' : ''}`}>
      <b className={wide ? 'w' : undefined}>{value}</b>
      <canvas ref={cv} tabIndex={0} aria-label={`Scratch to reveal the ${label.toLowerCase()}`} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onDone(); } }} />
      <small>{label}</small>
    </div>
  );
}

export default function DateReveal() {
  const [done, setDone] = useState([false, false, false]);
  const all = done.every(Boolean);
  const mark = (i: number) => () => setDone(d => (d[i] ? d : d.map((v, k) => (k === i ? true : v))));
  const { day, month, year, when } = WEDDING.dateParts;
  return (
    <section className={`s date${all ? ' revealed' : ''}`} id="date">
      <h2 className="rv">The Date</h2>
      <p className="spark rv">{all ? 'We hope you can be there' : 'Scratch to reveal the date'}</p>
      <div className="squares rv">
        <Square value={day} label="Day" done={done[0]} onDone={mark(0)} />
        <Square value={month} label="Month" wide done={done[1]} onDone={mark(1)} />
        <Square value={year} label="Year" done={done[2]} onDone={mark(2)} />
      </div>
      <button className="link" onClick={() => setDone([true, true, true])}>Reveal all</button>
      <p className="it when">{when}</p>
    </section>
  );
}
