"use strict";
/* Home page: a film of nine scenes, and one ball that carries the visitor through them.
   The page scrolls normally. The scroll position only says WHICH scene we are in; the cut between two scenes then plays by itself,
   at full speed, however slowly or quickly the visitor scrolls. In every cut the ball does the work: it opens the next scene from
   where it lands (iris) or drags it across like a slide (curtain), and it always comes to rest on something the visitor can use.
   Where a scene does not fit the screen, or motion is reduced, the same sections are an ordinary page. main.js is loaded first. */

/* The ball: position, speed, stretch and tail. Scenes own the real controls; the ball replaces them only while it travels */
(function () {
  var A = ASKON, de = document.documentElement, ball = A.ball = { x: 0, y: 0, vx: 0, vy: 0, s: 40, on: false }, el = null, tail = [], hist = [], raf = 0, fly = null, glow = null;
  function make() {
    if (el) return; el = document.createElement("div"); el.className = "ball"; el.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 5; i++) { var t = document.createElement("i"); t.className = "bt"; t.setAttribute("aria-hidden", "true"); document.body.appendChild(t); tail.push(t); }
    document.body.appendChild(el);
  }
  ball.light = function (g) { glow = g; if (g) g.style.transform = "translate(" + ball.x.toFixed(0) + "px," + ball.y.toFixed(0) + "px)"; };
  ball.put = function (x, y, s, squash) {
    make(); ball.vx = ball.on ? x - ball.x : 0; ball.vy = ball.on ? y - ball.y : 0; ball.x = x; ball.y = y; ball.s = s;
    var v = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy), k = Math.min(0.55, v / 95), t = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
    if (squash) t += " scale(" + (1 + squash).toFixed(3) + "," + (1 - squash * 0.75).toFixed(3) + ")"; else if (k > 0.02) t += " rotate(" + Math.atan2(ball.vy, ball.vx).toFixed(3) + "rad) scale(" + (1 + k).toFixed(3) + "," + (1 - k * 0.5).toFixed(3) + ")";
    el.style.transform = t + " scale(" + (s / 60).toFixed(4) + ")";
    hist.unshift([x, y, s]); if (hist.length > 12) hist.pop();
    tail.forEach(function (e, i) { var h = hist[Math.min(hist.length - 1, (i + 1) * 2)]; e.style.transform = "translate(" + h[0].toFixed(1) + "px," + h[1].toFixed(1) + "px) scale(" + (h[2] / 60 * (0.9 - i * 0.13)).toFixed(4) + ")"; e.style.opacity = v > 9 ? (0.34 - i * 0.06).toFixed(2) : 0; });
    if (!ball.on) { ball.on = true; el.classList.add("on"); }
    if (glow) glow.style.transform = "translate(" + x.toFixed(0) + "px," + y.toFixed(0) + "px)";
  };
  ball.hide = function () { if (!el || !ball.on) return; ball.on = false; ball.vx = ball.vy = 0; hist = []; el.classList.remove("on"); tail.forEach(function (e) { e.style.opacity = 0; }); };
  /* a flight between two live places (functions that say where they are now) */
  ball.fly = function (from, to, ms, done, arc) {
    cancelAnimationFrame(raf); var t0 = performance.now(), f = fly = {}; ball.hide();
    (function step(now) {
      if (fly !== f) return; var u = Math.min(1, (now - t0) / ms), e = A.io(u), a = from(), b = to(), lift = (arc || 0) * Math.sin(Math.PI * u);
      ball.put(a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e - lift, Math.max(a.s + (b.s - a.s) * e, 0) + Math.sin(Math.PI * u) * 12);
      if (u < 1) raf = requestAnimationFrame(step); else { fly = null; ball.hide(); if (done) done(); }
    })(t0);
  };
  ball.stop = function () { fly = null; cancelAnimationFrame(raf); };
  A.io = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };                       // strong in and out
  A.spot = function (e, size) { var r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, s: size || Math.max(r.width, r.height) }; };
  A.tween = function (ms, fn, done) { var o = { stop: false }, t0 = performance.now(); (function step(now) { if (o.stop) return; var u = Math.min(1, Math.max(0, (now - t0) / ms)); fn(u); if (u < 1) requestAnimationFrame(step); else if (done) done(); })(t0); return o; };
  A.scenes = {};
  /* fn(true/false) when a scene is really on the screen, in both ways of showing the page */
  A.live = function (id, el, fn, opt) {
    var was = null; function say(v) { if (v !== was) { was = v; fn(v); } }
    document.addEventListener("askon-scene", function (e) { say(e.detail.id === id); });
    A.see(el, function (v) { if (!de.classList.contains("deck")) say(v); }, opt);
  };
})();

/* 1. Hero: the dot after the question is the button. It cuts to the next shot, like an edit */
(function () {
  var A = ASKON, box = document.getElementById("hx"); if (!box) return;
  var shots = A.all(".hs", box), th = A.all("#hx-th button"), place = document.getElementById("hx-place"), cur = 0, seen = true, auto = A.video, vids = [];
  function play(k) {
    if (!A.video || !seen || document.hidden) return;
    var v = vids[k];
    if (!v) {
      v = vids[k] = document.createElement("video"); v.muted = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "auto"; v.className = "hv";
      v.src = shots[k].getAttribute("data-v"); box.insertBefore(v, shots[k].nextSibling);
      v.addEventListener("playing", function () { if (cur === k) v.classList.add("on"); });
      v.addEventListener("ended", function () { if (cur === k && auto && k < shots.length - 1) go(k + 1); else auto = false; });   // the four shots play once, then rest
    }
    try { v.currentTime = 0; } catch (e) {}
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }
  function go(k) {
    cur = k; A.src(shots[k]);
    shots.forEach(function (s, i) { s.classList.toggle("on", i === k); });
    vids.forEach(function (v, i) { if (v && i !== k) { v.pause(); v.classList.remove("on"); } });
    A.press(th, k); place.textContent = th[k].getAttribute("aria-label");
    if (!A.reduce) { var f = document.createElement("i"); f.className = "hx-cut"; box.appendChild(f); setTimeout(function () { f.remove(); }, 320); }
    play(k);
  }
  document.getElementById("hx-dot").addEventListener("click", function () { A.ring(this); auto = false; go((cur + 1) % shots.length); });
  th.forEach(function (b, k) { b.addEventListener("click", function () { auto = false; go(k); }); });
  A.swipe(box.parentNode, function (d) { auto = false; go((cur + d + shots.length) % shots.length); });
  A.scenes.top = { el: document.getElementById("top"), steps: 1, dot: function () { return A.spot(document.getElementById("hx-dot")); }, own: document.getElementById("hx-dot") };
  A.live("top", box, function (on) { seen = on; var v = vids[cur]; if (v && !v.ended) { if (on) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); } });
  function rest() { shots.forEach(A.src); play(0); }      // the other shots and the video wait until the page itself is ready
  if (document.readyState === "complete") rest(); else addEventListener("load", rest);
})();

/* 2. Why we ask: a tangled line, pulled straight, then bent into a question mark. The ball is the end of the line */
(function () {
  var A = ASKON, root = document.getElementById("wy"); if (!root) return;
  var path = document.getElementById("wy-p"), dot = document.getElementById("wy-d"), beats = A.all(".wy-b", root), N = 140, T = 0, Q = 1, tw = null, STEP = [0, 0.48, 1];
  function tangle(u) { return [900 - 520 * u + 170 * Math.sin(u * 15), 400 + 115 * Math.sin(u * 21 + 0.6) * Math.sin(Math.PI * u) + 40 * Math.cos(u * 9)]; }
  function mark(u) {
    if (u < 0.72) { var g = Math.PI * (1 + 1.35 * (u / 0.72)); return [640 + 88 * Math.cos(g), 345 + 88 * Math.sin(g)]; }
    var k = (u - 0.72) / 0.28, x0 = 640 + 88 * Math.cos(Math.PI * 2.35), y0 = 345 + 88 * Math.sin(Math.PI * 2.35);
    return [(1 - k) * (1 - k) * x0 + 2 * k * (1 - k) * 642 + k * k * 640, (1 - k) * (1 - k) * y0 + 2 * k * (1 - k) * 440 + k * k * 492];
  }
  function draw(wob) {      // T: tangle 0, line .48, mark 1. Q: how much of the line has come out behind the ball
    var a = Math.min(1, T / 0.48), b = Math.max(0, (T - 0.48) / 0.52), d = "", x = 0, y = 0;
    for (var i = 0; i <= N; i++) {
      var u = 1 - Q + Q * i / N, p = tangle(u), m = mark(u), x1 = p[0] + (980 - 680 * u - p[0]) * a, y1 = p[1] + (410 - p[1]) * a + (wob || 0) * Math.sin(u * Math.PI * 3) * 46;
      x = x1 + (m[0] - x1) * b; y = y1 + (m[1] - y1) * b; d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }
    path.setAttribute("d", d); dot.setAttribute("cx", x.toFixed(1)); dot.setAttribute("cy", (y + 48 * b).toFixed(1));
  }
  A.scenes.why = { el: document.getElementById("why"), steps: 3, own: dot, dot: function () { return A.spot(dot); },
    set: function (k, quick) {
      beats.forEach(function (e, i) { e.classList.toggle("on", i === k); }); if (tw) tw.stop = true; var a = T, b = STEP[k];
      if (quick) { T = b; Q = 1; draw(); return; }
      Q = 1; tw = A.tween(k === 1 ? 620 : 900, function (u) { T = a + (b - a) * A.io(u); draw(k === 1 && u > 0.45 ? Math.exp(-(u - 0.45) * 9) * Math.sin((u - 0.45) * 34) : 0); });      // the string is pulled tight and rings
    },
    enter: function (k, ms) { if (k) return; if (tw) tw.stop = true; T = 0; Q = 0.001; draw(); tw = A.tween(ms * 0.75, function (u) { Q = Math.max(0.001, A.io(u)); draw(); }); } };
  root.classList.add("ready");
})();

/* 3. Projects: move the pointer over a project and scrub through its coverages */
(function () {
  var A = ASKON;
  A.all("#wk .wk-p").forEach(function (p, pi, panels) {
    var imgs = A.all(".wk-i", p), th = A.all(".wk-th button", p), place = p.querySelector(".wk-place"), head = p.querySelector(".wk-head"), n = imgs.length, cur = Math.max(0, imgs.findIndex(function (i) { return i.classList.contains("on"); }));
    function show(k) {
      if (k === cur) return; cur = k; A.src(imgs[k]);
      imgs.forEach(function (im, i) { im.classList.toggle("on", i === k); }); A.press(th, k); place.textContent = th[k].getAttribute("aria-label"); at((k + 0.5) / n);
    }
    function at(u) { head.style[A.rtl ? "right" : "left"] = (u * 100).toFixed(2) + "%"; }
    function open() { if (p.classList.contains("on")) return; panels.forEach(function (q) { q.classList.toggle("on", q === p); }); }
    function load() { imgs.forEach(A.src); }
    at((cur + 0.5) / n);
    p.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { open(); load(); } });
    p.addEventListener("focusin", function () { open(); load(); });
    p.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse" || e.target.closest(".wk-th")) return;
      var r = p.getBoundingClientRect(), u = A.clamp((A.rtl ? r.right - e.clientX : e.clientX - r.left) / r.width, 0, 0.9999); show(Math.floor(u * n)); at(u);
    });
    p.addEventListener("pointerleave", function () { at((cur + 0.5) / n); });
    th.forEach(function (b, k) { b.addEventListener("click", function () { load(); show(k); }); });
    A.swipe(p, function (d) { load(); show((cur + d + n) % n); });
    p._open = open; p._load = load;
  });
  /* Two cards, two stops. The first time, the ball opens a window on the whole screen, and the window lands on the first card */
  var P = A.all("#wk .wk-p"), full = document.getElementById("wk-full"), fi = full.firstChild, now = 0;
  function head(p) { if (A.small()) return A.spot(p.querySelector(".wk-th [aria-pressed=true]"), 20); var r = p.querySelector(".wk-head").getBoundingClientRect(); return { x: r.left + 1, y: r.top + 15, s: 30 }; }
  A.scenes.work = { el: document.getElementById("work"), steps: 2, own: document.getElementById("work"), dot: function () { return head(P[now]); },
    set: function (k, quick) {
      var was = P[now]; now = k; P.forEach(function (p, i) { p.classList.toggle("here", i === k); p.classList.toggle("past", i < k); }); P[k]._open(); P[k]._load();
      if (!quick && was !== P[k]) { A.deck.own(false); A.ball.fly(function () { return head(was); }, function () { return head(P[k]); }, 620, function () { A.deck.own(true); }, A.small() ? 0 : 70); }
    },
    window: function (delay, ms) {
      full.style.display = "block"; var c = P[0], img = c.querySelector(".wk-i.on"), V = full.getBoundingClientRect(), r = c.getBoundingClientRect(), W = V.width, H = V.height, s = Math.max(r.width / 1280, r.height / 720) / Math.max(W / 1280, H / 720);
      if (!fi.src) fi.src = img.currentSrc || img.src; c.classList.add("wait");
      var o = { duration: ms, delay: delay, easing: "cubic-bezier(.7,0,.15,1)", fill: "both" };
      full.animate([{ clipPath: "inset(0 0 0 0 round 0px)" }, { clipPath: "inset(" + (r.top - V.top) + "px " + (V.right - r.right) + "px " + (V.bottom - r.bottom) + "px " + (r.left - V.left) + "px round 14px)" }], o);
      fi.animate([{ transform: "none" }, { transform: "translate(" + (r.left + r.width / 2 - V.left - W / 2) + "px," + (r.top + r.height / 2 - V.top - H / 2) + "px) scale(" + s + ")" }], o).finished.then(function () {
        c.classList.remove("wait"); full.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "both" }).finished.then(function () { full.style.display = "none"; full.getAnimations().concat(fi.getAnimations()).forEach(function (a) { a.cancel(); }); });
      }, function () {});
    } };
  A.scenes.work.set(0, true);
})();

/* 4. What we make: the ball runs along the curve, and at every stop the picture behind it opens from the ball */
(function () {
  var A = ASKON, box = document.getElementById("sv-c"); if (!box) return;
  var sec = document.getElementById("services"), st = A.all("button", box), arts = A.all("#sv-l .sv-a"), ph = A.all("#sv-ph>img"), iris = document.getElementById("sv-iris"), top = iris.firstChild, dot = box.querySelector(".sv-d"), n = st.length, cur = 0, U = 0, drag = false, d = "", run = null;
  function X(u) { return A.rtl ? 92.5 - 85 * u : 7.5 + 85 * u; }
  function Y(u) { return 88 - 76 * (u - 0.1 * Math.sin(2 * Math.PI * u)) * u; }
  function put(el, u) { el.style.left = X(u) + "%"; el.style.top = Y(u) + "%"; }
  function at(u, v) { var b = box.getBoundingClientRect(), a = Math.atan2((Y(u + 0.01) - Y(u)) * b.height, (X(u + 0.01) - X(u)) * b.width); U = u; put(dot, u); dot.style.transform = v > 0.02 ? "rotate(" + a.toFixed(3) + "rad) scale(" + (1 + v).toFixed(3) + "," + (1 - v * 0.5).toFixed(3) + ")" : ""; }
  function near(k) { [k, k + 1, k - 1].forEach(function (i) { A.src(ph[i]); }); }
  function text(k) { arts.forEach(function (e, i) { e.classList.toggle("on", i === k); }); A.press(st, k); }
  function photo(k) { ph.forEach(function (e, i) { e.classList.toggle("on", i === k); }); iris.style.clipPath = "circle(0 at 0 0)"; iris._k = null; }
  function open(k) {      // the picture opens out of the ball
    if (iris._k != null) photo(iris._k); var P = iris.getBoundingClientRect(), s = A.spot(dot), cx = s.x - P.left, cy = s.y - P.top, M = Math.sqrt(Math.pow(Math.max(cx, P.width - cx), 2) + Math.pow(Math.max(cy, P.height - cy), 2));
    top.src = ph[k].getAttribute("src"); iris._k = k; A.ring(dot);
    A.tween(720, function (u) { if (iris._k !== k) return; var e = A.io(u); iris.style.clipPath = "circle(" + (M * e).toFixed(1) + "px at " + cx.toFixed(1) + "px " + cy.toFixed(1) + "px)"; top.style.transform = "scale(" + (1.22 - 0.22 * e).toFixed(4) + ")"; }, function () { if (iris._k === k) photo(k); });
  }
  function show(k, quick) {
    k = A.clamp(k, 0, n - 1); near(k); if (run) run.stop = true; var a = U, b = k / (n - 1), far = Math.abs(b - a) * (n - 1), same = k === cur; cur = k;
    if (quick || A.reduce) { at(b, 0); text(k); photo(k); return; }
    text(k); if (far < 0.01) { if (!same) open(k); return; }
    var opened = same; run = A.tween(Math.min(760, 330 + 90 * far), function (u) { at(a + (b - a) * A.io(u), Math.sin(Math.PI * u) * Math.min(0.5, 0.18 + far * 0.12)); if (u > 0.72 && !opened) { opened = true; open(k); } });
  }
  function go(k) { k = A.clamp(k, 0, n - 1); if (A.deck.on) A.deck.to("services", k); else show(k); }
  for (var i = 0; i <= 60; i++) d += (i ? "L" : "M") + X(i / 60).toFixed(2) + " " + Y(i / 60).toFixed(2);
  box.querySelector("path").setAttribute("d", d);
  st.forEach(function (b, k) { put(b, k / (n - 1)); b.addEventListener("click", function () { go(k); }); });
  function move(e) { var r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100, u = A.clamp((A.rtl ? 92.5 - x : x - 7.5) / 85, 0, 1), k = Math.round(u * (n - 1)); at(u, 0); if (k !== cur) { cur = k; near(k); text(k); open(k); } }
  dot.addEventListener("pointerdown", function (e) { if (run) run.stop = true; drag = true; dot.setPointerCapture(e.pointerId); box.classList.add("drag"); e.preventDefault(); });
  dot.addEventListener("pointermove", function (e) { if (drag) move(e); });
  function up() { if (!drag) return; drag = false; box.classList.remove("drag"); A.ring(dot); show(cur); if (A.deck.on) A.deck.to("services", cur, true); }
  dot.addEventListener("pointerup", up); dot.addEventListener("pointercancel", up);
  box.addEventListener("keydown", function (e) {
    var s = e.key === "ArrowLeft" ? (A.rtl ? 1 : -1) : e.key === "ArrowRight" ? (A.rtl ? -1 : 1) : 0; if (!s) return;
    e.preventDefault(); var k = A.clamp(cur + s, 0, n - 1); go(k); st[k].focus({ preventScroll: true });
  });
  A.swipe(sec.querySelector(".wrap"), function (s) { go(cur + s); });
  A.scenes.services = { el: sec, steps: n, own: dot, dot: function () { return A.spot(dot, 46); }, set: function (k, quick) { if (!drag) show(k, quick); } };
  A.live("services", sec, function (on) { if (on) near(cur); }, { rootMargin: "300px 0px" });
  at(0, 0); photo(0);
})();

/* 5. Every platform: the ball unfolds into the frame and stays on it as its handle */
(function () {
  var A = ASKON, root = document.getElementById("pf"); if (!root) return;
  var W = { "169": 1, "916": 0.3164, "11": 0.5625, tv: 1 }, btn = A.all(".pf-b button", root), rules = A.all(".pf-r p", root), crop = document.getElementById("pf-crop"), img = root.querySelector(".pf-st img"), knob = crop.querySelector(".pf-dot");
  var k = 0, c = 0.45, drag = null, vid = null;
  function w() { return W[btn[k].getAttribute("data-f")]; }
  function draw() {
    var ww = w(), l = A.clamp(c - ww / 2, 0, 1 - ww);
    crop.style.width = ww * 100 + "%"; crop.style.left = l * 100 + "%"; crop.setAttribute("aria-valuenow", ww === 1 ? 50 : Math.round(l / (1 - ww) * 100));
  }
  function set(i) { if (i === k) return; k = i; root.setAttribute("data-f", btn[i].getAttribute("data-f")); A.press(btn, i); rules.forEach(function (r, j) { r.classList.toggle("on", j === i); }); knob.classList.remove("hit"); void knob.offsetWidth; knob.classList.add("hit"); draw(); }
  btn.forEach(function (b, i) { b.addEventListener("click", function () { if (A.deck.on) A.deck.to("formats", i); else set(i); }); });
  crop.addEventListener("pointerdown", function (e) { if (w() === 1) return; crop.setPointerCapture(e.pointerId); var ww = w(); c = A.clamp(c, ww / 2, 1 - ww / 2); drag = { x: e.clientX, c: c, r: crop.parentNode.getBoundingClientRect().width }; root.classList.add("drag", "used"); });
  crop.addEventListener("pointermove", function (e) { if (!drag) return; var ww = w(); c = A.clamp(drag.c + (e.clientX - drag.x) / drag.r, ww / 2, 1 - ww / 2); draw(); });
  function up() { drag = null; root.classList.remove("drag"); }
  crop.addEventListener("pointerup", up); crop.addEventListener("pointercancel", up);
  crop.addEventListener("keydown", function (e) { var s = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0; if (!s) return; e.preventDefault(); var ww = w(); c = A.clamp(c + s * 0.04, ww / 2, 1 - ww / 2); draw(); root.classList.add("used"); });
  if (A.video) A.live("formats", root, function (on) {
    if (on && !vid) { vid = document.createElement("video"); vid.muted = vid.loop = vid.playsInline = true; vid.setAttribute("aria-hidden", "true"); vid.src = img.getAttribute("data-v"); img.parentNode.insertBefore(vid, crop); }
    if (vid) { if (on) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); } else vid.pause(); }
  }, { threshold: 0.3 });
  A.scenes.formats = { el: document.getElementById("formats"), steps: btn.length, own: knob, dot: function () { return A.spot(knob, 34); }, set: set,
    enter: function (i, ms) { crop.style.animationDelay = Math.round(ms * 0.62) + "ms"; crop.classList.remove("born"); void crop.offsetWidth; crop.classList.add("born"); } };
  draw();
})();

/* 6. How we work: five clips on a ruler. The ball is the playhead */
(function () {
  var A = ASKON, list = document.getElementById("pr"); if (!list) return;
  var li = [].slice.call(list.children), rul = document.getElementById("pr-r"), head = rul.querySelector("i"), side = A.rtl ? "right" : "left", n = li.length, G = 2.9, drag = false, cur = 0;
  function at(u) { head.style[side] = (u * 100).toFixed(2) + "%"; }
  function show(k) { if (k === cur) return; cur = k; li.forEach(function (e, i) { e.classList.toggle("on", i === k); e.querySelector("button").setAttribute("aria-expanded", i === k ? "true" : "false"); }); }
  function rest() { at(A.small() ? (cur + 0.5) / n : (cur + G / 2) / (n - 1 + G)); }
  function set(k) { if (drag) return; var was = cur; show(k); rest(); if (was !== k) { head.classList.remove("go"); void head.offsetWidth; head.classList.add("go"); } }
  li.forEach(function (e, k) { e.addEventListener("click", function () { if (A.deck.on) A.deck.to("process", k); else set(k); }); });
  function where(e) { var r = rul.getBoundingClientRect(); return A.clamp((A.rtl ? r.right - e.clientX : e.clientX - r.left) / r.width, 0, 0.9999); }
  function move(e) { var u = where(e); at(u); show(Math.floor(u * n)); }
  rul.addEventListener("pointerdown", function (e) { drag = true; rul.setPointerCapture(e.pointerId); rul.classList.add("drag"); move(e); e.preventDefault(); });
  rul.addEventListener("pointermove", function (e) { if (drag) move(e); });
  function up() { if (!drag) return; drag = false; rul.classList.remove("drag"); A.ring(head); rest(); if (A.deck.on) A.deck.to("process", cur, true); }
  rul.addEventListener("pointerup", up); rul.addEventListener("pointercancel", up);
  A.scenes.process = { el: document.getElementById("process"), steps: n, own: head, dot: function () { var r = head.getBoundingClientRect(); return { x: r.left + 1.5, y: r.top + 1.5, s: 32 }; }, set: set };
  rest();
})();

/* What we commit to: here the ball is the whole room. It fills the screen, and leaves by shrinking into the O of the logo */
(function () {
  var A = ASKON, sec = document.getElementById("nums"); if (!sec) return; var nn = A.all(".nn", sec).map(function (e) { return { e: e, v: +e.textContent }; });
  A.scenes.nums = { el: sec, steps: 1, own: null, dot: function () { return { x: innerWidth / 2, y: innerHeight / 2, s: 60 }; },
    enter: function (k, ms) { nn.forEach(function (o, i) { o.e.textContent = 0; setTimeout(function () { A.tween(650, function (u) { o.e.textContent = Math.round(o.v * (1 - Math.pow(1 - u, 3))); }); }, ms * 0.5 + i * 110); }); } };
})();

/* 7. Contact: the question becomes the subtitle of the scene, and the dot becomes the send button.
   main.js validates and sends; it calls form._vf for the camera part */
(function () {
  var A = ASKON, form = document.getElementById("contact-form"); if (!form) return;
  function $(i) { return document.getElementById(i); }
  var st = $("ct-st"), sc = $("ct-sc"), q = $("ct-q"), w = $("ct-w"), cnt = $("ct-n"), hint = w.textContent, E = form.elements;
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function state(s) { form.classList.remove("s-stby", "s-count", "s-rec", "s-done"); form.classList.add("s-" + s); st.querySelector("span").textContent = st.getAttribute("data-" + s); }
  function upd() {
    var m = E.namedItem("message").value.replace(/\s+/g, " ").trim(), lim = innerWidth < 600 ? 70 : 120;
    q.classList.toggle("long", m.length > 50); if (m.length > lim) m = "…" + m.slice(-lim).replace(/^\S*\s/, "");
    q.textContent = m; sc.classList.toggle("has-q", !!m); var nm = E.namedItem("name").value.trim(); w.textContent = nm || (m ? "" : hint);
  }
  form.addEventListener("input", function () { if (form.classList.contains("s-done")) state("stby"); upd(); });
  form._vf = {
    ref: function () { var d = new Date(); return "ASK-" + pad(d.getMonth() + 1) + pad(d.getDate()) + "-" + (100 + Math.floor(Math.random() * 900)); },
    rec: function (go) {
      if (A.reduce) { state("rec"); go(); return; }
      state("count"); var n = 3; cnt.textContent = n;
      var iv = setInterval(function () { n--; if (n < 1) { clearInterval(iv); state("rec"); go(); } else cnt.textContent = n; }, 550);
    },
    done: function (ref) { state("done"); $("ct-ref").textContent = ref; setTimeout(upd, 0); },
    fail: function () { state("stby"); }
  };
  $("ct-again").addEventListener("click", function () { state("stby"); upd(); E.namedItem("message").focus(); });
  state("stby"); upd();
  A.scenes.contact = { el: document.getElementById("contact"), steps: 1, own: document.querySelector(".ct-b i"), dot: function () { return A.spot(document.querySelector(".ct-b i"), 66); } };
})();

/* About: a canvas the visitor moves through. Six panels and the title; the ball is the pointer that goes from panel to panel, and the last panel's O.
   Scroll, arrows, the numbers, a click on a panel or dragging the board all lead to the same place: go(k), -1 = the whole board. */
(function () {
  var A = ASKON, root = document.getElementById("cv"), D; if (!root) return;
  var view = document.getElementById("cv-view"), world = document.getElementById("cv-world"), links = document.getElementById("cv-links"), title = document.getElementById("cv-title"), pin = document.getElementById("cv-pin"), hand = document.getElementById("cv-cursor"), dot = document.getElementById("cv-ball"),
    frs = A.all(".cv-fr", world), nav = A.all(".cv-nav button", root), lo = root.querySelector(".cv-last .lg-o"), n = frs.length;
  var W = 320, TOP = 24, ROW = 330, HEAD = 104, vw, vh, foot, cols, pos, box, cam = null, k = -1, at = { p: 0, x: 0, y: 0, s: 26 }, move = null, ink = null, raf = 0, wait = 0, drag = null;

  function layout() {
    vw = view.clientWidth; vh = view.clientHeight; foot = 74; cols = vw / vh < 1 ? 2 : 3; var gap = cols === 2 ? 44 : 84;
    pos = frs.map(function (f, i) { var c = i % cols; if (A.rtl) c = cols - 1 - c; var p = { x: c * (W + gap), y: Math.floor(i / cols) * ROW }; f.style.left = p.x + "px"; f.style.top = p.y + "px"; return p; });
    box = { w: cols * W + (cols - 1) * gap, h: Math.ceil(n / cols) * ROW - 34 }; title.style.width = box.w + "px"; title.style.top = -HEAD + "px"; root.classList.toggle("far", all().z * 17 < 13.5);
    var side = A.rtl ? pos[2].x + 10 : pos[2].x + W - 10; pin.style.left = side + "px"; pin.style.top = pos[2].y + TOP + 14 + "px"; pin.classList.toggle("flip", cols === 3 ? A.rtl : !A.rtl);
    links.setAttribute("width", box.w); links.setAttribute("height", box.h);
    links.innerHTML = pos.slice(1).map(function (b, i) {
      var a = pos[i], d = b.x > a.x ? 1 : -1, y = a.y + TOP + 90;
      if (a.y === b.y) { var x1 = d > 0 ? a.x + W + 12 : a.x - 12, x2 = d > 0 ? b.x - 14 : b.x + W + 14; return '<path d="M' + x1 + " " + y + " L" + x2 + " " + y + " m" + -d * 8 + " -6 l" + d * 8 + " 6 l" + -d * 8 + ' 6"/>'; }
      var sx = a.x + (cols === 3 ? W / 2 : d < 0 ? -gap / 2 : W + gap / 2), ey = b.y + TOP + 90, ex = d > 0 ? b.x - 14 : b.x + W + 14, my = b.y - 16; if (cols === 3) { ex = b.x + W / 2; return '<path d="M' + sx + " " + (my - 6) + " V" + my + " H" + ex + " V" + (b.y - 2) + ' m-6 -8 l6 8 l6 -8"/>'; }
      return "";
    }).join("");
  }
  function all() { return { cx: box.w / 2, cy: (box.h - HEAD) / 2, z: Math.min((vw - 36) / box.w, (vh - foot - 26) / (box.h + HEAD), 1.15) }; }
  function near(i) { return { cx: pos[i].x + W / 2 + (i === 2 && cols === 3 ? (A.rtl ? -70 : 70) : 0), cy: pos[i].y + 156, z: Math.min((vw - (cols === 2 ? 26 : 120)) / W, (vh - foot - 16) / 316, 1.75) }; }
  function look(i) { return i < 0 ? all() : near(i); }
  /* where the ball rests: on the edge of a panel, where the arrows arrive; on the last one it is the O of the logo */
  function rest(i) {
    if (i === n - 1) { var b = lo.getBBox(), m = lo.getCTM && lo.ownerSVGElement ? lo.getCTM() : null, x = b.x + b.width / 2, y = b.y + b.height / 2, q = m ? { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f, s: b.width * m.a } : { x: x, y: y, s: b.width }; return { x: pos[i].x + q.x, y: pos[i].y + TOP + q.y, s: q.s, w: true }; }
    var j = Math.max(0, i); return { x: pos[j].x + (A.rtl ? W : 0), y: pos[j].y + TOP + 90, s: 26 };
  }
  function draw() {
    var ox = vw / 2 - cam.cx * cam.z, oy = (vh - foot) / 2 + 6 - cam.cy * cam.z; world.style.transform = "translate(" + ox.toFixed(2) + "px," + oy.toFixed(2) + "px) scale(" + cam.z.toFixed(4) + ")"; view.style.backgroundPosition = ox.toFixed(1) + "px " + oy.toFixed(1) + "px";
    dot.style.transform = "translate(" + (ox + at.x * cam.z).toFixed(1) + "px," + (oy + at.y * cam.z).toFixed(1) + "px) rotate(" + (at.a || 0).toFixed(3) + "rad) scale(" + (at.px / 40 * (1 + (at.q || 0))).toFixed(4) + "," + (at.px / 40 * (1 - (at.q || 0) * 0.5)).toFixed(4) + ")";
    if (ink) hand.style.transform = "translate(" + (ox + ink.x * cam.z).toFixed(1) + "px," + (oy + ink.y * cam.z).toFixed(1) + "px)";
  }
  function seat(r) { at = { x: r.x, y: r.y, px: r.w ? r.s * cam.z : r.s }; }
  /* a panel draws itself when the ball reaches it */
  function parts(i) { return A.all(".cv-g > *", frs[i]).map(function (m) { var c = m.getAttribute("class") || "", d = (c.match(/d(\d+)/) || [0, 0])[1], f = /\bfill\b|\blogo\b/.test(c), len = 60; if (!f) try { len = m.getTotalLength(); } catch (e) {} return { m: m, fill: f, len: Math.max(60, len), els: A.all(".cv-box .d" + d, frs[i]) }; }); }
  function sketch(i, u) {
    var P = ink && ink.parts || parts(i), sum = 0, run = 0; P.forEach(function (p) { sum += p.len; });
    P.forEach(function (p) { var q = A.clamp((u * sum - run) / p.len, 0, 1); if (ink && u * sum >= run && q < 1 && !p.fill) try { var g = p.m.getPointAtLength(p.m.getTotalLength() * q); ink.x = pos[i].x + g.x; ink.y = pos[i].y + TOP + g.y; } catch (e) {} run += p.len; p.els.forEach(function (e) { if (p.fill) e.style.opacity = q; else e.style.strokeDashoffset = 1 - q; }); });
  }
  function done() { if (ink) { var i = ink.i; ink.parts = null; sketch(i, 1); ink = null; } hand.classList.remove("on"); }
  function mark() {
    frs.forEach(function (f, i) { f.classList.toggle("on", i === k); }); root.classList.toggle("all", k < 0); pin.classList.toggle("on", k === 2); A.press(nav, k + 1);
  }
  function show(i, quick) {
    clearTimeout(wait); done(); D = A.deck; var c0 = cam, from = at, was = k, c1 = look(i), r = rest(i); k = i; mark();
    if (quick || A.reduce || !c0) { move = null; cam = c1; seat(r); draw(); return; }
    var dx = c1.cx - c0.cx, dy = c1.cy - c0.cy, dist = Math.sqrt(dx * dx + dy * dy) * Math.min(c0.z, c1.z), T = was < 0 || i < 0 ? 1000 : 760 + Math.min(260, dist * 0.2), dip = was >= 0 && i >= 0 ? Math.min(0.24, dist / 3200) : 0, p1 = r.w ? r.s * c1.z : r.s, bx = r.x - from.x, by = r.y - from.y, ang = Math.atan2(by, bx), far = Math.sqrt(bx * bx + by * by);
    if (i >= 0 && !quick) { ink = { i: i, x: pos[i].x, y: pos[i].y, parts: null, t: 0 }; ink.parts = parts(i); sketch(i, 0); }
    move = { t: 0, T: T, f: function (u) {
      var e = A.io(u), b = A.io(A.clamp(u * 1.18, 0, 1)), w = Math.sin(Math.PI * b), ocx = cam.cx, ocy = cam.cy;
      cam = { cx: c0.cx + dx * e, cy: c0.cy + dy * e, z: (c0.z + (c1.z - c0.z) * e) * (1 - dip * Math.sin(Math.PI * e)) };
      at = { x: from.x + bx * b, y: from.y + by * b - w * Math.min(46, far * 0.12), px: from.px + (p1 - from.px) * b + w * 14, a: ang, q: far > 20 ? w * 0.34 : 0 };
      if (D && D.on) { D.wind.x = A.clamp((ocx - cam.cx) * cam.z * 0.14, -5, 5); D.wind.y = A.clamp((ocy - cam.cy) * cam.z * 0.14, -5, 5); }
    }, end: function () { if (D) D.wind.x = D.wind.y = 0; cam = look(k); seat(rest(k)); } };
    kick();
  }
  var last = 0;
  function frame(now) {
    raf = 0; var dt = Math.min(48, now - last); last = now;
    if (move) { var m = move; m.t = Math.min(1, m.t + dt / m.T); m.f(m.t); if (m.t >= 1) { move = null; m.end(); } }
    if (ink && (!move || move.t > 0.55)) { ink.t = Math.min(1, ink.t + dt / 1500); hand.classList.add("on"); sketch(ink.i, A.ez(ink.t)); if (ink.t >= 1) done(); }
    draw(); if (move || ink) kick();
  }
  function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  /* every control goes through the scroll steps while the page plays as scenes, so the board and the page never disagree */
  function go(i) { i = A.clamp(i, -1, n - 1); if (i === k && !drag) return; if (A.deck && A.deck.on) A.deck.to("about", i + 1); else show(i); }
  A.scenes.about = { el: document.getElementById("about"), steps: n + 1, own: root,
    dot: function () { return A.spot(k === n - 1 || root._intro ? lo : dot); },
    before: function () { clearTimeout(wait); layout(); },
    /* the first time in, the room has just closed into the O of the logo; then the view pulls back and the ball goes to the first panel */
    set: function (i, quick) { if (quick && i === 0) { root._intro = true; show(n - 1, true); k = -1; } else { root._intro = false; show(i - 1, quick); } },
    landed: function () { if (!root._intro) return; wait = setTimeout(function () { root._intro = false; show(-1); }, 420); },
    leave: function () { clearTimeout(wait); done(); if (move) { move = null; cam = look(k); seat(rest(k)); draw(); } } };

  nav.forEach(function (b, i) { b.addEventListener("click", function (e) { e.stopPropagation(); go(i - 1); }); });
  frs.forEach(function (f, i) { f.addEventListener("click", function (e) { e.stopPropagation(); if (!moved) go(i === k ? -1 : i); }); });
  view.addEventListener("click", function () { if (!moved && k >= 0) go(-1); });
  addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; var here = A.deck && A.deck.on ? A.deck.state().id === "about" && !A.deck.state().busy : root.contains(document.activeElement); if (!here) return;
    var d = e.key === "ArrowLeft" ? (A.rtl ? 1 : -1) : e.key === "ArrowRight" ? (A.rtl ? -1 : 1) : 0; if (d) { e.preventDefault(); go(k + d); } else if (e.key === "Escape" && k >= 0) go(-1);
  });
  /* the hand: drag the board, let go, and it settles on the panel nearest to the middle */
  var moved = false;
  view.addEventListener("pointerdown", function (e) { moved = false; if (e.button || move) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: cam.cx, cy: cam.cy, touch: e.pointerType !== "mouse", dx: 0, dy: 0 }; });
  addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return; drag.dx = e.clientX - drag.x; drag.dy = e.clientY - drag.y; if (!moved && Math.abs(drag.dx) + Math.abs(drag.dy) < 8) return;
    if (!moved) { moved = true; done(); view.classList.add("grab"); } var q = cam.z * (view.getBoundingClientRect().width / view.offsetWidth || 1); cam.cx = drag.cx - drag.dx / q; if (!drag.touch) cam.cy = drag.cy - drag.dy / q; draw();
  });
  function drop(e) {
    if (!drag || e.pointerId !== drag.id) return; var d = drag; view.classList.remove("grab"); if (!moved) { drag = null; return; } var to = k;
    if (e.type === "pointerup" && k >= 0) {
      if (d.touch) { if (Math.abs(d.dx) > 40) to = A.clamp(k + (d.dx < 0 ? 1 : -1) * (A.rtl ? -1 : 1), 0, n - 1); }
      else { var best = 1e9, x = cam.cx - d.dx * 0.35 / cam.z, y = cam.cy - d.dy * 0.35 / cam.z; pos.forEach(function (p, i) { var q = Math.pow(p.x + W / 2 - x, 2) + Math.pow(p.y + 156 - y, 2); if (q < best) { best = q; to = i; } }); }
    }
    drag = null; if (to === k) show(k); else go(to);
  }
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
  var rz = 0; addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(function () { layout(); show(k, true); }, 160); });
  layout(); show(-1, true); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layout(); if (!move) show(k, true); });
})();
/* The film itself: which scene the scroll is in, and the cuts between scenes */
(function () {
  var A = ASKON, de = document.documentElement, main = document.getElementById("main"), track = document.getElementById("track"), vp = document.getElementById("vp"), D = A.deck = { on: false, flow: 0, tone: "dk", wind: { x: 0, y: 0 }, own: own, to: to };
  var ORDER = ["top", "why", "work", "services", "formats", "process", "nums", "about", "contact"], S = ORDER.map(function (id) { var s = A.scenes[id]; s.id = id; return s; }), contact = S[8];
  /* how each scene gives way to the next. iris: the ball opens it from where it hits. curtain: the ball drags it across. shrink: the room closes into the ball */
  var CUT = [{ t: "iris", drop: true, ms: 1150 }, { t: "iris", window: true, ms: 1750 }, { t: "curtain", ax: "x", ms: 1050 }, { t: "curtain", ax: "y", ms: 1100 }, { t: "curtain", ax: "x", ms: 1050 }, { t: "iris", ms: 1000 }, { t: "shrink", ms: 1100 }, { t: "curtain", ax: "x", ms: 1050 }];
  var LIGHT = { work: 1, process: 1 }, FLAT = { why: 1, work: 1, formats: 1, process: 1, nums: 1, about: 1 };
  var steps = [], cur = null, aim = 0, busy = null, rim = document.createElement("div"), bg = document.createElement("div"), glow = document.createElement("i"), tick = 0;
  rim.className = "rim"; rim.setAttribute("aria-hidden", "true"); bg.className = "bgl"; bg.setAttribute("aria-hidden", "true"); glow.className = "glow"; bg.appendChild(glow);
  function inner(s) { return s.el.firstElementChild; }
  function own(v) { S.forEach(function (s) { if (s.own) s.own.classList.toggle("dot-on", v && cur && s === cur.s); }); }

  /* ---- does every scene fit? then the film can play ---- */
  function tall(s) { var h = 0; [].forEach.call(inner(s).children, function (c) { if (getComputedStyle(c).position !== "absolute") h += c.offsetHeight + (parseFloat(c.style.marginBlockStart || c.style.marginTop) || 0) * 2; }); return h - (s.id === "top" ? A.hd() : 0); }      // the hero also runs under the header
  function fits(s) { return tall(s) <= A.stage() + 2; }
  function measure() {
    var was = D.on, at = cur; if (A.reduce || !A.dotted || !Element.prototype.animate) return;
    de.classList.add("deck", "measuring"); if (contact.el.parentNode !== vp) vp.appendChild(contact.el);
    if (!fits(contact)) { main.appendChild(contact.el); }
    S.forEach(function (s) { s.in = s.el.parentNode === vp; });
    S.forEach(function (s) { var w = inner(s).querySelector(":scope>.wrap"); if (!w) return; w.style.transform = w.style.marginBlock = ""; if (s.in && !fits(s)) A.shrink(w, w.offsetHeight - (tall(s) - A.stage())); }); D.long = S.filter(function (s) { return s.in && !fits(s); }).map(function (s) { return [s.id, tall(s), A.stage()]; }); D.on = !D.long.length; de.classList.remove("measuring");
    if (!D.on) { S.forEach(function (s) { var w = inner(s).querySelector(":scope>.wrap"); if (w) w.style.transform = w.style.marginBlock = ""; }); de.classList.remove("deck"); main.appendChild(contact.el); track.style.height = ""; S.forEach(clear); if (was) { cur = null; A.ball.hide(); var c = document.getElementById("bgfx"); if (c) document.body.insertBefore(c, document.body.firstChild); } return; }
    var H = innerHeight, y = 0; steps = [];
    S.forEach(function (s, i) { if (!s.in) return; for (var k = 0; k < s.steps; k++) { if (steps.length) y += k ? H * (s.id === "why" ? 0.5 : s.id === "work" ? 0.55 : 0.3) : H * 0.78; steps.push({ s: s, i: i, k: k, y: Math.round(y) }); } });
    track.style.height = y + vp.offsetHeight + Math.round(H * 0.3) + "px";
    if (!was) start(); else if (at) { var j = find(at.s.id, at.k); if (Math.abs(scrollY - steps[j].y) > 60 && !busy) scrollTo({ top: steps[j].y, behavior: "instant" }); }
  }
  function find(id, k) { for (var j = 0; j < steps.length; j++) if (steps[j].s.id === id && steps[j].k === (k || 0)) return j; return -1; }
  function clear(s) { var n = inner(s); s.el.classList.remove("cur"); s.el.style.clipPath = s.el.style.zIndex = ""; n.style.transform = n.style.filter = n.style.transformOrigin = ""; }
  var below = false;
  function say() { D.flow = cur.i * 400; if (below && contact.el.parentNode !== vp) { document.dispatchEvent(new CustomEvent("askon-scene", { detail: { id: "contact", f: 0, light: false } })); return; } document.dispatchEvent(new CustomEvent("askon-scene", { detail: { id: cur.s.id, f: cur.s.id === "nums" ? 0.95 : cur.k / cur.s.steps, light: !!LIGHT[cur.s.id] } })); }
  function light(s) { if (!FLAT[s.id]) { if (bg.parentNode) bg.remove(); A.ball.light(null); return; } var c = document.getElementById("bgfx"); if (c && c.parentNode !== bg) bg.appendChild(c); inner(s).insertBefore(bg, inner(s).firstChild); bg.classList.toggle("lt", !!LIGHT[s.id]); D.tone = LIGHT[s.id] ? "lt" : "dk"; A.ball.light(glow); }
  function start() { S.forEach(clear); vp.appendChild(rim); var cv = document.getElementById("bgfx"); if (cv) bg.appendChild(cv); var j = want(); cur = steps[j]; aim = j; if (cur.s.before) cur.s.before(); if (cur.s.set) cur.s.set(cur.k, true); cur.s.el.classList.add("cur"); light(cur.s); own(true); say(); if (cur.s.landed) cur.s.landed(); var d = cur.s.dot(); A.ball.x = d.x; A.ball.y = d.y; A.ball.light(FLAT[cur.s.id] ? glow : null); }

  /* ---- the scroll says where, never how fast ---- */
  function want() { var y = scrollY, b = 0; for (var j = 1; j < steps.length; j++) if (y >= (steps[j].y + steps[j - 1].y) / 2) b = j; return b; }
  function onScroll() { if (tick) return; tick = requestAnimationFrame(function () { tick = 0; if (!D.on) return; aim = busy ? aim : A.gentle(want()); pump(); }); }
  function pump() {
    var n = steps[aim]; if (!cur || !n || n === cur) return;
    if (busy) { busy.rate = 1.9; return; }                         // a cut is playing: hurry it, then go on to wherever the visitor is by now
    if (n.s === cur.s) { cur = n; A.ball.stop(); A.ball.hide(); own(true); if (n.s.set) n.s.set(n.k); say(); return; }
    cut(n);
  }
  function to(id, k, silent) { var j = find(id, k); if (j < 0) { var e = document.getElementById(id); if (e) e.scrollIntoView({ behavior: "smooth" }); return; } if (silent && cur && cur.s.id === id) cur = steps[j]; aim = j; scrollTo({ top: steps[j].y, behavior: "instant" }); if (!silent) pump(); else say(); }

  /* ---- one cut ---- */
  function cut(n) {
    var f = cur, fwd = n.i > f.i, c = CUT[fwd ? n.i - 1 : f.i - 1], later = fwd ? n : f, W = vp.clientWidth, H = vp.clientHeight, dir = A.rtl ? 1 : -1, big = Math.max(W, H);
    A.ball.stop(); var a = f.s.dot(); own(false); if (f.s.leave) f.s.leave(); if (n.s.before) n.s.before(); if (n.s.set) n.s.set(n.k, true);
    var top = c.t === "shrink" ? (fwd ? f : n) : later, under = top === n ? f : n, grows = top === n, ms = c.window && fwd ? c.ms : Math.min(c.ms, 1100), IRIS = c.window && fwd ? 0.58 : 1;
    n.s.el.classList.add("cur"); f.s.el.classList.add("cur"); under.s.el.style.zIndex = 2; rim.style.zIndex = 3; top.s.el.style.zIndex = 4; rim.style.display = c.t === "shrink" ? "none" : "block";
    if (n.s.enter) n.s.enter(n.k, ms, fwd); light(FLAT[n.s.id] ? n.s : f.s); var b = n.s.dot(), win = c.window && fwd; if (win) n.s.window(ms * 0.5, ms * 0.38);
    var hub = c.t === "curtain" ? null : c.t === "shrink" ? (fwd ? b : a) : fwd ? (c.drop ? { x: W / 2, y: H * 0.7, s: 60 } : a) : b, far = hub ? Math.sqrt(Math.pow(Math.max(hub.x, W - hub.x), 2) + Math.pow(Math.max(hub.y, H - hub.y), 2)) + 8 : 0;
    var R = big * 1.35, half = (c.ax === "x" ? H : W) / 2, sag = R - Math.sqrt(R * R - Math.pow(half + 60, 2)), sgn = c.ax === "x" ? dir : -1, span = c.ax === "x" ? W : H, sx = c.ax === "x" ? dir : 0, sy = c.ax === "y" ? -1 : 0, mv = fwd ? 1 : -1;
    A.all(".arrive").forEach(function (e) { e.classList.remove("arrive"); }); n.s.el.style.setProperty("--ax", (c.t === "curtain" ? -sx * mv * 90 : 0) + "px"); n.s.el.style.setProperty("--ay", (c.t === "curtain" ? -sy * mv * 90 : 70) + "px"); n.s.el.style.setProperty("--ad", Math.round(ms * (win ? 0.62 : 0.42)) + "ms"); n.s.el.classList.add("arrive");
    var ia = inner(under.s), ib = inner(top.s), bb = null, t = 0, last = performance.now(), me = busy = { rate: 1 };
    if (hub) { ia.style.transformOrigin = ib.style.transformOrigin = hub.x + "px " + hub.y + "px"; }
    function edge(g) { var e = -70 + (span + sag + 160) * g; return sgn > 0 ? e : span - e; }
    function shape(el, g, extra) {
      if (hub) { el.style.clipPath = "circle(" + Math.max(0, hub.s / 2 + (far - hub.s / 2) * g + extra).toFixed(1) + "px at " + hub.x.toFixed(1) + "px " + hub.y.toFixed(1) + "px)"; return; }
      var e = edge(g) + sgn * extra, y = me.y; el.style.clipPath = "circle(" + R.toFixed(0) + "px at " + (c.ax === "x" ? (e - sgn * R).toFixed(1) + "px " + y.toFixed(1) + "px" : y.toFixed(1) + "px " + (e - sgn * R).toFixed(1) + "px") + ")";
    }
    me.y = c.ax === "x" ? a.y : a.x;
    (function step(now) {
      if (busy !== me) return; var dt = Math.min(48, Math.max(0, now - last)); last = now; t += dt * me.rate / ms; var u = Math.min(1, t), q = Math.min(1, u / IRIS), pre = c.drop && fwd ? 0.24 : 0.06, g = A.io(A.clamp((q - pre) / (0.86 - pre), 0, 1)), p = grows ? g : 1 - g, w = Math.sin(Math.PI * g);
      bb = n.s.dot();
      if (hub && !(c.t === "iris" && fwd)) { var h2 = c.t === "shrink" ? (fwd ? bb : a) : bb; hub.x = h2.x; hub.y = h2.y; hub.s = h2.s; }
      if (!hub) { var y0 = c.ax === "x" ? a.y : a.x, y1 = c.ax === "x" ? bb.y : bb.x; me.y = y0 + (y1 - y0) * A.ez(u); }
      shape(top.s.el, p, 0); shape(rim, p, c.t === "shrink" ? 0 : 26 + 150 * w);
      // the scene that leaves is pushed; the one that comes slides in under its own weight
      if (hub) { ia.style.transform = "scale(" + (c.t === "shrink" ? 1 + 0.16 * p : 1 + 0.14 * p).toFixed(4) + ")"; ib.style.transform = c.t === "shrink" ? "scale(" + (0.55 + 0.45 * p).toFixed(4) + ")" : "scale(" + (1.2 - 0.2 * p).toFixed(4) + ")"; }
      else { ia.style.transform = "translate(" + (sx * 26 * p).toFixed(2) + "%," + (sy * 26 * p).toFixed(2) + "%)"; ib.style.transform = "translate(" + (-sx * 38 * (1 - p)).toFixed(2) + "%," + (-sy * 38 * (1 - p)).toFixed(2) + "%)"; D.wind.x = sx * mv * w * 5; D.wind.y = sy * mv * w * 5; }
      // the ball
      var x, y, s, sq = 0, z;
      if (hub && c.t === "iris" && fwd) {
        if (q < pre) { z = q / pre; x = a.x + (hub.x - a.x) * z; y = c.drop ? a.y + (hub.y - a.y) * z * z : a.y; s = a.s + (62 - a.s) * z; if (!c.drop) sq = 0.3 * z; }
        else { z = A.io(A.clamp((u - (win ? 0.7 : 0.52)) / (win ? 0.3 : 0.46), 0, 1)); x = hub.x + (bb.x - hub.x) * z; y = hub.y + (bb.y - hub.y) * z - Math.sin(Math.PI * z) * 60; s = 62 + (bb.s - 62) * z; var hit = (q - pre) / 0.12; if (hit < 1) sq = 0.45 * (1 - hit); }
        if (n.s.id === "nums" && q > 0.5) s = 0;
      } else if (hub) { z = A.io(A.clamp(u / 0.7, 0, 1)); if (c.t === "shrink") { x = hub.x; y = hub.y; s = fwd ? (u > 0.9 ? bb.s : 0) : (u < 0.1 ? a.s : 0); } else { x = a.x + (bb.x - a.x) * z; y = a.y + (bb.y - a.y) * z; s = Math.max(a.s, 46) + (bb.s - Math.max(a.s, 46)) * A.ez((u - 0.6) / 0.4); } }
      else {
        var E = A.clamp(edge(p) + sgn * (40 + 150 * w), 40, span - 40), along = me.y, ex = c.ax === "x" ? E : along, ey = c.ax === "x" ? along : E, i0 = A.io(A.clamp(u / 0.24, 0, 1)), i1 = A.io(A.clamp((u - 0.7) / 0.3, 0, 1));
        x = a.x + (ex - a.x) * i0; y = a.y + (ey - a.y) * i0; x += (bb.x - x) * i1; y += (bb.y - y) * i1; s = a.s + (64 - a.s) * i0; s += (bb.s - s) * i1;
      }
      if (s > 0) A.ball.put(x, y, s, sq); else A.ball.hide();
      if (u < 1) { requestAnimationFrame(step); return; }
      busy = null; D.wind.x = D.wind.y = 0; clear(f.s); clear(n.s); n.s.el.classList.add("cur"); rim.style.display = "none"; cur = n; light(n.s); A.ball.hide(); own(true); say(); if (n.s.landed) n.s.landed(); aim = want(); pump();
    })(last);
    var next = { detail: { id: n.s.id, f: 0, light: !!LIGHT[n.s.id] } }; setTimeout(function () { if (busy === me) document.dispatchEvent(new CustomEvent("askon-scene", next)); }, ms * 0.45);
  }

  /* ---- links, keys, focus ---- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]'); if (!a || !D.on || e.metaKey || e.ctrlKey || e.shiftKey) return; if (a.pathname !== location.pathname) return;
    var id = a.hash.slice(1); if (id === "main") { return; } if (ORDER.indexOf(id) < 0) return; if (find(id) < 0) return; e.preventDefault(); to(id); try { history.replaceState(null, "", "#" + id); } catch (x) {}
  });
  document.addEventListener("focusin", function (e) { if (!D.on || busy) return; S.forEach(function (s) { if (s.in && s !== cur.s && s.el.contains(e.target)) to(s.id); }); });
  document.addEventListener("keydown", function (e) {
    if (!D.on || e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.defaultPrevented) return; var d = { ArrowDown: 1, PageDown: 2, ArrowUp: -1, PageUp: -2 }[e.key]; if (e.key === " " && !/BUTTON|A/.test(e.target.tagName)) d = e.shiftKey ? -1 : 1;
    if (!d || !cur) return; var j = aim, end = steps.length - 1; if (scrollY > steps[end].y + innerHeight * 0.4) return;
    if (Math.abs(d) === 1) j += d; else { var i = steps[aim].i; while (j >= 0 && j <= end && steps[j].i === i) j += d / 2; if (d < 0) while (j > 0 && steps[j - 1].i === steps[j].i) j--; }
    if (j < 0 || j > end) return; e.preventDefault(); aim = j; scrollTo({ top: steps[j].y, behavior: "instant" }); pump();
  });
  /* ---- the pace of every scene: ms before the next step is possible; more where there is more to read ---- */
  var REST = { top: 250, why: 750, work: 900, services: 700, formats: 520, process: 620, nums: 1300, about: 1000, contact: 300 };
  function idx() { return Math.max(0, steps.indexOf(cur)); }
  A.pace({ on: function () { return D.on && !!cur; }, i: idx, n: function () { return steps.length; }, y: function (i) { return steps[i].y; }, busy: function () { return !!busy; },
    go: function (i) { aim = i; scrollTo({ top: steps[i].y, behavior: "instant" }); pump(); },
    need: function (i, d) { var a = steps[i], b = steps[i + d]; return b && b.i !== a.i ? 95 : 50; },
    rest: function (i) { var s = steps[i]; return (REST[s.s.id] || 500) + (s.s.id === "about" && s.k === 0 ? 700 : 0); } });
  A.see(contact.el, function (on) {      // a contact form taller than the screen follows the scenes as an ordinary section
    below = on; if (D.on && cur) say();
  }, { rootMargin: "-45% 0px -50% 0px" });
  addEventListener("scroll", onScroll, { passive: true });
  var vw = innerWidth, vh = innerHeight;
  function resize(e) { if (e && e.type === "resize" && innerWidth === vw && Math.abs(innerHeight - vh) < 130 && A.small()) return; vw = innerWidth; vh = innerHeight; if (!busy) measure(); }
  addEventListener("resize", resize); addEventListener("load", resize); if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
  D.state = function () { return { id: cur && cur.s.id, k: cur && cur.k, busy: !!busy, steps: steps.map(function (s) { return [s.s.id, s.k, s.y]; }) }; };      // used by tests
  measure();
  if (D.on && location.hash && find(location.hash.slice(1)) >= 0) { var go = function () { to(location.hash.slice(1)); }; if (document.readyState === "complete") go(); else addEventListener("load", function () { setTimeout(go, 60); }); }
})();
