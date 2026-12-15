/* =========================================================
   Prabhsimran & Aarzoo — interactions & motion (GSAP 3.15)
   Used as-is by the static site and by the Next.js app (initInvitation).
   ========================================================= */
(function (root) {
'use strict';

/* ------------------------------------------------------------------
   CONTENT — the celebrations shown in the timeline and the RSVP
------------------------------------------------------------------ */
var WEDDING = {
  date: '2027-01-31T19:30:00+05:30',
  whatsapp: '919876543210',
  events: [
    { name:'Mehndi',    icon:'0 0',       day:'Friday, 29 January',   time:'4:00 pm', venue:"The bride's home, Mohali" },
    { name:'Sangeet',   icon:'100% 0',    day:'Saturday, 30 January', time:'7:00 pm', venue:'The Lotus Banquet, Chandigarh' },
    { name:'Wedding',   icon:'0 100%',    day:'Sunday, 31 January',   time:'7:30 pm', venue:'The Ivory Courtyard, Zirakpur' },
    { name:'Reception', icon:'100% 100%', day:'Monday, 1 February',   time:'7:30 pm', venue:'Rosewood Lawns, Zirakpur' }
  ]
};

function initInvitation(gsap, P) {
  if (document.documentElement.dataset.inv) return function () {};
  document.documentElement.dataset.inv = '1';
  var ScrollTrigger = P.ScrollTrigger, ScrollSmoother = P.ScrollSmoother, SplitText = P.SplitText, DrawSVGPlugin = P.DrawSVGPlugin;
  gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText, DrawSVGPlugin);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = matchMedia('(pointer: fine)').matches;
  var mapUrl = function (v) { return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(v); };
  var cleanups = [];

  /* ---------- build data-driven parts ---------- */
  $('#tl').insertAdjacentHTML('beforeend', WEDDING.events.map(function (e) {
    return '<article class="step">' +
      '<div class="ic" style="background-position:' + e.icon + '" role="img" aria-label="' + esc(e.name) + ' illustration"></div>' +
      '<span class="node" aria-hidden="true"></span>' +
      '<div class="tx"><p class="it">' + esc(e.day) + '</p><p class="tm foil">' + esc(e.time) + '</p><p class="ev">' + esc(e.name) + '</p>' +
      '<p class="it">' + esc(e.venue) + '</p><a class="link" href="' + mapUrl(e.venue) + '" target="_blank" rel="noopener">Directions</a></div></article>';
  }).join(''));
  $('#evc').innerHTML = WEDDING.events.map(function (e) {
    return '<label><input type="checkbox" value="' + esc(e.name) + '" checked><span>' + esc(e.name) + '</span></label>';
  }).join('');

  /* ---------- display type never overflows, whatever the font ---------- */
  function fitOne(el) {
    el.style.fontSize = '';
    for (var i = 0; i < 3; i++) {
      var box = el.classList.contains('fit') ? el.parentElement : el, cs = getComputedStyle(box);
      var max = box.clientWidth - (box === el ? 0 : parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight));
      var w = el.classList.contains('fit') ? el.getBoundingClientRect().width - parseFloat(getComputedStyle(el).paddingLeft) * 2 : el.scrollWidth;
      if (w <= max || max <= 0) break;
      el.style.fontSize = Math.floor(parseFloat(getComputedStyle(el).fontSize) * max / w * .96) + 'px';
    }
  }
  function fitAll() { $$('.fit, h2').forEach(fitOne); }
  fitAll();

  /* ---------- smooth scroll ---------- */
  var smoother = RM ? null : ScrollSmoother.create({ wrapper: '#smooth-wrapper', content: '#smooth-content', smooth: 1.25, smoothTouch: .12, effects: true, normalizeScroll: false });
  if (smoother) smoother.paused(true);
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) { var t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); smoother ? smoother.scrollTo(t, true, 'top 10%') : t.scrollIntoView({ behavior: 'smooth' }); });
  });

  /* ---------- start states (only when motion is on) ---------- */
  var writeFrom = { clipPath: 'inset(-25% 102% -25% -4%)' }, writeTo = { clipPath: 'inset(-25% -6% -25% -6%)' };
  if (!RM) {
    gsap.set('.h-in', { autoAlpha: 0, y: 24 });
    gsap.set('#names > *', writeFrom);
    gsap.set('#heroArch', { clipPath: 'inset(100% -4% -4% -4%)' });
    gsap.set('.spr img', { autoAlpha: 0 });
    gsap.set('#heroArch .arch-pic', { scale: 1.22, transformOrigin: '50% 50%' });
  }

  /* ---------- scroll choreography ---------- */
  function scrollMotion() {
    if (RM) return;
    // script headings write themselves in, then the foil catches the light
    $$('h2').forEach(function (h) {
      gsap.timeline({ scrollTrigger: { trigger: h, start: 'top 86%' } })
        .fromTo(h, writeFrom, Object.assign({ duration: 1.6, ease: 'power2.inOut' }, writeTo))
        .fromTo(h, { backgroundPosition: '100% 0' }, { backgroundPosition: '0% 0', duration: 2.4, ease: 'power2.out' }, '<.2');
    });
    // body copy rises line by line from behind a mask
    $$('[data-lines]').forEach(function (el) {
      SplitText.create(el, { type: 'lines', mask: 'lines', autoSplit: true, onSplit: function (self) {
        return gsap.from(self.lines, { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: .09, scrollTrigger: { trigger: el, start: 'top 88%' } });
      } });
    });
    // everything else drifts up out of a soft blur
    $$('[data-rv]').forEach(function (el) {
      gsap.from(el, { autoAlpha: 0, y: 36, filter: 'blur(8px)', duration: 1.5, ease: 'expo.out', clearProps: 'filter', scrollTrigger: { trigger: el, start: 'top 90%' } });
    });
    // labels settle from wide tracking
    $$('.s:not(.hero) .cap:not([data-rv])').filter(function (el) { return !el.closest('.inv-tx'); }).forEach(function (el) {
      gsap.from(el, { letterSpacing: '.6em', autoAlpha: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
    });
    // arched photographs open from the ground up, the image settling inside
    $$('[data-pic]').forEach(function (el) {
      gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 82%' } })
        .from(el, { clipPath: 'inset(100% -4% -4% -4%)', duration: 1.8, ease: 'expo.inOut' })
        .from($('.arch-pic', el), { scale: 1.25, transformOrigin: '50% 50%', duration: 2.4, ease: 'expo.out' }, '<.2');
      gsap.to($('.arch-pic', el), { yPercent: -4, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    // the invitation arch draws itself as you scroll, then the names are written in
    gsap.timeline({ scrollTrigger: { trigger: '.inv', start: 'top 85%', end: 'top 25%', scrub: .8 } })
      .from('.inv-draw', { drawSVG: '50% 50%', ease: 'none', stagger: .15 })
      .from('.inv-fill', { opacity: 0, ease: 'none' }, .3);
    var invParts = $$('.inv-tx > *');
    gsap.set(invParts, { autoAlpha: 0, y: 14 });
    gsap.set('.inv-tx .fit', writeFrom);
    ScrollTrigger.create({ trigger: '.inv', start: 'top 45%', once: true, onEnter: function () {
      gsap.timeline()
        .to(invParts, { autoAlpha: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: .14 })
        .to('.inv-tx .fit', Object.assign({ duration: 1.5, ease: 'power2.inOut', stagger: .55 }, writeTo), .15);
    } });
    // timeline stepper: the line is drawn by the scroll; each step lights up as it is reached
    gsap.to('#tlfill', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#tl', start: 'top 62%', end: 'bottom 62%', scrub: .6 } });
    $$('.step').forEach(function (step) {
      var odd = step.matches(':nth-child(odd)');
      var t = gsap.timeline({ paused: true })
        .to($('.node', step), { backgroundColor: '#A9823F', borderColor: '#A9823F', duration: .35 })
        .fromTo($('.tx', step), { autoAlpha: 0, x: odd ? -26 : 26, filter: 'blur(6px)' }, { autoAlpha: 1, x: 0, filter: 'blur(0px)', duration: 1, ease: 'expo.out' }, '<.05')
        .fromTo($('.ic', step), { autoAlpha: 0, scale: .82, rotate: odd ? 4 : -4 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.3, ease: 'expo.out' }, '<.1')
        .fromTo($('.tm', step), { backgroundPosition: '100% 0' }, { backgroundPosition: '0% 0', duration: 2, ease: 'power2.out' }, '<');
      gsap.set([$('.tx', step), $('.ic', step)], { autoAlpha: 0 });
      ScrollTrigger.create({ trigger: $('.node', step), start: 'top 62%', onEnter: function () { t.play(); pulse($('.node', step)); }, onLeaveBack: function () { t.reverse(); } });
    });
    ScrollTrigger.create({ trigger: '.inv', start: 'top 50%', once: true, onEnter: function () { bloomSprays('.spr-il img, .spr-ir img', .6); } });
    ScrollTrigger.create({ trigger: '.venue-wrap', start: 'top 65%', once: true, onEnter: function () { bloomSprays('.spr-vl img, .spr-vr img', .9); } });
    // gentle depth while scrolling the hero
    gsap.to('#heroArch .arch-pic', { yPercent: 4, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('#names', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  }
  function bloomSprays(sel, delay) {
    gsap.fromTo(sel, { autoAlpha: 0, scale: .7, y: 24 }, { autoAlpha: 1, scale: 1, y: 0, duration: 1.8, ease: 'expo.out', stagger: .15, delay: delay || 0, transformOrigin: '50% 100%' });
  }
  function pulse(node) {
    var r = document.createElement('span');
    r.style.cssText = 'position:absolute;inset:-1px;border-radius:50%;border:1px solid #A9823F;pointer-events:none';
    node.appendChild(r);
    gsap.fromTo(r, { scale: 1, opacity: .9 }, { scale: 3.4, opacity: 0, duration: 1.2, ease: 'expo.out', onComplete: function () { r.remove(); } });
  }

  /* ---------- hero entrance (after the envelope opens) ---------- */
  var heroOn = false;
  function heroIntro() {
    if (RM || heroOn) return; heroOn = true;
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .to('#heroArch', { clipPath: 'inset(-4% -4% -4% -4%)', duration: 2, ease: 'expo.inOut' })
      .add(function () { bloomSprays('.spr-hl img, .spr-hr img'); }, 1.1)
      .to('#heroArch .arch-pic', { scale: 1, duration: 2.8 }, '<.2')
      .to('.hero .cap.h-in', { autoAlpha: 1, y: 0, duration: 1.2 }, '<.4')
      .to('#names > *', Object.assign({ duration: 1.5, ease: 'power2.inOut', stagger: .45 }, writeTo), '-=1.6')
      .to('#names .foil', { backgroundPosition: '0% 0', duration: 2.2, ease: 'power2.out' }, '<')
      .to('.hero .it.h-in, .hero .scroll.h-in', { autoAlpha: 1, y: 0, duration: 1.2, stagger: .15 }, '-=1.2');
  }
  if (!RM) gsap.set('#names .foil', { backgroundPosition: '100% 0' });

  /* ---------- hero: the arch leans gently toward the pointer ---------- */
  if (FINE && !RM) {
    var arch = $('#heroArch svg'), rx = gsap.quickTo(arch, 'rotationX', { duration: 1.2, ease: 'expo.out' }), ry = gsap.quickTo(arch, 'rotationY', { duration: 1.2, ease: 'expo.out' });
    var onMove = function (e) { var r = $('#heroArch').getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 8); rx(-((e.clientY - r.top) / r.height - .5) * 6); };
    var onLeave = function () { rx(0); ry(0); };
    $('#hero').addEventListener('pointermove', onMove); $('#hero').addEventListener('pointerleave', onLeave);
  }

  /* ---------- countdown: digits roll as they change ---------- */
  var T = new Date(WEDDING.date).getTime(), last = [];
  $('#cd').innerHTML = ['Days','Hours','Minutes','Seconds'].map(function (l, i) {
    return (i ? '<em>:</em>' : '') + '<div class="u"><span class="num"><span>--</span></span><small>' + l + '</small></div>';
  }).join('');
  var nums = $$('#cd .num span');
  function tick() {
    var s = Math.max(0, Math.floor((T - Date.now()) / 1000));
    [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60].forEach(function (v, i) {
      var txt = String(v).padStart(2, '0'); if (txt === last[i]) return;
      nums[i].textContent = txt;
      if (last[i] !== undefined && !RM) gsap.fromTo(nums[i], { yPercent: 100 }, { yPercent: 0, duration: .6, ease: 'expo.out' });
      last[i] = txt;
    });
  }
  tick(); var timer = setInterval(tick, 1000); cleanups.push(function () { clearInterval(timer); });
  $('#petals').innerHTML = Array.from({ length: 14 }, function (_, i) {
    return '<i style="left:' + ((i * 37) % 100) + '%;--s:' + (10 + (i * 7) % 10) + 'px;--t:' + (8 + i % 7) + 's;--d:' + (-((i * 1.7) % 12)).toFixed(1) + 's"></i>';
  }).join('');

  /* ---------- scratch squares: blush-pearl foil ---------- */
  var squares = $$('.sq'), shown = 0;
  function foil(cv) {
    var r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(r.width * d)); cv.height = Math.max(1, Math.round(r.height * d));
    var x = cv.getContext('2d', { willReadFrequently: true }), W = cv.width, H = cv.height;
    var g = x.createLinearGradient(0, 0, W, H);
    [[0, '#E9CFC7'], [.28, '#F6E6E0'], [.5, '#E3C2B8'], [.72, '#F3E0D9'], [1, '#DDB9AE']].forEach(function (s) { g.addColorStop(s[0], s[1]); });
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    var sh = x.createLinearGradient(0, H, W, 0);
    sh.addColorStop(.35, 'rgba(255,255,255,0)'); sh.addColorStop(.5, 'rgba(255,255,255,.55)'); sh.addColorStop(.65, 'rgba(255,255,255,0)');
    x.fillStyle = sh; x.fillRect(0, 0, W, H);
    var img = x.getImageData(0, 0, W, H), p = img.data;
    for (var i = 0; i < p.length; i += 4) { var n = (Math.random() - .5) * 10; p[i] += n; p[i + 1] += n; p[i + 2] += n; }
    x.putImageData(img, 0, 0);
    x.strokeStyle = 'rgba(176,138,78,.55)'; x.lineWidth = d; x.strokeRect(7 * d, 7 * d, W - 14 * d, H - 14 * d);
    x.fillStyle = 'rgba(150,110,60,.65)'; x.font = (14 * d) + 'px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('✦', W / 2, H / 2);
    return x;
  }
  function sparkle(sq) {
    if (RM) return;
    for (var i = 0; i < 10; i++) {
      var s = document.createElement('i'); s.className = 'sparkle'; s.style.left = '50%'; s.style.top = '50%'; sq.appendChild(s);
      var a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 40;
      gsap.fromTo(s, { x: 0, y: 0, scale: .4, opacity: 1 }, { x: Math.cos(a) * d, y: Math.sin(a) * d, scale: 1, opacity: 0, duration: 1 + Math.random() * .5, ease: 'expo.out', onComplete: (function (el) { return function () { el.remove(); }; })(s) });
    }
  }
  function done(sq) {
    if (sq.classList.contains('done')) return; sq.classList.add('done'); sparkle(sq);
    if (++shown === squares.length) {
      $('#date').classList.add('revealed'); $('#hint').textContent = 'We hope you can be there';
      if (!RM) gsap.from('#when > *', { autoAlpha: 0, y: 16, duration: 1.2, ease: 'expo.out', stagger: .15 });
      ScrollTrigger.refresh();
    }
  }
  squares.forEach(function (sq) {
    var cv = $('canvas', sq), x = null, down = false, lastP = null, n = 0;
    var pt = function (e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    var ratio = function () { var d = x.getImageData(0, 0, cv.width, cv.height).data, c = 0, t = 0; for (var i = 3; i < d.length; i += 64) { t++; if (d[i] < 40) c++; } return c / t; };
    var scratch = function (a, b) { x.globalCompositeOperation = 'destination-out'; x.lineCap = 'round'; x.lineWidth = cv.width * .24; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); if (++n % 6 === 0 && ratio() > .45) done(sq); };
    sq.paint = function () { if (!sq.classList.contains('done')) x = foil(cv); };
    cv.addEventListener('pointerdown', function (e) { down = true; lastP = pt(e); cv.setPointerCapture(e.pointerId); scratch(lastP, [lastP[0] + .1, lastP[1]]); });
    cv.addEventListener('pointermove', function (e) { if (!down) return; var q = pt(e); scratch(lastP, q); lastP = q; });
    ['pointerup', 'pointercancel'].forEach(function (t) { cv.addEventListener(t, function () { down = false; if (x && ratio() > .3) done(sq); }); });
    cv.tabIndex = 0; cv.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); done(sq); } });
  });
  var paintAll = function () { squares.forEach(function (sq) { sq.paint(); }); };
  paintAll();
  $('#revealAll').addEventListener('click', function () { squares.forEach(function (sq, i) { setTimeout(function () { done(sq); }, i * 220); }); });

  /* ---------- RSVP → WhatsApp ---------- */
  var KEY = 'pa-rsvp', f = $('#f'), guests = 2;
  var setGuests = function (g) { guests = Math.min(10, Math.max(1, g)); $('#gs').textContent = guests; };
  $('#gMinus').addEventListener('click', function () { setGuests(guests - 1); save(); });
  $('#gPlus').addEventListener('click', function () { setGuests(guests + 1); save(); });
  var read = function () { return { nm: $('#nm').value.trim(), att: $('[name=att]:checked', f).value, gs: guests, ev: $$('#evc input:checked').map(function (i) { return i.value; }), msg: $('#msg').value.trim() }; };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(read())); } catch (e) {} }
  try {
    var dd = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (dd) { $('#nm').value = dd.nm || ''; $('#msg').value = dd.msg || ''; setGuests(dd.gs || 2);
      $$('[name=att]', f).forEach(function (r) { r.checked = r.value === dd.att; });
      $$('#evc input').forEach(function (i) { i.checked = (dd.ev || []).indexOf(i.value) > -1; }); }
  } catch (e) {}
  f.addEventListener('input', save);
  var text = '';
  f.addEventListener('submit', function (e) {
    e.preventDefault(); var d = read();
    if (!d.nm) { $('#er').textContent = 'Please add your name so the family knows who replied.'; $('#nm').focus(); return; }
    $('#er').textContent = ''; var yes = d.att.indexOf('Joy') === 0;
    text = 'RSVP · Prabhsimran & Aarzoo\nName: ' + d.nm + '\n' + d.att + (yes ? '\nGuests: ' + d.gs + '\nAttending: ' + (d.ev.join(', ') || '—') : '') + (d.msg ? '\nWish: ' + d.msg : '');
    $('#tyt').textContent = yes ? "We can't wait to celebrate with you, " + d.nm + '. Tap below to send your reply to the family.' : "We'll miss you, " + d.nm + '. Please send your reply to the family below.';
    $('#wa').href = 'https://wa.me/' + WEDDING.whatsapp + '?text=' + encodeURIComponent(text);
    f.hidden = true; $('#ty').hidden = false;
    if (!RM) gsap.from('#ty > *', { autoAlpha: 0, y: 18, duration: 1.1, ease: 'expo.out', stagger: .12 });
    ScrollTrigger.refresh();
  });
  $('#cp').addEventListener('click', function () {
    var b = $('#cp'); var p = navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject();
    p.then(function () { b.textContent = 'Copied'; }, function () { b.textContent = 'Copy not available'; });
    setTimeout(function () { b.textContent = 'Copy message'; }, 2000);
  });
  $('#ed').addEventListener('click', function () { f.hidden = false; $('#ty').hidden = true; ScrollTrigger.refresh(); });

  /* ---------- opening: gold light flows from the seal through the embossed flowers → the card opens → light → page ---------- */
  var sp = $('#splash'), v = $('#sv'), glow = $('#fglow'), lit = false, opened = false, filmDone = false;
  $('#dust').innerHTML = Array.from({ length: 30 }, function () {
    var a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 300;
    return '<i style="--s:' + (3 + Math.random() * 6).toFixed(1) + 'px;--x:' + (Math.cos(a) * d).toFixed(0) + 'px;--y:' + (Math.sin(a) * d).toFixed(0) + 'px;--d:' + (.1 + Math.random() * .6).toFixed(2) + 's"></i>';
  }).join('');
  function finish() {
    if (opened) return; opened = true;
    var page = $('main');
    document.documentElement.classList.remove('locked');
    if (smoother) smoother.paused(false);
    fitAll(); paintAll(); ScrollTrigger.refresh();
    if (RM) { if (env3d) env3d.destroy(); sp.remove(); heroIntro(); scrollMotion(); return; }
    try { v.pause(); } catch (e) {}
    gsap.timeline({ onComplete: function () { if (env3d) env3d.destroy(); sp.remove(); } })
      .fromTo(page, { filter: 'brightness(1.55) saturate(.7) blur(9px)', scale: 1.045, transformOrigin: '50% 30%' },
        { filter: 'brightness(1) saturate(1) blur(0px)', scale: 1, duration: 2.1, ease: 'power2.out', clearProps: 'filter,transform' }, 0)
      .to(sp, { opacity: 0, duration: 1.6, ease: 'power2.inOut' }, .15)
      .add(function () { heroIntro(); scrollMotion(); }, 0);
  }
  /* the card parts a little → warm light leaks through the gap, the film over-exposes as we drift in → the page develops out of the light */
  function brighten() {
    if (filmDone) return; filmDone = true; sp.classList.add('bright');
    if (RM) { finish(); return; }
    try { v.playbackRate = .45; } catch (e) {}
    var st = $('.st'), wash = $('#wash');
    gsap.timeline()
      .to(st, { scale: 1.2, duration: 2.4, ease: 'sine.inOut' }, 0)
      .fromTo(st, { filter: 'brightness(1) contrast(1) saturate(1)' }, { filter: 'brightness(1.3) contrast(.94) saturate(.9)', duration: .8, ease: 'power1.in' }, 0)
      .to(st, { filter: 'brightness(2.6) contrast(.78) saturate(.6)', duration: .9, ease: 'power2.in' }, .8)
      .fromTo('.core', { opacity: 0, scale: .35 }, { opacity: 1, scale: 1.25, duration: 1.4, ease: 'power2.in' }, 0)
      .fromTo('.rays', { opacity: 0, scale: .5, rotation: -4 }, { opacity: .95, scale: 1.25, rotation: 6, duration: 1.7, ease: 'power1.in' }, .1)
      .fromTo('.streak', { opacity: 0, scaleX: .15 }, { opacity: 1, scaleX: 1, duration: 1.1, ease: 'power3.out', stagger: .08 }, .3)
      .to(wash, { opacity: 1, duration: .7, ease: 'power2.in' }, .95)
      .call(heroIntro, null, .7)
      .call(finish, null, 1.6);
  }
  function playFilm() {
    try { v.currentTime = .9; v.playbackRate = .85; } catch (e) {}
    var p = v.play();
    var go = function () { sp.classList.add('playing'); };
    if (p && p.then) p.then(go, brighten); else go();
    if (v.error) brighten();
  }
  /* 3D envelope: real paper flaps, wax seal and light. The film stays as the fallback. */
  var env3d = null, env3dReady = false;
  var canGL = (function () { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
  function useFilm() { if (sp.classList.contains('is3d')) return; v.preload = 'auto'; sp.classList.add('film'); }
  if (!RM && canGL && $('#st3d')) {
    import(/* webpackIgnore: true */ /* turbopackIgnore: true */ '/js/envelope3d.js').then(function (m) {
      if (lit) return;
      env3d = m.createEnvelope($('#st3d'), { base: '/assets/env3d/', onProgress: function (p) { $('#prebar').style.transform = 'scaleX(' + p + ')'; } });
      env3d.ready.then(function () { if (!lit) { env3dReady = true; sp.classList.add('is3d'); } });
    }).catch(useFilm);
    setTimeout(function () { if (!env3dReady && !lit) { if (env3d) { env3d.destroy(); env3d = null; } useFilm(); } }, 15000);
  } else { useFilm(); }
  function open3d() {
    filmDone = true;
    env3d.open();
    env3d.timeline
      .call(function () { sp.classList.add('bright'); gsap.to('#wash', { opacity: 1, duration: .8, ease: 'power2.in' }); }, null, 5.15)
      .call(heroIntro, null, 5.55)
      .call(finish, null, 6.0);
  }
  $('#tap').addEventListener('click', function () {
    if (lit) return; lit = true; sp.classList.add('go');
    if (env3dReady) { open3d(); return; }
    if (env3d) { env3d.destroy(); env3d = null; }
    useFilm();
    if (RM) { brighten(); return; }
    var r = glow.getBoundingClientRect(), reach = Math.hypot(r.width, r.height) * .62;
    gsap.timeline()
      .fromTo(glow, { '--r': '0px' }, { '--r': reach + 'px', duration: 1.9, ease: 'power2.inOut' })
      .fromTo(glow, { '--sh': '-30%' }, { '--sh': '130%', duration: 1.1, ease: 'power1.inOut' }, '-=.8')
      .call(playFilm, null, '+=.1');
  });
  (function watch() {
    if (filmDone) return;
    if (!v.paused && v.currentTime >= 1.3) { brighten(); return; }
    requestAnimationFrame(watch);
  })();
  v.addEventListener('ended', brighten);
  v.addEventListener('error', function () { if (lit) brighten(); });
  $('#skip').addEventListener('click', finish);

  /* ---------- keep layout right after fonts load and on resize ---------- */
  var refit = function () { fitAll(); paintAll(); ScrollTrigger.refresh(); };
  if (document.fonts) document.fonts.ready.then(refit);
  var rt; var onResize = function () { clearTimeout(rt); rt = setTimeout(refit, 150); };
  addEventListener('resize', onResize); cleanups.push(function () { removeEventListener('resize', onResize); });

  return function destroy() { delete document.documentElement.dataset.inv; cleanups.forEach(function (c) { c(); }); if (smoother) smoother.kill(); ScrollTrigger.getAll().forEach(function (t) { t.kill(); }); };
}

root.initInvitation = initInvitation;
if (typeof module !== 'undefined' && module.exports) module.exports = { initInvitation: initInvitation, WEDDING: WEDDING };
else if (root.gsap) {
  var start = function () { initInvitation(root.gsap, { ScrollTrigger: root.ScrollTrigger, ScrollSmoother: root.ScrollSmoother, SplitText: root.SplitText, DrawSVGPlugin: root.DrawSVGPlugin }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
}
})(typeof window !== "undefined" ? window : {});
