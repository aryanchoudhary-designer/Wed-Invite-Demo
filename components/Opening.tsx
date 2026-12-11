'use client';
import { useEffect, useMemo, useRef, useState } from 'react';

/** Filmed envelope → camera sinks into the wax seal → light → onOpen() */
export default function Opening({ onOpen }: { onOpen: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<'idle' | 'go' | 'dive' | 'bloom' | 'gone'>('idle');
  const dust = useMemo(() => Array.from({ length: 30 }, () => {
    const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 300;
    return { s: 3 + Math.random() * 6, x: Math.cos(a) * d, y: Math.sin(a) * d, d: .2 + Math.random() * .8 };
  }), []);

  const finish = () => setPhase(p => (p === 'bloom' || p === 'gone' ? p : 'bloom'));
  const dive = () => setPhase(p => (p === 'go' ? 'dive' : p));

  useEffect(() => {
    if (phase === 'dive') { video.current?.pause(); const t = setTimeout(finish, 1300); return () => clearTimeout(t); }
    if (phase === 'bloom') { const t = setTimeout(() => { setPhase('gone'); onOpen(); }, 450); return () => clearTimeout(t); }
  }, [phase, onOpen]);

  const start = () => {
    setPhase('go');
    const v = video.current; if (!v) return dive();
    try { v.currentTime = .25; v.playbackRate = 1.2; } catch {}
    v.play().catch(() => setPhase('dive'));
  };

  return (
    <>
      {phase !== 'gone' && <div id="splash" role="dialog" aria-label="Sealed invitation" className={phase === 'idle' ? '' : phase === 'go' ? 'go' : 'go dive'}>
        <div className="vf"><div className="st">
          <video ref={video} id="sv" src="/assets/splash.mp4" poster="/assets/poster.jpg" playsInline muted preload="auto"
            onTimeUpdate={e => { const v = e.currentTarget; if (v.duration && v.currentTime >= v.duration - .08) dive(); }}
            onEnded={dive} onError={() => phase !== 'idle' && setPhase('dive')} />
          <div className="sealglow" />
        </div></div>
        <div className="dust">{dust.map((p, i) => <i key={i} style={{ ['--s' as any]: `${p.s}px`, ['--x' as any]: `${p.x}px`, ['--y' as any]: `${p.y}px`, ['--d' as any]: `${p.d}s` }} />)}</div>
        <button id="tap" aria-label="Open the invitation" onClick={start}><span className="tapl">Tap the seal to open</span></button>
        <button id="skip" onClick={finish}>Skip</button>
      </div>}
      <div id="bloom" className={phase === 'bloom' ? 'on' : phase === 'gone' ? 'on out' : ''} aria-hidden="true" />
    </>
  );
}
