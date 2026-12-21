/* Poience — site behaviour. Plain JavaScript, no dependencies. */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.remove('no-js');
  doc.classList.add('js');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Scroll-driven sections only do work while they are within one screen of the viewport (keeps scrolling smooth on slower phones) */
  window.POIENCE_gate = function (el, fn) {
    var near = true;
    if (el && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { var now = es[es.length - 1].isIntersecting; if (now && !near) { near = true; fn(); } near = now; }, { rootMargin: '100% 0px 100% 0px' }).observe(el);
    }
    return function () { if (near) return fn.apply(this, arguments); };
  };

  /* One scroll gesture = one step. Inside a pinned, scroll-driven section a wheel turn, a swipe or a key press moves exactly one step
     (one hero stage, one service card) with a short animated scroll; at the first and last step the page scrolls on normally.
     cfg: { section, pin, targets: function () -> sorted progress values 0..1 }. With reduced motion the step is an instant jump. */
  window.POIENCE_stepper = function (cfg) {
    var section = cfg.section, pin = cfg.pin;
    var anim = null, animating = false, quietUntil = 0, lastWheel = 0, consumed = false, lastInput = 0, prevInside = false, prevY = window.pageYOffset;
    var ty0 = null, tx0 = null, tmode = 'native';
    function geo() {
      var r = section.getBoundingClientRect(), span = section.offsetHeight - pin.offsetHeight, top = r.top + window.pageYOffset;
      return { top: top, span: span, p: span > 0 ? (window.pageYOffset - top) / span : 0, inside: span > 0 && r.top <= 2 && r.bottom >= window.innerHeight - 2 };
    }
    function jump(y) {
      /* the page uses smooth anchor scrolling; steps are animated by hand, so switch it off for the instant jumps */
      var de = document.documentElement, old = de.style.scrollBehavior;
      quietUntil = Date.now() + 150;              // the scroll event this causes must not trigger the fling guard
      de.style.scrollBehavior = 'auto';
      window.scrollTo(0, y);
      de.style.scrollBehavior = old;
    }
    function animateTo(y) {
      if (reduceMotion) { jump(y); return; }      /* reduced motion: still one step per gesture, but without the animated scroll */
      var y0 = window.pageYOffset, dist = y - y0, dur = Math.min(1100, 600 + Math.abs(dist) * 0.22), t0 = performance.now();
      animating = true;
      if (anim) cancelAnimationFrame(anim);
      (function frame(t) {
        var k = Math.min(1, (t - t0) / dur);
        k = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;      // starts moving at once, settles softly
        jump(y0 + dist * k);
        if (t - t0 < dur) anim = requestAnimationFrame(frame); else { jump(y); animating = false; anim = null; }
      })(t0);
    }
    function nextTarget(g, dir) {
      var t = cfg.targets(), i;
      if (dir > 0) { for (i = 0; i < t.length; i++) if (t[i] > g.p + 0.004) return t[i]; }
      else { for (i = t.length - 1; i >= 0; i--) if (t[i] < g.p - 0.004) return t[i]; }
      return null;
    }
    function canStep(dir) { var g = geo(); return g.inside && nextTarget(g, dir) !== null; }
    function step(dir) {
      var g = geo();
      if (!g.inside) return false;
      var nx = nextTarget(g, dir);
      if (nx === null) return false;
      animateTo(g.top + nx * g.span);
      return true;
    }
    window.addEventListener('wheel', function (e) {
      if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (Date.now() - lastInput > 400) { prevInside = geo().inside; prevY = window.pageYOffset; }
      lastInput = Date.now();
      if (!geo().inside) return;
      var now = performance.now(), fresh = now - lastWheel > 140;
      lastWheel = now;
      if (animating) { e.preventDefault(); return; }
      if (!fresh) { if (consumed) e.preventDefault(); return; }      // the tail of a gesture that already moved one step
      consumed = false;
      if (step(e.deltaY > 0 ? 1 : -1)) { consumed = true; e.preventDefault(); }
    }, { passive: false });
    window.addEventListener('touchstart', function (e) {
      prevInside = geo().inside; prevY = window.pageYOffset;
      lastInput = Date.now();
      if (e.touches.length !== 1 || !geo().inside) { tmode = 'native'; return; }
      tmode = 'pending'; ty0 = e.touches[0].clientY; tx0 = e.touches[0].clientX;
    }, { passive: true });
    window.addEventListener('touchmove', function (e) {
      if (animating && tmode !== 'native') { e.preventDefault(); return; }
      if (tmode !== 'pending' && tmode !== 'hijack') return;
      var dy = ty0 - e.touches[0].clientY, dx = tx0 - e.touches[0].clientX;
      if (tmode === 'pending') {
        if (Math.abs(dy) < 8 && Math.abs(dx) < 8) return;
        if (Math.abs(dx) > Math.abs(dy) || !canStep(dy > 0 ? 1 : -1)) { tmode = 'native'; return; }
        tmode = 'hijack';
      }
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    window.addEventListener('touchend', function (e) {
      if (tmode !== 'hijack') { tmode = 'native'; return; }
      tmode = 'native';
      var dy = ty0 - e.changedTouches[0].clientY;
      if (Math.abs(dy) > 24 && !animating) step(dy > 0 ? 1 : -1);
    }, { passive: true });
    window.addEventListener('keydown', function (e) {
      var k = e.key, tg = e.target && e.target.tagName;
      if (e.altKey || e.ctrlKey || e.metaKey || tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || (e.target && e.target.isContentEditable)) return;
      var dir = (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey && tg !== 'BUTTON' && tg !== 'A')) ? 1 : (k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey)) ? -1 : 0;
      if (!dir) return;
      lastInput = Date.now();
      if (animating) { e.preventDefault(); return; }
      if (step(dir)) e.preventDefault();
    });
    /* a fast fling that reaches the section from outside would carry straight through it: stop it at the first (or last) step */
    window.addEventListener('scroll', function () {
      var y = window.pageYOffset;
      if (animating || Date.now() < quietUntil || Date.now() - lastInput > 1200) { prevInside = geo().inside; prevY = y; return; }
      var g = geo();
      if (!prevInside && g.inside) {
        if (y > prevY && g.p > 0.02) jump(g.top);
        else if (y < prevY) { var tl = cfg.targets(), last = tl[tl.length - 1]; if (g.p > last + 0.004) jump(g.top + last * g.span); }
      }
      prevInside = geo().inside; prevY = window.pageYOffset;
    }, { passive: true });
  };

  /* ---------- Header: scrolled state + mobile menu ---------- */
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  function onScrollHeader() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  /* first read is deferred to the next frame so it does not force an early layout */
  (window.requestAnimationFrame || setTimeout)(onScrollHeader);
  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
    header.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  }
  if (toggle) {
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1100) setMenu(false); });
  }

  /* ---------- Services dropdown + closing the mobile menu on navigation ---------- */
  document.querySelectorAll(".nav__dd").forEach(function (dd) {
    var b = dd.querySelector(".nav__dd-btn");
    if (!b) return;
    b.addEventListener("click", function () {
      var open = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", String(open));
      dd.classList.toggle("is-open", open);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { b.setAttribute("aria-expanded", "false"); dd.classList.remove("is-open"); } });
    document.addEventListener("click", function (e) { if (!dd.contains(e.target)) { b.setAttribute("aria-expanded", "false"); dd.classList.remove("is-open"); } });
  });
  if (nav) nav.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("a"); if (a) setMenu(false); });

  /* ---------- Scroll progress line ---------- */

  /* ---------- Titles: split into words so they rise in one by one ---------- */
  function splitWords(node, counter) {
    Array.prototype.slice.call(node.childNodes).forEach(function (child) {
      if (child.nodeType === 3) {
        var frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span'); w.className = 'w';
          var s = document.createElement('span'); s.style.setProperty('--i', counter.n++); s.textContent = part;
          w.appendChild(s); frag.appendChild(w);
        });
        node.replaceChild(frag, child);
      } else if (child.nodeType === 1) { splitWords(child, counter); }
    });
  }
  var titles = [];
  if (!reduceMotion) {
    document.querySelectorAll('.h2, .display').forEach(function (el) {
      if (el.closest('.hs, .story, .page-hero')) return;
      el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
      splitWords(el, { n: 0 });
      el.classList.add('split-title');
      titles.push(el);
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal, .frame--reveal, [data-reveal], .split-title');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Accordions ---------- */
  document.querySelectorAll('.faq__q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      btn.setAttribute('aria-expanded', String(btn.getAttribute('aria-expanded') !== 'true'));
    });
  });
  document.querySelectorAll('[data-faq-all]').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('data-faq-all') === 'open';
      document.querySelectorAll('.faq__q').forEach(function (q) { q.setAttribute('aria-expanded', String(open)); });
    });
  });

  /* ---------- Tabs (portfolio segments) ---------- */
  var tablist = document.querySelector('[role="tablist"]');
  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    function select(tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (n) { e.preventDefault(); var next = tabs[(i + n + tabs.length) % tabs.length]; select(next); next.focus(); }
      });
    });
  }

  /* ---------- Services: horizontal scroll gallery (home) ---------- */
  var hs = document.querySelector('.hs');
  if (hs) {
    var pin = hs.querySelector('.hs__pin'), track = hs.querySelector('.hs__track'), cards = Array.prototype.slice.call(hs.querySelectorAll('.hs__card'));
    var count = hs.querySelector('.hs__count b'), bar = hs.querySelector('.hs__bar span');
    var hsTarget = 0, hsCur = 0, hsRaf = null, lastActive = -1;
    var desktop = function () { return true; };
    var hsMeasure = function () {
      if (!desktop()) { track.style.transform = ''; return; }
      var r = hs.getBoundingClientRect(), span = r.height - pin.offsetHeight;
      hsTarget = Math.max(0, Math.min(1, span > 0 ? -r.top / span : 0));
      if (!hsRaf) hsRaf = requestAnimationFrame(hsTick);
    };
    var hsTick = function () {
      hsRaf = null;
      var d = hsTarget - hsCur;
      hsCur = Math.abs(d) < 0.0004 ? hsTarget : hsCur + d * (window.innerWidth <= 860 ? 0.2 : 0.1); /* phones follow the finger more closely */
      var max = track.scrollWidth - pin.clientWidth, base = cards[0].offsetLeft;
      var tg = cards.map(function (c) { return c.offsetLeft - base; }), k = tg.findIndex(function (t) { return t > max; });
      if (k > 0) { var from = tg[k - 1], n = tg.length - k; for (var j = k; j < tg.length; j++) tg[j] = from + (max - from) * (j - k + 1) / n; }
      var shift = hsCur * max, forced = -1;
      if (window.innerWidth > 860) {
        /* desktop: every card gets an even share of the scroll, so the counter always steps 01, 02, 03, 04, 05 in order */
        var nC = tg.length, uu = (nC - 1) * Math.max(0, Math.min(1, (hsCur - 0.05) / 0.9)), i0 = Math.min(nC - 2, Math.floor(uu));
        shift = tg[i0] + (tg[i0 + 1] - tg[i0]) * (uu - i0);
        forced = Math.round(uu);
      }
      if (window.innerWidth <= 860) {
        /* phones: settle on each card, then glide to the next */
        var stops = tg.slice(); if (stops[stops.length - 1] < max - 1) stops.push(max);
        var u = hsCur * (stops.length - 1), si = Math.min(stops.length - 2, Math.floor(u)), f = u - si;
        var g = f;      /* the slide follows the whole step (the scroll step itself is eased), so it never sits still and then jumps */
        shift = stops[si] + (stops[si + 1] - stops[si]) * g;
      }
      track.style.transform = 'translate3d(' + (-shift).toFixed(1) + 'px,0,0)';
      bar.style.transform = 'scaleX(' + hsCur.toFixed(4) + ')';
      var centre = pin.clientWidth * 0.42, best = 0, bestD = 1e9;
      tg.forEach(function (t, i) { var dd = Math.abs(shift - t); if (dd < bestD) { bestD = dd; best = i; } });
      if (forced >= 0) best = forced;
      var mids = cards.map(function (c) { var b = c.getBoundingClientRect(); return b.left + b.width / 2; });
      cards.forEach(function (c, i) {
        c.querySelector('img').style.setProperty('--px', (-(mids[i] - centre) * 0.06).toFixed(1) + 'px');
      });
      if (best !== lastActive) {
        cards.forEach(function (c, i) { c.classList.toggle('is-active', i === best); });
        count.textContent = ('0' + (best + 1)).slice(-2);
        lastActive = best;
      }
      if (hsCur !== hsTarget) hsRaf = requestAnimationFrame(hsTick);
    };
    var vp = hs.querySelector('.hs__viewport'), dots = Array.prototype.slice.call(hs.querySelectorAll('.hs__dots button'));
    var dotSync = function () {
      if (desktop()) return;
      var best = 0, bestD = 1e9, vl = vp.getBoundingClientRect().left;
      cards.forEach(function (c, i) { var d = Math.abs(c.getBoundingClientRect().left - vl - 20); if (d < bestD) { bestD = d; best = i; } });
      dots.forEach(function (d, i) { d.setAttribute('aria-current', i === best ? 'true' : 'false'); });
    };
    dots.forEach(function (d, i) { d.addEventListener('click', function () { vp.scrollTo({ left: cards[i].offsetLeft - 20, behavior: reduceMotion ? 'auto' : 'smooth' }); }); });
    vp.addEventListener('scroll', dotSync, { passive: true });
    dotSync();
    window.addEventListener('scroll', window.POIENCE_gate(hs, hsMeasure), { passive: true });
    /* services strip: one scroll gesture = one card (phones also get a last step for the "All services" panel) */
    var hsTargets = function () {
      var n = cards.length, out = [], k;
      if (window.innerWidth > 860) { for (k = 0; k < n; k++) out.push(k === 0 ? 0 : 0.05 + 0.9 * k / (n - 1)); return out; }
      var max = track.scrollWidth - pin.clientWidth, base = cards[0].offsetLeft;
      var tg = cards.map(function (c) { return c.offsetLeft - base; }), kk = tg.findIndex(function (t) { return t > max; });
      if (kk > 0) { var from = tg[kk - 1], m = tg.length - kk; for (var j = kk; j < tg.length; j++) tg[j] = from + (max - from) * (j - kk + 1) / m; }
      var S = tg.length + (tg[tg.length - 1] < max - 1 ? 1 : 0);
      for (k = 0; k < S; k++) out.push(k / (S - 1));
      return out;
    };
    if (window.POIENCE_stepper) window.POIENCE_stepper({ section: hs, pin: pin, targets: hsTargets });
    window.addEventListener('resize', hsMeasure);
    hsMeasure();
  }

  /* ---------- How it works: self-drawing line (home) ---------- */
  var how = document.querySelector('.how2__wrap');
  if (how) {
    var fill = how.querySelector('.how2__fill'), hSteps = Array.prototype.slice.call(how.querySelectorAll('.how2__step')), line = how.querySelector('.how2__line');
    var howUpdate = function () {
      /* read every position first, then write: no layout thrash */
      var lr = line.getBoundingClientRect(), mark = window.innerHeight * 0.62;
      var p = Math.max(0, Math.min(1, (mark - lr.top) / lr.height));
      var mids = hSteps.map(function (s) { var n = s.querySelector('.how2__node').getBoundingClientRect(); return n.top + n.height / 2; });
      fill.style.transform = 'scaleY(' + p.toFixed(4) + ')';
      hSteps.forEach(function (s, i) { s.classList.toggle('is-on', mids[i] <= lr.top + lr.height * p + 2); });
      how.classList.toggle('is-done', p > 0.98);
    };
    window.addEventListener('scroll', window.POIENCE_gate(how, howUpdate), { passive: true });
    window.addEventListener('resize', howUpdate);
    (window.requestAnimationFrame || setTimeout)(howUpdate);
  }

  /* ---------- Gentle parallax for layered artwork ---------- */
  var para = Array.prototype.slice.call(document.querySelectorAll('[data-speed]'));
  if (para.length && !reduceMotion) {
    var paraTick = null;
    var paraUpdate = function () {
      paraTick = null;
      var vh = window.innerHeight;
      para.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect(), off = (r.top + r.height / 2) - vh / 2;
        el.style.transform = 'translate3d(0,' + (off * parseFloat(el.getAttribute('data-speed'))).toFixed(1) + 'px,0)';
      });
    };
    window.addEventListener('scroll', function () { if (!paraTick) paraTick = requestAnimationFrame(paraUpdate); }, { passive: true });
    paraUpdate();
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Home: key intro ---------- */
  var intro = document.querySelector('.intro');
  if (intro) {
    var seen = false;
    try { seen = sessionStorage.getItem('poience-intro') === '1'; } catch (err) {}
    if (seen || reduceMotion) {
      intro.remove();
    } else {
      try { sessionStorage.setItem('poience-intro', '1'); } catch (err) {}
      document.body.classList.add('menu-open');
      setTimeout(function () { intro.classList.add('is-turning'); }, 1500);
      setTimeout(function () { intro.classList.add('is-leaving'); document.body.classList.remove('menu-open'); }, 2200);
      setTimeout(function () { intro.remove(); }, 3300);
    }
  }

  /* ---------- Home: scroll story — one house, changing in place ---------- */
  var story = document.querySelector('.story');
  if (!story) return;
  var stage = story.querySelector('.story__stage');
  var $ = function (s) { return story.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(story.querySelectorAll(s)); };
  var el = {
    grid: $('.story__grid'), halo: $('.story__halo'), house: $('.story__house'),
    bp: $('#bp'), fills: $('#fills'), solid: $('#solid'),
    wins: $$('.win'), board: $('#board'), forRent: $('#forRent'), rentedTxt: $('#rentedTxt'),
    seal1: $('#seal1'), seal2: $('#seal2'), marks: $$('.mk'), scan: $('#scan'), scanLine: $('#scanLine'),
    checks: $$('.ck'), sparks: $$('.sp'), vacLbl: $('#vacLbl'),
    stages: $$('.stage'), keyFill: $('#keyFill'), keyBit: $('#keyBit'), stageName: $('#stageName')
  };
  var names = el.stages.map(function (s) { return s.getAttribute('data-name'); });
  var cuts = [0, 0.13, 0.27, 0.41, 0.55, 0.70, 0.84];
  var order = [5, 1, 7, 2, 4, 0, 6, 3, 8];
  var target = 0, cur = 0, raf = null, lastIdx = -1;

  var cl = function (x) { return Math.max(0, Math.min(1, x)); };
  var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  function measure() {
    var r = story.getBoundingClientRect();
    var span = r.height - stage.offsetHeight;
    target = cl(span > 0 ? -r.top / span : 0);
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    raf = null;
    var d = target - cur;
    cur = (Math.abs(d) < 0.0003 || reduceMotion) ? target : cur + d * 0.085;
    render(cur);
    if (cur !== target) raf = requestAnimationFrame(tick);
  }
  var lastP = -1;
  function render(p) {
    var pq = Math.round(p * 2000);
    if (pq === lastP) return;
    lastP = pq;
    var win = function (a, b) { return cl((p - a) / (b - a)); };
    var bump = function (a, b, f) { return Math.min(cl((p - a) / f), cl((b - p) / f)); };

    var t1 = ease(win(0.05, 0.15));
    el.bp.style.opacity = 1 - t1;
    el.grid.style.opacity = 1 - 0.6 * t1;
    el.fills.style.opacity = t1;
    el.solid.style.strokeDashoffset = 1 - t1;

    var bIn = ease(win(0.12, 0.17)), bOut = win(0.54, 0.58), rented = win(0.42, 0.45);
    el.board.style.transform = 'rotate(' + (-100 * (1 - bIn)) + 'deg)';
    el.board.style.opacity = bIn * (1 - bOut);
    el.forRent.style.opacity = 1 - rented;
    el.rentedTxt.style.opacity = rented;

    var sealOut = 1 - win(0.53, 0.56);
    [[el.seal1, ease(win(0.29, 0.32))], [el.seal2, ease(win(0.33, 0.36))]].forEach(function (s) {
      s[0].style.transform = 'rotate(-8deg) scale(' + (1.7 - 0.7 * s[1]) + ')';
      s[0].style.opacity = s[1] * sealOut;
    });

    var dim = win(0.85, 0.88), relight = win(0.95, 0.98);
    el.wins.forEach(function (w, i) {
      var lit = win(0.43 + order[i] * 0.011, 0.45 + order[i] * 0.011);
      var g = Math.round(lit * (1 - dim * (1 - relight)) * 16) / 16;   // quantised so the glow filter is only rebuilt ~16 times, not every frame
      var key = g + '|' + t1.toFixed(2);
      if (w._k === key) return;
      w._k = key;
      w.style.fill = g > 0.01 ? 'rgba(242,196,110,' + (0.2 + 0.8 * g).toFixed(3) + ')' : 'rgba(14,22,38,' + (0.9 * t1).toFixed(3) + ')';
      w.style.filter = g > 0.01 ? 'drop-shadow(0 0 ' + (14 * g).toFixed(1) + 'px rgba(242,196,110,.85))' : 'none';
      w.style.strokeOpacity = t1;
    });
    el.halo.style.opacity = win(0.43, 0.50) * (1 - dim * (1 - relight));

    var mOut = 1 - win(0.68, 0.70);
    el.marks.forEach(function (m, k) {
      var a = ease(win(0.56 + k * 0.022, 0.58 + k * 0.022)), c = win(0.61 + k * 0.018, 0.63 + k * 0.018);
      m.style.opacity = a * mOut;
      m.querySelector('circle').setAttribute('r', (6 + 10 * a).toFixed(2));
      m.querySelector('.tick').style.opacity = c;
    });

    var sx = win(0.71, 0.82);
    el.scan.style.opacity = bump(0.70, 0.84, 0.02);
    el.scanLine.setAttribute('x', (150 + 640 * sx).toFixed(1));
    el.checks.forEach(function (c, k) { c.style.opacity = sx > 0.15 + k * 0.22 ? 1 : 0; });

    var vac = bump(0.84, 0.97, 0.025);
    el.sparks.forEach(function (s, i) { s.style.opacity = Math.max(0, vac * (0.55 + 0.45 * Math.sin(p * 260 + i * 1.7))); });
    el.vacLbl.style.opacity = vac;

    var cam = ease(p);
    el.house.style.transform = 'translateY(' + (-12 * cam).toFixed(1) + 'px) scale(' + (0.94 + 0.08 * cam).toFixed(4) + ')';

    el.keyFill.style.strokeDashoffset = 1 - p;
    el.keyBit.setAttribute('stroke', p > 0.985 ? '#EDB795' : 'rgba(242,236,227,.3)');

    var idx = 0;
    for (var i = 0; i < cuts.length; i++) if (p >= cuts[i]) idx = i;
    if (idx !== lastIdx) {
      el.stages.forEach(function (s, j) {
        s.classList.toggle('is-active', j === idx);
        s.classList.toggle('is-past', j < idx);
        s.classList.toggle('is-near', Math.abs(j - idx) === 1);
        s.setAttribute('aria-hidden', j === idx ? 'false' : 'true');
        s.querySelectorAll('a').forEach(function (a) { a.tabIndex = j === idx ? 0 : -1; });
      });
      el.stageName.textContent = names[idx];
      story.classList.toggle('at-start', idx === 0);
      lastIdx = idx;
    }
  }
  window.addEventListener('scroll', window.POIENCE_gate(story, measure), { passive: true });
  /* hero: one scroll gesture = one stage (scroll positions where each stage's animation is complete) */
  if (window.POIENCE_stepper) window.POIENCE_stepper({ section: story, pin: stage, targets: function () { return [0, 0.20, 0.34, 0.52, 0.66, 0.815, 0.95]; } });
  window.addEventListener('resize', measure);
  measure();
  render(0);
})();

/* Why Poience: stacking cards scale back as the next one covers them; the left index follows the active card */
(function () {
  'use strict';
  var cards = Array.prototype.slice.call(document.querySelectorAll('.why2__card'));
  if (!cards.length) return;
  var idx = Array.prototype.slice.call(document.querySelectorAll('[data-why-idx] li'));
  var reduce = false; /* scroll-driven: the visitor controls the movement */
  var ticking = false, lastActive = -1;

  function update() {
    ticking = false;
    var active = 0;
    cards.forEach(function (c, i) {
      var stick = parseFloat(getComputedStyle(c).top) || 0;
      var top = c.getBoundingClientRect().top;
      if (top <= stick + 40) active = i;
      if (reduce) return;
      var next = cards[i + 1], p = 0;
      if (next) {
        var span = c.offsetHeight * 0.9;
        p = Math.max(0, Math.min(1, 1 - (next.getBoundingClientRect().top - stick - 26) / span));
        if (top > stick + 4) p = 0;
      }
      c.style.transform = 'scale(' + (1 - p * 0.06).toFixed(4) + ')';
      c.style.filter = p > 0 ? 'brightness(' + (1 - p * 0.28).toFixed(3) + ')' : '';
    });
    if (active !== lastActive) {
      lastActive = active;
      idx.forEach(function (li, i) { li.classList.toggle('is-on', i === active); });
    }
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

  /* clicking an index row scrolls until that card sits on top of the stack */
  idx.forEach(function (li, i) {
    li.querySelector('a').addEventListener('click', function (e) {
      e.preventDefault();
      var stack = document.querySelector('.why2__stack');
      var stackTop = stack.getBoundingClientRect().top + window.scrollY;
      var step = cards[0].offsetHeight + (parseFloat(getComputedStyle(cards[0]).marginBottom) || 0);
      var stick = parseFloat(getComputedStyle(cards[i]).top) || 0;
      window.scrollTo({ top: stackTop + i * step - stick + 4, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  window.addEventListener('scroll', window.POIENCE_gate(cards[0].closest('section') || cards[0], req), { passive: true });
  window.addEventListener('resize', req);
  update();
})();

/* A closer look: the three photos start stacked in the centre of the row and spread to their places as the section scrolls.
   Works for the desktop row and the mobile collage: each photo travels from the row centre to wherever the layout puts it. */
(function () {
  'use strict';
  var sec = document.querySelector('.gal');
  if (!sec) return;
  var row = sec.querySelector('.gal__row');
  var figs = ['.gal__fig--l', '.gal__fig--c', '.gal__fig--r'].map(function (s) { return sec.querySelector(s); });
  if (!row || figs.some(function (f) { return !f; })) return;
  var tilt = [-7, 0, 7];
  var reduce = false; /* scroll-driven: the visitor controls the movement */
  var ticking = false;
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function update() {
    ticking = false;
    if (reduce) { figs.forEach(function (f) { f.style.transform = ''; }); return; }
    var r = sec.getBoundingClientRect();
    var total = sec.offsetHeight - window.innerHeight;
    var p = clamp(-r.top / total);
    var wide = window.innerWidth > 860;
    var end = wide ? 0.55 : 0.8; /* phones: finish the spread earlier so there is no dead scroll */
    var spread = ease(clamp(p / end));
    var drift = clamp((p - end) / (1 - end));
    var rr = row.getBoundingClientRect();
    var mx = rr.left + rr.width / 2, my = rr.top + rr.height / 2;
    figs.forEach(function (f, i) {
      var b = f.getBoundingClientRect();
      var cx = b.left + b.width / 2 - (f._tx || 0), cy = b.top + b.height / 2 - (f._ty || 0);
      var dx = (mx - cx) * (1 - spread) + (wide ? (i - 1) * drift * 26 : 0);
      var dy = (my - cy) * (1 - spread);
      f._tx = dx; f._ty = dy;
      var sc = 0.9 + 0.1 * spread;
      if (i === 1) { f.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0) scale(' + (wide ? 0.92 + 0.08 * spread : sc).toFixed(3) + ')'; return; }
      f.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0) rotate(' + (tilt[i] * (1 - spread)).toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
    });
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', window.POIENCE_gate(sec, req), { passive: true });
  window.addEventListener('resize', req);
  update();
})();


/* Reviews: the 5.0 counts up when the section scrolls into view */
(function () {
  'use strict';
  var el = document.querySelector('.rv__score b');
  if (!el) return;
  var target = parseFloat(el.textContent) || 5;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  el.textContent = (0).toFixed(1);
  var done = false;
  new IntersectionObserver(function (entries, io) {
    if (!entries[0].isIntersecting || done) return;
    done = true; io.disconnect();
    var t0 = null, dur = 1700;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * e).toFixed(1);
      if (p < 1) requestAnimationFrame(step); else el.textContent = target.toFixed(1);
    }
    setTimeout(function () { requestAnimationFrame(step); }, 350);
  }, { threshold: 0.5 }).observe(el);
})();

/* Reviews: scroll-linked fly-in. One card travels in from the left, the other from the right, and they meet as the section reaches mid-screen. */
(function () {
  'use strict';
  var sec = document.querySelector('.rv');
  if (!sec) return;
  var cards = Array.prototype.slice.call(sec.querySelectorAll('.rv__card'));
  if (cards.length < 2) return;
  var reduce = false; /* scroll-driven: the visitor controls the movement */
  var ticking = false;
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function update() {
    ticking = false;
    if (reduce) { cards.forEach(function (c) { c.style.transform = ''; c.style.opacity = ''; c.classList.add('is-in'); }); return; }
    var r = sec.getBoundingClientRect(), vh = window.innerHeight;
    var p = clamp((vh - r.top) / (vh * 0.5 + r.height * 0.5));
    var e = ease(clamp(p / 0.82));
    var dist = Math.min(window.innerWidth * 0.62, 760);
    cards.forEach(function (c) {
      var dir = c.getAttribute('data-from') === 'left' ? -1 : 1;
      var k = 1 - e;
      c.style.transform = 'translate3d(' + (dir * dist * k).toFixed(1) + 'px,' + (k * 26).toFixed(1) + 'px,0) rotate(' + (dir * 5 * k).toFixed(2) + 'deg)';
      c.style.opacity = clamp(e * 1.7).toFixed(3);
      c.classList.toggle('is-in', e > 0.92);
    });
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', window.POIENCE_gate(sec, req), { passive: true });
  window.addEventListener('resize', req);
  update();
})();

/* hide the floating call/WhatsApp buttons while the pinned "What we do" section is on screen (they cover the cards) */
(function () {
  'use strict';
  var hs = document.querySelector('.hs');
  if (!hs) return;
  var t = false;
  function u() {
    t = false;
    var r = hs.getBoundingClientRect(), vh = window.innerHeight;
    document.body.classList.toggle('hs-on', r.top < vh * 0.3 && r.bottom > vh * 0.7);   /* the round buttons and pop-up step aside while the services strip is pinned */
  }
  function q() { if (!t) { t = true; requestAnimationFrame(u); } }
  window.addEventListener('scroll', window.POIENCE_gate(hs, q), { passive: true });
  window.addEventListener('resize', q);
  u();
})();

/* Explore cards: scroll-linked slide-in, big photo from the left, the two cards from the right (one after the other) */
(function () {
  'use strict';
  var wrap = document.querySelector('.explore');
  if (!wrap) return;
  var items = Array.prototype.slice.call(wrap.querySelectorAll('[data-slide]'));
  if (!items.length) return;
  var reduce = false; /* scroll-driven: the visitor controls the movement */
  var t = false;
  function cl(v) { return Math.max(0, Math.min(1, v)); }
  function u() {
    t = false;
    if (reduce) { items.forEach(function (e) { e.style.transform = ''; e.style.opacity = ''; }); return; }
    var vh = window.innerHeight, r = wrap.getBoundingClientRect();
    var p = cl((vh - r.top) / (vh * 0.55 + r.height * 0.45));
    var dist = Math.min(window.innerWidth * 0.5, 620);
    items.forEach(function (e) {
      var dir = e.getAttribute('data-slide') === 'left' ? -1 : 1;
      var d = parseFloat(e.getAttribute('data-d') || '0') * 0.12;
      var k = Math.pow(1 - cl((p - d) / (0.8 - d)), 3);
      e.style.transform = 'translate3d(' + (dir * dist * k).toFixed(1) + 'px,' + (k * 24).toFixed(1) + 'px,0) rotate(' + (dir * 3 * k).toFixed(2) + 'deg)';
      e.style.opacity = (1 - k * 1.1 > 0 ? Math.min(1, (1 - k) * 1.8) : 0).toFixed(3);
    });
  }
  function q() { if (!t) { t = true; requestAnimationFrame(u); } }
  window.addEventListener('scroll', window.POIENCE_gate(wrap, q), { passive: true });
  window.addEventListener('resize', q);
  u();
})();

/* About photos: scroll-linked - the main photo rises in, the small photo slides in from the left, the seal spins in, the sand block and outline drift */
(function () {
  'use strict';
  var art = document.querySelector('.about-art');
  if (!art) return;
  var main = art.querySelector('.about-art__main'), inset = art.querySelector('.about-art__inset'),
      badge = art.querySelector('.about-art__badge'), block = art.querySelector('.about-art__block'), frame = art.querySelector('.about-art__frame');
  var ticking = false;
  function cl(v) { return Math.max(0, Math.min(1, v)); }
  function update() {
    ticking = false;
    var r = art.getBoundingClientRect(), vh = window.innerHeight;
    var p = cl((vh - r.top) / (vh * 0.55 + r.height * 0.6));
    var k = Math.pow(1 - p, 3);
    var drift = ((r.top + r.height / 2) - vh / 2);
    var w = Math.min(window.innerWidth * 0.5, 260);
    if (main) main.style.transform = 'translate3d(' + (k * w * 0.5).toFixed(1) + 'px,' + (k * 70).toFixed(1) + 'px,0) scale(' + (1 - k * 0.06).toFixed(3) + ')';
    if (inset) inset.style.transform = 'translate3d(' + (-k * w).toFixed(1) + 'px,' + (k * 110 + drift * -0.05).toFixed(1) + 'px,0) rotate(' + (-k * 8).toFixed(2) + 'deg)';
    if (badge) badge.style.transform = 'translate3d(0,' + (-k * 60).toFixed(1) + 'px,0) rotate(' + (k * 200).toFixed(1) + 'deg) scale(' + (1 - k * 0.3).toFixed(3) + ')';
    if (block) block.style.transform = 'translate3d(' + (k * 50).toFixed(1) + 'px,' + (drift * -0.06).toFixed(1) + 'px,0)';
    if (frame) frame.style.transform = 'translate3d(' + (-k * 50).toFixed(1) + 'px,' + (drift * 0.06).toFixed(1) + 'px,0)';
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', window.POIENCE_gate(art, req), { passive: true });
  window.addEventListener('resize', req);
  update();
})();

/* Buttons: slide in from the left or right as you scroll (uses the independent "translate" property so hover effects keep working) */
(function () {
  'use strict';
  var pairs = [['.about-cta .btn', -1], ['.hs__end .btn', 1], ['.why2__cta', -1], ['.rv__foot .btn', 1], ['.cta-band .btn:nth-of-type(1)', -1], ['.cta-band .btn:nth-of-type(2)', 1]];
  var items = [];
  pairs.forEach(function (p) {
    document.querySelectorAll(p[0]).forEach(function (el) { if (items.every(function (i) { return i.el !== el; })) items.push({ el: el, dir: p[1] }); });
  });
  if (!items.length) return;
  var ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight, dist = window.innerWidth < 700 ? 90 : 150;
    items.forEach(function (it) {
      var r = it.el.getBoundingClientRect();
      if (it.el.closest('.hs__track')) {   /* inside the sideways track: just a gentle fade */
        return;
      }
      var p = Math.max(0, Math.min(1, (vh * 0.98 - r.top) / (vh * 0.36)));
      var k = Math.pow(1 - p, 3);
      it.el.style.translate = (it.dir * dist * k).toFixed(1) + 'px 0';
      it.el.style.opacity = Math.min(1, p * 1.6).toFixed(2);
    });
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  update();
})();

/* Header highlight follows the Testimonials section on the home page */
(function () {
  var sec = document.getElementById('testimonials');
  if (!sec || !('IntersectionObserver' in window)) return;
  var links = document.querySelectorAll('.nav a');
  var home = null, tst = [];
  Array.prototype.forEach.call(links, function (a) {
    var h = a.getAttribute('href') || '';
    if (/#testimonials$/.test(h)) tst.push(a);
    else if (a.getAttribute('aria-current') === 'page') home = a;
  });
  if (!home || !tst.length) return;
  new IntersectionObserver(function (entries) {
    var on = entries[0].isIntersecting;
    if (on) home.removeAttribute('aria-current'); else home.setAttribute('aria-current', 'page');
    tst.forEach(function (a) { if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }, { rootMargin: '-45% 0px -45% 0px' }).observe(sec);
})();

/* Desktop call button: show and copy the number (browsers cannot place a call); phones keep the tel: link */
(function () {
  'use strict';
  var fab = document.querySelector('.call-fab');
  if (!fab || !window.matchMedia) return;
  var desktop = window.matchMedia('(min-width: 901px) and (hover: hover)');
  var label = fab.querySelector('.call-fab__n');
  if (!label) return;
  var number = label.textContent, timer;
  fab.addEventListener('click', function (e) {
    if (!desktop.matches) return;
    e.preventDefault();
    function done() {
      label.textContent = 'Number copied'; fab.classList.add('is-copied');
      clearTimeout(timer);
      timer = setTimeout(function () { label.textContent = number; fab.classList.remove('is-copied'); }, 1800);
    }
    /* if copying is blocked the number is already on screen, so nothing else is needed */
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(number.split(" ").join("")).then(done, function () {});
  });
})();

/* Home: quick-enquiry pop-up. It opens once per visit after a few seconds and can always be opened again with the round button above the call button. */
(function () {
  'use strict';
  var box = document.getElementById('quick'), fab = document.querySelector('.quick-fab');
  if (!box) return;
  var KEY = 'poience_quick_closed', closeBtn = box.querySelector('.quick__x'), timer, open = false;
  function remember() { try { window.sessionStorage.setItem(KEY, '1'); } catch (e) { /* ignore */ } }
  function setOpen(on, byUser) {
    if (on === open) return;
    open = on;
    if (fab) fab.setAttribute('aria-expanded', String(on));
    if (on) {
      box.hidden = false;
      window.requestAnimationFrame(function () { window.requestAnimationFrame(function () { box.classList.add('is-in'); }); });
    } else {
      box.classList.remove('is-in');
      setTimeout(function () { if (!open) box.hidden = true; }, 450);
      if (byUser && fab) fab.focus();
    }
  }
  var seen = false;
  try { seen = !!window.sessionStorage.getItem(KEY); } catch (e) { /* storage blocked: still show it once */ }
  /* only the home page opens it by itself; every other page just shows the round button */
  var story = document.querySelector('.story');
  if (!seen && story) {
    if ('IntersectionObserver' in window) {
      /* the pop-up would cover the hero (text on phones, the house drawing on desktop), so it waits until the visitor has scrolled past the hero */
      new IntersectionObserver(function (es, io) {
        var e = es[es.length - 1];
        if (!e.isIntersecting && e.boundingClientRect.bottom < 0) {
          io.disconnect();
          timer = setTimeout(function () { if (!document.body.classList.contains('menu-open')) setOpen(true); }, 900);
        }
      }).observe(story);
    } else {
      timer = setTimeout(function () { if (!document.body.classList.contains('menu-open')) setOpen(true); }, 7000);
    }
  }
  closeBtn.addEventListener('click', function () { clearTimeout(timer); remember(); setOpen(false, true); });
  if (fab) fab.addEventListener('click', function () { clearTimeout(timer); if (open) { remember(); setOpen(false, false); } else { setOpen(true); } });
  box.addEventListener('click', function (e) { if (e.target.closest('a')) remember(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) { remember(); setOpen(false, true); } });
})();
