'use client';
import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { initInvitation } from '@/lib/invitation';
import { MARKUP } from '@/lib/markup';

/**
 * The page body is plain HTML (markup/invitation.html) and all motion lives in
 * lib/invitation.js — the exact same code the static preview runs, so what was
 * tested there is what ships here.
 */
export default function Invitation() {
  useEffect(() => initInvitation(gsap, { ScrollTrigger, ScrollSmoother, SplitText, DrawSVGPlugin }), []);
  return <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}
