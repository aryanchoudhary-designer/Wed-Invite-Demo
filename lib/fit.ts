/**
 * Keeps display type inside its box whatever the font's real width
 * (script fonts vary a lot). Only ever shrinks, never grows past the CSS size.
 * `.fit` spans measure against their parent; headings measure against themselves.
 */
export function fitOne(el: HTMLElement) {
  el.style.fontSize = '';
  for (let i = 0; i < 3; i++) {
    const box = el.classList.contains('fit') ? el.parentElement! : el, cs = getComputedStyle(box);
    const max = box.clientWidth - (box === el ? 0 : parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight)), w = el.scrollWidth;
    if (w <= max || max <= 0) break;
    el.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(el).fontSize) * max / w * 0.96)}px`;
  }
}
export function fitAll(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('.fit, h2').forEach(fitOne);
}
