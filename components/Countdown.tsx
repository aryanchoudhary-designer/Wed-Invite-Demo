'use client';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { WEDDING } from '@/lib/wedding';

export default function Countdown() {
  const T = new Date(WEDDING.date).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const petals = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ l: (i * 37) % 100, s: 10 + (i * 7) % 10, t: 8 + (i % 7), d: -((i * 1.7) % 12) })), []);
  const s = now === null ? 0 : Math.max(0, Math.floor((T - now) / 1000));
  const units: [number, string][] = [[Math.floor(s / 86400), 'Days'], [Math.floor(s % 86400 / 3600), 'Hours'], [Math.floor(s % 3600 / 60), 'Minutes'], [s % 60, 'Seconds']];
  return (
    <section className="s cd-s">
      <div className="petals" aria-hidden="true">{petals.map((p, i) => <i key={i} style={{ left: `${p.l}%`, ['--s' as any]: `${p.s}px`, ['--t' as any]: `${p.t}s`, ['--d' as any]: `${p.d}s` }} />)}</div>
      <h2 className="rv">The Celebration Begins</h2>
      <div className="cd rv" aria-live="off">
        {units.map(([v, l], i) => (
          <Fragment key={l}>{i > 0 && <em>:</em>}<div><b>{now === null ? '--' : String(v).padStart(2, '0')}</b><span>{l}</span></div></Fragment>
        ))}
      </div>
    </section>
  );
}
