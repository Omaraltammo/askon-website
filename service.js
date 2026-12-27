"use strict";
/* Service pages and the list of services. One dot, one scene: a push moves it one step, a hand can move it too. */
(function () {
  var A = ASKON, $ = function (id) { return document.getElementById(id); };
  function pinned(sec, n, now, show, rest) {      // the scroll, the pace and the keys, the same for both pages
    var held = 0, tick = 0, pin = A.pin(sec, Math.max(1.4, n * 0.42), function (p) { show(A.gentle(Math.round(p * (n - 1)))); });
    function go(k) { k = A.clamp(k, 0, n - 1); if (pin.on) pin.to(k / (n - 1), true); show(k); }
    A.pace({ on: function () { return pin.on; }, i: now, n: function () { return n; }, y: function (i) { return pin.start() + i / (n - 1) * pin.px; }, busy: function () { return performance.now() < held; }, go: function (i) { held = performance.now() + 750; go(i); }, need: function () { return 60; }, rest: function () { return rest; } });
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

  /* ---- one service ---- */
  var sx = $("sx"); if (sx) (function () {
    var d = $("sx-d"), dot = $("sx-dot"), glow = sx.querySelector(".sx-gl"), li = A.all("#sx-k li"), btn = A.all("#sx-k button"), n = li.length, cur = -1, at = { x: 0, y: 0, s: 30 }, raf = 0, wait = 0, drag = null, moved = false, slug = sx.getAttribute("data-svc"), layers = A.all(".ly", d), arc = $("dc-p"), S = null;
    function rel(el, to) { var a = el.getBoundingClientRect(), b = (to || d).getBoundingClientRect(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, s: a.width > 4 ? a.width : 30 }; }
    function onArc(t) { var L = arc.getTotalLength(), p = arc.getPointAtLength(L * (A.rtl ? 1 - t : t)), m = arc.getScreenCTM(), b = d.getBoundingClientRect(); return { x: m.a * p.x + m.e - b.left, y: m.d * p.y + m.f - b.top, s: 34 }; }
    function spot(k) { return arc ? onArc(k / (n - 1)) : rel(d.querySelector('[data-at~="' + k + '"]')); }
    function put(p, sq, a) {
      at = p; var z = p.s / 48; sq = sq || 0; dot.style.transform = "translate(" + p.x.toFixed(1) + "px," + p.y.toFixed(1) + "px)"; dot.style.setProperty("--a", (a || 0).toFixed(3) + "rad"); dot.style.setProperty("--sx", (z * (1 + sq)).toFixed(3)); dot.style.setProperty("--sy", (z * (1 - sq * 0.45)).toFixed(3));
      var b = d.getBoundingClientRect(), g = sx.querySelector(".stg").getBoundingClientRect(); glow.style.transform = "translate(" + (b.left - g.left + p.x).toFixed(0) + "px," + (b.top - g.top + p.y).toFixed(0) + "px)";
      if (S && S.at) S.at(p);
    }
    /* what each scene does with the dot, beyond the states in the stylesheet */
    function stack(k) { layers.forEach(function (e, i) { e.classList.toggle("under", i === k); e.classList.remove("top"); e.style.clipPath = ""; }); }
    function layered(wipe) {
      return { enter: function (k, was) { stack(was); layers[k].classList.add("top"); circle(layers[k], 0, 0, 0); this.side = wipe && Math.abs(k - was) % 2; },
        fly: function (u, p, k) {
          var f = layers[k].parentNode.getBoundingClientRect(), b = d.getBoundingClientRect(), x = p.x - f.left + b.left, y = p.y - f.top + b.top;
          if (this.side) { var left = k % 2 === 1, R = f.width * 2.2, e = left ? x - (1 - u) * 6 : x; if (u > 0.985) e = left ? -9 : f.width + 9; circle(layers[k], R, left ? e + R : e - R, f.height / 2); }
          else circle(layers[k], reach(f.width, f.height, x, y) * Math.pow(A.clamp((u - 0.35) / 0.65, 0, 1), 1.7), x, y);
        }, done: stack };
    }
    if (slug === "video-production") { S = layered(true); S.hold = function (x) {      // by hand: the dot pulls the step back and shows the one before it
      if (!cur) return; var f = layers[cur].parentNode.getBoundingClientRect(), b = d.getBoundingClientRect(), e = x - f.left + b.left, R = f.width * 2.2, left = cur % 2 === 1; layers.forEach(function (l, i) { l.classList.toggle("under", i === cur - 1); l.classList.toggle("top", i === cur); }); circle(layers[cur], R, left ? e + R : e - R, f.height / 2); }; }
    if (slug === "cinematic-production") S = layered(false);
    if (slug === "photography") { var ph = d.querySelector(".dp-f"); S = { at: function (p) { if (cur === 3) return; var f = ph.getBoundingClientRect(), b = d.getBoundingClientRect(); ph.style.setProperty("--fx", (p.x - f.left + b.left).toFixed(1) + "px"); ph.style.setProperty("--fy", (p.y - f.top + b.top).toFixed(1) + "px"); }, free: true }; }

    function show(k) {
      if (k === cur) return; var was = cur, a = at, quick = was < 0 || A.reduce; cur = k; clearTimeout(wait); cancelAnimationFrame(raf);
      li.forEach(function (e, i) { e.classList.toggle("on", i === k); e.classList.toggle("past", i < k); }); A.press(btn, k);
      if (quick) { d.setAttribute("data-k", k); if (S && S.done) S.done(k); put(spot(k)); follow(900); return; }
      if (S && S.enter) S.enter(k, was); wait = setTimeout(function () { d.setAttribute("data-k", k); }, S && S.enter ? 0 : 190);
      var t0 = 0, T = S && S.enter ? 860 : 640, t1 = arc ? was / (n - 1) : 0, t2 = k / (n - 1);
      raf = requestAnimationFrame(function f(now) {
        if (!t0) t0 = now; var u = Math.min(1, (now - t0) / T), e = A.ez(A.ez(u)), b = spot(k), w = Math.sin(Math.PI * e), dx = b.x - a.x, dy = b.y - a.y, far = Math.sqrt(dx * dx + dy * dy), p;
        if (arc) p = onArc(t1 + (t2 - t1) * e); else p = { x: a.x + dx * e, y: a.y + dy * e - (S && S.side ? 0 : w * Math.min(40, far * 0.12)), s: a.s + (b.s - a.s) * e + w * 10 };
        put(p, far > 20 ? w * 0.4 : 0, arc ? 0 : Math.atan2(dy, dx)); if (S && S.fly) S.fly(S.side ? e : u, p, k);
        if (u < 1) raf = requestAnimationFrame(f); else { if (S && S.done) S.done(k); A.ring(dot.firstChild); follow(700); }
      });
    }
    function follow(ms) { var t0 = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(function f(now) { if (!t0) t0 = now; put(spot(cur)); if (now - t0 < ms) raf = requestAnimationFrame(f); }); }      // the thing it stands on may still be moving

    var intro = sx.querySelector(".sx-in"); fit(sx, intro); var P = pinned(sx, n, function () { return cur; }, function (k) { if (!drag) show(k); }, 620);
    btn.forEach(function (b, k) { b.addEventListener("click", function () { P.go(k); }); });
    A.swipe(d, function (s) { P.go(cur + s); });
    dot.addEventListener("pointerdown", function (e) { if (e.button) return; cancelAnimationFrame(raf); if (S && S.done) S.done(cur); drag = { x: e.clientX - at.x, y: e.clientY - at.y, x0: at.x, y0: at.y }; moved = false; dot.setPointerCapture(e.pointerId); e.preventDefault(); });
    dot.addEventListener("pointermove", function (e) {
      if (!drag) return; var w = d.clientWidth, h = d.clientHeight, x = A.clamp(e.clientX - drag.x, 0, w), y = A.clamp(e.clientY - drag.y, 0, h); if (Math.abs(x - drag.x0) + Math.abs(y - drag.y0) > 6) moved = true;
      if (arc) { var a = onArc(0).x, b = onArc(1).x; put(onArc(A.clamp((x - a) / (b - a), 0, 1))); return; }
      if (S && S.hold) y = drag.y0; put({ x: x, y: y, s: at.s }); if (S && S.hold) S.hold(x);
    });
    ["pointerup", "pointercancel"].forEach(function (t) { dot.addEventListener(t, function () {
      if (!drag) return; var o = drag; drag = null; if (!moved) { P.go(cur < n - 1 ? cur + 1 : 0); return; }
      if (S && S.free && cur < 2) return;                      // photography: the focus stays where it was put
      var best = cur, m = 1e9; if (!(S && S.hold)) for (var k = 0; k < n; k++) { var q = spot(k), v = Math.pow(q.x - at.x, 2) + Math.pow(q.y - at.y, 2); if (v < m) { m = v; best = k; } }
      if (best !== cur) { P.go(best); return; }
      if (A.reduce) { put(spot(cur)); if (S && S.done) S.done(cur); return; }
      var a = at, t0 = 0; raf = requestAnimationFrame(function f(now) { if (!t0) t0 = now; var u = Math.min(1, (now - t0) / 420), e = A.ez(u), b = spot(cur), x = a.x + (b.x - a.x) * e; put({ x: x, y: a.y + (b.y - a.y) * e, s: b.s }); if (S && S.hold) S.hold(x); if (u < 1) raf = requestAnimationFrame(f); else if (S && S.done) S.done(cur); });
    }); });
    resized(function () { fit(sx, intro); P.pin.size(); P.frame(); if (cur >= 0 && !drag) { if (S && S.done) S.done(cur); follow(300); } });
    if (P.pin.on) P.frame(); if (cur < 0) show(0); sx.classList.add("ready");
  })();

  /* ---- what it includes: the dot stands on the line in the middle of the screen, or under the pointer ---- */
  var ul = $("sx-i"); if (ul) (function () {
    var L = A.all("li", ul), b = document.createElement("i"), k = -1, tick = 0; b.setAttribute("aria-hidden", "true"); ul.appendChild(b);
    function on(i) { if (i === k) return; k = i; L.forEach(function (e, j) { e.classList.toggle("on", j === i); }); put(); }
    function put() { b.style.transform = "translateY(" + (L[k].offsetTop + L[k].offsetHeight / 2).toFixed(0) + "px)"; }
    function mid() { tick = 0; var c = innerHeight * 0.55, m = 1e9, i = 0; L.forEach(function (e, j) { var r = e.getBoundingClientRect(), v = Math.abs(r.top + r.height / 2 - c); if (v < m) { m = v; i = j; } }); on(i); }
    addEventListener("scroll", function () { if (!tick) tick = requestAnimationFrame(mid); }, { passive: true }); L.forEach(function (e, i) { e.addEventListener("mouseenter", function () { on(i); }); }); mid(); resized(put);
  })();

  /* ---- all services ---- */
  var si = $("si"); if (si) (function () {
    var li = A.all("#si-l li"), imgs = A.all("#si-ph>img"), iris = $("si-iris"), top = iris.firstChild, dot = $("si-dot"), n = li.length, cur = -1, at = { x: 0, y: 0 }, raf = 0, open = null;
    function spot(k) { var w = dot.parentNode.getBoundingClientRect(), r = li[k].querySelector("b").getBoundingClientRect(); return { x: A.rtl ? w.right - w.left - parseFloat(getComputedStyle(dot.parentNode).paddingRight) - 17 : parseFloat(getComputedStyle(dot.parentNode).paddingLeft) + 17, y: r.top + r.height / 2 - w.top }; }
    function put(p, s) { at = p; s = s || 0; dot.style.transform = "translate(" + p.x.toFixed(1) + "px," + p.y.toFixed(1) + "px) scale(" + (1 - s * 0.35).toFixed(3) + "," + (1 + s).toFixed(3) + ")"; }
    function settle() { if (open == null) return; imgs.forEach(function (m, i) { m.classList.toggle("on", i === open); }); iris.style.clipPath = ""; open = null; }
    function show(k) {
      if (k === cur) return; var was = cur, a = at; cur = k; cancelAnimationFrame(raf); settle(); li.forEach(function (e, i) { e.classList.toggle("on", i === k); }); [k, k + 1, k - 1].forEach(function (i) { A.src(imgs[i]); });
      if (was < 0 || A.reduce) { open = k; settle(); put(spot(k)); return; }
      top.src = imgs[k].getAttribute("src"); open = k; var t0 = 0, g = iris.getBoundingClientRect();
      raf = requestAnimationFrame(function f(now) {
        if (!t0) t0 = now; var u = Math.min(1, (now - t0) / 480), e = A.ez(u), b = spot(k), w = A.clamp((now - t0 - 260) / 720, 0, 1), o = dot.parentNode.getBoundingClientRect(); put({ x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e }, Math.sin(Math.PI * u) * 0.5);
        var x = o.left - g.left + at.x, y = o.top - iris.getBoundingClientRect().top + at.y; circle(iris, reach(g.width, g.height, x, y) * Math.pow(w, 1.8), x, y);
        if (w < 1) raf = requestAnimationFrame(f); else { settle(); put(spot(k)); }
      });
    }
    fit(si); var P = pinned(si, n, function () { return cur; }, show, 420);
    li.forEach(function (e, i) { e.addEventListener("mouseenter", function () { if (!P.pin.on) show(i); }); e.firstChild.addEventListener("focus", function () { if (i !== cur) P.go(i); }); e.firstChild.addEventListener("click", function (ev) { if (i !== cur) { ev.preventDefault(); P.go(i); return; } A.leave(ev, this.href, dot); }); });
    A.swipe(si, function (s) { P.go(cur + s); });
    resized(function () { fit(si); P.pin.size(); P.frame(); if (cur >= 0 && open == null) put(spot(cur)); }); if (P.pin.on) P.frame(); if (cur < 0) show(0); si.classList.add("ready");
  })();
})();
