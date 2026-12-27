"use strict";
/* Home page scenes. One idea runs through all of them: the fuchsia record dot is the thing you touch.
   Motion follows the visitor's scroll or finger and never takes the scroll over. main.js is loaded first. */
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
  A.see(box, function (on) { seen = on; var v = vids[cur]; if (v && !v.ended) { if (on) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); } });
  function rest() { shots.forEach(A.src); play(0); }      // the other shots and the video wait until the page itself is ready
  if (document.readyState === "complete") rest(); else addEventListener("load", rest);
})();

/* 2. Why we ask: a tangled line straightens, then bends into a question mark, exactly as far as the page is scrolled */
(function () {
  var A = ASKON, pin = document.getElementById("wy"); if (!pin || A.reduce) return;
  var path = document.getElementById("wy-p"), dot = document.getElementById("wy-d"), beats = A.all(".wy-b", pin), N = 140, WY = document.documentElement.classList.contains("dotted") ? 0.66 : 1, cur = -1, want = 0, now = -1, raf = 0, lt = 0, near = false;
  pin.classList.add("live");
  function ez(x) { x = A.clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function tangle(u) { return [900 - 520 * u + 170 * Math.sin(u * 15), 400 + 115 * Math.sin(u * 21 + 0.6) * Math.sin(Math.PI * u) + 40 * Math.cos(u * 9)]; }
  function mark(u) {
    if (u < 0.72) { var g = Math.PI * (1 + 1.35 * (u / 0.72)); return [640 + 88 * Math.cos(g), 345 + 88 * Math.sin(g)]; }
    var k = (u - 0.72) / 0.28, x0 = 640 + 88 * Math.cos(Math.PI * 2.35), y0 = 345 + 88 * Math.sin(Math.PI * 2.35);
    return [(1 - k) * (1 - k) * x0 + 2 * k * (1 - k) * 642 + k * k * 640, (1 - k) * (1 - k) * y0 + 2 * k * (1 - k) * 440 + k * k * 492];
  }
  function draw(t) {
    var a = ez((t - 0.08) / 0.32), b = ez((t - 0.56) / 0.3), d = "", x = 0, y = 0;
    for (var i = 0; i <= N; i++) {
      var u = i / N, p = tangle(u), m = mark(u), x1 = p[0] + (980 - 680 * u - p[0]) * a, y1 = p[1] + (410 - p[1]) * a;
      x = x1 + (m[0] - x1) * b; y = y1 + (m[1] - y1) * b; d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }
    path.setAttribute("d", d); dot.setAttribute("cx", x.toFixed(1)); dot.setAttribute("cy", (y + 48 * b).toFixed(1));
    var k = t < 0.26 ? 0 : t < 0.6 ? 1 : 2;
    if (k !== cur) { cur = k; beats.forEach(function (e, i) { e.classList.toggle("on", i === k); }); }
  }
  function aim() { var r = pin.getBoundingClientRect(), room = r.height - pin.firstElementChild.offsetHeight; want = A.clamp((73 - r.top) / Math.max(1, room) / WY, 0, 1); if (near && !raf) raf = requestAnimationFrame(step); }
  function step() {
    raf = 0; if (now < 0) now = want;
    var t = performance.now(); now += (want - now) * (1 - Math.exp(-Math.min(400, Math.max(8, t - (lt || t - 16))) / 80)); lt = t; if (Math.abs(want - now) < 0.0015) now = want;
    draw(now); if (now !== want) raf = requestAnimationFrame(step); else lt = 0;
  }
  A.see(pin, function (on) { near = on; aim(); }, { rootMargin: "200px 0px" });
  addEventListener("scroll", aim, { passive: true }); addEventListener("resize", aim); draw(0);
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
  });
})();

/* 4. What we make: one curve, seven stops, one dot. The scroll carries it from stop to stop; a hand can take it over */
(function () {
  var A = ASKON, box = document.getElementById("sv-c"); if (!box) return;
  var sec = document.getElementById("services"), st = A.all("button", box), arts = A.all("#sv-l .sv-a"), ph = A.all("#sv-ph img"), dot = box.querySelector(".sv-d"), n = st.length, cur = 0, drag = false, d = "", pin;
  function X(u) { return A.rtl ? 94 - 88 * u : 6 + 88 * u; }
  function Y(u) { return 88 - 76 * (u - 0.1 * Math.sin(2 * Math.PI * u)) * u; }
  function put(el, u) { el.style.left = X(u) + "%"; el.style.top = Y(u) + "%"; }
  function light(u) { ph[cur].style.filter = "brightness(" + (0.86 + 0.24 * u).toFixed(2) + ") contrast(" + (1.12 - 0.1 * u).toFixed(2) + ")"; }
  function show(k) {
    if (k === cur) return; cur = k; A.src(ph[k]); A.src(ph[k + 1]); A.src(ph[k - 1]);
    ph.forEach(function (e, i) { e.classList.toggle("on", i === k); }); arts.forEach(function (e, i) { e.classList.toggle("on", i === k); }); A.press(st, k);
  }
  function at(u) { put(dot, u); show(Math.round(u * (n - 1))); light(u); }
  function go(k) { k = A.clamp(k, 0, n - 1); if (pin.on) pin.to(k / (n - 1)); else at(k / (n - 1)); }
  for (var i = 0; i <= 60; i++) d += (i ? "L" : "M") + X(i / 60).toFixed(2) + " " + Y(i / 60).toFixed(2);
  box.querySelector("path").setAttribute("d", d);
  st.forEach(function (b, k) { put(b, k / (n - 1)); b.addEventListener("click", function () { go(k); }); });
  pin = A.pin(sec, 1.5, function (p) {      // it rests a moment at every stop
    if (drag) return; var v = p * (n - 1), k = Math.min(n - 2, Math.floor(v)), f = A.ez((v - k - 0.22) / 0.56); at((k + f) / (n - 1));
  }, function (on) { box.classList.toggle("byscroll", on); });
  function move(e) { var r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100; at(A.clamp((A.rtl ? 94 - x : x - 6) / 88, 0, 1)); }
  dot.addEventListener("pointerdown", function (e) { drag = true; dot.setPointerCapture(e.pointerId); box.classList.add("drag"); e.preventDefault(); });
  dot.addEventListener("pointermove", function (e) { if (drag) move(e); });
  function up() { if (!drag) return; drag = false; box.classList.remove("drag"); A.ring(dot); at(cur / (n - 1)); if (pin.on) pin.to(cur / (n - 1), true); }
  dot.addEventListener("pointerup", up); dot.addEventListener("pointercancel", up);
  box.addEventListener("keydown", function (e) {
    var s = e.key === "ArrowLeft" ? (A.rtl ? 1 : -1) : e.key === "ArrowRight" ? (A.rtl ? -1 : 1) : 0; if (!s) return;
    e.preventDefault(); var k = A.clamp(cur + s, 0, n - 1); go(k); st[k].focus({ preventScroll: true });
  });
  A.swipe(sec.querySelector(".wrap"), function (s) { go(cur + s); });
  A.see(sec, function (on) { if (on) A.src(ph[1]); }, { rootMargin: "300px 0px" });
  at(0);
})();

/* 5. Every platform: the dot has become the frame. The scroll changes its shape; a hand moves it over the shot */
(function () {
  var A = ASKON, root = document.getElementById("pf"); if (!root) return;
  var W = { "169": 1, "916": 0.3164, "11": 0.5625, tv: 1 }, btn = A.all(".pf-b button", root), rules = A.all(".pf-r p", root), crop = document.getElementById("pf-crop"), img = root.querySelector(".pf-st img");
  var k = 0, c = 0.45, drag = null, vid = null, pin;
  function w() { return W[btn[k].getAttribute("data-f")]; }
  function draw() {
    var ww = w(), l = A.clamp(c - ww / 2, 0, 1 - ww);
    crop.style.width = ww * 100 + "%"; crop.style.left = l * 100 + "%"; crop.setAttribute("aria-valuenow", ww === 1 ? 50 : Math.round(l / (1 - ww) * 100));
  }
  function set(i) { if (i === k) return; k = i; root.setAttribute("data-f", btn[i].getAttribute("data-f")); A.press(btn, i); rules.forEach(function (r, j) { r.classList.toggle("on", j === i); }); draw(); }
  btn.forEach(function (b, i) { b.addEventListener("click", function () { if (pin.on) pin.to((i + 0.5) / btn.length); else set(i); }); });
  pin = A.pin(document.getElementById("formats"), 1, function (p) { set(Math.min(btn.length - 1, Math.floor(p * btn.length))); });
  crop.addEventListener("pointerdown", function (e) { if (w() === 1) return; crop.setPointerCapture(e.pointerId); var ww = w(); c = A.clamp(c, ww / 2, 1 - ww / 2); drag = { x: e.clientX, c: c, r: crop.parentNode.clientWidth }; root.classList.add("drag", "used"); });
  crop.addEventListener("pointermove", function (e) { if (!drag) return; var ww = w(); c = A.clamp(drag.c + (e.clientX - drag.x) / drag.r, ww / 2, 1 - ww / 2); draw(); });
  function up() { drag = null; root.classList.remove("drag"); }
  crop.addEventListener("pointerup", up); crop.addEventListener("pointercancel", up);
  crop.addEventListener("keydown", function (e) { var s = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0; if (!s) return; e.preventDefault(); var ww = w(); c = A.clamp(c + s * 0.04, ww / 2, 1 - ww / 2); draw(); root.classList.add("used"); });
  if (A.video) A.see(root, function (on) {
    if (on && !vid) { vid = document.createElement("video"); vid.muted = vid.loop = vid.playsInline = true; vid.setAttribute("aria-hidden", "true"); vid.src = img.getAttribute("data-v"); img.parentNode.insertBefore(vid, crop); }
    if (vid) { if (on) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); } else vid.pause(); }
  }, { threshold: 0.3 });
  draw();
})();

/* 6. How we work: five clips on a ruler. The dot is the playhead */
(function () {
  var A = ASKON, list = document.getElementById("pr"); if (!list) return;
  var li = [].slice.call(list.children), rul = document.getElementById("pr-r"), head = rul.querySelector("i"), side = A.rtl ? "right" : "left", n = li.length, G = 2.9, drag = false, cur = 0, pin;
  function at(u) { head.style[side] = (u * 100).toFixed(2) + "%"; }
  function show(k) { if (k === cur) return; cur = k; li.forEach(function (e, i) { e.classList.toggle("on", i === k); e.querySelector("button").setAttribute("aria-expanded", i === k ? "true" : "false"); }); }
  function rest() { at((cur + G / 2) / (n - 1 + G)); }
  li.forEach(function (e, k) { e.addEventListener("click", function () { if (pin.on) pin.to((k + 0.5) / n); else { show(k); rest(); } }); });
  pin = A.pin(document.getElementById("process"), 1.2, function (p) {      // the head glides over the open clip while the scroll moves on
    if (drag) return; var v = Math.min(n - 0.001, p * n), k = Math.floor(v), tot = n - 1 + G; show(k); at(A.small() ? (0.03 + 0.94 * v / n) : (k + G * (0.12 + 0.76 * (v - k))) / tot);
  }, function (on) { rul.classList.toggle("byscroll", on); if (!on) rest(); });
  function where(e) { var r = rul.getBoundingClientRect(); return A.clamp((A.rtl ? r.right - e.clientX : e.clientX - r.left) / r.width, 0, 0.9999); }
  function move(e) { var u = where(e); at(u); show(Math.floor(u * n)); }
  rul.addEventListener("pointerdown", function (e) { drag = true; rul.setPointerCapture(e.pointerId); rul.classList.add("drag"); move(e); e.preventDefault(); });
  rul.addEventListener("pointermove", function (e) { if (drag) move(e); });
  function up() { if (!drag) return; drag = false; rul.classList.remove("drag"); A.ring(head); if (pin.on) pin.to((cur + 0.5) / n, true); else rest(); }
  rul.addEventListener("pointerup", up); rul.addEventListener("pointercancel", up);
  if (!pin.on) rest();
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
})();

/* About: the whole card is a live canvas. The title is typed, then the storyboard is drawn frame by frame;
   a client drops a comment and Askon answers; then everything zooms to fit and the session starts again.
   Hover pauses it. Click a drawn frame to zoom in; "resume" carries on. Everything is a function of one clock. */
(function () {
  var root = document.getElementById("cv"); if (!root) return;
  var view = document.getElementById("cv-view"), world = document.getElementById("cv-world"), links = document.getElementById("cv-links");
  var cur1 = document.getElementById("cv-cursor"), cur2 = document.getElementById("cv-cursor2"), ripple = document.getElementById("cv-ripple");
  var keyEl = document.getElementById("cv-key"), rtc = document.getElementById("cv-rtc"), resumeBtn = document.getElementById("cv-resume");
  var titleEl = document.getElementById("cv-title"), titleSpan = titleEl.querySelector(".tt"), pin = document.getElementById("cv-pin");
  var bubQ = pin.querySelector(".q"), bubA = pin.querySelector(".a");
  var tools = {}; [].forEach.call(root.querySelectorAll(".cv-tool"), function (e) { tools[e.getAttribute("data-tool")] = e; });
  var layerLis = [].slice.call(document.querySelectorAll("#cv-layers li"));
  var frs = [].slice.call(world.querySelectorAll(".cv-fr"));
  var rtl = document.documentElement.dir === "rtl";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 320, BOX_Y = 22, H = 350, TITLE_Y = -150;
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ez(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function eo(p) { return 1 - Math.pow(1 - p, 3); }
  function seg(t, a, b) { return b <= a ? (t >= a ? 1 : 0) : cl((t - a) / (b - a)); }
  function chars(s) { return Array.from ? Array.from(s) : s.split(""); }

  /* ---- layout ---- */
  var L = { pos: [], vw: 0, vh: 0, cols: 3, bounds: null };
  function layout() {
    L.vw = view.clientWidth; L.vh = view.clientHeight;
    L.cols = L.vw / L.vh < 1 ? 1 : 3;
    var gx = 90, gy = 60, cols = L.cols, rows = Math.ceil(frs.length / cols);
    L.pos = frs.map(function (f, k) { var c = k % cols, r = Math.floor(k / cols); if (rtl) c = cols - 1 - c; return { x: c * (W + gx), y: r * (H + gy) }; });
    frs.forEach(function (f, k) { f.style.left = L.pos[k].x + "px"; f.style.top = L.pos[k].y + "px"; });
    L.bounds = { w: cols * W + (cols - 1) * gx, y0: TITLE_Y - 10, y1: rows * H + (rows - 1) * gy };
    // the title sits above the first frame, aligned to the reading side
    titleEl.style.top = TITLE_Y + "px";
    titleEl.style.fontSize = (cols === 1 ? 46 : 60) + "px";
    if (rtl) { titleEl.style.left = (L.pos[0].x + W) + "px"; titleEl.style.transform = "translateX(-100%)"; }
    else titleEl.style.left = L.pos[0].x + "px";
    var keep = titleSpan.textContent; titleSpan.textContent = titleEl.getAttribute("data-full");
    L.titleW = titleSpan.offsetWidth; titleSpan.textContent = keep;
    // client comment pin on frame 3; bubbles open outward on the board, inward on a phone
    var p2 = L.pos[2], outward = cols > 1;
    var px = rtl ? p2.x + 12 : p2.x + W - 12, py = p2.y + BOX_Y + 14;
    pin.style.left = px + "px"; pin.style.top = py + "px";
    var toLeft = rtl ? outward : !outward;
    [bubQ, bubA].forEach(function (b) { b.style.left = toLeft ? "auto" : "22px"; b.style.right = toLeft ? "22px" : "auto"; });
    L.pin = { x: px, y: py, side: toLeft ? -1 : 1 };
    links.setAttribute("width", L.bounds.w); links.setAttribute("height", L.bounds.y1);
    var d = [];
    for (var k = 1; k < frs.length; k++) {
      var a = L.pos[k - 1], b = L.pos[k], p;
      if (cols === 1) p = "M" + (W / 2) + " " + (a.y + H - 6) + " V" + (b.y - 6) + " m-6 -8 l6 8 l6 -8";
      else if (a.y === b.y) {
        var x1 = rtl ? a.x - 12 : a.x + W + 12, x2 = rtl ? b.x + W + 14 : b.x - 14, y = a.y + BOX_Y + 90, s = rtl ? 1 : -1;
        p = "M" + x1 + " " + y + " C" + ((x1 + x2) / 2) + " " + (y - 18) + " " + ((x1 + x2) / 2) + " " + (y + 18) + " " + x2 + " " + y + " m" + (s * 8) + " -6 l" + (-s * 8) + " 6 l" + (s * 8) + " 6";
      } else {
        var sx = a.x + W / 2, sy = a.y + H - 4, ex = b.x + W / 2, ey = b.y - 4;
        p = "M" + sx + " " + sy + " C" + sx + " " + (sy + 40) + " " + ex + " " + (ey - 40) + " " + ex + " " + ey + " m-6 -8 l6 8 l6 -8";
      }
      d.push('<path pathLength="1" d="' + p + '"/>');
    }
    links.innerHTML = d.join(""); L.links = [].slice.call(links.querySelectorAll("path"));
    root.classList.toggle("one-col", cols === 1);
  }
  function zFit(w, h) { return Math.min(L.vw / w, L.vh / h, 1.8); }
  function camFor(k) { var p = L.pos[k]; return { cx: p.x + W / 2, cy: p.y + H / 2 - (L.cols > 1 ? 4 : 66), z: zFit(W + 130, H + 70) }; }
  function camZoom(k) { var c = camFor(k); c.z *= 1.12; c.cy -= 30; return c; }
  function camTitle() {
    var p = L.pos[0], tw = Math.max(W, L.titleW || W);
    return { cx: rtl ? p.x + W - tw / 2 : p.x + tw / 2, cy: (TITLE_Y + p.y + H * 0.6) / 2, z: zFit(tw + 160, (p.y + H * 0.6 - TITLE_Y) + 120) };
  }
  function camClient() { var c = camFor(2); c.cx += L.pin.side * (L.cols > 1 ? 120 : 0); c.z *= L.cols > 1 ? 0.86 : 1; return c; }
  function camAll() { var h = L.bounds.y1 - L.bounds.y0; return { cx: L.bounds.w / 2, cy: L.bounds.y0 + h / 2 - 40, z: Math.min(L.vw / (L.bounds.w + 140), L.vh / (h + 200)) }; }

  /* ---- the script ---- */
  var EV, CUR, CUR2, CAM, KEYS, CLICKS, TOOLS, FRAME_AT, T, OVER, LOOP_FADE = 0.7, CLIENT;
  function pt(k, x, y) { var p = L.pos[k]; return { x: p.x + x, y: p.y + BOX_Y + y }; }
  function elPoint(k, el, f) {
    try { var len = el.getTotalLength(), q = el.getPointAtLength(len * f); return pt(k, q.x, q.y); }
    catch (e) { var bb = el.getBBox(); return pt(k, bb.x + bb.width / 2, bb.y + bb.height / 2); }
  }
  function build() {
    EV = []; CUR = []; CUR2 = []; CAM = []; KEYS = []; CLICKS = []; TOOLS = []; FRAME_AT = [];
    var t = 0.6, last = function () { return { x: L.pos[0].x + W / 2, y: TITLE_Y - 60 }; };
    function curTo(dur, target) {
      var from = last, a = t, b = t + dur;
      CUR.push({ a: a, b: b, fn: function (p) { var s = from(), e = target(); p = ez(p); return { x: s.x + (e.x - s.x) * p, y: s.y + (e.y - s.y) * p }; } });
      last = target; t = b;
    }
    function hold(fn, a, b) { CUR.push({ a: a, b: b, fn: fn }); last = function () { return fn(1); }; }
    function camTo(a, dur, target) { CAM.push({ a: a, b: a + dur, to: target }); }
    function key(lbl, a, dur) { KEYS.push({ a: a, b: a + (dur || 0.8), l: lbl }); }
    function tool(n, a) { TOOLS.push({ a: a, n: n }); }
    CAM.push({ a: 0, b: 0, to: camTitle });
    tool("move", 0);

    // 0. the title, typed
    key("T", t); tool("text", t);
    curTo(0.7, function () { var w = titleEl.offsetWidth; return { x: rtl ? L.pos[0].x + W : L.pos[0].x, y: TITLE_Y + 40 }; });
    CLICKS.push(t);
    var tchars = chars(titleEl.getAttribute("data-full")).length, td = Math.max(1.2, tchars * 0.11);
    EV.push({ a: t, b: t + td, kind: "type", el: titleSpan, full: titleEl.getAttribute("data-full"), caret: titleEl });
    hold(function () { var w = titleSpan.offsetWidth; return { x: rtl ? L.pos[0].x + W - w - 6 : L.pos[0].x + w + 6, y: TITLE_Y + 58 }; }, t, t + td);
    t += td + 0.9;

    frs.forEach(function (f, k) {
      var svg = f.querySelector(".cv-box"), bd = f.querySelector(".cv-bd");
      // 1. the frame
      if (k === 0) {
        camTo(t, 1.3, function () { return camFor(0); });
        key("F", t + 0.4); tool("frame", t + 0.4); curTo(0.9, function () { return pt(0, 0, 0); });
        CLICKS.push(t); var a0 = t; curTo(1.3, function () { return pt(0, W, 180); });
        EV.push({ a: a0, b: t, kind: "rect", f: f, bd: bd });
        EV.push({ a: a0, b: t + 0.5, kind: "dim", f: f });
        FRAME_AT[k] = a0;
      } else {
        camTo(t, 1.2, (function (k) { return function () { return camFor(k); }; })(k));
        key("Ctrl D", t); tool("move", t); FRAME_AT[k] = t;
        EV.push({ a: t, b: t + 0.9, kind: "dup", f: f, k: k });
        EV.push({ a: t + 0.3, b: t + 1.1, kind: "link", i: k - 1 });
        curTo(0.9, (function (k) { return function () { return pt(k, W - 10, 170); }; })(k));
        t += 0.3;
      }
      EV.push({ a: t, b: t + 0.3, kind: "show", el: f.querySelector(".cv-lab") });
      EV.push({ a: t, b: 1e9, kind: "layer", k: k });
      // 2. the sketch, stroke by stroke
      key("P", t + 0.1); tool("pen", t + 0.1); t += 0.35;
      [].slice.call(f.querySelectorAll(".cv-g > *")).forEach(function (m) {
        var cls = m.getAttribute("class") || "", i = (cls.match(/d(\d+)/) || [0, 0])[1];
        var all = [].slice.call(svg.querySelectorAll(".d" + i));
        if (/\bfill\b|\blogo\b/.test(cls)) {
          var isLogo = /logo/.test(cls);
          if (isLogo) key(rtl ? "تعبئة" : "Fill", t + 0.2);
          tool("fill", t);
          curTo(0.55, function () { var bb = m.getBBox(); return pt(k, bb.x + bb.width * 0.55, bb.y + bb.height * 0.6); });
          CLICKS.push(t); EV.push({ a: t, b: t + (isLogo ? 1.1 : 0.6), kind: isLogo ? "logo" : "fill", els: all });
          t += isLogo ? 1.5 : 0.7; tool("pen", t); return;
        }
        var len = 300; try { len = m.getTotalLength(); } catch (e) {}
        var dur = Math.max(0.35, Math.min(1.05, len / 290)) * (/sk-h/.test(cls) ? 0.7 : 1);
        curTo(0.22, function () { return elPoint(k, m, 0); });
        var a = t;
        CUR.push({ a: a, b: a + dur, fn: function (p) { return elPoint(k, m, ez(p)); } });
        last = function () { return elPoint(k, m, 1); }; t = a + dur;
        EV.push({ a: a, b: t, kind: "stroke", els: all });
      });
      // 3. the caption, typed
      var cap = f.querySelector(".cv-cap"), full = cap.getAttribute("data-full");
      t += 0.2; key("T", t); tool("text", t);
      curTo(0.55, function () { return pt(k, rtl ? W - 4 : 4, 196); });
      CLICKS.push(t);
      var cd = Math.min(4.2, chars(full).length * 0.042);
      EV.push({ a: t, b: t + cd, kind: "type", el: cap, full: full, caret: cap });
      hold(function () { return pt(k, rtl ? W + 20 : -20, 206); }, t, t + cd);
      t += cd + 0.3;
      // 4. the camera note
      var cam = f.querySelector(".cv-cam");
      tool("move", t);
      curTo(0.5, function () { return { x: L.pos[k].x + cam.offsetLeft + cam.offsetWidth / 2, y: L.pos[k].y + cam.offsetTop + 10 }; });
      CLICKS.push(t); EV.push({ a: t, b: t + 0.35, kind: "pop", el: cam });
      t += 0.9 + (k === 5 ? 0.8 : 0);

      // after the third frame: the client drops a comment, Askon answers
      if (k === 2) {
        var c0 = t; CLIENT = { a: c0 };
        camTo(t, 1.0, camClient);
        var enter = function () { return { x: L.pin.x + L.pin.side * 260, y: L.pin.y - 90 }; };
        var atPin = function () { return { x: L.pin.x + 4, y: L.pin.y + 4 }; };
        CUR2.push({ a: t, b: t + 1.2, fn: function (p) { var s = enter(), e = atPin(); p = ez(p); return { x: s.x + (e.x - s.x) * p, y: s.y + (e.y - s.y) * p }; } });
        t += 1.2; CLICKS.push(t); EV.push({ a: t, b: t + 0.3, kind: "show", el: pin });
        EV.push({ a: t + 0.2, b: t + 0.4, kind: "show", el: bubQ });
        var qd = Math.max(1, chars(bubQ.getAttribute("data-full")).length * 0.05);
        EV.push({ a: t + 0.3, b: t + 0.3 + qd, kind: "type", el: bubQ, full: bubQ.getAttribute("data-full"), caret: bubQ });
        var aside = function () { return { x: L.pin.x + L.pin.side * 150, y: L.pin.y - 40 }; };
        CUR2.push({ a: t + 0.4 + qd, b: t + 1.2 + qd, fn: function (p) { var s = atPin(), e = aside(); p = ez(p); return { x: s.x + (e.x - s.x) * p, y: s.y + (e.y - s.y) * p }; } });
        t += 0.6 + qd;
        key("C", t); tool("comment", t);
        curTo(0.8, function () { return { x: L.pin.x + L.pin.side * 30, y: L.pin.y + 52 }; });
        CLICKS.push(t);
        EV.push({ a: t, b: t + 0.2, kind: "show", el: bubA });
        var ad = Math.min(3.2, chars(bubA.getAttribute("data-full")).length * 0.045);
        EV.push({ a: t + 0.1, b: t + 0.1 + ad, kind: "type", el: bubA, full: bubA.getAttribute("data-full"), caret: bubA });
        hold(function () { return { x: L.pin.x + L.pin.side * 30 + (rtl ? -14 : 14), y: L.pin.y + 72 }; }, t, t + ad + 0.1);
        t += ad + 1.2;
        var leave = t;
        CUR2.push({ a: leave, b: leave + 1.0, fn: function (p) { var s = aside(), e = enter(); p = ez(p); return { x: s.x + (e.x - s.x) * p, y: s.y + (e.y - s.y) * p }; } });
        CLIENT.b = leave + 1.0; tool("move", t);
      }
    });
    // finale: zoom to fit, hold, start again
    key("Shift 1", t, 1.1); camTo(t, 1.6, camAll); OVER = t + 1.6;
    curTo(1.6, function () { return { x: L.bounds.w + 60, y: L.bounds.y1 + 40 }; });
    t += 4.4; T = t + LOOP_FADE;
  }

  /* ---- render ---- */
  var lastKey = null, focus = null;   // focus: {k, from, to, a, dur, back}
  function lerpCam(a, b, p) { return { cx: a.cx + (b.cx - a.cx) * p, cy: a.cy + (b.cy - a.cy) * p, z: a.z + (b.z - a.z) * p }; }
  function camAt(t) {
    var prev = CAM[0].to(), cur = prev;
    for (var i = 1; i < CAM.length; i++) {
      var c = CAM[i]; if (t < c.a) break;
      var to = c.to(); cur = lerpCam(prev, to, ez(seg(t, c.a, c.b))); prev = to;
      if (t < c.b) return cur; cur = to;
    }
    return cur;
  }
  function pathAt(list, t, dflt) { var pos = dflt; for (var i = 0; i < list.length; i++) { var c = list[i]; if (t < c.a) break; pos = c.fn(seg(t, c.a, c.b)); } return pos; }
  function setType(e, p) {
    var arr = chars(e.full), n = Math.round(arr.length * p), txt = arr.slice(0, n).join(""), typing = p > 0 && p < 1;
    var key = txt + "|" + typing;
    if (e._k !== key) { e._k = key; e.el.textContent = txt; e.caret.classList.toggle("typing", typing); }
  }
  function render(t) {
    var cam = camAt(t);
    if (focus) { var fp = ez(cl((performance.now() - focus.a) / focus.dur)); cam = lerpCam(focus.from, focus.back ? cam : focus.to(), fp); focus.p = fp; }
    var ox = L.vw / 2 - cam.cx * cam.z, oy = L.vh / 2 - cam.cy * cam.z;
    world.style.transform = "translate(" + ox.toFixed(2) + "px," + oy.toFixed(2) + "px) scale(" + cam.z.toFixed(4) + ")";
    var fade = 1 - seg(t, T - LOOP_FADE, T); world.style.opacity = fade;
    var c = pathAt(CUR, t, { x: L.pos[0].x + W / 2, y: TITLE_Y - 60 });
    cur1.style.transform = "translate(" + (ox + c.x * cam.z).toFixed(1) + "px," + (oy + c.y * cam.z).toFixed(1) + "px)";
    cur1.style.opacity = focus ? 0 : fade;
    var inClient = CLIENT && t >= CLIENT.a && t < CLIENT.b;
    var c2 = pathAt(CUR2, t, { x: 0, y: 0 });
    cur2.style.transform = "translate(" + (ox + c2.x * cam.z).toFixed(1) + "px," + (oy + c2.y * cam.z).toFixed(1) + "px)";
    cur2.style.opacity = inClient && !focus ? 1 : 0;
    root.classList.toggle("client-in", !!inClient);
    var active = -1;
    for (var i = 0; i < EV.length; i++) {
      var e = EV[i], p = seg(t, e.a, e.b);
      switch (e.kind) {
        case "rect":
          e.bd.setAttribute("width", Math.max(0.01, W * eo(p))); e.bd.setAttribute("height", Math.max(0.01, 180 * eo(p)));
          e.f.style.opacity = t < e.a ? 0 : 1; e.f.querySelector(".cv-thirds").style.opacity = p >= 1 ? 1 : 0; break;
        case "dim": e.f.querySelector(".cv-dim").style.opacity = t >= e.a && t < e.b + 0.5 ? 1 : 0; break;
        case "dup":
          var from = L.pos[e.k - 1], to = L.pos[e.k], q = eo(p);
          e.f.style.transform = p >= 1 ? "" : "translate(" + ((from.x - to.x) * (1 - q)) + "px," + ((from.y - to.y) * (1 - q)) + "px)";
          e.f.style.opacity = t < e.a ? 0 : 0.5 + 0.5 * q;
          e.f.querySelector(".cv-bd").setAttribute("width", W); e.f.querySelector(".cv-bd").setAttribute("height", 180);
          e.f.querySelector(".cv-thirds").style.opacity = 1;
          e.f.classList.toggle("sel", t >= e.a && t < e.b + 0.3); break;
        case "link": var ln = L.links[e.i]; if (ln) ln.style.strokeDashoffset = 1 - ez(p); break;
        case "show": e.el.style.opacity = p; break;
        case "pop": e.el.style.opacity = p; e.el.style.transform = "scale(" + (0.7 + 0.3 * eo(p)) + ")"; break;
        case "layer": if (t >= e.a) active = e.k; break;
        case "stroke": for (var j = 0; j < e.els.length; j++) e.els[j].style.strokeDashoffset = 1 - p; break;
        case "fill": for (var j2 = 0; j2 < e.els.length; j2++) { e.els[j2].style.opacity = p > 0 ? 1 : 0; e.els[j2].style.transform = "scale(" + (0.3 + 0.7 * eo(p)) + ")"; } break;
        case "logo": for (var j3 = 0; j3 < e.els.length; j3++) e.els[j3].style.opacity = p; break;
        case "type": setType(e, p); break;
      }
    }
    for (var fk = 0; fk < frs.length; fk++) frs[fk].style.visibility = t < FRAME_AT[fk] ? "hidden" : "";   // frames not drawn yet are not there
    layerLis.forEach(function (li, k) { li.classList.toggle("show", k <= active); li.classList.toggle("on", k === active && t < OVER); });
    root.classList.toggle("over", t >= OVER);
    var kl = ""; for (var k1 = 0; k1 < KEYS.length; k1++) if (t >= KEYS[k1].a && t < KEYS[k1].b) kl = KEYS[k1].l;
    if (kl !== lastKey) { lastKey = kl; if (kl) keyEl.textContent = kl; keyEl.classList.toggle("on", !!kl); }
    var tl = "move"; for (var k2 = 0; k2 < TOOLS.length; k2++) if (t >= TOOLS[k2].a) tl = TOOLS[k2].n;
    for (var n in tools) tools[n].classList.toggle("on", n === tl);
    var rp = 0; for (var k3 = 0; k3 < CLICKS.length; k3++) if (t >= CLICKS[k3] && t < CLICKS[k3] + 0.45) rp = (t - CLICKS[k3]) / 0.45;
    if (rp > 0 && !focus) { ripple.style.opacity = 1 - rp; ripple.style.transform = "translate(" + (ox + c.x * cam.z) + "px," + (oy + c.y * cam.z) + "px) scale(" + (0.4 + rp) + ")"; }
    else ripple.style.opacity = 0;
    var s = Math.floor(t); rtc.textContent = pad(Math.floor(s / 60)) + ":" + pad(s % 60);
  }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  /* ---- clock: plays when on screen, pauses on hover or when zoomed into a frame ---- */
  var t = 0, playing = false, lastNow = 0, visible = false, hover = false, raf = 0;
  root._hold = ASKON.dotted;      // wait for the dot to land in the logo (last frame), then begin
  root._go = function () { root._hold = false; kick(); };
  function want() { return visible && !hover && !focus && !reduce && !root._hold; }
  function tick(now) {
    raf = 0;
    var dt = Math.min(0.1, (now - lastNow) / 1000); lastNow = now;
    if (want()) { t += dt; if (t >= T) t = 0; }
    render(t);
    if (want() || (focus && focus.p < 1)) raf = requestAnimationFrame(tick);
    else if (focus && focus.back && focus.p >= 1) { focus = null; root.classList.remove("focus"); kick(); }
  }
  function kick() { if (!raf) { lastNow = performance.now(); raf = requestAnimationFrame(tick); } root.classList.toggle("paused", hover && !focus && visible && !reduce); }

  function init() { layout(); build(); if (t >= T) t = 0; }
  root._seek = function (x) { t = x; render(t); return { T: T, OVER: OVER, CLIENT: CLIENT, FRAME_AT: FRAME_AT }; };   // used by tests
  init();
  // pause only when the visitor really moves the mouse over the card (scrolling under a still mouse does not count)
  var lx = -1, ly = -1;
  view.addEventListener("mousemove", function (e) {
    var moved = lx >= 0 && (Math.abs(e.clientX - lx) + Math.abs(e.clientY - ly) > 3); lx = e.clientX; ly = e.clientY;
    if (moved && !hover) { hover = true; kick(); }
  });
  view.addEventListener("mouseleave", function () { lx = ly = -1; if (hover) { hover = false; kick(); } });
  frs.forEach(function (f, k) {
    f.querySelector(".cv-box").addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (t < FRAME_AT[k] && !(t >= OVER)) return;           // only frames already on the board
      var from = camAt(t); if (focus && !focus.back) from = lerpCam(focus.from, focus.to(), focus.p || 1);
      frs.forEach(function (x) { x.classList.toggle("cv-zoomed", x === f); });
      focus = { k: k, from: from, to: function () { return camZoom(k); }, a: performance.now(), dur: 700, back: false, p: 0 };
      root.classList.add("focus"); kick();
    });
  });
  function unfocus() {
    if (!focus || focus.back) return;
    frs.forEach(function (x) { x.classList.remove("cv-zoomed"); });
    focus = { from: lerpCam(focus.from, focus.to(), focus.p), a: performance.now(), dur: 600, back: true, p: 0 };
    kick();
  }
  resumeBtn.addEventListener("click", function (e) { e.stopPropagation(); unfocus(); });
  view.addEventListener("click", unfocus);
  var rz = 0;
  addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(function () {
    var cols = L.cols; L.vw = view.clientWidth; L.vh = view.clientHeight;
    if ((L.vw / L.vh < 1 ? 1 : 3) !== cols) init(); else layout();
    render(t);
  }, 150); });
  if (reduce) { t = OVER + 0.5; render(t); return; }
  t = root._hold ? OVER - 1.65 : L.cols > 1 ? OVER + 0.3 : FRAME_AT[1] - 2; render(t);            // the board (on a phone, its first frame) is already drawn when the visitor arrives; after a moment the session starts again
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; kick(); }, { threshold: 0.35 }).observe(view);
  } else { visible = true; kick(); }
})();

/* The travelling dot. Every scene has its own dot (a button, a handle, a playhead, a frame): that is the one a visitor touches.
   Between two scenes the scene's dot is hidden and this one flies from where it was to where the next one is, exactly as far as the
   page is scrolled. The question mark's dot grows into a window on our footage, and the window lands on the first project card. */
(function () {
  var A = ASKON, de = document.documentElement; if (!A.dotted) return;
  function $(s) { return document.querySelector(s); }
  var IRIS = "/assets/home/kanaf-busra.webp";
  var el = document.createElement("div"), win = document.createElement("img"), body = document.createElement("i");
  el.className = "tdot"; el.setAttribute("aria-hidden", "true"); win.alt = ""; el.appendChild(body); el.appendChild(win); document.body.appendChild(el);
  var hero = $("#hx-dot"), wy = $("#wy"), wd = $("#wy-d"), work = $("#work"), card = $(".wk-p"), sv = $("#services"), sd = $(".sv-d"), pf = $("#formats"), crop = $("#pf-crop"),
    pr = $("#process"), ph = $("#pr-r i"), ab = $("#about"), board = $("#cv"), lo = $(".cv-last .lg-o"), rec = $(".cv-rec .dot"), ct = $("#contact"), cb = $(".ct-b i");
  function box(e, size) { var r = e.getBoundingClientRect(), s = size || Math.max(r.width, r.height); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: s, h: s, r: s / 2 }; }
  function panel() {      // the project card the visitor is looking at
    var P = A.all(".wk-p"), b = P[0], m = 1e9; if (!A.small()) return $(".wk-p.on") || b;
    P.forEach(function (p) { var r = p.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - innerHeight / 2); if (d < m) { m = d; b = p; } }); return b;
  }
  function here() { var p = panel(); if (!p.classList.contains("here")) A.all(".wk-p").forEach(function (q) { q.classList.toggle("here", q === p); }); return p; }
  var N = [
    { on: hero, at: function () { return box(hero); } },
    { on: wd, at: function () { return box(wd); } },
    { at: function () { var h = A.stage(); return { x: innerWidth / 2, y: A.hd() + h / 2, w: innerWidth, h: h, r: 0 }; } },
    { on: work, at: function () { var p = here(), s = A.small() ? p.querySelector(".wk-th [aria-pressed=true]") : null;
      if (s) return box(s, 18); var r = p.querySelector(".wk-head").getBoundingClientRect(); return { x: r.left + 1, y: r.top + 13, w: 26, h: 26, r: 13 }; } },
    { on: sd, at: function () { return box(sd, 40); } },
    { on: crop, frame: true, at: function () { var r = crop.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, r: 14 }; } },
    { on: ph, at: function () { var r = ph.getBoundingClientRect(); return { x: r.left + 1.5, y: r.top + 1.5, w: 27, h: 27, r: 13.5 }; } },
    { on: board, at: function () { return box(board._hold && lo ? lo : rec); } },
    { on: cb, at: function () { return box(cb, 66); } }];
  function land() { var r = card.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, r: 14 }; }
  var L = [], q = 0, d = -1, raf = 0, until = 0, last = 0, px = 0, py = 0, holder = -9;
  function measure() {      // where, in page pixels, each flight begins and ends
    var hd = A.hd(), H = innerHeight, t = function (e) { return A.top(e) - hd; }, w0 = t(wy), room = wy.offsetHeight - wy.firstElementChild.offsetHeight, end = function (s, p) { return p && p.on ? t(p.box) + p.px : t(s) + 0.12 * H; };
    var P = A.pins, max = de.scrollHeight - innerHeight;
    L = [[0.03 * H, w0], [w0 + room * 0.7, w0 + room * 0.95], [w0 + room, t(work)], [Math.max(t(work) + 60, t(sv) - 0.72 * H), t(sv)], [end(pf, P[0]), t(pf)], [end(pf, P[1]), t(pr)], [end(pr, P[2]) + 0.05 * H, t(ab)], [t(ct) - 0.72 * H, Math.min(Math.max(t(ct), A.top(cb) + 44 - 0.72 * H), max)]];
    L.forEach(function (l, i) { l[1] -= 6; if (i && l[0] < L[i - 1][1]) l[0] = L[i - 1][1]; if (l[1] < l[0] + 40) l[1] = l[0] + 40; });
  }
  function mix(a, b, p) { return a + (b - a) * p; }
  function hold(k) {
    if (k === holder) return; holder = k;
    N.forEach(function (n, i) { if (n.on) n.on.classList.toggle("dot-on", i === k); });
    if (k === 7 && board._hold) setTimeout(function () { if (holder === 7) board._go(); }, 450);      // the dot is home in the logo: now the board may start
  }
  function draw() {
    raf = 0; var now = performance.now(), y = scrollY, live = now < until, i, g = 1 - Math.exp(-Math.min(400, Math.max(8, now - (last || now - 16))) / 56);      // by time, not by frame: a slow phone keeps up
    last = now;
    A.pins.forEach(function (o) {
      if (!o.on) return; var w = o.want(); if (o.p === w) return;
      if (o.p < 0) o.p = w; else { o.p += (w - o.p) * g; if (Math.abs(w - o.p) < 0.0012) o.p = w; else live = true; } o.fn(o.p);
    });
    q = 0; for (i = 0; i < L.length; i++) q += A.clamp((y - L[i][0]) / (L[i][1] - L[i][0]), 0, 1);
    if (d < 0) d = q; if (q - d > 1.3) d = q - 1; if (d - q > 1.3) d = q + 1;
    d += (q - d) * g; if (Math.abs(q - d) < 0.003) d = q; else live = true;
    var k = Math.min(N.length - 2, Math.floor(d)), f = d - k; if (f >= 1) { k++; f = 0; }
    if (q > 0.3 && !win.src) win.src = IRIS;
    var full = f === 0 && k === 2, rest = f === 0 && !full;
    hold(rest ? k : -1); if (rest && k === 3) here();
    card.classList.toggle("wait", d > 1 && d < 2.86);
    crop.style.opacity = A.clamp(1 - (Math.abs(d - 5) - 0.02) / 0.1, 0, 1).toFixed(2);
    if (rest) { el.style.visibility = "hidden"; px = 0; }
    else {
      var a = N[k].at(), b = full ? a : k === 2 ? land() : N[k + 1].at(), e = A.ez(f), x = mix(a.x, b.x, e), Y = mix(a.y, b.y, e), w = mix(a.w, b.w, e), h = mix(a.h, b.h, e), r = mix(a.r, b.r, e), pic = 0, fill = 1, op = 1, s;
      if (k === 1) {                                   // a circle first, then it meets the edges of the screen
        var D = a.w * Math.pow(Math.max(b.w, b.h) / a.w, Math.pow(f, 0.85)), c = A.ez((f - 0.3) / 0.65); w = Math.min(D, b.w); h = Math.min(D, b.h); r = Math.min(w, h) / 2 * (1 - A.clamp((f - 0.8) / 0.2, 0, 1)); x = mix(a.x, b.x, c); Y = mix(a.y, b.y, c); pic = A.clamp((f - 0.3) / 0.25, 0, 1);
      } else if (k === 2) { pic = 1; op = A.clamp((1 - f) / 0.1, 0, 1); }
      else if (k === 4) { s = A.ez((f - 0.3) / 0.7); w = mix(a.w, b.w, s); h = mix(a.h, b.h, s); r = mix(a.r, b.r, s); fill = 1 - A.clamp((f - 0.82) / 0.16, 0, 1); }
      else if (k === 5) { s = A.ez(f / 0.4); w = mix(a.w, b.w, s); h = mix(a.h, b.h, s); r = Math.min(mix(a.r, Math.min(w, h) / 2, s), Math.min(w, h) / 2); fill = A.clamp(f / 0.22, 0, 1); }
      var vx = px ? x - px : 0, vy = px ? Y - py : 0, v = Math.sqrt(vx * vx + vy * vy), st = Math.max(w, h) < 110 ? Math.min(0.42, v / 80) : 0; px = x; py = Y;
      el.style.visibility = "visible"; el.style.opacity = op; el.style.zIndex = k === 6 && f > 0.1 && f < 0.72 ? 2 : 40;      // on the way down it passes behind the numbers
      el.style.width = w.toFixed(1) + "px"; el.style.height = h.toFixed(1) + "px"; el.style.borderRadius = r.toFixed(1) + "px";
      el.style.transform = "translate(" + (x - w / 2).toFixed(1) + "px," + (Y - h / 2).toFixed(1) + "px)" + (st > 0.01 ? " rotate(" + Math.atan2(vy, vx).toFixed(3) + "rad) scale(" + (1 + st).toFixed(3) + "," + (1 - st * 0.55).toFixed(3) + ")" : "");
      win.style.opacity = pic; body.style.opacity = fill; el.classList.toggle("edge", fill < 1); live = live || st > 0.01;
    }
    if (live) kick(); else last = 0;
  }
  function kick() { if (!raf) raf = requestAnimationFrame(draw); }
  function more() { until = performance.now() + 700; kick(); }
  var vw = innerWidth, vh = innerHeight;
  function resize(e) { if (e && e.type === "resize" && innerWidth === vw && Math.abs(innerHeight - vh) < 130 && A.small()) return; vw = innerWidth; vh = innerHeight; A.pins.forEach(function (o) { o.size(); }); measure(); more(); }
  addEventListener("scroll", kick, { passive: true }); addEventListener("resize", resize); addEventListener("load", resize);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
  if ("ResizeObserver" in window) new ResizeObserver(function () {      // a scene measured before its fonts or styles were ready gets another chance, while it is still below the visitor
    if (A.pins.some(function (o) { return !o.on && o.box.firstElementChild.offsetHeight <= A.stage() + 2 && o.box.getBoundingClientRect().top > innerHeight; })) resize(); else { measure(); more(); }
  }).observe($("main"));
  ["pointermove", "click", "keyup"].forEach(function (n) { addEventListener(n, function () { if (holder < 0) more(); }, { passive: true }); });
  A.dot = function () { return { q: q, d: d, holder: holder, ranges: L }; };      // used by tests
  measure(); draw();
})();
