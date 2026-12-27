"use strict";
/* Projects: every small dot is a place we filmed. The page scrolls from place to place; the big dot travels there and the picture opens out of it.
   Pressing the dot opens the project: it fills the screen, and the project page picks it up from there (enter.js). */
(function () {
  var A = ASKON, stage = document.getElementById("pm"); if (!stage) return;
  var main = document.getElementById("main"), imgs = A.all("#pm-ph>img"), iris = document.getElementById("pm-iris"), top = iris.firstChild, art = A.all(".pm-a"), pts = A.all(".pm-f button"), fields = A.all(".pm-f"), tabs = A.all(".pm-tabs button"),
    map = document.getElementById("pm-map"), dot = document.getElementById("pm-dot"), n = art.length, cur = 0, raf = 0, pin, from = null, busy = false, first = tabs.map(function (t) { return +t.getAttribute("data-k"); });
  pts.forEach(function (b) { b.style.setProperty("--x", b.getAttribute("data-x") + "%"); b.style.setProperty("--y", b.getAttribute("data-y") + "%"); });
  function spot(k) { var i = pts[k].querySelector("i").getBoundingClientRect(), m = map.getBoundingClientRect(); return { x: i.left + i.width / 2 - m.left, y: i.top + i.height / 2 - m.top }; }
  function place(x, y, extra) { dot.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)" + (extra || ""); from = { x: x, y: y }; }
  function near(k) { [k, k + 1, k - 1].forEach(function (i) { A.src(imgs[i]); }); }
  function show(k) {
    if (k === cur) return; var a = from || spot(cur), old = cur, g = art[k].getAttribute("data-g"); cur = k; near(k);
    art.forEach(function (e, i) { e.classList.toggle("on", i === k); }); A.press(pts, k); fields.forEach(function (f) { f.classList.toggle("on", f.getAttribute("data-g") === g); }); A.press(tabs, +g);
    var b = spot(k), dx = b.x - a.x, dy = b.y - a.y, dist = Math.sqrt(dx * dx + dy * dy), ang = Math.atan2(dy, dx), T1 = 420, T2 = 760, t0 = performance.now(), m = map.getBoundingClientRect(), p = stage.getBoundingClientRect(), opened = false;
    cancelAnimationFrame(raf); if (iris._to != null) settle(iris._to);
    if (A.reduce) { settle(k); place(b.x, b.y); return; }
    (function step(now) {
      var u = Math.min(1, (now - t0) / T1), e = A.ez(u), s = Math.sin(Math.PI * u) * Math.min(0.5, dist / 420 + 0.1), w = Math.max(0, Math.min(1, (now - t0 - T1 * 0.8) / T2));
      place(a.x + dx * e, a.y + dy * e, s > 0.01 ? " rotate(" + ang.toFixed(3) + "rad) scale(" + (1 + s).toFixed(3) + "," + (1 - s * 0.5).toFixed(3) + ")" : "");
      if (w > 0) {
        if (!opened) { opened = true; top.src = imgs[k].getAttribute("src"); iris._to = k; A.ring(dot); }
        var cx = m.left - p.left + b.x, cy = m.top - p.top + b.y, r = Math.pow(w, 1.8) * Math.sqrt(Math.pow(Math.max(cx, p.width - cx), 2) + Math.pow(Math.max(cy, p.height - cy), 2));
        iris.style.clipPath = "circle(" + r.toFixed(1) + "px at " + cx.toFixed(1) + "px " + cy.toFixed(1) + "px)";
      }
      if (w < 1) raf = requestAnimationFrame(step); else { settle(k); place(b.x, b.y); }
    })(t0);
  }
  function settle(k) { imgs.forEach(function (im, i) { im.classList.toggle("on", i === k); }); iris.style.clipPath = "circle(0 at 0 0)"; iris._to = null; }
  function go(k) { k = A.clamp(k, 0, n - 1); if (pin.on) pin.to(k / (n - 1)); else show(k); }
  pin = A.pin(main, Math.max(2, n * 0.42), function (p) { show(A.gentle(Math.round(p * (n - 1)))); });
  pts.forEach(function (b, k) { b.addEventListener("click", function () { go(k); }); });
  tabs.forEach(function (b, g) { b.addEventListener("click", function () { go(first[g]); }); });
  A.all(".pm-next").forEach(function (b) { b.addEventListener("click", function (e) { var k = cur === n - 1 ? 0 : cur + 1; go(k); if (!e.detail) setTimeout(function () { art[k].querySelector(".pm-next").focus({ preventScroll: true }); }, 900); }); });      // keyboard users keep their place
  A.swipe(stage, function (d) { go(cur + d); });
  addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return; var d = e.key === "ArrowLeft" ? (A.rtl ? 1 : -1) : e.key === "ArrowRight" ? (A.rtl ? -1 : 1) : 0; if (d) { e.preventDefault(); go(cur + d); }
  });

  // opening a project: the dot grows until it is the whole screen
  function open(url) {
    if (busy) return; busy = true;
    if (A.reduce) { location.href = url; return; }
    var r = dot.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, c = document.createElement("div"); c.className = "pm-fill"; c.style.setProperty("--x", x + "px"); c.style.setProperty("--y", y + "px"); document.body.appendChild(c);
    try { sessionStorage.setItem("askon-dot", "1"); } catch (e) {}
    setTimeout(function () { location.href = url; }, 480);
  }
  function plain(e) { return e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey; }
  art.forEach(function (a) { a.querySelector("a").addEventListener("click", function (e) { if (plain(e)) return; e.preventDefault(); open(this.href); }); });
  dot.addEventListener("click", function () { A.ring(dot); open(art[cur].querySelector("a").href); });
  addEventListener("pageshow", function (e) { if (e.persisted) { busy = false; A.all(".pm-fill").forEach(function (c) { c.remove(); }); try { sessionStorage.removeItem("askon-dot"); } catch (x) {} } });

  // one push, one place (main.js, "the pace"); the place itself says how long it takes to read
  var still = 0;
  A.pace({ on: function () { return pin.on; }, i: function () { return cur; }, n: function () { return n; }, y: function (i) { return pin.start() + i / (n - 1) * pin.px; }, busy: function () { return performance.now() < still; },
    go: function (i) { still = performance.now() + 900; pin.to(i / (n - 1), true); show(i); }, need: function () { return 60; }, rest: function () { return 450; } });
  // scroll drives the pin
  var tick = 0; function frame() { tick = 0; if (pin.on) { var w = pin.want(); if (w !== pin.p) { pin.p = w; pin.fn(w); } } }
  function kick() { if (!tick) tick = requestAnimationFrame(frame); }
  function size() { pin.size(); var s = spot(cur); if (iris._to == null) place(s.x, s.y); kick(); }
  var vw = innerWidth, vh = innerHeight;
  addEventListener("scroll", kick, { passive: true }); addEventListener("load", size);
  addEventListener("resize", function () { if (innerWidth === vw && Math.abs(innerHeight - vh) < 130 && A.small()) return; vw = innerWidth; vh = innerHeight; size(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
  size(); near(0); main.classList.add("ready");
})();
