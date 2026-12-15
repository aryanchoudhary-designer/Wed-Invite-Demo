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

  /* ---------- opening: the photographed envelope, cut into its four real flaps and opened in CSS 3D.
     One light — high and to the upper left, where the photograph was lit from — shades every flap by its angle
     and casts each flap's true outline as its shadow. No WebGL, so it runs everywhere. ---------- */
  var sp = $('#splash'), glow = $('#fglow'), lit = false, opened = false;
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
    if (RM) { sp.remove(); heroIntro(); scrollMotion(); return; }
    gsap.timeline({ onComplete: function () { sp.remove(); } })
      .fromTo(page, { filter: 'brightness(1.4) saturate(.8) blur(8px)', scale: 1.04, transformOrigin: '50% 30%' },
        { filter: 'brightness(1) saturate(1) blur(0px)', scale: 1, duration: 2, ease: 'power2.out', clearProps: 'filter,transform' }, 0)
      .to(sp, { opacity: 0, duration: 1.5, ease: 'power2.inOut' }, .1)
      .add(function () { heroIntro(); scrollMotion(); }, 0);
  }

  var vf = $('.vf'), st = $('.st');
  var L = (function () { var l = [-.3, -.46, 1], m = Math.hypot(l[0], l[1], l[2]); return l.map(function (x) { return x / m; }); })();
  var REST = .4 + .6 * L[2];
  // hinge: which axis, which way lifts toward us, layer depth (px)
  var FL = { bottom: { ax: 'x', dir: -1, z: 2 }, top: { ax: 'x', dir: 1, z: 3 }, right: { ax: 'y', dir: 1, z: 4 }, left: { ax: 'y', dir: -1, z: 5 } };
  Object.keys(FL).forEach(function (k) {
    var f = FL[k]; f.el = $('.f-' + k); f.sh = $('.sh-' + k); f.a = 0;
    f.front = $('.f-' + k + ' .front .shade'); f.back = $('.f-' + k + ' .back .shade');
  });
  var card = { el: $('.ce-card'), sh: $('.ce-card .csh'), z: 1, rx: 0, lift: 0 };
  function rot(f, deg) { return f.ax === 'x' ? new DOMMatrix().rotateSelf(deg, 0, 0) : new DOMMatrix().rotateSelf(0, deg, 0); }
  function tone(el, n) {
    var d = Math.max(0, n.x * L[0] + n.y * L[1] + n.z * L[2]), r = (.4 + .6 * d) / REST;
    el.style.background = r < 1 ? 'rgba(48,32,24,' + ((1 - r) * .92).toFixed(3) + ')' : 'rgba(255,251,242,' + Math.min(.5, (r - 1) * .9).toFixed(3) + ')';
  }
  function origin(k, w, h) { return k === 'left' ? [0, h / 2] : k === 'right' ? [w, h / 2] : k === 'top' ? [w / 2, 0] : [w / 2, h]; }
  function draw(k) {
    var f = FL[k], deg = f.a * f.dir, R = rot(f, deg), w = vf.clientWidth, h = vf.clientHeight;
    f.el.style.transform = 'translateZ(' + f.z + 'px) ' + (f.ax === 'x' ? 'rotateX(' : 'rotateY(') + deg + 'deg)';
    var n = R.transformPoint(new DOMPoint(0, 0, 1, 0));
    tone(f.front, n); tone(f.back, new DOMPoint(-n.x, -n.y, -n.z, 0));
    // shadow = the flap's outline projected along the light onto the layer beneath it
    var o = origin(k, w, h), lift = w * .012 + 0, sx = -L[0] / L[2], sy = -L[1] / L[2];
    var P = new DOMMatrix([1, 0, 0, 0, 0, 1, 0, 0, sx, sy, 0, 0, 0, 0, 0, 1]);
    var M = new DOMMatrix().translateSelf(0, 0, f.z - .5).translateSelf(o[0] + sx * lift, o[1] + sy * lift)
      .multiplySelf(P).multiplySelf(R).translateSelf(-o[0], -o[1]);
    f.sh.style.transform = M.toString();
    var up = Math.sin(Math.min(Math.abs(f.a), 180) * Math.PI / 180);       // how far the flap stands off the paper
    var past = Math.abs(f.a) > 90 ? (Math.abs(f.a) - 90) / 90 : 0;            // folded back onto the table
    // once the flap stands past upright its shadow falls behind it onto the table; it fades out there
    var op = .26 * (1 - up * .45) * Math.max(0, 1 - Math.max(0, Math.abs(f.a) - 80) / 25);
    f.sh.style.filter = 'blur(' + (1.6 + up * 16).toFixed(1) + 'px)';
    f.sh.style.opacity = op.toFixed(3);
    f.sh.style.visibility = op < .004 ? 'hidden' : 'visible';
  }
  function drawCard() {
    var c = card;
    c.el.style.transform = 'translateZ(' + (c.z + c.lift) + 'px) rotateX(' + c.rx + 'deg)';
    var k = c.lift / 80;
    c.sh.style.opacity = (k * .32).toFixed(3);
    c.sh.style.transform = 'translate3d(' + (c.lift * .3) + 'px,' + (c.lift * .46) + 'px,' + (-c.lift) + 'px)';
    c.sh.style.filter = 'blur(' + (4 + c.lift * .35).toFixed(1) + 'px)';
  }
  function fit() { $('.ce').style.perspective = (vf.clientHeight * 1.7) + 'px'; Object.keys(FL).forEach(draw); drawCard(); }
  fit(); addEventListener('resize', fit);

  // show the envelope once its photographs are decoded
  var imgs = ['/assets/env/flap-left.jpg', '/assets/env/flap-right.jpg', '/assets/env/flap-top.jpg', '/assets/env/flap-bottom.jpg', '/assets/env/card.webp', '/assets/env/seal.webp', '/assets/env/liner.jpg'];
  var got = 0;
  Promise.all(imgs.map(function (src) {
    var im = new Image(); im.src = src;
    return (im.decode ? im.decode() : new Promise(function (r) { im.onload = r; })).catch(function () {}).then(function () {
      got++; $('#prebar').style.transform = 'scaleX(' + (got / imgs.length) + ')';
    });
  })).then(function () { sp.classList.add('ready'); });

  function open() {
    var r = glow.getBoundingClientRect(), reach = Math.hypot(r.width, r.height) * .62, ease = 'power2.inOut';
    var u = function (k) { return function () { draw(k); }; };
    gsap.timeline()
      // 1 · gold light runs out from the seal through the embossed roses
      .fromTo(glow, { '--r': '0px' }, { '--r': reach + 'px', duration: 1.7, ease: ease }, 0)
      .fromTo(glow, { '--sh': '-30%' }, { '--sh': '130%', duration: 1.1, ease: 'power1.inOut' }, .5)
      .to(glow, { opacity: 0, duration: .7, ease: 'sine.in' }, 1.55)
      // 2 · the side flaps lift together; the seal leaves with the left one. We ease back to watch them land.
      .to(st, { scale: .84, duration: 2.2, ease: 'sine.inOut' }, 1.4)
      .to(FL.left, { a: 178, duration: 1.75, ease: ease, onUpdate: u('left') }, 1.5)
      .to(FL.right, { a: 178, duration: 1.75, ease: ease, onUpdate: u('right') }, 1.62)
      // 3 · top and bottom fold back onto the table
      .to(FL.top, { a: 178, duration: 1.55, ease: ease, onUpdate: u('top') }, 2.55)
      .to(FL.bottom, { a: 178, duration: 1.55, ease: ease, onUpdate: u('bottom') }, 2.68)
      // 4 · the card is lifted out as a hand would; a light passes over it and the foil answers
      .call(function () { card.el.classList.add('up'); }, null, 3.5)
      .to(card, { lift: 70, duration: 1.6, ease: 'power2.out', onUpdate: drawCard }, 3.55)
      .to(card, { rx: 6, duration: .9, ease: 'sine.out', onUpdate: drawCard }, 3.55)
      .to(card, { rx: 1.5, duration: 1.1, ease: 'sine.inOut', onUpdate: drawCard }, 4.45)
      .fromTo('.ce-card .glint', { backgroundPosition: '120% 0' }, { backgroundPosition: '-20% 0', duration: 1.5, ease: 'sine.inOut' }, 3.8)
      // 5 · we glide in to the gold arch at the top of the card
      .to(st, { scale: 2.7, transformOrigin: '50% 34.5%', duration: 2.1, ease: 'power2.inOut' }, 4.1)
      .call(function () { sp.classList.add('bright'); gsap.to('#wash', { opacity: 1, duration: .8, ease: 'power2.in' }); }, null, 5.35)
      .call(heroIntro, null, 5.75)
      .call(finish, null, 6.2);
  }
  $('#tap').addEventListener('click', function () {
    if (lit) return; lit = true; sp.classList.add('go');
    if (RM || !sp.classList.contains('ready')) { finish(); return; }
    open();
  });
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
