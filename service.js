"use strict";
/* The services. services.html plays all seven in one place: one push, one service, and each scene plays its own steps.
   A page per service (for search engines) shows one scene, moved by the scroll. Both use demo(), the scene with its dot. */
(function () {
  var A = ASKON, $ = function (id) { return document.getElementById(id); };
  function pinned(sec, n, now, show, held_, rest) {      // the scroll, the pace and the keys, the same for both pages
    var held = 0, tick = 0, pin = A.pin(sec, Math.max(1.4, n * 0.42), function (p) { show(A.gentle(Math.round(p * (n - 1)))); });
    function go(k) { k = A.clamp(k, 0, n - 1); if (pin.on) pin.to(k / (n - 1), true); show(k); }
    A.pace({ on: function () { return pin.on; }, i: now, n: function () { return n; }, y: function (i) { return pin.start() + i / (n - 1) * pin.px; }, busy: function () { return performance.now() < held; }, go: function (i) { held = performance.now() + held_; go(i); }, need: function () { return 60; }, rest: function () { return rest; } });
    function frame() { tick = 0; if (pin.on) { var w = pin.want(); if (w !== pin.p) { pin.p = w; pin.fn(w); } } }
    addEventListener("scroll", function () { if (!tick) tick = requestAnimationFrame(frame); }, { passive: true });
    addEventListener("keydown", function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey || !pin.on || scrollY > pin.start() + pin.px + 40) return; var d = { ArrowDown: 1, ArrowUp: -1, ArrowLeft: A.rtl ? 1 : -1, ArrowRight: A.rtl ? -1 : 1 }[e.key]; if (!d || now() + d < 0 || now() + d >= n) return; e.preventDefault(); go(now() + d);
    });
    return { pin: pin, go: go, frame: frame };
  }
  function fit(sec, intro) {      // before the scene is pinned: does it fit? words shrink first, then the introduction steps down
    var w = sec.querySelector(".stg .wrap"), home = intro && (intro._home = intro._home || intro.nextElementSibling), down = document.querySelector(".sx-i .wrap"); function over() { return w.offsetHeight > A.stage(); }
    sec.classList.remove("snug", "tight"); if (intro && intro.nextElementSibling !== home) home.parentNode.insertBefore(intro, home); if (A.reduce) return;
    if (over()) { sec.classList.add("snug"); if (intro && over()) { sec.classList.add("tight"); down.insertBefore(intro, down.firstChild); } }
  }
  function resized(fn) { var w = innerWidth, h = innerHeight; addEventListener("load", fn); addEventListener("resize", function () { if (innerWidth === w && Math.abs(innerHeight - h) < 130 && A.small()) return; w = innerWidth; h = innerHeight; fn(); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fn); }
  function circle(el, r, x, y) { el.style.clipPath = "circle(" + Math.max(0, r).toFixed(1) + "px at " + x.toFixed(1) + "px " + y.toFixed(1) + "px)"; }
  function reach(w, h, x, y) { return Math.sqrt(Math.pow(Math.max(x, w - x), 2) + Math.pow(Math.max(y, h - y), 2)); }

  /* ---- a scene: the dot, the steps, the hand ---- */
  function demo(d, slug, glow, onstep, ask) {
    var dot = d.querySelector(".sx-dot"), n = +d.getAttribute("data-n"), cur = -1, at = { x: 0, y: 0, s: 30 }, raf = 0, wait = 0, drag = null, moved = false, layers = A.all(".ly", d), arc = d.querySelector(".dc-p"), S = null;
    function k() { return d.getBoundingClientRect().width / d.offsetWidth || 1; }      // the scene may be drawn smaller on a short screen
    function rel(el) { var a = el.getBoundingClientRect(), b = d.getBoundingClientRect(), z = k(); return { x: (a.left - b.left + a.width / 2) / z, y: (a.top - b.top + a.height / 2) / z, s: a.width > 4 ? a.width / z : 30 }; }
    function box(el) { var a = el.getBoundingClientRect(), b = d.getBoundingClientRect(), z = k(); return { x: (a.left - b.left) / z, y: (a.top - b.top) / z, w: a.width / z, h: a.height / z }; }
    function onArc(t) { var L = arc.getTotalLength(), p = arc.getPointAtLength(L * (A.rtl ? 1 - t : t)), m = arc.getScreenCTM(), b = d.getBoundingClientRect(), z = k(); return { x: (m.a * p.x + m.e - b.left) / z, y: (m.d * p.y + m.f - b.top) / z, s: 34 }; }
    function spot(i) { return arc ? onArc(i / (n - 1)) : rel(d.querySelector('[data-at~="' + i + '"]')); }
    function put(p, sq, a) {
      at = p; var z = p.s / 48; sq = sq || 0; dot.style.transform = "translate(" + p.x.toFixed(1) + "px," + p.y.toFixed(1) + "px)"; dot.style.setProperty("--a", (a || 0).toFixed(3) + "rad"); dot.style.setProperty("--sx", (z * (1 + sq)).toFixed(3)); dot.style.setProperty("--sy", (z * (1 - sq * 0.45)).toFixed(3));
      if (glow) { var b = d.getBoundingClientRect(), g = glow.parentNode.getBoundingClientRect(), q = k(); glow.style.transform = "translate(" + (b.left - g.left + p.x * q).toFixed(0) + "px," + (b.top - g.top + p.y * q).toFixed(0) + "px)"; }
      if (S && S.at) S.at(p);
    }
    /* what each scene does with the dot, beyond the states in the stylesheet */
    function stack(i) { layers.forEach(function (e, q) { e.classList.toggle("under", q === i); e.classList.remove("top"); e.style.clipPath = ""; }); }
    function edge(el, x, left, f) { var R = f.w * 2.2; circle(el, R, left ? x + R : x - R, f.h / 2); }
    function layered(wipe) {
      return { enter: function (i, was) { stack(was); layers[i].classList.add("top"); circle(layers[i], 0, 0, 0); this.side = wipe && Math.abs(i - was) % 2; },
        fly: function (u, p, i) {
          var f = box(layers[i].parentNode), x = p.x - f.x, y = p.y - f.y, left = i % 2 === 1;
          if (this.side) edge(layers[i], u > 0.985 ? (left ? -9 : f.w + 9) : x, left, f);
          else circle(layers[i], reach(f.w, f.h, x, y) * Math.pow(A.clamp((u - 0.3) / 0.7, 0, 1), 1.6), x, y);
        }, done: stack };
    }
    if (slug === "video-production") { S = layered(true); S.hold = function (x) {      // by hand: the dot pulls the step back and shows the one before it
      if (!cur) return; var f = box(layers[cur].parentNode); layers.forEach(function (l, i) { l.classList.toggle("under", i === cur - 1); l.classList.toggle("top", i === cur); }); edge(layers[cur], x - f.x, cur % 2 === 1, f); }; }
    if (slug === "cinematic-production") S = layered(false);
    if (slug === "photography") { var ph = d.querySelector(".dp-f"); S = { at: function (p) { if (cur === 3) return; var f = box(ph); ph.style.setProperty("--fx", (p.x - f.x).toFixed(1) + "px"); ph.style.setProperty("--fy", (p.y - f.y).toFixed(1) + "px"); }, free: true }; }

    function show(i, now) {
      if (i === cur && !now) return; var was = cur, a = at; cur = i; clearTimeout(wait); cancelAnimationFrame(raf); onstep(i);
      if (was < 0 || now || A.reduce) { d.setAttribute("data-k", i); if (S && S.done) S.done(i); put(spot(i)); follow(900); return; }
      if (S && S.enter) S.enter(i, was); wait = setTimeout(function () { d.setAttribute("data-k", i); }, S && S.enter ? 0 : 150);
      var t0 = 0, T = S && S.enter ? 720 : 520, t1 = arc ? was / (n - 1) : 0, t2 = i / (n - 1);
      raf = requestAnimationFrame(function f(t) {
        if (!t0) t0 = t; var u = Math.min(1, (t - t0) / T), e = A.ez(A.ez(u)), b = spot(i), w = Math.sin(Math.PI * e), dx = b.x - a.x, dy = b.y - a.y, far = Math.sqrt(dx * dx + dy * dy), p;
        if (arc) p = onArc(t1 + (t2 - t1) * e); else p = { x: a.x + dx * e, y: a.y + dy * e - (S && S.side ? 0 : w * Math.min(40, far * 0.12)), s: a.s + (b.s - a.s) * e + w * 10 };
        put(p, far > 20 ? w * 0.4 : 0, arc ? 0 : Math.atan2(dy, dx)); if (S && S.fly) S.fly(S.side ? e : u, p, i);
        if (u < 1) raf = requestAnimationFrame(f); else { if (S && S.done) S.done(i); A.ring(dot.firstChild); follow(700); }
      });
    }
    function follow(ms) { var t0 = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(function f(t) { if (!t0) t0 = t; put(spot(cur)); if (t - t0 < ms) raf = requestAnimationFrame(f); }); }      // the thing it stands on may still be moving
    function stop() { cancelAnimationFrame(raf); clearTimeout(wait); if (cur >= 0) { d.setAttribute("data-k", cur); if (S && S.done) S.done(cur); } }

    dot.addEventListener("pointerdown", function (e) { if (e.button) return; ask(null); cancelAnimationFrame(raf); if (S && S.done) S.done(cur); var z = k(); drag = { x: e.clientX / z - at.x, y: e.clientY / z - at.y, x0: at.x, y0: at.y }; moved = false; dot.setPointerCapture(e.pointerId); e.preventDefault(); });
    dot.addEventListener("pointermove", function (e) {
      if (!drag) return; var z = k(), x = A.clamp(e.clientX / z - drag.x, 0, d.clientWidth), y = A.clamp(e.clientY / z - drag.y, 0, d.clientHeight); if (Math.abs(x - drag.x0) + Math.abs(y - drag.y0) > 6) moved = true;
      if (arc) { var a = onArc(0).x, b = onArc(1).x; put(onArc(A.clamp((x - a) / (b - a), 0, 1))); return; }
      if (S && S.hold) y = drag.y0; put({ x: x, y: y, s: at.s }); if (S && S.hold) S.hold(x);
    });
    ["pointerup", "pointercancel"].forEach(function (t) { dot.addEventListener(t, function () {
      if (!drag) return; drag = null; if (!moved) { ask(cur < n - 1 ? cur + 1 : 0); return; }
      if (S && S.free && cur < 2) return;                      // photography: the focus stays where it was put
      var best = cur, m = 1e9; if (!(S && S.hold)) for (var i = 0; i < n; i++) { var q = spot(i), v = Math.pow(q.x - at.x, 2) + Math.pow(q.y - at.y, 2); if (v < m) { m = v; best = i; } }
      if (best !== cur) { ask(best); return; }
      if (A.reduce) { put(spot(cur)); if (S && S.done) S.done(cur); return; }
      var a = at, t0 = 0; raf = requestAnimationFrame(function f(now) { if (!t0) t0 = now; var u = Math.min(1, (now - t0) / 420), e = A.ez(u), b = spot(cur), x = a.x + (b.x - a.x) * e; put({ x: x, y: a.y + (b.y - a.y) * e, s: b.s }); if (S && S.hold) S.hold(x); if (u < 1) raf = requestAnimationFrame(f); else if (S && S.done) S.done(cur); });
    }); });
    return { n: n, show: show, stop: stop, dot: dot, k: function () { return cur; }, busy: function () { return !!drag; }, again: function () { if (cur >= 0 && !drag) { if (S && S.done) S.done(cur); follow(300); } },
      view: function (i) { var p = i == null ? at : spot(i), b = d.getBoundingClientRect(), z = k(); return { x: b.left + p.x * z, y: b.top + p.y * z, s: p.s * z }; } };
  }
  function steps(list) { var li = A.all("li", list), btn = A.all("button", list); return { btn: btn, on: function (k) { li.forEach(function (e, i) { e.classList.toggle("on", i === k); e.classList.toggle("past", i < k); }); A.press(btn, k); } }; }

  /* ---- a page for one service: the scroll moves the steps ---- */
  var sx = $("sx"); if (sx) (function () {
    var intro = sx.querySelector(".sx-in"), list = steps(sx.querySelector(".sx-k")), P, M = demo(sx.querySelector(".sx-d"), sx.getAttribute("data-svc"), sx.querySelector(".sx-gl"), list.on, function (i) { if (i != null) P.go(i); });
    fit(sx, intro); P = pinned(sx, M.n, M.k, function (k) { if (!M.busy()) M.show(k); }, 560, 300);
    list.btn.forEach(function (b, i) { b.addEventListener("click", function () { P.go(i); }); }); A.swipe(sx.querySelector(".sx-d"), function (s) { P.go(M.k() + s); });
    resized(function () { fit(sx, intro); P.pin.size(); P.frame(); M.again(); });
    if (P.pin.on) P.frame(); if (M.k() < 0) M.show(0); sx.classList.add("ready");
  })();

  /* ---- all services in one place ---- */
  var vs = $("vs"); if (vs) (function () {
    var stg = vs.querySelector(".stg"), S = A.all(".vs-s", vs), nav = A.all(".vs-n a", vs), ball = $("vs-ball"), rim = $("vs-rim"), n = S.length, cur = -1, busy = null, timer = 0, P, seen = true, M = [], L = [], WAIT = 1500;
    if (!A.reduce && A.dotted) vs.classList.add("one");
    S.forEach(function (s, i) {
      L[i] = steps(s.querySelector(".sx-k")); M[i] = demo(s.querySelector(".sx-d"), s.id, null, L[i].on, function (k) { clearTimeout(timer); if (k != null) M[i].show(k); });
      L[i].btn.forEach(function (b, k) { b.addEventListener("click", function () { clearTimeout(timer); M[i].show(k); }); });
      var more = s.querySelector(".vs-m"), pan = s.querySelector(".vs-i"), shut = pan.querySelector(".vs-x");
      function open(v) {
        clearTimeout(timer); more.setAttribute("aria-expanded", v ? "true" : "false"); var r = pan.getBoundingClientRect(), b = more.getBoundingClientRect(), x = b.left + b.width / 2 - r.left, y = b.top + b.height / 2 - r.top, R = reach(r.width, r.height, x, y); pan.classList.add("on");
        if (!A.reduce && pan.animate) { var a = pan.animate([{ clipPath: "circle(0px at " + x + "px " + y + "px)" }, { clipPath: "circle(" + R + "px at " + x + "px " + y + "px)" }], { duration: 480, easing: "cubic-bezier(.5,0,.15,1)", direction: v ? "normal" : "reverse" }); a.onfinish = function () { pan.classList.toggle("on", v); }; } else pan.classList.toggle("on", v);
        (v ? shut : more).focus({ preventScroll: true });
      }
      more.addEventListener("click", function () { open(true); }); shut.addEventListener("click", function () { open(false); }); pan.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.stopPropagation(); open(false); } });
    });
    /* the scene plays its own steps, once; a hand on it stops the clock */
    function play(i) { clearTimeout(timer); if (A.reduce || !seen) return; timer = setTimeout(function next() { if (cur !== i || busy) return; var k = M[i].k(); if (k >= M[i].n - 1) return; if (!S[i].querySelector(".vs-i.on")) M[i].show(k + 1); timer = setTimeout(next, WAIT + 350); }, WAIT); }
    function say(k) { nav.forEach(function (a, i) { a.classList.toggle("on", i === k); a.classList.toggle("past", i < k); if (i === k) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); }
    function clean(e) { var w = e.querySelector(".wrap"); e.style.clipPath = e.style.zIndex = ""; w.style.translate = w.style.opacity = ""; }
    function settle() { if (!busy) return; var b = busy; busy = null; cancelAnimationFrame(b.raf); S.forEach(function (e, i) { clean(e); e.classList.toggle("cur", i === cur); }); ball.style.opacity = rim.style.opacity = 0; M[cur].dot.style.visibility = ""; }
    function show(k) {
      if (k === cur) return; settle(); var was = cur; cur = k; clearTimeout(timer); say(k); S.forEach(function (e) { var p = e.querySelector(".vs-i"); p.classList.remove("on"); e.querySelector(".vs-m").setAttribute("aria-expanded", "false"); });
      if (was < 0 || !vs.classList.contains("one")) { S.forEach(function (e, i) { e.classList.toggle("cur", i === k); }); M[k].show(0, true); play(k); return; }
      M[was].stop(); var A0 = M[was].view(), up = S[k], old = S[was], g = stg.getBoundingClientRect(), dir = k > was ? 1 : -1, w0 = old.querySelector(".wrap"), w1 = up.querySelector(".wrap"), me = busy = { raf: 0 }, t0 = 0, T = 780;
      up.classList.add("cur"); M[k].show(0, true); up.style.zIndex = 4; old.style.zIndex = 2; up.style.clipPath = "circle(0 at 0 0)"; M[was].dot.style.visibility = M[k].dot.style.visibility = "hidden"; ball.style.opacity = rim.style.opacity = 1;
      var hx = A0.x - g.left, hy = A.clamp(A0.y - g.top, 0, g.height), R = reach(g.width, g.height, hx, hy) + 10;
      me.raf = requestAnimationFrame(function f(now) {
        if (busy !== me) return; if (!t0) t0 = now; var u = Math.min(1, (now - t0) / T), q = A.clamp((u - 0.08) / 0.8, 0, 1), e = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2, z = A.ez(A.clamp((u - 0.25) / 0.75, 0, 1)), B = M[k].view(0), s = A0.s + (B.s - A0.s) * z + Math.sin(Math.PI * u) * 34;
        circle(up, R * e, hx, hy); circle(rim, R * e + 130 * Math.sin(Math.PI * Math.min(1, q * 1.1)), hx, hy); w0.style.translate = "0 " + (-dir * 90 * e).toFixed(1) + "px"; w0.style.opacity = (1 - e * 0.7).toFixed(3); w1.style.translate = "0 " + (dir * 110 * (1 - A.ez(A.clamp((u - 0.2) / 0.8, 0, 1)))).toFixed(1) + "px";
        ball.style.transform = "translate(" + (A0.x + (B.x - A0.x) * z - g.left).toFixed(1) + "px," + (A0.y + (B.y - A0.y) * z - g.top).toFixed(1) + "px) scale(" + (s / 60).toFixed(3) + ")";
        if (u < 1) me.raf = requestAnimationFrame(f); else { settle(); M[k].again(); play(k); }
      });
    }
    function size() {      // each scene fits by itself; words shrink first, then the whole scene
      S.forEach(function (s) { var w = s.querySelector(".wrap"); s.classList.remove("snug"); w.style.transform = w.style.marginBlock = ""; if (!vs.classList.contains("one")) return; var room = A.stage() - vs.querySelector(".vs-n").offsetHeight; if (w.offsetHeight > room) { s.classList.add("snug"); A.shrink(w, room); } });
    }
    size(); P = pinned(vs, n, function () { return cur; }, show, 480, 160);
    nav.forEach(function (a, i) { a.addEventListener("click", function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (P.pin.on) P.go(i); else S[i].scrollIntoView(); try { history.replaceState(null, "", "#" + S[i].id); } catch (x) {} }); });
    A.swipe(vs, function (s) { P.go(cur + s); });
    function hash() { var i = S.map(function (s) { return s.id; }).indexOf(location.hash.slice(1)); if (i >= 0) { if (P.pin.on) P.go(i); else if (cur < 0) show(i); } return i >= 0; }
    A.see(vs, function (v) { seen = v; if (!v) clearTimeout(timer); else if (cur >= 0 && !busy) play(cur); });
    resized(function () { size(); P.pin.size(); if (!hash.done) { hash.done = hash() || true; } else if (P.pin.on) P.pin.to(cur / (n - 1), true); if (!busy) M[cur].again(); });
    if (!hash()) { if (P.pin.on) P.frame(); if (cur < 0) show(0); } addEventListener("hashchange", hash); vs.classList.add("ready");
    if (!P.pin.on) M.forEach(function (m) { m.show(m.n - 1, true); });      // an ordinary page: every scene is shown finished
  })();

  /* ---- what it includes: the dot stands on the line in the middle of the screen, or under the pointer ---- */
  var ul = $("sx-i"); if (ul) (function () {
    var L = A.all("li", ul), b = document.createElement("i"), k = -1, tick = 0; b.setAttribute("aria-hidden", "true"); ul.appendChild(b);
    function on(i) { if (i === k) return; k = i; L.forEach(function (e, j) { e.classList.toggle("on", j === i); }); put(); }
    function put() { b.style.transform = "translateY(" + (L[k].offsetTop + L[k].offsetHeight / 2).toFixed(0) + "px)"; }
    function mid() { tick = 0; var c = innerHeight * 0.55, m = 1e9, i = 0; L.forEach(function (e, j) { var r = e.getBoundingClientRect(), v = Math.abs(r.top + r.height / 2 - c); if (v < m) { m = v; i = j; } }); on(i); }
    addEventListener("scroll", function () { if (!tick) tick = requestAnimationFrame(mid); }, { passive: true }); L.forEach(function (e, i) { e.addEventListener("mouseenter", function () { on(i); }); }); mid(); resized(put);
  })();
})();
