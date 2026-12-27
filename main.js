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
    errReq: "بعض الحقول ما زالت فارغة.", errReach: "اكتب بريداً صحيحاً، أو رقم هاتف.",
    errSvc: "اختر شيئاً واحداً على الأقل.", errBot: "أكّد أنك لست روبوتاً.",
    errSend: "لم تصل الرسالة. حاول مجدداً، أو راسلنا على info@askonltd.com.", wait: "لحظة، قبل الإرسال مجدداً."
  } : {
    sending: "Sending…", ok: "Received. We’ll be in touch soon.",
    errReq: "A few fields are still empty.", errReach: "Enter a valid email, or a phone number.",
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
  function isMail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }
  function reach(v) { return isMail(v) || (/^[+\d\s().\-٠-٩]+$/.test(v.trim()) && v.replace(/[^\d٠-٩]/g, "").length >= 7); }   // an email or a phone number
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
        if (el.type !== "email" && el.type !== "checkbox") el.setCustomValidity(el.value.trim() && (!el.hasAttribute("data-reach") || reach(el.value)) ? "" : " ");
      });
      var bad = [].slice.call(form.querySelectorAll("input:invalid,select:invalid,textarea:invalid"));
      if (bad.length) {
        bad.forEach(function (el) { el.setAttribute("aria-invalid", "true"); });
        say(bad.length === 1 && bad[0].hasAttribute("data-reach") && bad[0].value.trim() ? T.errReach : T.errReq, "err"); bad[0].focus(); return;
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
          var ref = V.ref(), to = form.elements.namedItem("email").value.trim();
          // the template replies to {{email}}: when the visitor leaves a phone number, keep that address valid and put the number in the message
          job = window.emailjs.send(CFG.service, tpl, {
            name: form.elements.namedItem("name").value.trim(), email: isMail(to) ? to : "info@askonltd.com", ref: ref,
            message: form.elements.namedItem("message").value.trim() + "\n\n— " + to + "\n— Ref: " + ref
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

/* Edit timeline (home page): one line, eight names, one record dot that travels with the visitor */
(function () {
  var secs = [].slice.call(document.querySelectorAll("main > section[data-clip]"));
  if (!secs.length) return;
  var bar = document.createElement("nav");
  bar.className = "timeline"; bar.setAttribute("aria-label", document.documentElement.lang === "ar" ? "أقسام الصفحة" : "Page sections");
  secs.forEach(function (s) { var a = document.createElement("a"); a.href = "#" + s.id; a.textContent = s.getAttribute("data-clip"); bar.appendChild(a); });
  var now = document.createElement("span"), dot = document.createElement("i");
  now.className = "tl-now"; now.setAttribute("aria-hidden", "true"); dot.className = "tl-dot"; dot.setAttribute("aria-hidden", "true");
  bar.appendChild(now); bar.appendChild(dot);
  document.body.appendChild(bar); document.body.classList.add("has-bar");
  var links = [].slice.call(bar.querySelectorAll("a")), rtl = document.documentElement.dir === "rtl", tick = false, X = [], Y = [], phone = false, was = -1;
  function size() {
    var w = bar.clientWidth, st = getComputedStyle(bar), pad = parseFloat(st.paddingLeft);
    phone = getComputedStyle(links[0]).display === "none";
    if (phone) { var a = pad + 8, b = w - pad - 8; X = secs.map(function (e, i) { var p = i / (secs.length - 1), L = b - a - 118; return rtl ? b - 118 - L * p : a + 118 + L * p; }); }
    else X = links.map(function (a) { return a.offsetLeft + a.offsetWidth / 2; });
    Y = secs.map(function (s) { return s.getBoundingClientRect().top + scrollY; }); Y.push(document.documentElement.scrollHeight);
    draw();
  }
  function draw() {
    tick = false;
    var y = scrollY + innerHeight * 0.4, cur = 0, end = scrollY >= document.documentElement.scrollHeight - innerHeight - 4;
    for (var i = 0; i < secs.length; i++) if (Y[i] <= y) cur = i;
    if (end) cur = secs.length - 1;
    // the dot rests under a name while its section is read, then rides to the next one over the last stretch
    var p = Math.max(0, Math.min(1, (y - Y[cur]) / Math.max(1, Y[cur + 1] - Y[cur]))), k = Math.max(0, (p - 0.75) / 0.25); k = k * k * (3 - 2 * k);
    var x = X[cur] + ((cur < secs.length - 1 ? X[cur + 1] : X[cur]) - X[cur]) * k;
    dot.style.transform = "translateX(" + x.toFixed(1) + "px)";
    if (cur !== was) {
      was = cur; now.textContent = links[cur].textContent;
      links.forEach(function (a, i) { a.classList.toggle("on", i === cur); if (i === cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      bar.classList.toggle("lt", !secs[cur].classList.contains("on-ink"));
    }
    document.body.classList.toggle("at-top", scrollY < 40);
  }
  function req() { if (!tick) { tick = true; requestAnimationFrame(draw); } }
  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", size); addEventListener("load", size);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
  if ("ResizeObserver" in window) new ResizeObserver(size).observe(document.querySelector("main"));
  size();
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
  var groups = [".common"];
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
