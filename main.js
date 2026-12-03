"use strict";
(function () {
  var root = document.documentElement;
  root.classList.add("js");
  var AR = root.lang === "ar";
  var T = AR ? {
    sending: "جارٍ الإرسال…", ok: "وصلت. سنكون على تواصل قريباً.",
    errReq: "بعض الحقول ما زالت فارغة.",
    errSvc: "اختر شيئاً واحداً على الأقل.", errBot: "أكّد أنك لست روبوتاً.",
    errSend: "لم تصل الرسالة. حاول مجدداً، أو راسلنا على info@askonltd.com.", wait: "لحظة، قبل الإرسال مجدداً."
  } : {
    sending: "Sending…", ok: "Received. We’ll be in touch soon.",
    errReq: "A few fields are still empty.",
    errSvc: "Choose at least one.", errBot: "Confirm you’re human.",
    errSend: "That didn’t go through. Try again, or email info@askonltd.com.", wait: "One moment before sending again."
  };

  var CFG = { service: "service_6t9szgi", key: "Hfom3ZLXXLSCkZRcL", contactTpl: "template_1fs4hrl", quoteTpl: "template_6akujta" };

  /* Mobile menu (header and footer are rendered by build.py, so they work without JS) */
  var mb = document.querySelector(".menu-btn"), nav = document.querySelector(".nav");
  if (mb && nav) {
    function setOpen(o) { nav.classList.toggle("open", o); mb.setAttribute("aria-expanded", o ? "true" : "false"); }
    mb.addEventListener("click", function () { setOpen(!nav.classList.contains("open")); });
    nav.addEventListener("click", function (e) { if (e.target.tagName === "A") setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setOpen(false); mb.focus(); } });
  }

  /* Forms: required-field check, honeypot, Turnstile token check, short cooldown, sent through EmailJS */
  var last = 0;
  function wire(form, tpl) {
    if (!form) return;
    var status = form.querySelector(".status");
    function say(msg, cls) { status.textContent = msg; status.className = "status" + (cls ? " " + cls : ""); }
    function clearMark(e) { var t = e.target; if (t.setCustomValidity) t.setCustomValidity(""); t.removeAttribute("aria-invalid"); var o = form.querySelector(".opts"); if (o && t.name === "svc") o.removeAttribute("aria-invalid"); }
    form.addEventListener("input", clearMark);
    form.addEventListener("change", clearMark);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.querySelector('[name="website"]').value) return;          // honeypot

      // 1. required fields (the form has novalidate, so we check here). Whitespace-only counts as empty.
      [].forEach.call(form.querySelectorAll("input[required],textarea[required]"), function (el) {
        if (el.type !== "email" && el.type !== "checkbox") el.setCustomValidity(el.value.trim() ? "" : " ");
      });
      var bad = [].slice.call(form.querySelectorAll("input:invalid,select:invalid,textarea:invalid"));
      if (bad.length) {
        bad.forEach(function (el) { el.setAttribute("aria-invalid", "true"); });
        say(T.errReq, "err"); bad[0].focus(); return;
      }

      // 2. quote form: at least one service; mirror it into project_type for the email template
      var svc = form.querySelector("#selected-services");
      if (svc) {
        var picked = [].map.call(form.querySelectorAll('input[name="svc"]:checked'), function (i) { return i.value; });
        if (!picked.length) {
          var o = form.querySelector(".opts"); if (o) o.setAttribute("aria-invalid", "true");
          say(T.errSvc, "err"); var f = form.querySelector('input[name="svc"]'); if (f) f.focus(); return;
        }
        svc.value = picked.join(", ");
        var pt = form.querySelector("#project-type"); if (pt) pt.value = svc.value;
      }

      // 3. Turnstile, cooldown, EmailJS
      var tok = form.querySelector('[name="cf-turnstile-response"]');
      if (!tok || !tok.value) { say(T.errBot, "err"); return; }
      if (Date.now() - last < 30000) { say(T.wait, "err"); return; }
      if (!window.emailjs) { console.error("Askon form: EmailJS script did not load (blocked or offline)."); say(T.errSend, "err"); return; }
      var btn = form.querySelector('button[type="submit"]'), label = btn.textContent;
      btn.disabled = true; btn.textContent = T.sending; say("");
      window.emailjs.sendForm(CFG.service, tpl, form, { publicKey: CFG.key }).then(function () {
        last = Date.now(); say(T.ok, "ok"); form.reset();
        if (window.turnstile) window.turnstile.reset();
      }).catch(function (err) { console.error("Askon form: EmailJS error", err && err.status, err && err.text); say(T.errSend, "err"); }).then(function () { btn.disabled = false; btn.textContent = label; });
    });
  }
  wire(document.getElementById("contact-form"), CFG.contactTpl);
  wire(document.getElementById("quote-form"), CFG.quoteTpl);

  /* The brief: seven questions, one at a time, then a one-page brief to send and keep */
  (function () {
    var form = document.getElementById("brief-form");
    if (!form) return;
    var L = JSON.parse(document.getElementById("brief-i18n").textContent);
    var steps = [].slice.call(form.querySelectorAll(".bstep:not(.review)"));
    var review = form.querySelector(".review"), nav = form.querySelector(".steps-nav");
    var prev = form.querySelector("[data-prev]"), next = form.querySelector("[data-next]");
    var status = form.querySelector(".status"), count = document.querySelector("[data-count]");
    var bar = document.querySelector(".brief-bar span"), doc = document.getElementById("brief-doc");
    var cur = 0, total = steps.length, sentAt = 0;
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    function say(m, cls) { status.textContent = m || ""; status.className = "status" + (cls ? " " + cls : ""); }
    form.classList.add("stepper");

    function show(i, focus) {
      cur = i; say("");
      steps.forEach(function (s, k) { s.hidden = k !== i; });
      review.hidden = i < total; nav.hidden = i >= total;
      prev.style.visibility = i === 0 ? "hidden" : "visible";
      next.textContent = i === total - 1 ? L.toReview : L.next;
      var shown = Math.min(i + 1, total);
      count.textContent = pad(shown) + " / " + pad(total);
      bar.style.width = (i >= total ? 100 : (i / total) * 100) + "%";
      var target = i >= total ? review.querySelector("h2") : steps[i].querySelector("legend");
      if (focus) { target.setAttribute("tabindex", "-1"); target.focus({ preventScroll: true });
        document.querySelector(".brief-head").scrollIntoView({ behavior: "smooth", block: "start" }); }
    }

    function val(step) {   // returns the answer of one step as plain text ("" if empty)
      var t = step.getAttribute("data-type"), id = step.getAttribute("data-step"), out = [];
      [].forEach.call(step.querySelectorAll("input:checked"), function (i) { out.push(i.value); });
      if (t === "radio+text" || t === "text") { var x = step.querySelector("textarea").value.trim(); if (x) out.push(x); }
      if (t === "date") { var dd = step.querySelector("input").value; if (dd) out.push(dd); }
      if (t === "line") { var ln = step.querySelector("input").value.trim(); if (ln) out.push(ln); }
      if (t === "date+text") {
        var d = form.querySelector("#t-date").value, r = form.querySelector("#t-reason").value.trim();
        if (d) out.push(d); if (r) out.push(r);
      }
      if (id === "contact") return "";
      return out.join(t === "check" ? ", " : " | ");
    }

    function valid(step) {
      if (step.getAttribute("data-step") === "contact") {
        var bad = [].filter.call(step.querySelectorAll("input[required]"), function (el) {
          var ok = el.value.trim() && (el.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
          el.toggleAttribute("aria-invalid", !ok); if (ok) el.removeAttribute("aria-invalid"); else el.setAttribute("aria-invalid", "true");
          return !ok;
        });
        if (bad.length) { say(L.err_contact, "err"); bad[0].focus(); return false; }
        return true;
      }
      if (step.getAttribute("data-optional") === "1") return true;
      if (!val(step)) {
        var o = step.querySelector(".opts"); if (o) o.setAttribute("aria-invalid", "true");
        say(L.err_step, "err"); var f = step.querySelector("input,textarea"); if (f) f.focus(); return false;
      }
      return true;
    }
    form.addEventListener("change", function (e) { var o = e.target.closest(".opts"); if (o) o.removeAttribute("aria-invalid"); e.target.removeAttribute("aria-invalid"); });

    function buildDoc() {
      doc.textContent = "";
      function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
      var h = el("header", "doc-head");
      var logo = el("img"); logo.src = "/assets/askon-logo-ink.svg"; logo.alt = ""; logo.width = 150; logo.height = 52;
      h.appendChild(logo);
      var meta = el("div", "doc-meta"); meta.appendChild(el("b", null, L.doc_title));
      meta.appendChild(el("span", null, new Date().toISOString().slice(0, 10))); h.appendChild(meta); doc.appendChild(h);
      var dl = el("dl");
      steps.forEach(function (s) {
        var id = s.getAttribute("data-step"), v = val(s);
        if (id === "contact") {
          var g = function (n) { return form.querySelector('[name="' + n + '"]').value.trim(); };
          v = [g("full_name"), g("company_name"), g("email"), g("phone")].filter(Boolean).join("\n");
        }
        dl.appendChild(el("dt", null, L.labels[id])); dl.appendChild(el("dd", null, v || "-"));
      });
      doc.appendChild(dl); doc.appendChild(el("p", "doc-foot", L.doc_by));
    }

    function briefText() {
      return steps.map(function (s) {
        var id = s.getAttribute("data-step"); if (id === "contact") return "";
        return L.labels[id] + ": " + (val(s) || "-");
      }).filter(Boolean).join("\n");
    }

    next.addEventListener("click", function () {
      if (!valid(steps[cur])) return;
      if (cur === total - 1) buildDoc();
      show(cur + 1, true);
    });
    prev.addEventListener("click", function () { if (cur > 0) show(cur - 1, true); });
    form.querySelector("[data-edit]").addEventListener("click", function () { show(0, true); });
    form.querySelector("[data-print]").addEventListener("click", function () { window.print(); });
    form.addEventListener("keydown", function (e) {   // Enter on a one-line field moves forward
      if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "checkbox" && e.target.type !== "radio" && cur < total) { e.preventDefault(); next.click(); }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.querySelector('[name="website"]').value) return;
      var tok = form.querySelector('[name="cf-turnstile-response"]');
      if (!tok || !tok.value) { say(T.errBot, "err"); return; }
      if (Date.now() - sentAt < 30000) { say(T.wait, "err"); return; }
      if (!window.emailjs) { console.error("Askon form: EmailJS script did not load (blocked or offline)."); say(T.errSend, "err"); return; }
      var get = function (n) { var f = form.querySelector('[name="' + n + '"]'); return f ? f.value.trim() : ""; };
      var byId = function (id) { return val(form.querySelector('[data-step="' + id + '"]')); };
      var params = {   // same names the quote template already uses, plus the new answers
        full_name: get("full_name"), company_name: get("company_name"), email: get("email"), phone: get("phone"),
        selected_services: byId("format"), project_type: byId("format"),
        event_date: get("timing_date"), location: get("location"),
        project_description: get("idea_text"),
        summary: briefText(), language: document.documentElement.lang
      };
      var btn = form.querySelector('button[type="submit"]'), label = btn.textContent;
      btn.disabled = true; btn.textContent = T.sending; say("");
      window.emailjs.send(CFG.service, CFG.quoteTpl, params, { publicKey: CFG.key }).then(function () {
        sentAt = Date.now(); say(L.sent, "ok"); btn.hidden = true;
        if (window.turnstile) window.turnstile.reset();
      }).catch(function (err) {
        console.error("Askon form: EmailJS error", err && err.status, err && err.text); say(T.errSend, "err");
      }).then(function () { btn.disabled = false; btn.textContent = label; });
    });

    show(0, false);
  })();
})();

/* Edit timeline: fixed bar, playhead follows scroll, clips follow the page sections */
(function () {
  var secs = [].slice.call(document.querySelectorAll("main > section[data-clip]"));
  if (!secs.length) return;
  var bar = document.createElement("nav");
  bar.className = "timeline"; bar.setAttribute("aria-label", document.documentElement.lang === "ar" ? "أقسام الصفحة" : "Page sections");
  bar.innerHTML = '<span class="tl-tc" aria-hidden="true">00:00:00:00</span><div class="tl-track">' +
    secs.map(function (s) { return '<a class="tl-clip" href="#' + s.id + '">' + s.getAttribute("data-clip") + '</a>'; }).join("") +
    '<span class="tl-head" aria-hidden="true"></span></div>';
  document.body.appendChild(bar); document.body.classList.add("has-bar");
  var clips = [].slice.call(bar.querySelectorAll(".tl-clip")), head = bar.querySelector(".tl-head");
  var tcs = [].slice.call(document.querySelectorAll("[data-tc]")).concat(bar.querySelector(".tl-tc"));
  var tick = false, FPS = 25, TOTAL = 150;
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function size() { clips.forEach(function (c, i) { c.style.flexGrow = secs[i].offsetHeight; }); }
  function draw() {
    tick = false;
    var max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    head.style.left = (p * 100) + "%";
    var f = Math.floor(p * TOTAL * FPS), t = pad(Math.floor(f / FPS / 3600)) + ":" + pad(Math.floor(f / FPS / 60) % 60) + ":" + pad(Math.floor(f / FPS) % 60) + ":" + pad(f % FPS);
    tcs.forEach(function (e) { e.textContent = t; });
    var y = scrollY + innerHeight * 0.4, cur = 0;
    secs.forEach(function (s, i) { if (s.offsetTop <= y) cur = i; });
    clips.forEach(function (c, i) { c.classList.toggle("on", i === cur); });
  }
  function req() { if (!tick) { tick = true; requestAnimationFrame(draw); } }
  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", function () { size(); req(); });
  addEventListener("load", function () { size(); req(); });
  size(); draw();
})();

/* Small motion touches: words appear like subtitles, blocks come into focus like a lens pulling focus */
(function () {
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  // 1. Subtitle-style word reveal (whole words stay in one span, so Arabic letters keep joining)
  [].forEach.call(document.querySelectorAll(".manifesto h2, .manifesto .kicker, .statement"), function (el) {
    el.setAttribute("data-words", "");
    var i = 0;
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var s = document.createElement("span"); s.className = "w"; s.textContent = part;
            s.style.transitionDelay = (i++ * 70) + "ms"; frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
      });
    })(el);
  });
  // 2. Focus-pull reveal, staggered inside each group
  var groups = [".manifesto > div", ".stats li", ".formats li", ".makes li", ".common", ".reel .clip", ".markfig", ".about > div > p", ".contact-grid > div", ".contact-grid form", ".work-grid article"];
  groups.forEach(function (sel) {
    [].forEach.call(document.querySelectorAll(sel), function (el, k) {
      el.classList.add("reveal"); el.style.transitionDelay = Math.min(k, 6) * 90 + "ms";
    });
  });
  var items = [].slice.call(document.querySelectorAll(".reveal, [data-words]"));
  if (reduce || !("IntersectionObserver" in window)) { items.forEach(function (el) { el.classList.add("in"); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -10% 0px" });
  items.forEach(function (el) { io.observe(el); });
})();

/* Projects: the edit suite. Monitor + clapperboard + film strip + multi-track timeline */
(function () {
  var dataEl = document.getElementById("projects-data");
  if (!dataEl) return;
  var P = JSON.parse(dataEl.textContent), cur = 0;
  var AR = document.documentElement.lang === "ar";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };
  var mon = $("monitor"), still = $("still"), flash = $("flash"), slate = $("slate"), strip = $("strip");
  var tracks = $("tracks"), head = $("tl-head"), video = mon.querySelector("video");
  var main = document.querySelector(".suite");

  function base(p) { return "/assets/work/" + p.slug + "/"; }
  function cut() { if (reduce) return; flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go"); }
  function snap() { if (reduce) return; slate.classList.remove("snap"); void slate.offsetWidth; slate.classList.add("snap"); }

  function placeHead() {
    var on = tracks.querySelector(".clip2.on"); if (!on) return;
    var t = tracks.getBoundingClientRect(), r = on.getBoundingClientRect();
    head.style.left = (r.left - t.left + Math.min(28, r.width / 2)) + "px";
  }

  function setStill(i) {
    var p = P[cur];
    [].forEach.call(strip.children, function (b, k) { b.classList.toggle("on", k === i); });
    cut();
    if (i === 0 && video) { mon.classList.remove("show-still"); video.play && video.play().catch(function () {}); return; }
    still.src = base(p) + p.stills[i] + ".webp"; mon.classList.add("show-still");
    if (video) video.pause();
  }

  function show(i) {
    if (i < 0 || i >= P.length) return;
    cur = i; var p = P[i], b = base(p);
    $("s-scene").textContent = p.scene; $("s-title").textContent = p.title; $("s-loc").textContent = p.loc;
    $("s-partner").textContent = p.partner || "-"; $("s-year").textContent = p.year; $("s-kind").textContent = p.kind;
    $("s-note").textContent = p.note; $("lower").textContent = p.lower || p.loc;
    $("scn").textContent = "SC " + p.scene + " · TK 01"; $("tc-top").textContent = p.tc;
    still.alt = p.title; still.src = b + p.stills[0] + ".webp";
    if (video) {
      if (p.loop) { video.hidden = false; if (video.getAttribute("src") !== b + p.loop) { video.src = b + p.loop; video.poster = b + p.stills[0] + ".webp"; } mon.classList.remove("show-still"); video.play().catch(function () {}); }
      else { video.hidden = true; video.pause(); mon.classList.add("show-still"); }
    }
    strip.innerHTML = "";
    p.stills.forEach(function (s, k) {
      var btn = document.createElement("button"); btn.type = "button"; btn.setAttribute("aria-label", (AR ? "لقطة " : "Frame ") + (k + 1));
      if (k === 0) btn.className = "on";
      var im = document.createElement("img"); im.src = b + s + "-t.webp"; im.alt = ""; im.width = 160; im.height = 90; im.loading = "lazy";
      btn.appendChild(im); strip.appendChild(btn);
    });
    [].forEach.call(tracks.querySelectorAll(".clip2[data-p]"), function (c) { c.classList.toggle("on", +c.getAttribute("data-p") === i); });
    var side = $("side-bar"); if (side) side.style.height = ((i + 1) / P.length * 100) + "%";
    cut(); snap(); placeHead();
  }

  strip.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) setStill([].indexOf.call(strip.children, b)); });
  tracks.addEventListener("click", function (e) {
    var c = e.target.closest(".clip2[data-p]"); if (c) { show(+c.getAttribute("data-p")); return; }
    var s = e.target.closest(".solo"); if (!s) return;
    var tr = s.closest(".track"), on = s.getAttribute("aria-pressed") !== "true";
    [].forEach.call(tracks.querySelectorAll(".solo"), function (x) { x.setAttribute("aria-pressed", "false"); x.closest(".track").classList.remove("solo-on"); });
    if (on) { s.setAttribute("aria-pressed", "true"); tr.classList.add("solo-on"); }
    tracks.classList.toggle("soloed", on);
  });

  // Bin: the plain list view
  var binBtn = document.querySelector(".bin-btn"), bin = $("bin");
  function binOpen(o) { bin.hidden = !o; binBtn.setAttribute("aria-expanded", o ? "true" : "false"); if (o) bin.querySelector("button").focus(); }
  binBtn.addEventListener("click", function () { binOpen(bin.hidden); });
  bin.addEventListener("click", function (e) {
    if (e.target.closest(".bin-close")) { binOpen(false); binBtn.focus(); return; }
    var b = e.target.closest("button[data-p]"); if (b) { binOpen(false); show(+b.getAttribute("data-p")); }
  });

  // Keyboard: arrows move between projects (direction follows reading order), J/K/L like an editor
  document.addEventListener("keydown", function (e) {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key.toLowerCase(), nextKey = AR ? "arrowleft" : "arrowright", prevKey = AR ? "arrowright" : "arrowleft";
    if (k === "escape" && !bin.hidden) { binOpen(false); binBtn.focus(); return; }
    if (k === nextKey || k === "l") { e.preventDefault(); show(Math.min(cur + 1, P.length - 1)); }
    else if (k === prevKey || k === "j") { e.preventDefault(); show(Math.max(cur - 1, 0)); }
    else if (k === "k" && video && !video.hidden) { e.preventDefault(); video.paused ? video.play() : video.pause(); }
  });

  // Phone: swipe up / down between projects, like a reel
  var y0 = null;
  mon.parentNode.addEventListener("touchstart", function (e) { y0 = e.touches[0].clientY; }, { passive: true });
  mon.parentNode.addEventListener("touchend", function (e) {
    if (y0 === null) return; var dy = e.changedTouches[0].clientY - y0; y0 = null;
    if (Math.abs(dy) > 60) show(dy < 0 ? Math.min(cur + 1, P.length - 1) : Math.max(cur - 1, 0));
  }, { passive: true });

  // Live timecode on the monitor while the loop plays
  if (video) video.addEventListener("timeupdate", function () {
    var b = P[cur].tc.split(":").map(Number), f = Math.floor(video.currentTime * 25);
    var tot = ((b[0] * 60 + b[1]) * 60 + b[2]) * 25 + b[3] + f;
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    $("tc-mon").textContent = pad(Math.floor(tot / 90000)) + ":" + pad(Math.floor(tot / 1500) % 60) + ":" + pad(Math.floor(tot / 25) % 60) + ":" + pad(tot % 25);
  });

  addEventListener("resize", placeHead);
  addEventListener("load", placeHead);
  placeHead();

  // Countdown leader: 3, 2, 1 once per visit. Skippable; skipped entirely for reduced motion
  var seen = false; try { seen = sessionStorage.getItem("askon-leader") === "1"; sessionStorage.setItem("askon-leader", "1"); } catch (err) {}
  if (reduce || seen) { snap(); return; }
  var L = document.createElement("div"); L.className = "leader"; L.setAttribute("aria-hidden", "true");
  L.innerHTML = '<div class="ring"><span class="cross"></span><b>3</b></div><button class="skip2" type="button"></button>';
  L.querySelector(".skip2").textContent = main.getAttribute("data-skip");
  document.body.appendChild(L);
  var ring = L.querySelector(".ring"), num = L.querySelector("b"), t0 = performance.now(), done = false, shown = 3;
  function end() { if (done) return; done = true; L.classList.add("out"); snap(); setTimeout(function () { L.remove(); }, 450); }
  L.querySelector(".skip2").addEventListener("click", end);
  L.addEventListener("click", end);
  (function tick(now) {
    if (done) return;
    var p = (now - t0) / 450, k = 3 - Math.floor(p);
    if (k < 1) { end(); return; }
    if (k !== shown) { shown = k; num.textContent = k; }
    ring.style.setProperty("--a", ((p % 1) * 360) + "deg");
    requestAnimationFrame(tick);
  })(t0);
})();
