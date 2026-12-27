"use strict";
/* A project from the inside. One dot: on a computer it is the playhead, on a phone it runs down the side.
   The scroll moves it from coverage to coverage; when it arrives, the picture and the room open out of it. */
(function () {
  var A = ASKON, data = document.getElementById("projects-data"); if (!data) return;
  var P = JSON.parse(data.textContent), n = P.length, cur = 0, si = 0, de = document.documentElement;
  var $ = function (id) { return document.getElementById(id); };
  var main = $("main"), stg = $("stg"), mon = $("monitor"), still = $("still"), iris = $("mon-iris"), irisIm = iris.firstChild, amb = $("amb"), ambIm = amb.firstElementChild, ambIn = $("amb-in"), ambInIm = ambIn.firstChild,
    slate = $("slate"), strip = $("strip"), tl = $("tl2"), ruler = $("ruler"), tracks = $("tracks"), head = $("head"), ball = head.querySelector("button"), side = $("side"), sball = side.querySelector("b"), video = mon.querySelector("video"),
    clips = A.all(".clip2[data-p]", tracks), rows = A.all(".track", tracks), scene = $("scn").textContent.split(" ")[1];
  stg.style.setProperty("--n", n);

  /* the staircase: each clip starts a little before the last one ends */
  var W = Math.min(30, 100 / n * 1.7), last = 100 - W - (n > 1 ? 0 : 20), step = n > 1 ? last / (n - 1) : 0;
  clips.forEach(function (c, i) { c.style.setProperty("--l", (i * step).toFixed(2) + "%"); c.style.setProperty("--w", W.toFixed(2) + "%"); });
  for (var d = 0; d < n; d++) { var s = document.createElement("i"); s.style.setProperty("--t", (n > 1 ? d / (n - 1) * 100 : 0) + "%"); side.insertBefore(s, sball); }

  function base(p) { return "/assets/work/" + p.slug + "/"; }
  function full(k, i) { return base(P[k]) + P[k].stills[i || 0] + ".webp"; }
  function thumb(k, i) { return base(P[k]) + P[k].stills[i || 0] + "-t.webp"; }
  var kept = {}; function load(src) { if (!kept[src]) { kept[src] = new Image(); kept[src].src = src; } return kept[src]; }
  function ready(src, fn) {      // the iris never opens on a picture that has not arrived; it waits a moment at most
    var im = load(src), go = 0; function once() { if (!go) { go = 1; fn(); } }
    if (im.complete) { once(); return; } im.onload = im.onerror = once; setTimeout(once, 900);
  }

  /* where the dot stands */
  var pos = null, posY = null;
  function atX(k) { var r = clips[k].getBoundingClientRect(), t = tracks.getBoundingClientRect(); return r.left - t.left + r.width / 2; }
  function atY(k) { return n > 1 ? k / (n - 1) * side.offsetHeight : 0; }
  function put(x, y, sq) {
    pos = x; posY = y; sq = sq || 0;
    head.style.transform = "translateX(" + x.toFixed(1) + "px)"; sball.style.transform = "translateY(" + y.toFixed(1) + "px) scale(" + (1 - sq * 0.4).toFixed(3) + "," + (1 + sq).toFixed(3) + ")";
    ball.style.setProperty("--sx", (1 + sq).toFixed(3)); ball.style.setProperty("--sy", (1 - sq * 0.45).toFixed(3));
  }
  function dotNow() { var r = (A.small() ? sball : ball).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }

  /* video */
  var seen = true, noMotion = de.classList.contains("still");
  if (video && noMotion) { video.removeAttribute("autoplay"); video.pause(); }
  function play() { if (video && !video.hidden && !noMotion && seen && si === 0) video.play().catch(function () {}); }
  function roll() {      // swap the moving shot under the still; the still leaves when the first frame is really playing
    var p = P[cur]; if (!video) return;
    if (!p.loop || noMotion) { video.pause(); mon.classList.add("show-still"); return; }
    if (video.getAttribute("src") !== base(p) + p.loop) { mon.classList.add("show-still"); video.src = base(p) + p.loop; }
    play();
  }
  if (video) {
    video.addEventListener("playing", function () { if (si === 0) mon.classList.remove("show-still"); });
    A.see(mon, function (on) { seen = on; if (on) play(); else video.pause(); });
    video.addEventListener("timeupdate", function () {
      if (si) return; var b = P[cur].tc.split(":").map(Number), f = ((b[0] * 60 + b[1]) * 60 + b[2]) * 25 + b[3] + Math.floor(video.currentTime * 25), z = function (v) { return (v < 10 ? "0" : "") + v; };
      $("tc-mon").textContent = z(Math.floor(f / 90000)) + ":" + z(Math.floor(f / 1500) % 60) + ":" + z(Math.floor(f / 25) % 60) + ":" + z(f % 25);
    });
  }

  /* a picture opens out of a point */
  var opening = 0, done = null;
  function circle(el, r, x, y) { el.style.clipPath = "circle(" + r.toFixed(1) + "px at " + x.toFixed(1) + "px " + y.toFixed(1) + "px)"; }
  function reach(b, x, y) { return Math.sqrt(Math.pow(Math.max(x, b.width - x), 2) + Math.pow(Math.max(y, b.height - y), 2)); }
  function shut() { if (done) { cancelAnimationFrame(opening); var f = done; done = null; f(); } }
  function open(src, room, pt, end) {
    shut(); irisIm.src = src; if (room) ambInIm.src = room;
    var m = mon.getBoundingClientRect(), g = stg.getBoundingClientRect(), x = pt.x - m.left, y = pt.y - m.top, R = reach(m, x, y), r0 = Math.max(0, Math.sqrt(Math.pow(Math.max(0, -x, x - m.width), 2) + Math.pow(Math.max(0, -y, y - m.height), 2))), gx = pt.x - g.left, gy = pt.y - g.top, G = reach(g, gx, gy), t0 = 0, T = 760;
    done = function () { still.src = src; mon.classList.add("show-still"); if (room) ambIm.src = room; iris.style.clipPath = ambIn.style.clipPath = ""; end(); };
    opening = requestAnimationFrame(function f(now) {
      if (!t0) t0 = now; var u = Math.min(1, (now - t0) / T), e = u < 0.4 ? 1.875 * u * u : 1 - Math.pow(1 - u, 2.4) * 2.386;
      circle(iris, r0 + (R - r0) * e, x, y); if (room) circle(ambIn, G * e, gx, gy);
      if (u < 1) opening = requestAnimationFrame(f); else shut();
    });
  }

  function frames(k) {
    strip.textContent = "";
    P[k].stills.forEach(function (s, i) {
      var b = document.createElement("button"), im = document.createElement("img"); b.type = "button"; b.setAttribute("aria-label", strip.getAttribute("data-shot") + " " + (i + 1)); b.setAttribute("aria-pressed", i ? "false" : "true"); if (!i) b.className = "on";
      im.src = thumb(k, i); im.alt = ""; im.width = 160; im.height = 90; b.appendChild(im); strip.appendChild(b);
    });
  }
  function shot(i, pt) {
    if (i === si || i < 0 || i >= P[cur].stills.length) return; si = i; var k = cur, bs = A.all("button", strip), r = bs[i].getBoundingClientRect(); A.press(bs, i); bs.forEach(function (b, q) { b.classList.toggle("on", q === i); });
    pt = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; if (video && i) video.pause();
    var src = full(k, i), end = function () { if (si === 0) roll(); };
    if (A.reduce) { still.src = src; mon.classList.add("show-still"); end(); return; }
    ready(src, function () { if (cur === k && si === i) open(src, null, pt, end); });
  }

  var fly = 0, words = 0;
  function write(k) {
    var p = P[k]; $("scn").textContent = "SC " + scene + " · TK " + p.take; $("s-loc").textContent = $("lower").textContent = p.line; $("s-date").textContent = p.date; $("s-note").textContent = p.note; $("tc-top").textContent = $("tc-mon").textContent = p.tc; still.alt = p.place;
    var yt = $("s-yt"); if (p.yt) { yt.href = p.yt; yt.hidden = false; } else { yt.hidden = true; yt.removeAttribute("href"); }
    if (!A.reduce) { slate.classList.remove("snap"); void slate.offsetWidth; slate.classList.add("snap"); }
  }
  function mark(k) { clips.forEach(function (c, i) { c.classList.toggle("on", i === k); c.classList.toggle("done", i < k); if (i === k) c.setAttribute("aria-current", "true"); else c.removeAttribute("aria-current"); }); rows.forEach(function (t, i) { t.classList.toggle("cur", i === k); }); }
  function show(k, still0) {
    if (k === cur || k < 0 || k >= n) return; var far = Math.abs(k - cur); cur = k; si = 0; load(full(k)); load(thumb(k)); if (k + 1 < n) { load(full(k + 1)); load(thumb(k + 1)); } if (k) load(full(k - 1));
    cancelAnimationFrame(fly); mark(k); frames(k); clearTimeout(words);
    var x0 = pos, y0 = posY, x1 = atX(k), y1 = atY(k), t0 = 0, T = still0 ? 120 : 380 + Math.min(4, far) * 60, end = roll;
    if (A.reduce) { put(x1, y1); write(k); still.src = full(k); ambIm.src = thumb(k); mon.classList.add("show-still"); end(); return; }
    words = setTimeout(function () { write(k); }, T * 0.45);
    ready(full(k), function () { setTimeout(function () { if (cur === k && si === 0) { open(full(k), thumb(k), dotNow(), end); } }, still0 ? 0 : Math.max(0, T * 0.8 - (performance.now() - born))); });
    var born = performance.now();
    if (still0) return;
    fly = requestAnimationFrame(function f(now) {
      if (!t0) t0 = now; var u = Math.min(1, (now - t0) / T), e = A.ez(u); put(x0 + (x1 - x0) * e, y0 + (y1 - y0) * e, u < 1 ? Math.sin(Math.PI * u) * Math.min(0.9, 0.35 + far * 0.15) : 0);
      if (u < 1) fly = requestAnimationFrame(f); else A.ring(A.small() ? sball : ball.firstChild);
    });
  }

  /* the scroll */
  var pin = A.pin(main, Math.max(1.6, n * 0.42), function (p) { if (drag === null) show(A.gentle(Math.round(p * (n - 1)))); }), drag = null;
  function go(k, held) { k = A.clamp(k, 0, n - 1); if (pin.on) pin.to(k / (n - 1), true); show(k, held); }      // the stage is still, so the page may jump under it
  var rested = 0; A.pace({ on: function () { return pin.on; }, i: function () { return cur; }, n: function () { return n; }, y: function (i) { return pin.start() + i / (n - 1) * pin.px; }, busy: function () { return performance.now() < rested; },
    go: function (i) { rested = performance.now() + 1000; go(i); }, need: function () { return 60; }, rest: function () { return 550; } });
  var tick = 0; function frame() { tick = 0; if (pin.on) { var w = pin.want(); if (w !== pin.p) { pin.p = w; pin.fn(w); } } }
  function kick() { if (!tick) tick = requestAnimationFrame(frame); }

  /* the slate must hold the longest note: measured once for every size */
  function fit() {
    var el = $("s-note"), was = el.textContent; stg.classList.remove("snug", "tight"); if (A.small()) return;
    function over() { return P.some(function (p) { el.textContent = p.note; return slate.scrollHeight > slate.clientHeight + 1; }); }
    if (over()) { stg.classList.add("snug"); if (over()) stg.classList.add("tight"); } el.textContent = was;
  }
  function size() { fit(); pin.size(); put(atX(cur), atY(cur)); var o = dotNow(); if (de.classList.contains("enter")) { de.style.setProperty("--ex", o.x + "px"); de.style.setProperty("--ey", o.y + "px"); } kick(); }
  var vw = innerWidth, vh = innerHeight;
  addEventListener("scroll", kick, { passive: true }); addEventListener("load", size);
  addEventListener("resize", function () { if (innerWidth === vw && Math.abs(innerHeight - vh) < 130 && A.small()) return; vw = innerWidth; vh = innerHeight; size(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);

  /* hands */
  strip.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) shot([].indexOf.call(strip.children, b)); });
  tracks.addEventListener("click", function (e) { var c = e.target.closest(".clip2[data-p]"), l = e.target.closest(".lab"); if (c) go(clips.indexOf(c)); else if (l) go(rows.indexOf(l.parentNode)); });
  function near(x) { var b = 0, m = 1e9; clips.forEach(function (c, i) { var q = Math.abs(atX(i) - x); if (q < m) { m = q; b = i; } }); return b; }
  function grab(el) {      // the playhead is dragged by hand, or called to a place on the ruler
    el.addEventListener("pointerdown", function (e) { if (e.button) return; cancelAnimationFrame(fly); drag = cur; el.setPointerCapture(e.pointerId); move(e); e.preventDefault(); });
    el.addEventListener("pointermove", function (e) { if (drag !== null) move(e); });
    ["pointerup", "pointercancel"].forEach(function (t) { el.addEventListener(t, function () {
      if (drag === null) return; drag = null; var a = pos, b = atX(cur), y = atY(cur), t0 = 0; if (pin.on) pin.to(cur / (n - 1), true); if (A.reduce) { put(b, y); return; }
      fly = requestAnimationFrame(function f(now) { if (!t0) t0 = now; var u = Math.min(1, (now - t0) / 420), e = 1 + Math.pow(2, -9 * u) * -Math.cos(u * 9); put(u < 1 ? a + (b - a) * e : b, y); if (u < 1) fly = requestAnimationFrame(f); });
    }); });
  }
  function move(e) { var t = tracks.getBoundingClientRect(), x = A.clamp(e.clientX - t.left, atX(0), atX(n - 1)); put(x, posY); var k = near(x); if (k !== cur) show(k, true); }
  grab(ball); grab(ruler);
  A.swipe(mon, function (d) { go(cur + d); });
  document.addEventListener("keydown", function (e) {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey || (pin.on && scrollY > pin.start() + pin.px + 40)) return;
    var k = e.key.toLowerCase(), f = A.rtl ? "arrowleft" : "arrowright", b = A.rtl ? "arrowright" : "arrowleft";
    if ((k === "l" || k === "arrowdown") && cur < n - 1) { e.preventDefault(); go(cur + 1); }
    else if ((k === "j" || k === "arrowup") && cur > 0) { e.preventDefault(); go(cur - 1); }
    else if (k === f) { e.preventDefault(); shot(si + 1); }
    else if (k === b) { e.preventDefault(); shot(si - 1); }
    else if (k === "k" && video && si === 0) { e.preventDefault(); if (video.paused) video.play(); else video.pause(); }
  });

  /* the next project: the dot fills the screen, and that page opens under it */
  var nx = $("nx");
  A.see(nx, function (on) { if (on) { nx.classList.add("in"); A.src(nx.querySelector("img")); } }, { threshold: 0.15 });
  nx.querySelector("h2 a").addEventListener("click", function (e) {
    if (A.reduce || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); var url = this.href, r = nx.querySelector(".nx-dot").getBoundingClientRect(), c = document.createElement("div");
    c.className = "pm-fill"; c.style.setProperty("--x", r.left + r.width / 2 + "px"); c.style.setProperty("--y", r.top + r.height / 2 + "px"); document.body.appendChild(c); try { sessionStorage.setItem("askon-dot", "1"); } catch (x) {}
    setTimeout(function () { location.href = url; }, 480);
  });
  addEventListener("pageshow", function (e) { if (e.persisted) { A.all(".pm-fill").forEach(function (c) { c.remove(); }); try { sessionStorage.removeItem("askon-dot"); } catch (x) {} } });

  mark(0); size(); main.classList.add("ready"); if (n > 1) { load(full(1)); load(thumb(1)); }
})();
