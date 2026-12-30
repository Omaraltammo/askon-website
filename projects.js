"use strict";
/* Projects: one camera, from the Earth to Syria to a governorate, and a bar that follows it.
   Everything on the map is drawn on one canvas from map-data.js (tools/map/gen.js); the bar is plain HTML from build.py.
   Places: 0 = the Earth, 1 = Syria, 2.. = the governorates with work, north to south. One push of the scroll = one place. */
(function () {
  var A = ASKON, M = window.ASKON_MAP, stage = document.getElementById("mp"); if (!stage || !M) return;
  var $ = function (i) { return document.getElementById(i); }, main = $("main"), cv = $("mp-c"), sk = $("mp-s"), g2 = cv.getContext("2d"), pb = $("pb"), dot = $("mp-dot"), lab = $("mp-l"), de = document.documentElement, at = $("pb-at"),
    D = JSON.parse($("mp-data").textContent), N = D.length + 2, rows = A.all(".pb-1 li"), ticks = A.all(".pb-s button"), secs = A.all(".pb-g"), crumbs = A.all(".pb-n button"), eLab = $("mp-e");
  var INK = "#211029", FU = "#AD2074", PA = "#F7F4F5", EMPTY = "#3a2446", G = {}, ids = Object.keys(M.g), idx = {};
  D.forEach(function (d, i) { idx[d.g] = i; d.c.forEach(function (c) { c.xy = M.p[c.s][c.p].slice(1); }); });
  ids.forEach(function (k) { var b = M.g[k].b; G[k] = { p: new Path2D(M.g[k].d), b: b, m: [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], n: M.g[k].n, tw: [], lift: 0, dim: 0, w: k in idx }; });

  var DL = new Path2D(M.d), RV = new Path2D(M.r), LK = new Path2D(M.l), NB = new Path2D(M.nb); M.t.forEach(function (t) { if (G[t[0]]) G[t[0]].tw.push({ xy: [t[1], t[2]], n: A.rtl ? t[3] : t[4] }); });

  /* pictures: the small ones for the whole map, the full one when we are inside */
  var pics = {}; function pic(n, big) { var s = "/assets/map/" + n + (big ? "" : "-s") + ".webp", p = pics[s]; if (!p) { p = pics[s] = new Image(); p.onload = function () { p.ok = 1; wake(); }; p.src = s; } return p; }

  /* geography: the map is Mercator, the globe is seen from far away; both share one centre (f) and one scale (k = pixels for one map unit) */
  var R0 = Math.PI / 180, my = function (la) { return Math.log(Math.tan(Math.PI / 4 + la * R0 / 2)); }, y0 = my(M.c[1]);
  function toMap(lo, la) { return [500 + M.km * (lo - M.c[0]) * R0, 440 - M.km * (my(la) - y0)]; }
  function toGeo(x, y) { return [M.c[0] + (x - 500) / M.km / R0, (2 * Math.atan(Math.exp(y0 + (440 - y) / M.km)) - Math.PI / 2) / R0]; }
  var R_1 = 1;
  function rings(list) { return list.map(function (r) { var o = new Float32Array(r.length * 1.5), x = 0, y = 0; for (var i = 0, j = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; var la = y / 10 * R0; o[j++] = x / 10 * R0; o[j++] = Math.sin(la); o[j++] = Math.cos(la); } return o; }); }
  var world = rings(M.w), syr = rings(M.s), FAR = toMap(30, 21);

  /* state */
  var cur = 1, c = 0, hot = -1, last = 0, W = 0, H = 0, dpr = 1, area, room, small = false, tickAt = [], home = { x: 0, y: 0 }, cam = { k: 1, x: 500, y: 440 }, fly = null, inn = 0, thr = 0, spin = 0, tilt = 0, sway = 0, idle = 0, free = 0, vlo = 0, vla = 0, turn = null, land0 = -1, mouse = { x: 0, y: 0, vx: 0, vy: 0, on: false }, par = [0, 0], held = null, touch2 = null, raf = 0, then = 0, seen = true;
  var media = null, was = null, mix = 1, vid = null, vt = 0, pins = [], towns = [], ball = null;
  function lv() { return cur < 2 ? cur : 2; }
  function gov() { return cur - 2; }

  /* camera */
  function fit(b, a, m) { var k = Math.min(a.w * m / (b[2] - b[0]), a.h * m / (b[3] - b[1])); return { k: k, x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2 }; }
  function aim(i) {
    if (i === 0) return { k: Math.min(area.w, area.h) * (small ? 0.45 : 0.4) * Math.cos(21 * R0) / M.km, x: FAR[0], y: FAR[1] };
    if (i === 1) return fit([30, 14, 970, 866], area, small ? 0.95 : 0.84);
    var t = fit(G[D[i - 2].g].b, area, small ? 0.8 : 0.68); t.k = Math.min(t.k, small ? 3 : 5.2); return t;
  }
  function goCam(i) {
    var a = { k: cam.k, x: cam.x, y: cam.y }, b = aim(i); if (A.reduce) { cam = b; fly = null; return; }
    var far = Math.abs(Math.log(b.k / a.k)), d = Math.sqrt(Math.pow(b.x - a.x, 2) + Math.pow(b.y - a.y, 2)), dip = 0;
    if (far < 1.2 && d > 20) dip = Math.max(0, Math.log(Math.min(a.k, b.k) / Math.min(Math.min(a.k, b.k), area.w / (d * 1.7 + 220))));
    fly = { a: a, b: b, dip: dip, zoom: far >= 1.2, t: 0, T: Math.min(1900, 820 + far * 300 + dip * 330) };
  }
  function moveCam(dt) {
    if (!fly) return; fly.t += dt; var u = A.clamp(fly.t / fly.T, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, a = fly.a, b = fly.b, k = Math.exp(Math.log(a.k) + (Math.log(b.k) - Math.log(a.k)) * e - fly.dip * Math.sin(Math.PI * e)), q = fly.zoom ? (1 / a.k - 1 / k) / (1 / a.k - 1 / b.k) : e;
    cam = { k: k, x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q }; if (u >= 1) { cam = b; fly = null; landed(); }
  }
  function px(x, y) { return [area.x + area.w / 2 + (x - cam.x) * cam.k, area.y + area.h / 2 + (y - cam.y) * cam.k]; }
  function st(x, a, b) { return A.ez((x - a) / (b - a)); }

  /* the globe */
  var view = {};
  function sphere(lo, s, co) { var dl = lo - view.lo, cd = co * Math.cos(dl), z = view.s * s + view.c * cd, x = co * Math.sin(dl), y = view.c * s - view.s * cd; if (z < 0) { var h = Math.sqrt(x * x + y * y) || 1; x /= h; y /= h; } view.z = z; return [view.x + x * view.r, view.y - y * view.r]; }
  function shapes(list) {
    g2.beginPath(); for (var i = 0; i < list.length; i++) { var o = list[i], vis = false, P = []; for (var j = 0; j < o.length; j += 3) { var p = sphere(o[j], o[j + 1], o[j + 2]); if (view.z > 0) vis = true; P.push(p); } if (!vis) continue; for (j = 0; j < P.length; j++) { if (j) g2.lineTo(P[j][0], P[j][1]); else g2.moveTo(P[j][0], P[j][1]); } g2.closePath(); }
  }
  function look() {
    var f = toGeo(cam.x, cam.y), e = A.ez(free); view.lo = (f[0] - (spin + sway) * e) * R0; view.la = A.clamp(f[1] + tilt * e, -80, 82) * R0; view.s = Math.sin(view.la); view.c = Math.cos(view.la); view.r = cam.k * M.km / Math.cos(f[1] * R0); view.x = area.x + area.w / 2; view.y = area.y + area.h / 2;
  }
  var space = null, spaceOn = 1, slow = 0, frames = 0;
  if (!de.classList.contains("lite")) try { space = ASKON.space ? ASKON.space(sk, M) : null; } catch (e) { space = null; }
  if (space) sk.addEventListener("webglcontextlost", function (e) { e.preventDefault(); space = null; sk.style.opacity = 0; wake(); });
  /* without 3D the stars are still ours: small dots and triangles */
  var stars2 = []; (function () { var s = 7; function r() { s = (s * 9301 + 49297) % 233280; return s / 233280; } for (var i = 0; i < 150; i++) stars2.push([r(), r(), 0.5 + r() * r() * 2.4, r(), r() * 6]); })();
  function sky2(a, now) { g2.save(); stars2.forEach(function (s) { var x = ((s[0] * W + (spin + sway) * s[2] * 2) % W + W) % W, y = s[1] * H, k = 0.55 + 0.45 * Math.sin(now / 900 * s[3] + s[4]); g2.globalAlpha = a * k; g2.fillStyle = s[3] > 0.92 ? "#E7C173" : s[3] > 0.84 ? "#d9408f" : PA; g2.beginPath(); if (s[3] > 0.8) { var q = s[2] + 2.4; g2.moveTo(x, y - q); g2.lineTo(x + q * 0.92, y + q * 0.62); g2.lineTo(x - q * 0.92, y + q * 0.62); } else g2.arc(x, y, s[2] * 0.7, 0, 7); g2.fill(); }); g2.restore(); }
  /* the drawn globe: borders and names over the lit Earth, and the whole of it while the camera flies in (or where 3D is not available) */
  function globe(alpha, solid) {
    var r = view.r, x = view.x, y = view.y, gr; g2.save();
    if (solid > 0.01) {
      g2.globalAlpha = alpha * solid; if (!space) { gr = g2.createRadialGradient(x, y, r * 0.96, x, y, r * 1.16); gr.addColorStop(0, "rgba(96,110,255,.55)"); gr.addColorStop(1, "rgba(96,110,255,0)"); g2.beginPath(); g2.arc(x, y, r * 1.16, 0, 7); g2.fillStyle = gr; g2.fill(); }
      gr = g2.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x - r * 0.35, y - r * 0.4, r * 1.6); gr.addColorStop(0, "#1b2a5c"); gr.addColorStop(0.55, "#0e1638"); gr.addColorStop(1, "#04050f"); g2.beginPath(); g2.arc(x, y, r, 0, 7); g2.fillStyle = gr; g2.fill();
      shapes(world); g2.fillStyle = "#5b4b70"; g2.fill();
      if (r < 3000) { gr = g2.createRadialGradient(x - r * 0.35, y - r * 0.42, r * 0.5, x - r * 0.35, y - r * 0.42, r * 1.6); gr.addColorStop(0, "rgba(4,5,15,0)"); gr.addColorStop(1, "rgba(4,5,15,.85)"); g2.beginPath(); g2.arc(x, y, r, 0, 7); g2.fillStyle = gr; g2.fill(); }
    }
    g2.globalAlpha = alpha; shapes(world); g2.strokeStyle = "rgba(247,244,245,.26)"; g2.lineWidth = 0.8; g2.stroke();
    if (over && free > 0.5) { shapes(world.filter(function (_, i) { return M.wi[i] === over; })); g2.fillStyle = "rgba(247,244,245,.26)"; g2.fill(); g2.strokeStyle = PA; g2.lineWidth = 1.4; g2.stroke(); }
    shapes(syr); g2.fillStyle = FU; g2.fill(); g2.strokeStyle = PA; g2.lineWidth = 1.2; g2.stroke(); g2.restore();
  }
  /* every country's name, the largest first; when two would touch, the smaller one waits until the globe is turned or brought closer */
  var lang = A.rtl ? 4 : 5, NM = M.nm.map(function (n) { return { id: n[0], lo: n[1] * R0, s: Math.sin(n[2] * R0), c: Math.cos(n[2] * R0), at: n, t: n[lang], rank: n[3], a: 0, w: 0, f: 0 }; }), over = 0;
  function countries(alpha, dt) {
    if (alpha < 0.02) return false; var took = [], busy = false, z = view.r / R_1, base = small ? 10.5 : 11.5, face = getComputedStyle(document.body).fontFamily; g2.save(); g2.textAlign = "center"; g2.textBaseline = "middle"; g2.lineJoin = "round"; if (ball) took.push([ball.x - 16, ball.y - 16, ball.x + 26 + eLab.offsetWidth, ball.y + 18]);
    NM.forEach(function (n) {
      var p = sphere(n.lo, n.s, n.c), z0 = view.z, big = n.rank <= 20 ? 2.5 : n.rank <= 30 ? 1.2 : 0, f = Math.min(17, (base + big) * (1 + (z - 1) * 0.16)), hit = n.id && n.id === over; if (Math.abs(f - n.f) > 0.2) { n.f = f; g2.font = (big ? 700 : 500) + " " + f.toFixed(1) + "px " + face; n.w = g2.measureText(n.t).width; }
      var edge = st(z0, 0.16, 0.42), w = n.w / 2 * (0.55 + 0.45 * z0) + 3, h = f * 0.62, b = [p[0] - w, p[1] - h, p[0] + w, p[1] + h], ok = edge > 0.02 && p[0] > 0 && p[0] < W && (hit || !took.some(function (q) { return b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]; })); if (ok) took.push(b);
      var a = near(n.a, ok ? edge : 0, dt, 130); if (a !== n.a) busy = true; n.a = a; if (a < 0.03) return; g2.globalAlpha = alpha * a * (hit ? 1 : 0.92); g2.font = (big || hit ? 700 : 500) + " " + n.f.toFixed(1) + "px " + face; g2.strokeStyle = "rgba(4,5,14,.78)"; g2.lineWidth = 3.2; g2.fillStyle = hit ? "#fff" : "#ece7f2"; g2.strokeText(n.t, p[0], p[1]); g2.fillText(n.t, p[0], p[1]);
    }); g2.restore(); return busy;
  }
  /* which country is under the pointer */
  function geoAt(x, y) { var a = (x - view.x) / view.r, b = (view.y - y) / view.r, d = a * a + b * b; if (d > 1) return null; var z = Math.sqrt(1 - d), s = view.c * b + view.s * z, q = view.c * z - view.s * b; return [view.lo + Math.atan2(a, q), Math.asin(A.clamp(s, -1, 1))]; }
  function countryAt(x, y) {
    var g = geoAt(x, y); if (!g) return -1; var lo = (g[0] / R0 + 540) % 360 - 180, la = g[1] / R0, r = 0; function inside(list, i) { var o = list[i], h = false, n = o.length / 3; for (var a = 0, b = n - 1; a < n; b = a++) { var x1 = o[a * 3] / R0, y1 = Math.asin(o[a * 3 + 1]) / R0, x2 = o[b * 3] / R0, y2 = Math.asin(o[b * 3 + 1]) / R0; if ((y1 > la) !== (y2 > la) && lo < (x2 - x1) * (la - y1) / (y2 - y1) + x1) h = !h; } return h; }
    for (var i = 0; i < syr.length; i++) if (inside(syr, i)) return 760; for (i = 0; i < world.length; i++) if (inside(world, i)) { r = M.wi[i]; break; } return r;
  }

  /* Syria */
  function cover(im, b) { var iw = im.videoWidth || im.naturalWidth, ih = im.videoHeight || im.naturalHeight, bw = b[2] - b[0] + 4, bh = b[3] - b[1] + 4, s = Math.max(bw / iw, bh / ih); g2.drawImage(im, b[0] - 2 + (bw - iw * s) / 2, b[1] - 2 + (bh - ih * s) / 2, iw * s, ih * s); }
  function usable(m) { return m && (m.ok || m.readyState > 1); }
  function one(k, n) {
    var g = G[k], up = g.lift, z = 1 + up * 0.16 * (1 - inn), e = 1 / cam.k; g2.save();
    if (up > 0.01) { g2.translate(g.m[0], g.m[1]); g2.scale(z, z); g2.translate(-g.m[0], -g.m[1] - up * 12 * e * (1 - inn)); e /= z; g2.save(); g2.globalAlpha *= up; g2.translate(0, 14 * e); g2.fillStyle = "#5a1644"; g2.fill(g.p); g2.restore(); }
    g2.fillStyle = EMPTY; g2.fill(g.p);
    if (g.w) {
      g2.save(); g2.clip(g.p); var base = pic(D[idx[k]].c[0].i), mine = idx[k] === last && (lv() === 2 || inn > 0.02);
      if (usable(base)) cover(base, g.b); if (mine) { if (usable(was) && mix < 1) cover(was, g.b); if (usable(media)) { g2.globalAlpha *= mix; cover(media, g.b); g2.globalAlpha = n; } }
      g2.restore(); var sh = 0.36 * (1 - up) + 0.12 * up * (1 - inn) + 0.1 * inn * up + g.dim * 0.62; g2.globalAlpha = n * Math.min(0.9, sh); g2.fillStyle = INK; g2.fill(g.p); g2.globalAlpha = n;
    } else if (g.dim > 0.01) { g2.globalAlpha = n * g.dim * 0.6; g2.fillStyle = INK; g2.fill(g.p); g2.globalAlpha = n; }
    g2.lineJoin = "round"; g2.strokeStyle = g.w ? PA : "#8d7a98"; g2.globalAlpha = n * (g.w ? 1 - up : 1) * (1 - g.dim * 0.65); g2.lineWidth = (g.w ? 1.6 : 1) * e; g2.stroke(g.p);
    if (up > 0.01) { g2.globalAlpha = n * up; g2.strokeStyle = FU; g2.lineWidth = (3 + 2 * inn) * e; g2.stroke(g.p); }
    g2.restore();
  }
  function detail(n, inside) {      // districts, lakes and rivers
    var e = 1 / cam.k; g2.lineJoin = g2.lineCap = "round"; g2.globalAlpha = n * (inside ? 0.5 : 0.3); g2.strokeStyle = PA; g2.lineWidth = (inside ? 1.2 : 0.8) * e; g2.stroke(DL);
    g2.globalAlpha = n * (inside ? 0.9 : 0.75); g2.strokeStyle = g2.fillStyle = "#8f88d8"; g2.lineWidth = (inside ? 3 : 1.7) * e; g2.stroke(RV); g2.fill(LK); g2.globalAlpha = n;
  }
  function land(alpha) {
    var o = px(0, 0); g2.save(); g2.globalAlpha = alpha; g2.fillStyle = "#1a0d22"; g2.fillRect(0, 0, W, H); g2.translate(o[0], o[1]); g2.scale(cam.k, cam.k);
    g2.fillStyle = "#2b1a36"; g2.fill(NB); g2.strokeStyle = "#544062"; g2.lineWidth = 1 / cam.k; g2.lineJoin = "round"; g2.stroke(NB);
    g2.save(); g2.globalAlpha = alpha * 0.75; g2.strokeStyle = g2.fillStyle = "#5b5599"; g2.lineWidth = 1.5 / cam.k; g2.stroke(RV); g2.fill(LK); g2.restore();
    g2.save(); g2.translate(0, 11 / cam.k); g2.fillStyle = "#110817"; ids.forEach(function (k) { g2.fill(G[k].p); }); g2.restore();
    var top = ids.slice().sort(function (a, b) { return G[a].lift - G[b].lift; }), low = top.filter(function (k) { return G[k].lift < 0.01; }), up = top.filter(function (k) { return G[k].lift >= 0.01; }), dim = low.length ? G[low[0]].dim : 0;
    low.forEach(function (k) { one(k, alpha); }); g2.save(); g2.clip(every); detail(alpha * (1 - dim * 0.55), false); g2.restore();
    up.forEach(function (k) { one(k, alpha); if (inn > 0.5) { g2.save(); g2.clip(G[k].p); detail(alpha * (inn - 0.5) * 2 * G[k].lift, true); g2.restore(); } }); g2.restore();
  }
  var every = new Path2D(); ids.forEach(function (k) { every.addPath(G[k].p); });

  /* the thread between the bar and the place */
  function thread(a, b, t) {
    if (t < 0.02) return; var c1 = small ? [a.x, a.y - (a.y - b[1]) * 0.5] : [a.x + (b[0] - a.x) * 0.45, a.y], c2 = small ? [b[0], a.y - (a.y - b[1]) * 0.35] : [a.x + (b[0] - a.x) * 0.55, b[1]]; g2.beginPath(); g2.moveTo(a.x, a.y);
    for (var i = 1; i <= 36; i++) { var u = i / 36 * t, v = 1 - u; g2.lineTo(v * v * v * a.x + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * b[0], v * v * v * a.y + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * b[1]); }
    g2.strokeStyle = FU; g2.lineWidth = 3; g2.lineCap = "round"; g2.stroke();
    if (t > 0.97) { g2.beginPath(); g2.arc(b[0], b[1], 8, 0, 7); g2.fillStyle = FU; g2.fill(); g2.strokeStyle = PA; g2.lineWidth = 3; g2.stroke(); }
  }

  /* names on the map: each governorate carries its own in the middle; the neighbours, the sea and the river have theirs too */
  var names = A.all("span[data-g]", lab).map(function (e) { return { e: e, g: e.getAttribute("data-g") }; }), geo = A.all(".geo", lab).map(function (e) { return { e: e, xy: e.getAttribute("data-at").split(",").map(Number), sea: e.classList.contains("sea") }; });
  function sizes() { names.forEach(function (n) { var b = G[n.g].b, w = (b[2] - b[0]) * aim1.k; n.e.style.fontSize = (small ? A.clamp(w / 5.2, 10, 13) : A.clamp(w / 4.6, 12, 16)).toFixed(1) + "px"; });
    var took = []; function fits(e, xy, tight) { var w = e.offsetWidth / 2 - tight, h = e.offsetHeight / 2 - tight, x = xy[0] * aim1.k, y = xy[1] * aim1.k, b = [x - w, y - h, x + w, y + h], ok = !took.some(function (q) { return b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]; }); if (ok) took.push(b); return ok; }      // on a tiny map a name that would sit on another one waits
    names.slice().sort(function (a, b) { return (b.g in idx) - (a.g in idx) || G[b.g].b[2] - G[b.g].b[0] - G[a.g].b[2] + G[a.g].b[0]; }).forEach(function (n) { n.no = !fits(n.e, G[n.g].n, 3); n.w = n.e.offsetWidth / 2 + 8; }); geo.forEach(function (g) { g.no = !fits(g.e, g.xy, 1); });
  }
  function put(e, p, side, o) { if (o < 0.02) { if (e._o !== 0) { e.style.opacity = 0; e._o = 0; } return; } e._o = o; e.style.opacity = o.toFixed(2); e.style.transform = "translate(" + p[0].toFixed(1) + "px," + p[1].toFixed(1) + "px) translate(" + (side < 0 ? "-100%" : side > 0 ? "0" : "-50%") + ",-50%)"; }
  function words(map) {
    var z = st(cam.k / aim1.k, 0.62, 0.95), a = map * (1 - st(inn, 0, 0.35)) * z, L = lv(), here = st(inn, 0.7, 1) * (fly ? 0 : 1), x1 = area.x + area.w;
    names.forEach(function (n) { var t = G[n.g], i = idx[n.g], h = i === hot && L === 1, p = px(t.n[0], t.n[1]), o = n.no && !h ? 0 : a * (hot > -1 && !h && L === 1 ? 0.5 : 1); if (h) p[1] -= 12; if (here > 0 && !small && i !== gov() && p[0] > Math.max(area.x, n.w) && p[0] < Math.min(x1, W - n.w) && p[1] > 20 && p[1] < H - 20) o = here * 0.6; put(n.e, p, 0, o); });
    geo.forEach(function (g) { var p = px(g.xy[0], g.xy[1]); put(g.e, p, 0, a * (g.no || g.sea && p[0] < area.x + 40 ? 0 : 0.95)); });
    pins.forEach(function (p, i) { var q = px(p.xy[0], p.xy[1]), left = q[0] > area.x + area.w * 0.62 || q[0] + 24 + p.w > (small ? W : x1); if (left && q[0] - 24 - p.w < 0) left = false; q[0] += left ? -18 : 18; q[1] += p.dy; put(p.e, q, left ? -1 : 1, here); if (here > 0.02 && i !== c) { var o = px(p.xy[0], p.xy[1]); g2.beginPath(); g2.arc(o[0], o[1], 6, 0, 7); g2.fillStyle = INK; g2.globalAlpha = here; g2.fill(); g2.strokeStyle = PA; g2.lineWidth = 3; g2.stroke(); g2.globalAlpha = 1; } });
    towns.forEach(function (t) { var q = px(t.xy[0], t.xy[1]); put(t.e, [q[0], q[1] - 15], 0, here); if (here > 0.02) { g2.globalAlpha = here; g2.beginPath(); g2.arc(q[0], q[1], 3.2, 0, 7); g2.fillStyle = PA; g2.fill(); g2.strokeStyle = INK; g2.lineWidth = 1.5; g2.stroke(); g2.globalAlpha = 1; } });
  }

  /* where the dot wants to be */
  function rest() {
    if (lv() === 0 || (lv() === 1 && cam.k < aim1.k * 0.35)) { look(); var p = sphere(38.3 * R0, Math.sin(35 * R0), Math.cos(35 * R0)); return { x: p[0], y: p[1], back: view.z < 0.05 }; }
    if (lv() === 2) return tickAt[gov()]; return hot > -1 && !small ? tickAt[hot] : home;
  }

  /* one frame */
  var aim1 = { k: 1 };
  function near(a, b, dt, s) { return A.reduce || Math.abs(b - a) < 0.004 ? b : a + (b - a) * (1 - Math.exp(-dt / s)); }
  function draw(now) {
    raf = 0; var dt = Math.min(50, now - (then || now - 16)); then = now; var L = lv(), busy = !!fly; moveCam(dt);
    var i1 = near(inn, L === 2 ? 1 : 0, dt, 230); if (i1 !== inn) { inn = i1; busy = true; }
    ids.forEach(function (k) { var g = G[k], me = g.w && ((L === 1 && idx[k] === hot) || (L === 2 && idx[k] === gov())), l = me ? 1 : 0, d = me || L === 0 || (L === 1 && hot < 0) ? 0 : L === 2 ? 1 : 0.6, a = near(g.lift, l, dt, 110), b = near(g.dim, d, dt, 150); if (a !== g.lift || b !== g.dim) busy = true; g.lift = a; g.dim = b; });
    var f1 = near(free, L === 0 ? 1 : 0, dt, 260); if (f1 !== free) { free = f1; busy = true; } if (L !== 0 && free < 0.02) { spin = tilt = sway = 0; turn = null; }
    if (L === 0) {
      if (turn) { turn.t += dt; var tu = A.ez(Math.min(1, turn.t / 700)); spin = turn.a + (turn.b - turn.a) * tu; tilt = turn.c + (turn.d - turn.c) * tu; if (tu >= 1) turn = null; busy = true; }
      else if (!held && !A.reduce) { spin += vlo * dt; tilt = A.clamp(tilt + vla * dt, -95, 55); vlo *= Math.exp(-dt / 420); vla *= Math.exp(-dt / 420); idle += dt; var s0 = sway; sway = near(sway, Math.sin(now / 5200) * 6, dt, 900); if (idle > 14000 && !over) { spin = near(spin, Math.round(spin / 360) * 360, dt, 2600); tilt = near(tilt, 0, dt, 2600); } }
      if (!A.reduce) busy = busy || seen;
    } else if (!held && (Math.abs(vlo) > 0.02 || Math.abs(vla) > 0.02) && !fly) { cam.x -= vlo * dt / cam.k; cam.y -= vla * dt / cam.k; hold(); vlo *= Math.exp(-dt / 260); vla *= Math.exp(-dt / 260); busy = true; }
    var pa = L === 0 && !A.reduce && !small ? [near(par[0], mouse.on ? (0.5 - mouse.x / W) * 2 : 0, dt, 420), near(par[1], mouse.on ? (mouse.y / H - 0.5) * 2 : 0, dt, 420)] : par; par = pa; mouse.vx *= Math.exp(-dt / 90); mouse.vy *= Math.exp(-dt / 90);
    var m1 = A.reduce ? 1 : Math.min(1, mix + dt / 420); if (m1 !== mix) { mix = m1; busy = true; }
    g2.setTransform(dpr, 0, 0, dpr, 0, 0); g2.clearRect(0, 0, W, H); look();
    var rel = cam.k / aim1.k, ga = 1 - st(rel, 0.3, 0.72), ma = st(rel, 0.12, 0.34) * (1 - A.ez(free)), sa = space ? Math.max(A.ez(free) * 0.999, 1 - st(rel, 0.10, 0.24)) : 0; if (L !== 0 && rel > 0.24) sa = 0;
    if (space) { if (sa > 0.01) { if (sk._o !== sa) { sk.style.opacity = sa.toFixed(3); sk._o = sa; } space.draw(A.reduce ? 0 : dt, { x: view.x, y: view.y, r: view.r, lo: view.lo, la: view.la }, mouse, par, [spin * R0 * R_1 * 0.55, tilt * R0 * R_1 * 0.55], room.w, small, room.x); if (dt > 42 && !space.forced) slow++; if (++frames === 90) { if (slow > 45) { space.size(W, H, 0.75); } } else if (frames === 220 && slow > 130) { space = null; sk.style.opacity = 0; } } else if (sk._o !== 0) { sk.style.opacity = 0; sk._o = 0; } }
    if (!space && L === 0) sky2(A.ez(free) * ga, now);
    if (ga > 0.01) { globe(ga, space ? 1 - sa : 1); if (countries(st(ga, 0.8, 1) * (1 - st(rel, 0.2, 0.3)) * Math.max(A.ez(free), 0), dt)) busy = true; } if (ma > 0.01) land(ma);
    var tgt = rest(), wantT = 0, end = null; if (L === 1 && hot > -1 && !small) { wantT = 1; end = px.apply(null, G[D[hot].g].n); end[1] += 10; } else if (L === 2 && !fly) { wantT = 1; end = px.apply(null, D[gov()].c[c].xy); }
    if (!end) thr = 0; else { var t1 = near(thr, wantT, dt, 120); if (t1 > 0.985) t1 = 1; if (t1 !== thr) { thr = t1; busy = true; } }
    if (!ball) ball = { x: tgt.x, y: tgt.y }; var bx = near(ball.x, tgt.x, dt, 105), by = near(ball.y, tgt.y, dt, 105); if (Math.abs(tgt.x - bx) < 0.4 && Math.abs(tgt.y - by) < 0.4) { bx = tgt.x; by = tgt.y; } var vx = bx - ball.x, vy = by - ball.y, v = Math.sqrt(vx * vx + vy * vy); if (v > 0.01) busy = true;
    ball.x = bx; ball.y = by; var sq = A.reduce ? 0 : Math.min(0.45, v / 70); dot.style.transform = "translate(" + bx.toFixed(1) + "px," + by.toFixed(1) + "px)" + (sq > 0.02 ? " rotate(" + Math.atan2(vy, vx).toFixed(3) + "rad) scale(" + (1 + sq).toFixed(3) + "," + (1 - sq * 0.5).toFixed(3) + ")" : ""); dot.style.opacity = tgt.back ? 0 : "";
    if (end) thread(ball, end, thr); words(ma); var e = rest(); put(eLab, [e.x + 26, e.y], 1, L === 0 && !e.back ? st(ga, 0.8, 1) * A.ez(free) : 0);
    if (vid && !vid.paused && seen) busy = true; if (busy) wake(); else then = 0;
  }
  function wake() { if (!raf && W) raf = requestAnimationFrame(draw); }

  /* what plays inside the borders: the still first, then the shot itself when it really runs */
  function shoot() {
    var x = D[gov()].c[c], im = pic(x.i, true); clearTimeout(vt); if (vid) { vid.pause(); vid.removeAttribute("src"); vid.load(); vid = null; }
    was = usable(media) && !media.videoWidth ? media : null; media = im; mix = was ? 0 : 1; wake();
  }
  function landed() { if (lv() !== 2) return; clearTimeout(vt); if (!A.video || de.classList.contains("lite")) return; vt = setTimeout(roll, 350); }
  function roll() {
    var x = D[gov()] && D[gov()].c[c]; if (!x || !x.v || lv() !== 2) return; var v = document.createElement("video"); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.src = "/assets/work/" + x.s + "/" + x.v; vid = v;
    v.addEventListener("playing", function () { if (vid !== v || media === v) return; was = media; media = v; mix = 0; wake(); }); if (seen) v.play().catch(function () {});
  }

  /* moving between places */
  function mark() {
    var L = lv(); stage.setAttribute("data-lv", L); crumbs.forEach(function (b, i) { if (i === L) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); }); at.textContent = L === 2 ? ticks[gov()].textContent : "";
    secs.forEach(function (s, i) { s.classList.toggle("on", L === 2 && i === gov()); }); A.press(ticks, L === 2 ? gov() : -1);
  }
  function light(g) { if (g === hot) return; hot = g; if (!small && lv() === 1) thr = 0; rows.forEach(function (r, i) { r.classList.toggle("hot", i === g); }); names.forEach(function (n) { n.e.classList.toggle("hot", idx[n.g] === g); }); wake(); }
  function pick(k, quiet) {
    var g = gov(); if (g < 0) return; c = k; A.all("li", secs[g]).forEach(function (l, i) { l.classList.toggle("on", i === k); l.querySelector("button").setAttribute("aria-pressed", i === k ? "true" : "false"); });
    pins.forEach(function (p, i) { p.e.classList.toggle("on", i === k); }); shoot(); if (!quiet) { thr = 0; landed(); }
  }
  function show(i) {
    if (i === cur) return; light(-1); vlo = vla = 0; held = null; over = 0; cur = i; if (i > 1) last = gov(); if (vid) { vid.pause(); vid = null; } clearTimeout(vt); mark(); enter(); goCam(i); wake();
  }
  function enter() {
    if (lv() !== 2) return; pins.forEach(function (p) { p.e.remove(); }); var g = gov();
    pins = D[g].c.map(function (x) { var e = document.createElement("span"); e.className = "pin"; e.textContent = x.n; lab.appendChild(e); return { e: e, xy: x.xy, dy: 0, w: e.offsetWidth }; });
    var by = pins.slice().sort(function (a, b) { return a.xy[1] - b.xy[1]; }), k = aim(cur).k; for (var j = 1; j < by.length; j++) { var gap = (by[j].xy[1] - by[j - 1].xy[1]) * k + by[j].dy - by[j - 1].dy; if (gap < 36) by[j].dy += 36 - gap; } var mid = by.length > 1 ? by[by.length - 1].dy / 2 : 0; by.forEach(function (q) { q.dy -= mid; }); near2(g, k);      // names that would touch stand one under the other
    media = null; pick(0, true); [g + 1, g - 1].forEach(function (n) { if (D[n]) pic(D[n].c[0].i, true); });
  }
  /* the towns of the governorate we are in: only those with room for their name beside the places we filmed */
  function near2(g, k) {
    towns.forEach(function (t) { t.e.remove(); }); var taken = []; pins.forEach(function (p) { var x = p.xy[0] * k, y = p.xy[1] * k; taken.push([x - 12, y - 12, x + 12, y + 12]); taken.push([x - p.w - 26, y + p.dy - 17, x + p.w + 26, y + p.dy + 17]); });
    towns = []; G[D[g].g].tw.forEach(function (t) {
      if (pins.some(function (p) { return p.e.textContent === t.n; })) return; var e = document.createElement("span"); e.className = "tw"; e.textContent = t.n; lab.appendChild(e); var w = e.offsetWidth / 2 + 3, x = t.xy[0] * k, y = t.xy[1] * k, b = [x - w, y - 25, x + w, y + 5];
      if (taken.some(function (q) { return b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]; })) { e.remove(); return; } taken.push(b); towns.push({ e: e, xy: t.xy });
    });
  }
  function go(i, now) { i = A.clamp(i, 0, N - 1); if (pin.on) pin.to(i / (N - 1), true); show(i); }

  /* the scroll: the same pace as everywhere (main.js) */
  var pin = A.pin(main, Math.max(2, N * 0.42), function (p) { show(A.gentle(Math.round(p * (N - 1)))); }), still = 0;
  A.pace({ on: function () { return pin.on; }, i: function () { return cur; }, n: function () { return N; }, y: function (i) { return pin.start() + i / (N - 1) * pin.px; }, busy: function () { return performance.now() < still; },
    go: function (i) { still = performance.now() + (i < 2 || cur < 2 ? 1150 : 900); go(i); }, need: function () { return 60; }, rest: function () { return 450; } });
  var tick = 0; function frame() { tick = 0; if (pin.on) { var w = pin.want(); if (w !== pin.p) { pin.p = w; pin.fn(w); } } }
  function kick() { if (!tick) tick = requestAnimationFrame(frame); }

  /* hands */
  rows.forEach(function (r, i) { var b = r.firstChild; b.addEventListener("click", function () { go(i + 2); focusIn(); }); b.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") light(i); }); b.addEventListener("focus", function () { if (b.matches(":focus-visible")) light(i); }); b.addEventListener("blur", function () { light(-1); }); });
  rows[0].parentNode.addEventListener("pointerleave", function () { light(-1); });
  ticks.forEach(function (b, i) { b.addEventListener("click", function () { go(i + 2); }); });
  A.all("[data-s]", pb).forEach(function (b) { b.addEventListener("click", function () { go(+b.getAttribute("data-s")); }); });
  secs.forEach(function (s) { A.all("li>button", s).forEach(function (b, k) { b.addEventListener("click", function () { if (k !== c) pick(k); }); }); });
  var byKey = false; addEventListener("keydown", function () { byKey = true; }, true); addEventListener("pointerdown", function () { byKey = false; }, true);
  function focusIn() { if (byKey && ticks[gov()]) setTimeout(function () { if (lv() === 2) ticks[gov()].focus({ preventScroll: true }); }, 320); }      // keyboard users keep their place when the list turns into a governorate
  function under(e) {
    var r = cv.getBoundingClientRect(), o = px(0, 0), x = (e.clientX - r.left - o[0]) / cam.k, y = (e.clientY - r.top - o[1]) / cam.k; g2.save(); g2.setTransform(1, 0, 0, 1, 0, 0); var f = null; ids.forEach(function (k) { if (g2.isPointInPath(G[k].p, x, y)) f = k; }); g2.restore(); return f;
  }
  /* the mouse on the map: hold and move to turn the Earth or slide the map, pinch or + and - to come closer, double click to jump in */
  function hold() { var t = cur === 1 ? [30, 14, 970, 866] : G[D[gov()].g].b, mx = (t[2] - t[0]) * 0.5 + 40 / cam.k, my2 = (t[3] - t[1]) * 0.5 + 40 / cam.k, a = aim(cur); cam.x = A.clamp(cam.x, a.x - mx, a.x + mx); cam.y = A.clamp(cam.y, a.y - my2, a.y + my2); }
  function zoom(f, x, y) {
    if (fly) return; var a = aim(cur), lo = lv() === 0 ? 0.75 : lv() === 1 ? 0.7 : 0.55, hi = lv() === 0 ? 2.5 : 4, k = A.clamp(cam.k * f, a.k * lo, a.k * hi); if (lv() && x != null) { var u = (x - area.x - area.w / 2), v = (y - area.y - area.h / 2); cam.x += u / cam.k - u / k; cam.y += v / cam.k - v / k; } cam.k = k; idle = 0; if (lv()) hold(); if (lv() === 2 && pins.length) near2(gov(), cam.k); wake();
  }
  function glide(f) { var n = 0, s = Math.pow(f, 1 / 14); if (A.reduce) { zoom(f); return; } (function q() { zoom(s); if (++n < 14) requestAnimationFrame(q); })(); }
  function spot(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  stage.addEventListener("pointermove", function (e) { if (e.pointerType !== "mouse") return; var q = spot(e); if (mouse.on) { mouse.vx += (q.x - mouse.x) * 0.35; mouse.vy += (q.y - mouse.y) * 0.35; } mouse.x = q.x; mouse.y = q.y; mouse.on = true; });
  stage.addEventListener("pointerleave", function () { mouse.on = false; });
  cv.addEventListener("pointermove", function (e) {
    var q = spot(e), t = performance.now();
    if (held) {
      var dx = q.x - held.x, dy = q.y - held.y, dt = Math.max(8, t - held.t); if (!held.far && Math.abs(q.x - held.x0) + Math.abs(q.y - held.y0) < 6) return; held.far = true; cv.classList.add("held"); idle = 0; turn = null; over = 0;
      if (lv() === 0) { var g = 1 / view.r / R0; spin += dx * g; tilt = A.clamp(tilt + dy * g, -95, 55); vlo = vlo * 0.4 + dx * g / dt * 0.6; vla = vla * 0.4 + dy * g / dt * 0.6; } else if (!fly) { cam.x -= dx / cam.k; cam.y -= dy / cam.k; hold(); vlo = vlo * 0.4 + dx / dt * 0.6; vla = vla * 0.4 + dy / dt * 0.6; }
      held.x = q.x; held.y = q.y; held.t = t; wake(); return;
    }
    if (e.pointerType !== "mouse" || fly) return;
    if (lv() === 0) { var c0 = countryAt(q.x, q.y), v = c0 > 0 ? c0 : 0; cv.classList.toggle("hand", v === 760); if (v !== over) { over = v; idle = 0; wake(); } return; }
    var k = under(e), w = k && G[k].w && !(lv() === 2 && idx[k] === gov()); cv.classList.toggle("hand", !!w); if (lv() === 1) light(w ? idx[k] : -1);
  });
  cv.addEventListener("pointerleave", function () { if (held) return; if (over) { over = 0; wake(); } if (lv() === 1) light(-1); });
  cv.addEventListener("pointerdown", function (e) { if (e.button || (e.pointerType !== "mouse" && lv() !== 0) || touch2) return; var q = spot(e); held = { x: q.x, y: q.y, x0: q.x, y0: q.y, t: performance.now(), far: false }; vlo = vla = 0; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  ["pointerup", "pointercancel"].forEach(function (t) { cv.addEventListener(t, function (e) {
    cv.classList.remove("held"); var h = held; held = null; if (!h) return; if (h.far) { cv._h = Date.now(); if (performance.now() - h.t > 90) vlo = vla = 0; wake(); return; } if (t !== "pointerup" || lv() !== 0) return;
    var q = spot(e), c0 = countryAt(q.x, q.y); if (c0 === 760 || (ball && Math.abs(q.x - ball.x) + Math.abs(q.y - ball.y) < 30)) { cv._h = Date.now(); go(1); return; }
    if (c0 > 0) { var n = NM.filter(function (m) { return m.id === c0; })[0]; if (n) { var f = toGeo(cam.x, cam.y), d = ((f[0] - sway - spin - n.at[1]) % 360 + 540) % 360 - 180; turn = { a: spin, b: spin + d, c: tilt, d: A.clamp(n.at[2] - f[1], -95, 55), t: 0 }; idle = 0; over = c0; wake(); } }      // any country can be called to the front
    else if (space && c0 < 0) space.poke(q.x, q.y); if (A.reduce) wake();
  }); });
  cv.addEventListener("dblclick", function (e) { if (lv() === 0 || fly) return; glide(1.7); });
  stage.addEventListener("wheel", function (e) { if (!e.ctrlKey) return; e.preventDefault(); var q = spot(e); zoom(Math.exp(-e.deltaY * 0.012), q.x, q.y); }, { passive: false });      // a pinch on a trackpad arrives as ctrl + wheel
  cv.addEventListener("touchstart", function (e) { if (e.touches.length === 2) { held = null; touch2 = { d: gap2(e), k: 1 }; } }, { passive: true });
  cv.addEventListener("touchmove", function (e) { if (!touch2 || e.touches.length !== 2) return; if (e.cancelable) e.preventDefault(); var d = gap2(e), r = cv.getBoundingClientRect(); zoom(d / touch2.d, (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left, (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top); touch2.d = d; }, { passive: false });
  ["touchend", "touchcancel"].forEach(function (t) { cv.addEventListener(t, function () { touch2 = null; }, { passive: true }); });
  function gap2(e) { var a = e.touches[0], b = e.touches[1]; return Math.sqrt(Math.pow(a.clientX - b.clientX, 2) + Math.pow(a.clientY - b.clientY, 2)) || 1; }
  A.all(".mp-z button", stage).forEach(function (b) { b.addEventListener("click", function () { var z = b.getAttribute("data-z"); if (z === "0") { turn = lv() === 0 ? { a: spin, b: Math.round(spin / 360) * 360, c: tilt, d: 0, t: 0 } : null; goCam(cur); wake(); } else glide(z === "+" ? 1.5 : 1 / 1.5); }); });
  cv.addEventListener("click", function (e) { if (Date.now() - (cv._h || 0) < 80 || lv() === 0 || fly) return; var k = under(e); if (k && G[k].w) { if (!(lv() === 2 && idx[k] === gov())) go(idx[k] + 2); } });
  function opened(a, e) { A.leave(e, a.href, dot); }
  A.all(".pb-g li>a,.pb-0 ul a").forEach(function (a) { a.addEventListener("click", function (e) { opened(a, e); }); });
  dot.addEventListener("click", function (e) { A.ring(dot); if (lv() === 0) go(1); else if (lv() === 1) go((hot > -1 ? hot : last) + 2); else { var a = secs[gov()].querySelector("li.on>a"); if (A.reduce) location.href = a.href; else opened(a, e); } });
  A.swipe(pb, function (d) { if (lv() === 2) go(cur + d); });
  addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === "Escape" && cur) { if (document.querySelector(".nav.open")) return; go(lv() === 2 ? 1 : 0); return; } var d = e.key === "ArrowLeft" ? (A.rtl ? 1 : -1) : e.key === "ArrowRight" ? (A.rtl ? -1 : 1) : 0; if (d) { e.preventDefault(); go(cur + d); }
  });

  /* sizes */
  function size() {
    pin.size(); small = A.small(); var s = stage.getBoundingClientRect(), b = pb.getBoundingClientRect(), pad = small ? 10 : 30; W = stage.clientWidth; H = stage.clientHeight; dpr = de.classList.contains("lite") ? 1 : Math.min(small ? 2.5 : 2, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    if (small) area = { x: pad, y: 12, w: W - pad * 2, h: b.top - s.top - 38 }; else { var gap = 112; area = b.left - s.left > W / 2 ? { x: pad, y: 26, w: b.left - s.left - pad - gap, h: H - 58 } : { x: b.right - s.left + gap, y: 26, w: W - (b.right - s.left) - gap - pad, h: H - 58 }; }
    tickAt = ticks.map(function (t) { var r = t.getBoundingClientRect(); return { x: r.left + r.width / 2 - s.left, y: r.top + r.height / 2 - s.top }; }); home = { x: tickAt[0].x, y: small ? tickAt[0].y : 31 };
    room = small ? { x: 0, w: W } : b.left - s.left > W / 2 ? { x: 0, w: b.left - s.left } : { x: b.right - s.left, w: W - b.right + s.left }; aim1 = aim(1); R_1 = aim(0).k * M.km / Math.cos(21 * R0); if (space) space.size(W, H, Math.min(dpr, small ? 1.5 : 1.6)); sizes(); fly = null; cam = aim(cur); inn = cur > 1 ? 1 : 0; ball = null; wake(); kick();
  }
  A.see(stage, function (on) { seen = on; if (vid) { if (on) vid.play().catch(function () {}); else vid.pause(); } if (on) wake(); });
  document.addEventListener("visibilitychange", function () { then = 0; if (!document.hidden) wake(); });
  var vw = innerWidth, vh = innerHeight;
  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", function () { if (innerWidth === vw && Math.abs(innerHeight - vh) < 130 && A.small()) return; vw = innerWidth; vh = innerHeight; var keep = pin.on && scrollY <= pin.start() + pin.px + 4; size(); if (keep && pin.on) pin.to(cur / (N - 1), true); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!fly) size(); });

  /* the opening: the page belongs to Syria, and a visitor who has just arrived lands on it from the globe */
  D.forEach(function (d) { pic(d.c[0].i); }); mark(); size();
  function settle() { if (!pin.on) return; if (scrollY < pin.start() + 0.5 / (N - 1) * pin.px) { pin.to(1 / (N - 1), true); if (cur !== 1) show(1); if (!A.reduce) { cam = aim(0); ball = null; goCam(1); fly.T = 2300; fly.t = -450; } } else { var i = Math.round(pin.want() * (N - 1)); if (i !== cur) { cur = i; if (i > 1) last = gov(); mark(); enter(); size(); } } }
  settle(); main.classList.add("ready"); wake();
})();
