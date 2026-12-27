"use strict";
/* Motion switch (footer): a visitor can stop every moving thing on the site. Stored per browser; when on,
   every block below behaves exactly as it does for "reduce motion" system settings. */
(function () {
  var still = false;
  try { still = localStorage.getItem("askon-still") === "1"; } catch (e) {}
  if (still) {
    document.documentElement.classList.add("still");
    var mm = window.matchMedia ? window.matchMedia.bind(window) : null;
    window.matchMedia = function (q) {
      if (/prefers-reduced-motion:\s*reduce/.test(q)) return { matches: true, media: q, onchange: null,
        addListener: function () {}, removeListener: function () {}, addEventListener: function () {}, removeEventListener: function () {} };
      return mm ? mm(q) : { matches: false, media: q, addListener: function () {}, removeListener: function () {} };
    };
  }
  function wire() {
    var b = document.getElementById("motion-tgl"); if (!b) return;
    b.setAttribute("aria-pressed", still ? "true" : "false");
    b.querySelector(".ml").textContent = b.getAttribute(still ? "data-off" : "data-on");
    b.addEventListener("click", function () {
      try { localStorage.setItem("askon-still", still ? "0" : "1"); sessionStorage.setItem("askon-y", String(scrollY)); } catch (e) {}
      location.reload();
    });
    try { var y = sessionStorage.getItem("askon-y"); if (y) { sessionStorage.removeItem("askon-y"); scrollTo(0, +y); } } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire); else wire();
})();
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
      var btn = form.querySelector('button[type="submit"]'), lab = btn.querySelector(".rl") || btn, label = lab.textContent, V = form._vf;
      btn.disabled = true; lab.textContent = V ? form.getAttribute("data-sending") : T.sending; say("");
      function go() {
        var job;
        if (V) {   // contact: send named fields, with a reference number the client can quote back
          var ref = V.ref();
          job = window.emailjs.send(CFG.service, tpl, {
            name: form.elements.namedItem("name").value.trim(), email: form.elements.namedItem("email").value.trim(), ref: ref,
            message: form.elements.namedItem("message").value.trim() + "\n\n— Ref: " + ref
          }, { publicKey: CFG.key }).then(function () { return ref; });
        } else job = window.emailjs.sendForm(CFG.service, tpl, form, { publicKey: CFG.key });
        job.then(function (ref) {
          last = Date.now();
          if (V) { V.done(ref); say(T.ok + " " + ref, "ok sr-only"); } else say(T.ok, "ok");
          form.reset();
          if (window.turnstile) window.turnstile.reset();
        }).catch(function (err) { console.error("Askon form: EmailJS error", err && err.status, err && err.text); if (V) V.fail(); say(T.errSend, "err"); })
          .then(function () { btn.disabled = false; lab.textContent = label; });
      }
      if (V) V.rec(go); else go();
    });
  }
  (function () {
    var f = document.querySelector("#contact-form,#brief-form"); if (!f) return; var on = false;
    function add(src) { var s = document.createElement("script"); s.src = src; s.async = true; document.head.appendChild(s); }
    function load() { if (on) return; on = true; add("/vendor/emailjs-4.4.1.min.js"); add("https://challenges.cloudflare.com/turnstile/v0/api.js"); }
    f.addEventListener("focusin", load);
    if (!("IntersectionObserver" in window)) { load(); return; }
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); load(); } }, { rootMargin: "900px 0px" });
    io.observe(f);
  })();
  wire(document.getElementById("contact-form"), CFG.contactTpl);
  wire(document.getElementById("quote-form"), CFG.quoteTpl);

  /* Contact: a camera viewfinder. What you type appears as a subtitle, your name as a lower third;
     the record button counts 3-2-1, records while sending, then shows a slate with your reference. */
  (function () {
    var form = document.getElementById("contact-form"), vf = document.getElementById("vf"); if (!form || !vf) return;
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var sub = document.querySelector("#vf-sub span"), nm = document.getElementById("vf-name"), ml = document.getElementById("vf-mail");
    var st = document.getElementById("vf-st"), tc = document.getElementById("vf-tc"), cnt = document.getElementById("vf-count");
    var again = document.getElementById("vf-again"), timer = 0, t0 = 0;
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    function upd() {
      var E = form.elements, m = E.namedItem("message").value.replace(/\s+/g, " ").trim(), n = E.namedItem("name").value.trim(), e = E.namedItem("email").value.trim();
      var lim = innerWidth < 600 ? 70 : 140;
      if (m.length > lim) m = "…" + m.slice(-lim).replace(/^\S*\s/, "");
      sub.textContent = m; vf.classList.toggle("has-sub", !!m);
      nm.textContent = n; ml.textContent = e; vf.classList.toggle("has-l3", !!(n || e));
      vf.classList.toggle("typing", !!(m || n || e));
    }
    form.addEventListener("input", upd);
    function clock() { var f = Math.floor((performance.now() - t0) / 40); tc.textContent = "00:00:" + pad(Math.floor(f / 25) % 60) + ":" + pad(f % 25); }
    function state(s) { vf.classList.remove("stby", "count", "rec", "done"); vf.classList.add(s); st.textContent = s === "rec" ? "REC" : s === "done" ? "SAVED" : "STBY"; }
    state("stby");
    form._vf = {
      ref: function () { var d = new Date(); return "ASK-" + pad(d.getMonth() + 1) + pad(d.getDate()) + "-" + (100 + Math.floor(Math.random() * 900)); },
      rec: function (go) {
        function start() { state("rec"); t0 = performance.now(); clearInterval(timer); timer = setInterval(clock, 40); go(); }
        if (reduce) { start(); return; }
        state("count"); var n = 3, b = cnt.querySelector("b"); b.textContent = n;
        var iv = setInterval(function () { n--; if (n < 1) { clearInterval(iv); start(); } else b.textContent = n; }, 550);
      },
      done: function (ref) {
        clearInterval(timer); state("done");
        document.getElementById("sl-ref").textContent = ref;
        var d = new Date(); document.getElementById("sl-date").textContent = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
        again.hidden = false; setTimeout(upd, 0);
      },
      fail: function () { clearInterval(timer); state("stby"); tc.textContent = "00:00:00:00"; }
    };
    again.addEventListener("click", function () { state("stby"); tc.textContent = "00:00:00:00"; again.hidden = true; upd(); form.elements.namedItem("name").focus(); });
    upd();
  })();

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
  [].forEach.call(document.querySelectorAll(".statement"), function (el) {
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
  var groups = [".makes li", ".common", ".seq", ".contact-grid > div", ".contact-grid form", ".work-grid article"];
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

/* Countdown leader: 3, 2, 1 on every visit to the projects screen. Skippable; skipped for reduced motion */
function askonLeader(skipLabel, done) {
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) { done && done(); return; }
  var L = document.createElement("div"); L.className = "leader"; L.setAttribute("aria-hidden", "true");
  L.innerHTML = '<div class="ring"><span class="cross"></span><b>3</b></div><button class="skip2" type="button"></button>';
  L.querySelector(".skip2").textContent = skipLabel || "Skip";
  document.body.appendChild(L);
  var ring = L.querySelector(".ring"), num = L.querySelector("b"), t0 = performance.now(), over = false, shown = 3;
  function end() { if (over) return; over = true; L.classList.add("out"); done && done(); setTimeout(function () { L.remove(); }, 450); }
  L.addEventListener("click", end);
  document.addEventListener("keydown", function k() { end(); document.removeEventListener("keydown", k); });
  (function tick(now) {
    if (over) return;
    var p = (now - t0) / 450, k = 3 - Math.floor(p);
    if (k < 1) { end(); return; }
    if (k !== shown) { shown = k; num.textContent = k; }
    ring.style.setProperty("--a", ((p % 1) * 360) + "deg");
    requestAnimationFrame(tick);
  })(t0);
}

/* Projects index: a camera playback screen (Sony-style thumbnails) */
(function () {
  var lcd = document.getElementById("lcd");
  if (!lcd) return;
  var main = document.querySelector(".playback");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var names = JSON.parse(document.getElementById("clients-data").textContent);
  var gP = document.getElementById("grid-projects"), gC = document.getElementById("grid-clients");
  var info = document.getElementById("info"), counter = document.getElementById("counter");
  var crumb = document.getElementById("crumb"), crumbBack = document.getElementById("crumb-back"), kindsBox = document.getElementById("kinds");
  var view = "projects", client = null, kind = "all", sel = 0, preview = null;

  function grid() { return view === "clients" ? gC : gP; }
  function cards() {
    return [].filter.call(grid().querySelectorAll(".card"), function (c) { return !c.hidden && !c.classList.contains("soon"); });
  }
  function stopPreview() { if (preview) { preview.remove(); preview = null; } }
  function select(i, focus) {
    var list = cards(); if (!list.length) { info.textContent = ""; counter.textContent = "0/0"; return; }
    sel = Math.max(0, Math.min(i, list.length - 1));
    [].forEach.call(grid().querySelectorAll(".card"), function (c) { c.classList.remove("sel"); });
    var c = list[sel]; c.classList.add("sel");
    info.textContent = c.getAttribute("data-info") || "";
    counter.textContent = (sel + 1) + "/" + list.length;
    stopPreview();
    var src = c.getAttribute("data-loop");
    if (src && !reduce) {
      preview = document.createElement("video"); preview.src = src; preview.muted = true; preview.loop = true; preview.playsInline = true;
      preview.setAttribute("aria-hidden", "true"); preview.className = "pv";
      c.querySelector(".thumb").appendChild(preview); preview.play().catch(function () {});
    }
    if (focus) c.focus({ preventScroll: false });
  }

  function apply() {
    // which cards are visible in the projects grid: kind filter + client folder
    [].forEach.call(gP.querySelectorAll(".card:not(.soon)"), function (c) {
      var ok = (kind === "all" || c.getAttribute("data-kind") === kind) && (!client || c.getAttribute("data-client") === client);
      c.hidden = !ok;
    });
    var shown = cards().length, soon = gP.querySelectorAll(".card.soon");
    var need = view === "projects" ? Math.max(0, 8 - shown) : 0;
    [].forEach.call(soon, function (s, k) { s.hidden = k >= need; });
    gP.hidden = view !== "projects"; gC.hidden = view !== "clients";
    crumb.hidden = !client; crumbBack.hidden = !client;
    if (client) crumb.querySelector("b").textContent = names[client] || client;
    kindsBox.hidden = view === "clients";
    [].forEach.call(document.querySelectorAll("[data-view]"), function (b) {
      var on = b.getAttribute("data-view") === (client ? "clients" : view);
      b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    select(0);
  }

  function setView(v) { view = v; client = null; apply(); }
  function openClient(key) { view = "projects"; client = key; kind = "all"; resetKinds(); apply();
    try { history.replaceState(null, "", "?client=" + encodeURIComponent(key)); } catch (e) {} }
  function closeClient() { client = null; view = "clients"; apply(); try { history.replaceState(null, "", location.pathname); } catch (e) {} }
  function resetKinds() { [].forEach.call(kindsBox.children, function (b) { var on = b.getAttribute("data-kind") === "all"; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); }); }

  // open a card: the thumbnail grows to fill the screen, like enlarging a file on the camera
  function openCard(c) {
    if (!c || c.classList.contains("soon")) return;
    var key = c.getAttribute("data-client-open"); if (key) { openClient(key); return; }
    var href = c.getAttribute("href"); if (!href) return;
    if (reduce) { location.href = href; return; }
    var r = c.querySelector(".thumb").getBoundingClientRect(), img = c.querySelector("img");
    var z = document.createElement("div"); z.className = "zoom";
    var im = document.createElement("img"); im.src = img.src.replace("-t.webp", ".webp"); im.alt = ""; z.appendChild(im);
    z.style.left = r.left + "px"; z.style.top = r.top + "px"; z.style.width = r.width + "px"; z.style.height = r.height + "px";
    document.body.appendChild(z);
    requestAnimationFrame(function () { requestAnimationFrame(function () { z.classList.add("full"); }); });
    setTimeout(function () { location.href = href; }, 520);
  }

  lcd.addEventListener("click", function (e) {
    var v = e.target.closest("[data-view]"); if (v) { setView(v.getAttribute("data-view")); return; }
    var k = e.target.closest("[data-kind]");
    if (k && k.parentNode === kindsBox) { kind = k.getAttribute("data-kind"); [].forEach.call(kindsBox.children, function (b) { var on = b === k; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); }); apply(); return; }
    var c = e.target.closest(".card");
    if (c && c.getAttribute("href") && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return;
    if (c && !c.classList.contains("soon")) { e.preventDefault(); select(cards().indexOf(c)); openCard(c); }
  });
  lcd.addEventListener("mouseover", function (e) {
    var c = e.target.closest(".card"); if (!c || c.classList.contains("soon") || c.classList.contains("sel")) return;
    var i = cards().indexOf(c); if (i > -1) select(i);
  });
  crumbBack.addEventListener("click", closeClient);
  document.getElementById("disp").addEventListener("click", function () {
    var on = lcd.classList.toggle("nodisp"); this.setAttribute("aria-pressed", on ? "true" : "false");
  });

  // control wheel + keyboard move the selection through the grid
  function cols() {
    var list = cards(); if (list.length < 2) return 1;
    var top = list[0].offsetTop, n = 0; list.forEach(function (c) { if (c.offsetTop === top) n++; }); return n || 1;
  }
  var AR = document.documentElement.lang === "ar";
  function move(dir) {
    var n = cols();
    if (dir === "ok") { openCard(cards()[sel]); return; }
    var fwd = AR ? "left" : "right", back = AR ? "right" : "left";
    if (dir === fwd) select(sel + 1, true); else if (dir === back) select(sel - 1, true);
    else if (dir === "down") select(sel + n, true); else if (dir === "up") select(sel - n, true);
  }
  document.querySelector(".wheel").addEventListener("click", function (e) { var b = e.target.closest("[data-move]"); if (b) move(b.getAttribute("data-move")); });
  document.addEventListener("keydown", function (e) {
    if (document.querySelector(".leader") || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    var map = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", Enter: "ok" };
    if (e.key === "Escape" || e.key === "Backspace") { if (client) { e.preventDefault(); closeClient(); } return; }
    if (map[e.key] && (lcd.contains(document.activeElement) || document.activeElement === document.body)) { e.preventDefault(); move(map[e.key]); }
  });

  // live clock, Damascus time, like the camera's status bar
  var clock = document.getElementById("clock");
  function tick() {
    try { clock.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Damascus" }).format(new Date()); }
    catch (e) { var d = new Date(); clock.textContent = ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }
  }
  tick(); setInterval(tick, 15000);

  // a link like projects.html?client=olive-branch opens that client's folder
  var q = null; try { q = new URLSearchParams(location.search).get("client"); } catch (e) {}
  if (q && Object.prototype.hasOwnProperty.call(names, q)) openClient(q); else apply();
  addEventListener("pageshow", function (e) { if (e.persisted) { var z = document.querySelector(".zoom"); if (z) z.remove(); } });

  askonLeader(main.getAttribute("data-skip"));
})();

/* Project page: the edit suite. Each coverage is a take on its own track */
(function () {
  // staircase the coverages along the timeline, like clips on separate video tracks
  [].forEach.call(document.querySelectorAll(".lane[data-off] .clip2[data-p]"), function (c) {
    var o = +c.parentNode.getAttribute("data-off"); if (o) c.style.marginLeft = o + "%";
  });
  var dataEl = document.getElementById("projects-data");
  if (!dataEl) return;
  var P = JSON.parse(dataEl.textContent), cur = 0;
  var AR = document.documentElement.lang === "ar";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };
  var mon = $("monitor"), still = $("still"), flash = $("flash"), slate = $("slate"), strip = $("strip");
  var tracks = $("tracks"), head = $("tl-head"), video = mon.querySelector("video");
  var scene = ($("s-scene").textContent || "01").split(" ")[0];

  function base(p) { return "/assets/work/" + p.slug + "/"; }
  function cut() { if (reduce) return; flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go"); }
  function snap() { if (reduce) return; slate.classList.remove("snap"); void slate.offsetWidth; slate.classList.add("snap"); }
  function placeHead() {
    var on = tracks.querySelector(".clip2.on"); if (!on) return;
    var t = tracks.getBoundingClientRect(), r = on.getBoundingClientRect();
    head.style.left = (r.left - t.left + Math.min(28, r.width / 2)) + "px";
  }
  var monVisible = true, noMotion = document.documentElement.classList.contains("still");
  if (video && noMotion) { video.removeAttribute("autoplay"); video.pause(); }
  function playLoop() {
    if (!video || video.hidden) return;
    if (noMotion) { video.pause(); return; }
    mon.classList.remove("show-still"); if (monVisible) video.play().catch(function () {});
  }
  if (video && "IntersectionObserver" in window) new IntersectionObserver(function (es) {
    monVisible = es[0].isIntersecting; if (monVisible) playLoop(); else video.pause();
  }).observe(mon);

  var si = 0;   // which frame of the current coverage is on the monitor (0 = the moving shot)
  function setStill(i) {
    var p = P[cur]; si = i;
    [].forEach.call(strip.children, function (b, k) { b.classList.toggle("on", k === i); });
    cut();
    if (i === 0 && video && p.loop) { playLoop(); return; }
    still.src = base(p) + p.stills[i] + ".webp"; mon.classList.add("show-still");
    if (video) video.pause();
  }

  function show(i) {
    if (i < 0 || i >= P.length || (i === cur && show.done)) return;
    show.done = true; cur = i; si = 0; var p = P[i], b = base(p);
    $("s-scene").textContent = scene + " · TK " + p.take; $("scn").textContent = "SC " + scene + " · TK " + p.take;
    $("s-loc").textContent = p.line; $("s-date").textContent = p.date; $("s-note").textContent = p.note;
    var yt = $("s-yt"); if (yt) { if (p.yt) { yt.href = p.yt; yt.hidden = false; } else { yt.hidden = true; yt.removeAttribute("href"); } }
    $("lower").textContent = p.line; $("tc-top").textContent = p.tc; $("tc-mon").textContent = p.tc;
    still.src = b + p.stills[0] + ".webp"; still.alt = p.place;
    if (video) {
      if (p.loop) { video.hidden = false; if (video.getAttribute("src") !== b + p.loop) { video.poster = b + p.stills[0] + ".webp"; video.src = b + p.loop; } playLoop(); }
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
    [].forEach.call(tracks.querySelectorAll(".track"), function (t, k) { t.classList.toggle("cur", k === i); });
    var side = $("side-bar"); if (side) side.style.height = ((i + 1) / P.length * 100) + "%";
    cut(); snap(); placeHead();
  }
  show.done = true;

  strip.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) setStill([].indexOf.call(strip.children, b)); });
  tracks.addEventListener("click", function (e) {
    var c = e.target.closest(".clip2[data-p]"); if (c) { show(+c.getAttribute("data-p")); return; }
    var lab = e.target.closest(".lab"); if (lab) show([].indexOf.call(tracks.querySelectorAll(".track"), lab.parentNode));
  });

  document.addEventListener("keydown", function (e) {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key.toLowerCase(), nextKey = AR ? "arrowleft" : "arrowright", prevKey = AR ? "arrowright" : "arrowleft";
    // up / down (and J / L): coverages. left / right: the frames inside the current coverage, moving shot first
    if (k === "l" || k === "arrowdown") { if (cur < P.length - 1) { e.preventDefault(); show(cur + 1); } }
    else if (k === "j" || k === "arrowup") { if (cur > 0) { e.preventDefault(); show(cur - 1); } }
    else if (k === nextKey) { e.preventDefault(); if (si < P[cur].stills.length - 1) setStill(si + 1); }
    else if (k === prevKey) { e.preventDefault(); if (si > 0) setStill(si - 1); }
    else if (k === "k" && video && !video.hidden) { e.preventDefault(); video.paused ? video.play() : video.pause(); }
  });

  var p0 = null, stage = mon.parentNode;
  stage.addEventListener("touchstart", function (e) { p0 = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
  stage.addEventListener("touchend", function (e) {
    if (!p0) return; var c = e.changedTouches[0], dx = c.clientX - p0.x, dy = c.clientY - p0.y; p0 = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;                    // up/down is scrolling
    var fwd = AR ? dx > 0 : dx < 0; show(fwd ? Math.min(cur + 1, P.length - 1) : Math.max(cur - 1, 0));
  }, { passive: true });

  if (video) video.addEventListener("timeupdate", function () {
    var b = P[cur].tc.split(":").map(Number), f = Math.floor(video.currentTime * 25);
    var tot = ((b[0] * 60 + b[1]) * 60 + b[2]) * 25 + b[3] + f;
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    $("tc-mon").textContent = pad(Math.floor(tot / 90000)) + ":" + pad(Math.floor(tot / 1500) % 60) + ":" + pad(Math.floor(tot / 25) % 60) + ":" + pad(tot % 25);
  });

  var side = $("side-bar"); if (side) side.style.height = (1 / P.length * 100) + "%";
  [].forEach.call(tracks.querySelectorAll(".track"), function (t, k) { t.classList.toggle("cur", k === 0); });
  addEventListener("resize", placeHead);
  addEventListener("load", placeHead);
  placeHead(); snap();
})();

/* Header timeline: a pink dot rides the ruler; the marker drops onto the current (or hovered) name */
(function () {
  var tl = document.querySelector(".nav-tl"); if (!tl) return;
  var head = tl.querySelector(".nav-head"), marker = tl.querySelector(".nav-marker"), mtc = marker.querySelector(".mtc");
  var links = [].slice.call(tl.querySelectorAll("a[data-sec]")), active = null, hot = null;
  var TCS = ["00:00:12:00", "00:00:24:12", "00:00:41:06", "00:00:58:18"];
  function x(a) { return a.offsetLeft + a.offsetWidth / 2; }
  function land(a) {
    if (hot === a) return;
    if (hot) hot.classList.remove("hot");
    hot = a;
    if (!a) { head.classList.remove("on"); marker.classList.remove("on"); return; }
    a.classList.add("hot");
    marker.classList.remove("on"); void marker.offsetWidth;            // re-drop the flag every time
    requestAnimationFrame(function () {                                  // position after the name has widened
      head.style.transform = "translateX(" + x(a) + "px)"; marker.style.transform = "translateX(" + x(a) + "px)";
      mtc.textContent = TCS[links.indexOf(a)] || ""; head.classList.add("on"); marker.classList.add("on");
    });
  }
  function setActive(a) { active = a; land(a); }
  links.forEach(function (a) {
    a.addEventListener("mouseenter", function () { land(a); });
    a.addEventListener("focus", function () { land(a); });
  });
  tl.addEventListener("mouseleave", function () { land(active); });
  tl.addEventListener("focusout", function (e) { if (!tl.contains(e.relatedTarget)) land(active); });
  var byKey = {}; links.forEach(function (a) { byKey[a.getAttribute("data-sec")] = a; });
  if (document.body.classList.contains("page-suite")) setActive(byKey.projects);
  else {
    var secs = ["services", "about", "contact"].map(function (k) { return document.getElementById(k); }).filter(Boolean);
    if (secs.length && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting && (!hot || hot === active)) setActive(byKey[e.target.id]); else if (e.isIntersecting) active = byKey[e.target.id]; });
      }, { rootMargin: "-45% 0px -50% 0px" });
      secs.forEach(function (s) { io.observe(s); });
      var top = document.getElementById("top");
      if (top) new IntersectionObserver(function (es) { if (es[0].isIntersecting) setActive(null); }, { rootMargin: "-45% 0px -50% 0px" }).observe(top);
    }
  }
  function refresh() { var a = hot; hot = null; land(a); }
  addEventListener("resize", refresh); addEventListener("load", refresh);

  // switching language cuts like an edit: a quick white flash, then the other version
  var lang = document.querySelector(".nav .lang"), reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (lang && !reduce) lang.addEventListener("click", function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); var f = document.createElement("div"); f.className = "cutflash"; document.body.appendChild(f);
    setTimeout(function () { location.href = lang.href; }, 160);
  });
})();

/* What we make: an interactive tone curve. Points move in every direction and swap places;
   the photo is really re-graded (SVG table filter); one photo per service; before/after; presets */
(function () {
  var root = document.getElementById("curve"); if (!root) return;
  var D = JSON.parse(document.getElementById("curve-data").textContent), N = D.items.length;
  var AR = document.documentElement.lang === "ar";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var panel = document.getElementById("curve-panel"), ptsBox = document.getElementById("pts");
  var cpath = document.getElementById("cpath"), hist = document.getElementById("hist");
  var funcs = root.querySelectorAll("feFuncR,feFuncG,feFuncB"), photo = document.getElementById("curve-photo");
  var imgO = photo.querySelector(".orig"), imgG = photo.querySelector(".graded");
  var legend = document.getElementById("legend"), card = document.getElementById("svc-card"), title = document.getElementById("svc-title");
  var roIn = document.getElementById("ro-in"), roOut = document.getElementById("ro-out");
  var SX = [], Y0 = [], Y = [], order = [], dragX = null, dragSlot = -1, sel = 0, H = null, raf = 0, AVG = null;
  var ambi = root.closest(".ambi");
  for (var i = 0; i < N; i++) { var x = 0.08 + i * (0.84 / (N - 1)); SX.push(x); Y0.push(x - 0.07 * Math.sin(2 * Math.PI * x)); order.push(i); }
  Y = Y0.slice();
  var PRESETS = {
    cine: function (x) { return x - 0.12 * Math.sin(2 * Math.PI * x); },
    doc: function (x) { return 0.09 + 0.82 * x - 0.03 * Math.sin(2 * Math.PI * x); },
    social: function (x) { return Math.min(0.97, x + 0.16 * Math.sin(Math.PI * x)); }
  };
  function slotX(k) { return k === dragSlot && dragX !== null ? dragX : SX[k]; }

  function spline() {   // monotone cubic (Fritsch-Carlson) through (0,0), the points, (1,1)
    var xs = [0], ys = [0]; for (var k = 0; k < N; k++) { xs.push(slotX(k)); ys.push(Y[k]); } xs.push(1); ys.push(1);
    var n = xs.length, d = [], m = [];
    for (k = 0; k < n - 1; k++) d.push((ys[k + 1] - ys[k]) / Math.max(1e-4, xs[k + 1] - xs[k]));
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (k = 1; k < n - 1; k++) m[k] = d[k - 1] * d[k] <= 0 ? 0 : (d[k - 1] + d[k]) / 2;
    for (k = 0; k < n - 1; k++) {
      if (d[k] === 0) { m[k] = m[k + 1] = 0; continue; }
      var a = m[k] / d[k], b = m[k + 1] / d[k], s = a * a + b * b;
      if (s > 9) { var t = 3 / Math.sqrt(s); m[k] = t * a * d[k]; m[k + 1] = t * b * d[k]; }
    }
    return function (x) {
      var k = 0; while (k < n - 2 && x > xs[k + 1]) k++;
      var h = Math.max(1e-4, xs[k + 1] - xs[k]), t = (x - xs[k]) / h, t2 = t * t, t3 = t2 * t;
      var v = (2 * t3 - 3 * t2 + 1) * ys[k] + (t3 - 2 * t2 + t) * h * m[k] + (-2 * t3 + 3 * t2) * ys[k + 1] + (t3 - t2) * h * m[k + 1];
      return Math.max(0, Math.min(1, v));
    };
  }

  function readHist() {
    try {
      var c = document.createElement("canvas"), w = 160, h = 90; c.width = w; c.height = h;
      var g = c.getContext("2d"); g.drawImage(imgO, 0, 0, w, h);
      var px = g.getImageData(0, 0, w, h).data, b = new Array(64).fill(0);
      for (var p = 0; p < px.length; p += 4) b[Math.min(63, Math.floor((0.2126 * px[p] + 0.7152 * px[p + 1] + 0.0722 * px[p + 2]) / 4))]++;
      var sr = 0, sg = 0, sb = 0, cnt = px.length / 4;
      for (var q = 0; q < px.length; q += 4) { sr += px[q]; sg += px[q + 1]; sb += px[q + 2]; }
      AVG = [sr / cnt / 255, sg / cnt / 255, sb / cnt / 255];
      H = b; draw();
    } catch (e) { H = null; }
  }

  function draw() {
    raf = 0; var f = spline(), path = "", tbl = [];
    for (var s = 0; s <= 100; s++) { var x = s / 100; path += (s ? "L" : "M") + (x * 1000).toFixed(1) + " " + ((1 - f(x)) * 560).toFixed(1); }
    cpath.setAttribute("d", path);
    for (s = 0; s < 33; s++) tbl.push(f(s / 32).toFixed(4));
    [].forEach.call(funcs, function (fn) { fn.setAttribute("tableValues", tbl.join(" ")); });
    if (H) {
      var o = new Array(64).fill(0), mx = 1;
      for (var k = 0; k < 64; k++) o[Math.min(63, Math.floor(f((k + 0.5) / 64) * 64))] += H[k];
      var sm = o.map(function (v, k) { return (o[k - 1] || v) * 0.25 + v * 0.5 + (o[k + 1] || v) * 0.25; });
      sm.forEach(function (v) { if (v > mx) mx = v; });
      var d = "M0 560"; sm.forEach(function (v, k) { d += "L" + (k / 63 * 1000).toFixed(1) + " " + (560 - Math.sqrt(v / mx) * 300).toFixed(1); });
      hist.setAttribute("d", d + "L1000 560Z");
    }
    for (var k2 = 0; k2 < N; k2++) {
      var b = pts[order[k2]];
      b.style.left = (slotX(k2) * 100) + "%"; b.style.top = ((1 - Y[k2]) * 100) + "%";
      b.setAttribute("aria-valuenow", Math.round(Y[k2] * 100));
      b.querySelector(".lbl").textContent = (k2 < 9 ? "0" : "") + (k2 + 1);
    }
    readout();
    if (AVG && ambi) {   // the section glows with the colour of the graded photo, like ambient TV light
      var boost = function (v) { return Math.round(Math.min(1, f(v) * 1.35) * 255); };
      ambi.style.setProperty("--amb", boost(AVG[0]) + "," + boost(AVG[1]) + "," + boost(AVG[2]));
    }
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(draw); }
  function slotOf(svc) { return order.indexOf(svc); }
  function readout() { var k = slotOf(sel); roIn.textContent = Math.round(slotX(k) * 100) + "%"; roOut.textContent = Math.round(Y[k] * 100) + "%"; }

  function setPhoto(src) {
    if (imgO.getAttribute("src") === src) return;
    if (reduce) { imgO.src = src; imgG.src = src; return; }
    photo.classList.add("swap");
    setTimeout(function () { imgO.src = src; imgG.src = src; photo.classList.remove("swap"); }, 220);
  }
  function showTitle(k) {
    var it = D.items[k], slot = slotOf(k);
    title.innerHTML = ""; var n = document.createElement("span"); n.className = "n ltr"; n.textContent = (slot < 9 ? "0" : "") + (slot + 1);
    var b = document.createElement("b"); b.textContent = it.name; title.appendChild(n); title.appendChild(b);
    title.classList.remove("in"); void title.offsetWidth; title.classList.add("in");
  }
  function renderLegend() {
    var items = legend.querySelectorAll("li");
    order.forEach(function (svc, slot) {
      var btn = items[slot].querySelector("button"); btn.setAttribute("data-i", svc); btn.classList.toggle("on", svc === sel);
      btn.innerHTML = ""; var n = document.createElement("span"); n.className = "n ltr"; n.textContent = (slot < 9 ? "0" : "") + (slot + 1);
      btn.appendChild(n); btn.appendChild(document.createTextNode(D.items[svc].name));
    });
  }
  function select(k, focus, quiet) {
    var changed = k !== sel; sel = k; var it = D.items[k], slot = slotOf(k);
    pts.forEach(function (b, j) { b.classList.toggle("on", j === k); });
    renderLegend(); readout();
    document.getElementById("sc-n").textContent = (slot < 9 ? "0" : "") + (slot + 1);
    document.getElementById("sc-name").textContent = it.name; document.getElementById("sc-desc").textContent = it.desc; var scm = document.getElementById("sc-more"); if (scm && it.url) scm.href = it.url;
    document.getElementById("sc-in").textContent = it.inp; document.getElementById("sc-out").textContent = it.out;
    var tn = title.querySelector(".n"); if (tn) tn.textContent = (slot < 9 ? "0" : "") + (slot + 1);
    if (changed || !quiet) { showTitle(k); card.classList.remove("swap"); void card.offsetWidth; card.classList.add("swap"); setPhoto(it.img); }
    if (focus) pts[k].focus();
  }

  var pts = D.items.map(function (it, k) {
    var b = document.createElement("button"); b.type = "button"; b.className = "pt";
    b.setAttribute("role", "slider"); b.setAttribute("aria-label", it.name);
    b.setAttribute("aria-valuemin", "0"); b.setAttribute("aria-valuemax", "100");
    var l = document.createElement("span"); l.className = "lbl ltr"; b.appendChild(l);
    ptsBox.appendChild(b); return b;
  });

  function clearPreset() { [].forEach.call(root.querySelectorAll(".preset"), function (p) { p.setAttribute("aria-pressed", "false"); }); }
  function swapSlots(a, b) { var t = order[a]; order[a] = order[b]; order[b] = t; t = Y[a]; Y[a] = Y[b]; Y[b] = t; }

  // drag: up/down shapes the curve, left/right moves the point and swaps it with its neighbour
  var moved = false;
  function posFrom(e) { var r = panel.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: 1 - (e.clientY - r.top) / r.height }; }
  pts.forEach(function (b, svc) {
    b.addEventListener("pointerdown", function (e) {
      e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add("drag"); ptsBox.classList.add("live");
      dragSlot = slotOf(svc); dragX = SX[dragSlot]; moved = false; select(svc, false, true);
    });
    b.addEventListener("pointermove", function (e) {
      if (dragSlot < 0 || order[dragSlot] !== svc) return;
      var p = posFrom(e); moved = true; clearPreset();
      Y[dragSlot] = Math.max(0.02, Math.min(0.98, p.y));
      var x = Math.max(0.02, Math.min(0.98, p.x));
      if (dragSlot < N - 1 && x > SX[dragSlot + 1] - 0.01) { swapSlots(dragSlot, dragSlot + 1); dragSlot++; select(svc, false, true); }
      else if (dragSlot > 0 && x < SX[dragSlot - 1] + 0.01) { swapSlots(dragSlot, dragSlot - 1); dragSlot--; select(svc, false, true); }
      var lo = dragSlot > 0 ? SX[dragSlot - 1] + 0.012 : 0.015, hi = dragSlot < N - 1 ? SX[dragSlot + 1] - 0.012 : 0.985;
      dragX = Math.max(lo, Math.min(hi, x)); schedule();
    });
    function up() {
      if (dragSlot < 0) return;
      b.classList.remove("drag"); ptsBox.classList.remove("live"); dragSlot = -1; dragX = null; draw();
      if (!moved) select(svc);
    }
    b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
    b.addEventListener("keydown", function (e) {
      var k = slotOf(svc), step = e.shiftKey ? 0.1 : 0.02;
      if (e.key === "ArrowUp") Y[k] = Math.min(0.98, Y[k] + step);
      else if (e.key === "ArrowDown") Y[k] = Math.max(0.02, Y[k] - step);
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        var dir = e.key === "ArrowRight" ? 1 : -1, j = k + dir; e.preventDefault();
        if (j < 0 || j >= N) return;
        if (e.altKey || e.shiftKey) { swapSlots(k, j); select(svc, true); draw(); }   // Shift/Alt + arrow swaps places
        else select(order[j], true);
        return;
      }
      else if (e.key === "Home") Y[k] = Y0[k];
      else return;
      e.preventDefault(); clearPreset(); schedule();
    });
    b.addEventListener("focus", function () { if (sel !== svc) select(svc); });
  });
  legend.addEventListener("click", function (e) { var b = e.target.closest("button[data-i]"); if (b) select(+b.getAttribute("data-i")); });

  // presets ease the curve into a ready-made look
  function tweenTo(target) {
    var from = Y.slice(), t0 = performance.now();
    if (reduce) { Y = target; draw(); return; }
    (function step(now) { var p = Math.min(1, (now - t0) / 450), e = 1 - Math.pow(1 - p, 3);
      Y = from.map(function (y, k) { return y + (target[k] - y) * e; }); draw(); if (p < 1) requestAnimationFrame(step); })(t0);
  }
  [].forEach.call(root.querySelectorAll(".preset"), function (btn) {
    btn.addEventListener("click", function () {
      var on = btn.getAttribute("aria-pressed") !== "true"; clearPreset();
      if (on) { btn.setAttribute("aria-pressed", "true"); var f = PRESETS[btn.getAttribute("data-preset")]; tweenTo(SX.map(function (x) { return Math.max(0.02, Math.min(0.98, f(x))); })); }
      else tweenTo(Y0.slice());
    });
  });
  function reset() { clearPreset(); order = order.map(function (_, k) { return k; }); tweenTo(Y0.slice()); select(sel, false, true); }
  document.getElementById("curve-reset").addEventListener("click", reset);
  panel.addEventListener("dblclick", function (e) { if (!e.target.closest(".pt,.ba-h")) reset(); });

  // before / after: drag the divider across the photo
  var cmp = document.getElementById("curve-compare"), ba = document.getElementById("ba"), baH = ba.querySelector(".ba-h");
  function setBA(p) { p = Math.max(4, Math.min(96, p)); root.style.setProperty("--ba", p + "%"); }
  cmp.addEventListener("click", function () {
    var on = cmp.getAttribute("aria-pressed") !== "true"; cmp.setAttribute("aria-pressed", on ? "true" : "false");
    root.classList.toggle("compare", on); ba.hidden = !on; if (on) setBA(50);
  });
  var baDrag = false;
  baH.addEventListener("pointerdown", function (e) { baDrag = true; baH.setPointerCapture(e.pointerId); e.preventDefault(); });
  baH.addEventListener("pointermove", function (e) { if (baDrag) setBA(posFrom(e).x * 100); });
  baH.addEventListener("pointerup", function () { baDrag = false; });
  baH.addEventListener("keydown", function (e) {
    var cur = parseFloat(getComputedStyle(root).getPropertyValue("--ba")) || 50;
    if (e.key === "ArrowLeft") { setBA(cur - 5); e.preventDefault(); } if (e.key === "ArrowRight") { setBA(cur + 5); e.preventDefault(); }
  });

  // the curve breathes once when it first comes into view
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io.disconnect();
      var t0 = performance.now();
      (function anim(now) {
        var p = Math.min(1, (now - t0) / 1400), a = Math.sin(p * Math.PI) * 0.12;
        Y = Y0.map(function (y, k) { return Math.max(0.02, Math.min(0.98, y + (k % 2 ? a : -a) * (k === 0 || k === N - 1 ? 0.5 : 1))); });
        draw(); if (p < 1) requestAnimationFrame(anim); else { Y = Y0.slice(); draw(); }
      })(t0);
      showTitle(sel);
    }, { threshold: 0.5 });
    io.observe(panel);
  } else showTitle(sel);

  imgO.addEventListener("load", readHist);
  if (imgO.complete && imgO.naturalWidth) readHist();
  select(0, false, true); draw();
})();

/* Every platform: Auto Reframe. One shot, re-cut live for each screen; drag to reframe; export queue */
(function () {
  var root = document.getElementById("reframe"); if (!root) return;
  var D = JSON.parse(document.getElementById("rf-data").textContent);
  var stage = document.getElementById("rf-stage"), crop = document.getElementById("rf-crop"), target = document.getElementById("rf-target");
  var video = stage.querySelector("video"), trackBtn = document.getElementById("rf-track");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = { "169": 1, "916": 0.31640625, "11": 0.5625, "tv": 1 };   // crop width as a share of the 16:9 frame
  var fmt = "169", auto = true, manual = 0.5, t0 = performance.now(), visible = false, hookN = 3;
  stage.classList.add("tracking");

  function subject(now) { return reduce ? 0.5 : 0.5 + 0.07 * Math.sin((now - t0) / 1600); }   // a gentle tracked move
  function layout(now) {
    var w = W[fmt], cx = auto ? subject(now || performance.now()) : manual;
    var left = Math.max(0, Math.min(1 - w, cx - w / 2));
    crop.style.left = (left * 100) + "%"; crop.style.width = (w * 100) + "%";
    target.style.left = ((cx - left) / w * 100) + "%";
  }
  var lid = 0;
  function loop(now) { lid = 0; if (!visible) return; if (auto && W[fmt] < 1) layout(now); kick(); }
  function kick() { if (!lid) lid = requestAnimationFrame(loop); }

  function setFormat(key) {
    fmt = key; var f = D.formats.filter(function (x) { return x.key === key; })[0];
    var sec = document.getElementById("formats"); if (sec) sec.setAttribute("data-f", key);
    stage.className = "rf-stage f-" + key + (auto ? " tracking" : "");
    [].forEach.call(root.querySelectorAll(".rf-fmt"), function (b) { var on = b.getAttribute("data-f") === key; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
    document.getElementById("rf-res").textContent = f.res;
    document.getElementById("rf-lab").textContent = f.label; document.getElementById("rf-plat").textContent = f.platforms; document.getElementById("rf-rule").textContent = f.rule;
    var card = document.getElementById("rf-card"); card.classList.remove("swap"); void card.offsetWidth; card.classList.add("swap");
    hookN = 3; document.getElementById("rf-hook").textContent = 3;
    layout();
  }
  root.querySelector(".rf-fmts").addEventListener("click", function (e) { var b = e.target.closest(".rf-fmt"); if (b) setFormat(b.getAttribute("data-f")); });
  function setAuto(on) { auto = on; trackBtn.setAttribute("aria-pressed", on ? "true" : "false"); stage.classList.toggle("tracking", on); layout(); }
  trackBtn.addEventListener("click", function () { setAuto(!auto); });

  // drag the crop window to reframe by hand
  var drag = null;
  crop.addEventListener("pointerdown", function (e) {
    if (W[fmt] >= 1) return; e.preventDefault(); crop.setPointerCapture(e.pointerId); crop.classList.add("drag");
    var r = stage.getBoundingClientRect(); drag = { x: e.clientX, c: auto ? subject(performance.now()) : manual, w: r.width }; setAuto(false);
  });
  crop.addEventListener("pointermove", function (e) {
    if (!drag) return; var w = W[fmt];
    manual = Math.max(w / 2, Math.min(1 - w / 2, drag.c + (e.clientX - drag.x) / drag.w)); layout();
  });
  function end() { drag = null; crop.classList.remove("drag"); }
  crop.addEventListener("pointerup", end); crop.addEventListener("pointercancel", end);

  // the 3-second hook counter on the vertical version
  setInterval(function () { if (!visible || fmt !== "916") return; hookN = hookN <= 1 ? 3 : hookN - 1; document.getElementById("rf-hook").textContent = hookN; }, 1000);

  // export queue, like Media Encoder: each version renders in turn and the frame follows
  var btn = document.getElementById("rf-export"), rows = [].slice.call(document.querySelectorAll("#rf-q li")), done = document.getElementById("rf-done");
  btn.addEventListener("click", function () {
    btn.disabled = true; done.textContent = "";
    rows.forEach(function (r) { r.className = ""; r.querySelector(".q-bar i").style.width = "0"; r.querySelector(".q-st").textContent = D.waiting; });
    (function next(i) {
      if (i >= rows.length) { done.textContent = "✓ " + D.all_done; btn.disabled = false; return; }
      var r = rows[i], bar = r.querySelector(".q-bar i"), start = performance.now(), dur = reduce ? 200 : 1100;
      setFormat(r.getAttribute("data-f")); r.className = "run"; r.querySelector(".q-st").textContent = D.rendering;
      (function step(now) {
        var p = Math.min(1, (now - start) / dur); bar.style.width = (p * 100) + "%";
        if (p < 1) requestAnimationFrame(step); else { r.className = "ok"; r.querySelector(".q-st").textContent = "✓ " + D.done; setTimeout(function () { next(i + 1); }, 250); }
      })(start);
    })(0);
  });

  // play only while on screen
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible) { if (!reduce) video.play().catch(function () {}); kick(); } else video.pause();
    }, { threshold: 0.2 }).observe(stage);
  } else { visible = true; video.play().catch(function () {}); }
  layout();
})();

/* How we work: a sequence. Drag the playhead along the ruler, or tap a step; it plays through once on first view */
(function () {
  var seq = document.getElementById("seq"); if (!seq) return;
  var reel = document.getElementById("reel"), clips = [].slice.call(reel.children), head = document.getElementById("seq-head");
  var ruler = document.getElementById("seq-ruler"), tc = document.getElementById("seq-tc"), N = clips.length, cur = -1, timer = null;
  var RTL = getComputedStyle(reel).direction === "rtl";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function placeHead() {
    if (cur < 0) return; var s = seq.getBoundingClientRect(), r = clips[cur].getBoundingClientRect();
    head.style.left = (r.left - s.left + r.width / 2) + "px";
  }
  function follow() { var t0 = performance.now(); (function f(now) { placeHead(); if (now - t0 < 650) requestAnimationFrame(f); })(t0); }
  function activate(i) {
    if (i === cur) return; cur = i;
    clips.forEach(function (c, k) { c.classList.toggle("on", k === i); c.setAttribute("aria-current", k === i ? "step" : "false"); });
    tc.textContent = "00:00:" + pad(12 * i + 4) + ":" + pad((i * 7) % 25);
    follow();
  }
  function stopAuto() { if (timer) { clearInterval(timer); timer = null; } }
  // zone under the pointer: equal shares of the ruler, in reading order
  function zone(clientX) {
    var r = ruler.getBoundingClientRect(), p = (clientX - r.left) / r.width; p = Math.max(0, Math.min(0.999, p));
    return Math.floor((RTL ? 1 - p : p) * N);
  }
  var drag = false;
  ruler.addEventListener("pointerdown", function (e) { drag = true; stopAuto(); ruler.setPointerCapture(e.pointerId); seq.classList.add("scrub"); move(e); });
  ruler.addEventListener("pointermove", function (e) { if (drag) move(e); });
  function move(e) { var s = seq.getBoundingClientRect(); head.style.left = (e.clientX - s.left) + "px"; var z = zone(e.clientX); if (z !== cur) { cur = -1; activate(z); seq.classList.add("scrub"); } }
  function up() { if (!drag) return; drag = false; seq.classList.remove("scrub"); follow(); }
  ruler.addEventListener("pointerup", up); ruler.addEventListener("pointercancel", up);
  clips.forEach(function (c, k) {
    c.addEventListener("click", function () { stopAuto(); activate(k); });
    c.addEventListener("keydown", function (e) {
      var next = RTL ? "ArrowLeft" : "ArrowRight", prev = RTL ? "ArrowRight" : "ArrowLeft";
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); stopAuto(); activate(k); }
      else if (e.key === next && k < N - 1) { e.preventDefault(); stopAuto(); activate(k + 1); clips[k + 1].focus(); }
      else if (e.key === prev && k > 0) { e.preventDefault(); stopAuto(); activate(k - 1); clips[k - 1].focus(); }
    });
  });
  addEventListener("resize", placeHead);
  activate(0);
  // first time it scrolls into view, the playhead plays through every step once
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io.disconnect(); var i = 0;
      timer = setInterval(function () { i++; if (i >= N) { stopAuto(); activate(0); return; } activate(i); }, 1300);
    }, { threshold: 0.6 });
    io.observe(seq);
  }
})();

/* Start with the problem: a formal presentation. On desktop the stage pins and builds slide by slide as you scroll */
(function () {
  var sec = document.getElementById("why"); if (!sec || !sec.classList.contains("pres")) return;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var track = sec.querySelector(".pres-track"), count = document.getElementById("pres-count"), bar = document.getElementById("pres-bar");
  var h = document.getElementById("pres-h"), step = 0, counted = false;
  // the headline builds word by word (whole words, so Arabic letters stay joined)
  var words = h.textContent.split(/(\s+)/); h.textContent = "";
  var k = 0; words.forEach(function (w) {
    if (!w) return; if (/^\s+$/.test(w)) { h.appendChild(document.createTextNode(w)); return; }
    var s = document.createElement("span"); s.className = "pw"; s.textContent = w; s.style.transitionDelay = (k++ * 110) + "ms"; h.appendChild(s);
  });
  function countUp() {
    if (counted) return; counted = true;
    [].forEach.call(sec.querySelectorAll("[data-n]"), function (b, i) {
      var raw = b.getAttribute("data-n"), m = /^(\d+)(.*)$/.exec(raw); if (!m) return;
      var to = +m[1], suf = m[2], t0 = performance.now() + i * 250, dur = 900;
      b.textContent = "0" + suf;
      (function f(now) { var p = Math.max(0, Math.min(1, (now - t0) / dur)), e = 1 - Math.pow(1 - p, 3);
        b.textContent = Math.round(to * e) + suf; if (p < 1) requestAnimationFrame(f); })(performance.now());
    });
  }
  function setStep(n) {
    if (n === step) return; step = n;
    for (var i = 1; i <= 4; i++) sec.classList.toggle("s" + i, i <= n);
    count.textContent = "0" + Math.max(1, n) + " / 04";
    if (n >= 4) countUp();
  }
  function showAll() { sec.classList.remove("on"); setStep(4); removeEventListener("scroll", onScroll); }
  document.getElementById("pres-all").addEventListener("click", showAll);
  var wide = window.matchMedia("(min-width: 901px)").matches;
  if (reduce) { sec.classList.remove("on"); setStep(4); return; }
  if (!wide) {   // phones: no pinning, each part builds as it scrolls into view
    sec.classList.add("on"); sec.querySelector(".pres-track").style.height = "auto";
    sec.querySelector(".pres-stage").style.position = "relative"; sec.querySelector(".pres-stage").style.height = "auto";
    var parts = [".ps1", ".ps2", ".ps3", ".ps4"].map(function (s) { return sec.querySelector(s); });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) setStep(Math.max(step, parts.indexOf(e.target) + 1)); }); }, { threshold: 0.5 });
    parts.forEach(function (p) { io.observe(p); }); return;
  }
  sec.classList.add("on");
  function onScroll() {
    var r = track.getBoundingClientRect(), total = track.offsetHeight - (innerHeight - 72);
    var p = Math.max(0, Math.min(1, (72 - r.top) / Math.max(1, total)));
    bar.style.height = (p * 100) + "%";
    if (r.top < innerHeight * 0.6) setStep(Math.min(4, 1 + Math.floor(p * 4.2)));
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
})();

/* Every platform: the frame guides in the background drift gently with the mouse */
(function () {
  var sec = document.getElementById("formats"), bg = document.getElementById("fbg"); if (!sec || !bg) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var items = [].slice.call(bg.children), raf = 0, mx = 0, my = 0;
  sec.addEventListener("mousemove", function (e) {
    var r = sec.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - 0.5; my = (e.clientY - r.top) / r.height - 0.5;
    if (!raf) raf = requestAnimationFrame(function () { raf = 0;
      items.forEach(function (it, k) { var d = (k + 1) * 6; it.style.transform = "translate(" + (mx * d) + "px," + (my * d) + "px)"; }); });
  });
})();

/* Start with the problem: an illustrated motion film (brand shapes), driven by one clock so it can be scrubbed */
(function () {
  var film = document.getElementById("film"); if (!film) return;
  var D = JSON.parse(document.getElementById("film-data").textContent);
  var RTL = document.documentElement.dir === "rtl", T = 16, CH = [0, 3, 6, 9, 12.5];
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };
  var tangle = $("fm-tangle"), straight = $("fm-straight"), roll = $("fm-roll"), q = $("fm-q"), qdot = $("fm-qdot");
  var shortP = $("fm-short"), wall = $("fm-wall"), longP = $("fm-long"), target = $("fm-target"), tri = $("fm-tri");
  var title = $("film-title"), sub = $("film-sub"), stats = [].slice.call($("film-stats").children);
  var play = $("film-play"), tc = $("film-tc"), track = $("film-track"), fill = $("film-fill"), head = $("film-head");
  var chBtns = [].slice.call($("film-chapters").children);
  if (RTL) $("fm-mir").setAttribute("transform", "translate(1600 0) scale(-1 1)");
  var Lt = tangle.getTotalLength(), Ls = straight.getTotalLength(), Lq = q.getTotalLength(), Lsh = shortP.getTotalLength(), Ll = longP.getTotalLength();
  [[tangle, Lt], [straight, Ls], [q, Lq]].forEach(function (a) { a[0].style.strokeDasharray = a[1]; });
  CH.forEach(function (c) { var m = document.createElement("span"); m.className = "mk"; m.style.left = (c / T * 100) + "%"; track.appendChild(m); });

  function cl(x) { return Math.max(0, Math.min(1, x)); }
  function seg(t, a, b) { return cl((t - a) / (b - a)); }
  function ez(x) { return 1 - Math.pow(1 - x, 3); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function op(el, v) { el.style.opacity = v; }

  // titles: words appear one after another (whole words, so Arabic stays joined)
  var titleKey = null, titleStart = 0;
  function setTitle(key, text, start, accentAfterComma) {
    if (key === titleKey) return; titleKey = key; titleStart = start; title.innerHTML = "";
    if (!text) return; var after = false;
    text.split(/(\s+)/).forEach(function (w) {
      if (!w) return; if (/^\s+$/.test(w)) { title.appendChild(document.createTextNode(w)); return; }
      var s = document.createElement("span"); s.className = "w" + (after && accentAfterComma ? " acc" : ""); s.textContent = w; title.appendChild(s);
      if (/[،,]$/.test(w)) after = true;
    });
  }
  var subKey = null;
  function setSub(key, html) { if (key === subKey) return; subKey = key; sub.classList.remove("in"); if (html) { sub.innerHTML = html; void sub.offsetWidth; sub.classList.add("in"); } }

  function along(path, L, p) { var a = path.getPointAtLength(L * cl(p)), b = path.getPointAtLength(Math.min(L, L * cl(p) + 2)); return { x: a.x, y: a.y, r: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI }; }

  function render(t) {
    // 1. the problem: a tangle draws itself
    var tOut = seg(t, 4.0, 5.2);
    tangle.style.strokeDashoffset = Lt * (1 - ez(seg(t, 0.3, 2.4)));
    op(tangle, 1 - tOut);
    // 2. not the service: the record dot rolls in and untangles it into a calm line
    var rIn = ez(seg(t, 3.0, 4.2)), rx = -60 + (800 + 60) * rIn, rOut = seg(t, 6.0, 6.4);
    roll.setAttribute("transform", "translate(" + rx + " 398) rotate(" + (rx / (2 * Math.PI * 38) * 360) + ") scale(" + (1 - rOut) + ")");
    op(roll, t >= 3 ? 1 - rOut : 0);
    straight.style.strokeDashoffset = Ls * (1 - ez(seg(t, 4.0, 5.4)));
    op(straight, (t >= 4 ? 1 : 0) * (1 - seg(t, 6.0, 6.5)));
    // 3. the question: the line becomes a question mark
    q.style.strokeDashoffset = Lq * (1 - ez(seg(t, 6.3, 7.8)));
    var qOut = seg(t, 9.0, 9.4);
    op(q, (t >= 6.3 ? 1 : 0) * (1 - qOut));
    var qd = ez(seg(t, 7.7, 8.1)); qdot.setAttribute("transform", "translate(800 556) scale(" + qd + ") translate(-800 -556)"); op(qdot, qd * (1 - qOut));
    // 4. after the first answer: the play triangle hits a wall, turns back, and takes the longer road
    var s4 = seg(t, 9.0, 9.4) * (1 - seg(t, 12.3, 12.7));
    [shortP, longP, wall, target].forEach(function (e) { op(e, s4); }); op(tri, s4);
    var pos;
    if (t < 10.4) pos = along(shortP, Lsh, 0.92 * ez(seg(t, 9.4, 10.4)));
    else if (t < 10.7) { pos = along(shortP, Lsh, 0.92); pos.x += Math.sin((t - 10.4) * 60) * 6 * (1 - seg(t, 10.4, 10.7)); }
    else if (t < 11.1) { pos = along(shortP, Lsh, 0.92 * (1 - ez(seg(t, 10.7, 11.1)))); pos.r += 180 * (1 - seg(t, 10.7, 10.85)) * 0; }
    else pos = along(longP, Ll, ez(seg(t, 11.1, 12.3)));
    tri.setAttribute("transform", "translate(" + pos.x + " " + pos.y + ") rotate(" + pos.r + ")");
    wall.style.fill = (t > 10.35 && t < 10.75) ? "var(--fuchsia)" : "";
    var pulse = t > 12.1 ? 1 + 0.35 * Math.sin((t - 12.1) * 9) * (1 - seg(t, 12.1, 12.7)) : 1;
    target.setAttribute("transform", "translate(1260 370) scale(" + pulse + ") translate(-1260 -370)");
    // 5. in numbers: each figure arrives as a small animated drawing
    stats.forEach(function (li, k) {
      var a = 12.9 + k * 0.45; li.classList.toggle("in", t > a);
      var b = li.querySelector("b"), m = /^(\d+)(.*)$/.exec(b.getAttribute("data-n"));
      if (m) b.textContent = Math.round(+m[1] * ez(seg(t, a, a + 0.8))) + m[2];
    });
    var hand = film.querySelector(".hand"); if (hand) hand.style.transform = "rotate(" + (720 * ez(seg(t, 13.4, 15.2))) + "deg)";
    // titles and captions
    if (t < 3) setTitle("t1", D.t1, 0.4, false); else if (t < 6) setTitle("t2", D.t2, 3.0, true);
    else if (t < 12.5) setTitle(null, "", 0); else setTitle("n", D.nums, 12.6, false);
    [].forEach.call(title.querySelectorAll(".w"), function (w, i) { w.classList.toggle("in", t > titleStart + i * 0.12); });
    if (t >= 6.3 && t < 9.1) setSub("q", D.q); else if (t >= 9.3 && t < 12.4) setSub("k", D.k); else setSub(null, "");
    // player chrome
    var f = Math.floor(t * 25); tc.textContent = "00:00:" + pad(Math.floor(f / 25)) + ":" + pad(f % 25);
    fill.style.width = (t / T * 100) + "%"; head.style.left = (t / T * 100) + "%"; track.setAttribute("aria-valuenow", Math.round(t));
    var ch = 0; CH.forEach(function (c, i) { if (t >= c) ch = i; });
    chBtns.forEach(function (b, i) { b.classList.toggle("on", i === ch); });
  }

  var t = 0, playing = false, last = 0, started = false, visible = false, autoPaused = false;
  function setBtn() {
    var ended = t >= T && !playing;
    play.classList.toggle("playing", playing); play.classList.toggle("ended", ended);
    play.setAttribute("aria-label", play.getAttribute(ended ? "data-replay" : playing ? "data-pause" : "data-play"));
  }
  var fid = 0;
  function next() { if (!fid) fid = requestAnimationFrame(tick); }        // never more than one loop at a time
  function tick(now) {
    fid = 0; if (!playing) return;
    t = Math.min(T, t + Math.max(0, now - last) / 1000); last = now; render(t);
    if (t >= T) { playing = false; setBtn(); return; }
    next();
  }
  function start() { if (t >= T) t = 0; playing = true; started = true; last = performance.now(); setBtn(); next(); }
  function stop() { playing = false; setBtn(); }
  function seek(x) { t = Math.max(0, Math.min(T, x)); render(t); setBtn(); }
  play.addEventListener("click", function () { autoPaused = false; playing ? stop() : start(); });

  var drag = false;
  function fromEvent(e) { var r = track.getBoundingClientRect(); return (e.clientX - r.left) / r.width * T; }
  track.addEventListener("pointerdown", function (e) { drag = true; track.setPointerCapture(e.pointerId); var was = playing; stop(); seek(fromEvent(e)); track.dataset.was = was ? "1" : ""; });
  track.addEventListener("pointermove", function (e) { if (drag) seek(fromEvent(e)); });
  function drop() { if (!drag) return; drag = false; if (track.dataset.was) start(); }
  track.addEventListener("pointerup", drop); track.addEventListener("pointercancel", drop);
  track.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { seek(t + 1); e.preventDefault(); } else if (e.key === "ArrowLeft") { seek(t - 1); e.preventDefault(); }
    else if (e.key === " " || e.key === "Enter") { e.preventDefault(); playing ? stop() : start(); }
  });
  chBtns.forEach(function (b, i) { b.addEventListener("click", function () {
    var end = i < CH.length - 1 ? CH[i + 1] - 0.05 : T;
    if (reduce) seek(end); else { seek(CH[i]); start(); }
  }); });

  if (reduce) { seek(T); return; }
  seek(0);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible) { if (!started || autoPaused) { autoPaused = false; start(); } }
      else if (playing) { autoPaused = true; stop(); }
    }, { threshold: 0.55 }).observe(film);
  } else start();
})();

/* Site-wide background: a few small filled brand shapes (the A triangle, the record dot, the mark),
   far away and out of focus, drifting slowly in layers of depth. They take the tone of the section
   behind them. Shapes are pre-blurred once into sprites, so each frame is only a handful of image draws. */
(function () {
  var main = document.querySelector("main"); if (!main) return;
  var hosts = [].slice.call(document.querySelectorAll("main > section")); if (!hosts.length) hosts = [main];
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var small = window.matchMedia && matchMedia("(max-width: 900px)").matches;
  var cv = document.createElement("canvas"); cv.className = "bgfx"; cv.setAttribute("aria-hidden", "true");
  document.body.insertBefore(cv, document.body.firstChild);
  var ctx = cv.getContext("2d"); if (!ctx) return;
  document.documentElement.classList.add("has-bgfx");

  function toneOf(el) {
    var c = getComputedStyle(el).backgroundColor, m = c.match(/\d+(\.\d+)?/g);
    if (!m || (m.length > 3 && +m[3] === 0)) return "lt";
    return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255 > 0.6 ? "lt" : "dk";
  }
  var secs = hosts.map(function (h) { return { el: h, tone: toneOf(h), y0: 0, y1: 0 }; });
  function measure() { var sy = scrollY; secs.forEach(function (s) { var r = s.el.getBoundingClientRect(); s.y0 = r.top + sy; s.y1 = r.bottom + sy; }); }
  function toneAt(docY) { for (var i = 0; i < secs.length; i++) if (docY >= secs[i].y0 && docY < secs[i].y1) return secs[i].tone; return "lt"; }

  /* sprites: kind x colour x blur, drawn once */
  var COLORS = { paper: "247,244,245", ink: "33,16,41", fuchsia: "173,32,116", gold: "231,193,115" };
  var BLURS = [2, 5, 9], SZ = 64, PAD = 24, sprites = {};
  var MARK = typeof Path2D === "function" ? new Path2D("M60 0 74 28 42 92 106 92 120 104 0 104Z") : null;
  function path(g, kind) {
    g.beginPath();
    if (kind === "dot") g.arc(0, 0, SZ / 2, 0, 6.2832);
    else if (kind === "tri") { var r = SZ / 2; g.moveTo(0, -r); g.lineTo(r * 0.92, r * 0.62); g.lineTo(-r * 0.92, r * 0.62); g.closePath(); }
    g.fill();
    if (kind === "mark" && MARK) { g.save(); g.scale(SZ / 120, SZ / 120); g.translate(-60, -52); g.fill(MARK); g.beginPath(); g.arc(73, 64, 14, 0, 6.2832); g.fill(); g.restore(); }
  }
  function sprite(kind, col, b) {
    var key = kind + col + b; if (sprites[key]) return sprites[key];
    var c = document.createElement("canvas"), W = SZ + PAD * 2; c.width = c.height = W;
    var g = c.getContext("2d");
    // the shadow trick blurs in every browser: draw the shape far off-canvas and keep only its soft shadow
    g.shadowColor = "rgb(" + COLORS[col] + ")"; g.shadowBlur = b; g.shadowOffsetX = 1000;
    g.fillStyle = "#000"; g.translate(W / 2 - 1000, W / 2); path(g, kind);
    return (sprites[key] = c);
  }

  /* the shapes: depth z 0 (far) .. 1 (nearer, still soft) */
  function rnd(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }
  var R = rnd(11), N = small ? 12 : 22, S = [];
  var KINDS = ["dot", "tri", "dot", "mark", "tri", "dot"];
  for (var i = 0; i < N; i++) {
    var z = Math.pow(R(), 1.4), u = R();
    if (u > 0.3 && u < 0.7 && R() > 0.35) u = u < 0.5 ? u - 0.22 : u + 0.22;     // most of them away from the reading column
    var acc = R();
    S.push({ k: KINDS[i % KINDS.length], z: z, u: u, v: R(), size: 8 + z * 30 + (KINDS[i % KINDS.length] === "mark" ? 10 : 0),
      b: z > 0.66 ? 0 : z > 0.33 ? 1 : 2, acc: acc > 0.86 ? "fuchsia" : acc > 0.8 ? "gold" : null,
      w1: 0.05 + R() * 0.08, w2: 0.04 + R() * 0.07, ph: R() * 6.28, amp: 10 + z * 26, rot: R() * 6.28, vr: (R() - 0.5) * 0.12 });
  }

  var vw = 0, vh = 0, mx = 0, my = 0, tmx = 0, tmy = 0, time = R() * 100;
  function size() { vw = innerWidth; vh = innerHeight; cv.width = vw; cv.height = vh; measure(); }
  function frame(dt) {
    time += dt; mx += (tmx - mx) * Math.min(1, dt * 2); my += (tmy - my) * Math.min(1, dt * 2);
    var sy = scrollY, span = vh + 140;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, vw, vh);
    for (var i = 0; i < S.length; i++) {
      var s = S[i], par = 0.12 + s.z * 0.38;
      var x = s.u * vw + Math.sin(time * s.w1 + s.ph) * s.amp - mx * (6 + s.z * 18);
      var y = s.v * span - sy * par + Math.cos(time * s.w2 + s.ph) * s.amp - my * (6 + s.z * 18);
      y = ((y % span) + span) % span - 70;
      var tone = toneAt(y + sy), col = s.acc || (tone === "lt" ? "ink" : "paper");
      var a = s.acc ? (tone === "lt" ? 0.16 : 0.22) : (tone === "lt" ? 0.05 : 0.075);
      a *= 0.55 + s.z * 0.6;
      var spr = sprite(s.k, col, BLURS[s.b]), scale = s.size / SZ, w = spr.width * scale;
      ctx.globalAlpha = a;
      ctx.setTransform(1, 0, 0, 1, x, y); ctx.rotate(s.rot + time * s.vr);
      ctx.drawImage(spr, -w / 2, -w / 2, w, w);
    }
    ctx.globalAlpha = 1;
  }
  size();
  addEventListener("resize", function () { size(); secs.forEach(function (s) { s.tone = toneOf(s.el); }); frame(0); });
  addEventListener("load", measure);
  setInterval(measure, 3000);
  if (reduce) { frame(0); addEventListener("scroll", function () { requestAnimationFrame(function () { frame(0); }); }, { passive: true }); return; }
  if (!small) addEventListener("mousemove", function (e) { tmx = e.clientX / vw - 0.5; tmy = e.clientY / vh - 0.5; }, { passive: true });
  var last = performance.now(), run = !document.hidden, rid = 0;
  function loop(now) {
    rid = 0; if (!run) return;
    var dt = (now - last) / 1000;
    if (dt >= 1 / 30 - 0.002) { last = now; frame(Math.min(dt, 0.1)); }
    kick();
  }
  function kick() { if (!rid) rid = requestAnimationFrame(loop); }      // never more than one loop at a time
  frame(0); kick();
  document.addEventListener("visibilitychange", function () { run = !document.hidden; if (run) { last = performance.now(); kick(); } });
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
  function camFor(k) { var p = L.pos[k]; return { cx: p.x + W / 2, cy: p.y + H / 2 - 4, z: zFit(W + 130, H + 70) }; }
  function camZoom(k) { var c = camFor(k); c.z *= 1.12; c.cy -= 30; return c; }
  function camTitle() {
    var p = L.pos[0], tw = Math.max(W, L.titleW || W);
    return { cx: rtl ? p.x + W - tw / 2 : p.x + tw / 2, cy: (TITLE_Y + p.y + H * 0.6) / 2, z: zFit(tw + 160, (p.y + H * 0.6 - TITLE_Y) + 120) };
  }
  function camClient() { var c = camFor(2); c.cx += L.pin.side * (L.cols > 1 ? 120 : 0); c.z *= L.cols > 1 ? 0.86 : 1; return c; }
  function camAll() { var h = L.bounds.y1 - L.bounds.y0; return { cx: L.bounds.w / 2, cy: L.bounds.y0 + h / 2, z: Math.min(L.vw / (L.bounds.w + 140), L.vh / (h + 120)) }; }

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
  function want() { return visible && !hover && !focus && !reduce; }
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
  render(0);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; kick(); }, { threshold: 0.35 }).observe(view);
  } else { visible = true; kick(); }
})();
