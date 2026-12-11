import { ARCH_PATH, ARCH_VIEWBOX } from '@/lib/arch';

/** Photo framed in the cusped Mughal arch, with a gold outline and a fine inner line. */
export function ArchPhoto({ src, label, id }: { src: string; label: string; id: string }) {
  return (
    <svg viewBox={ARCH_VIEWBOX} preserveAspectRatio="none" role="img" aria-label={label}>
      <defs><clipPath id={id}><path d={ARCH_PATH} /></clipPath></defs>
      <g clipPath={`url(#${id})`}><image className="arch-img" href={src} x={-10} y={-34} width={220} height={344} preserveAspectRatio="xMidYMid slice" /></g>
      <path d={ARCH_PATH} fill="none" stroke="#AE8848" strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
      <path d={ARCH_PATH} transform="translate(5 5.5) scale(.95 .965)" fill="none" stroke="#FFF8EC" strokeOpacity={.85} strokeWidth={.8} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function ArchOutline() {
  return (
    <svg className="inv-ln" viewBox={ARCH_VIEWBOX} preserveAspectRatio="none" aria-hidden="true">
      <path d={ARCH_PATH} fill="rgba(255,253,250,.72)" stroke="#AE8848" strokeWidth={1} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
