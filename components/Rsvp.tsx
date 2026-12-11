'use client';
import { useEffect, useState } from 'react';
import { WEDDING } from '@/lib/wedding';

type Reply = { nm: string; att: string; gs: string; ev: string[]; msg: string };
const KEY = 'pa-rsvp';
const blank: Reply = { nm: '', att: 'Joyfully accepts', gs: '2', ev: WEDDING.events.map(e => e.name), msg: '' };

export default function Rsvp() {
  const [r, setR] = useState<Reply>(blank);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState('Copy message');
  useEffect(() => { try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d) setR({ ...blank, ...d }); } catch {} }, []);
  const set = (p: Partial<Reply>) => setR(o => { const n = { ...o, ...p }; try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} return n; });
  const yes = r.att.startsWith('Joy');
  const text = `RSVP · ${WEDDING.groom.name} & ${WEDDING.bride.name}\nName: ${r.nm}\n${r.att}` + (yes ? `\nGuests: ${r.gs}\nAttending: ${r.ev.join(', ') || '—'}` : '') + (r.msg ? `\nWish: ${r.msg}` : '');

  if (sent) return (
    <div className="ty">
      <p className="big">Thank you</p>
      <p className="txt">{yes ? `We can't wait to celebrate with you, ${r.nm}. Tap below to send your reply to the family.` : `We'll miss you, ${r.nm}. Please send your reply to the family below.`}</p>
      <a className="pill solid" href={`https://wa.me/${WEDDING.whatsapp}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener">Send on WhatsApp</a>
      <div className="ty-row">
        <button className="link" type="button" onClick={async () => { try { await navigator.clipboard.writeText(text); setCopied('Copied'); } catch { setCopied('Copy not available'); } setTimeout(() => setCopied('Copy message'), 2000); }}>{copied}</button>
        <button className="link" type="button" onClick={() => setSent(false)}>Edit reply</button>
      </div>
    </div>
  );

  return (
    <form id="f" className="rv" noValidate onSubmit={e => { e.preventDefault(); if (!r.nm.trim()) { setErr('Please add your name so the family knows who replied.'); return; } setErr(''); setSent(true); }}>
      <label className="lb" htmlFor="nm">Your name</label>
      <input type="text" id="nm" autoComplete="name" placeholder="Full name" value={r.nm} onChange={e => set({ nm: e.target.value })} />
      <span className="lb">Will you join us?</span>
      <div className="opts">
        {['Joyfully accepts', 'Regretfully declines'].map(v => (
          <label key={v}><input type="radio" name="att" value={v} checked={r.att === v} onChange={() => set({ att: v })} /><span>{v.replace('accepts', 'accept').replace('declines', 'decline')}</span></label>
        ))}
      </div>
      <label className="lb" htmlFor="gs">Number of guests</label>
      <select id="gs" value={r.gs} onChange={e => set({ gs: e.target.value })}>{[1, 2, 3, 4, 5, 6].map(n => <option key={n}>{n}</option>)}</select>
      <span className="lb">Celebrations you&apos;ll attend</span>
      <div className="opts">
        {WEDDING.events.map(e => (
          <label key={e.name}><input type="checkbox" checked={r.ev.includes(e.name)} onChange={x => set({ ev: x.target.checked ? [...r.ev, e.name] : r.ev.filter(n => n !== e.name) })} /><span>{e.name}</span></label>
        ))}
      </div>
      <label className="lb" htmlFor="msg">A wish for the couple</label>
      <textarea id="msg" rows={2} placeholder="Optional" value={r.msg} onChange={e => set({ msg: e.target.value })} />
      <p className="err" aria-live="polite">{err}</p>
      <button className="pill solid" type="submit">Send RSVP</button>
    </form>
  );
}
