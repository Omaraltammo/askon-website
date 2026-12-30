"use strict";
/* Motion. Three answers, in this order: what the visitor chose here (footer switch, or the note below), then what the device asks for.
   Windows turns "animation effects" off on many laptops without the owner knowing, so when the device is the one asking, the page says so and offers motion in one tap. */
(function () {
  var pick = null, mm = window.matchMedia ? window.matchMedia.bind(window) : null, os = !!mm && mm("(prefers-reduced-motion: reduce)").matches, de = document.documentElement;
  try { pick = localStorage.getItem("askon-still"); } catch (e) {}
  var still = pick === "1" || (os && pick !== "0");
  if (pick === "1") de.classList.add("still"); else if (os && pick === "0") de.classList.add("go");
  if (mm && still !== os) window.matchMedia = function (q) {
    if (/prefers-reduced-motion:\s*reduce/.test(q)) return { matches: still, media: q, onchange: null, addListener: function () {}, removeListener: function () {}, addEventListener: function () {}, removeEventListener: function () {} };
    return mm(q);
  };
  function set(v) { try { localStorage.setItem("askon-still", v); sessionStorage.setItem("askon-y", String(scrollY)); } catch (e) {} location.reload(); }
  function wire() {
    var b = document.getElementById("motion-tgl"); if (b) { b.setAttribute("aria-pressed", still ? "true" : "false"); b.querySelector(".ml").textContent = b.getAttribute(still ? "data-off" : "data-on"); b.addEventListener("click", function () { set(still ? "0" : "1"); }); }
    try { var y = sessionStorage.getItem("askon-y"); if (y) { sessionStorage.removeItem("askon-y"); scrollTo(0, +y); } } catch (e) {}
    var no = null; try { no = sessionStorage.getItem("askon-note"); } catch (e) {} if (!os || pick !== null || no) return; var ar = de.lang === "ar", n = document.createElement("div"); n.className = "mnote"; n.setAttribute("role", "region"); n.setAttribute("aria-label", ar ? "الحركة" : "Motion");
    n.innerHTML = "<p>" + (ar ? "الحركة متوقّفة من إعدادات جهازك." : "Motion is off in your device settings.") + '</p><button type="button" class="mgo"><i></i>' + (ar ? "شغّل الحركة" : "Play motion") + '</button><button type="button" class="mno">' + (ar ? "ليس الآن" : "Not now") + "</button>";
    n.querySelector(".mgo").addEventListener("click", function () { set("0"); }); n.querySelector(".mno").addEventListener("click", function () { n.remove(); try { sessionStorage.setItem("askon-note", "1"); } catch (e) {} }); document.body.appendChild(n);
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
    document.addEventListener("askon-scene", function (e) { if (e.detail.id === "about" || e.detail.id === "contact") load(); });
    if (!("IntersectionObserver" in window)) { load(); return; }
    var io = new IntersectionObserver(function (es) { if (document.documentElement.classList.contains("deck") && f.closest(".vp")) return; if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); load(); } }, { rootMargin: "900px 0px" });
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

/* Edit timeline (home page): one line that fills, eight names. The travelling dot itself lives in the page (home.js) */
(function () {
  var secs = [].slice.call(document.querySelectorAll("main section[data-clip]"));
  if (!secs.length) return;
  var bar = document.createElement("nav");
  bar.className = "timeline"; bar.setAttribute("aria-label", document.documentElement.lang === "ar" ? "أقسام الصفحة" : "Page sections");
  secs.forEach(function (s) { var a = document.createElement("a"); a.href = "#" + s.id; a.textContent = s.getAttribute("data-clip"); bar.appendChild(a); });
  var now = document.createElement("span"), dot = document.createElement("i");
  now.className = "tl-now"; now.setAttribute("aria-hidden", "true"); dot.className = "tl-fill"; dot.setAttribute("aria-hidden", "true");
  bar.appendChild(now); bar.appendChild(dot);
  document.body.appendChild(bar); document.body.classList.add("has-bar");
  var links = [].slice.call(bar.querySelectorAll("a")), rtl = document.documentElement.dir === "rtl", tick = false, X = [], Y = [], was = -1;
  function size() {
    var phone = getComputedStyle(links[0]).display === "none", W = phone ? 0 : bar.getBoundingClientRect().width, st = getComputedStyle(bar), a = parseFloat(st.paddingLeft), w = W - a - parseFloat(st.paddingRight);
    X = links.map(function (l, i) { if (phone) return (i + 0.5) / links.length; var c = l.offsetLeft + l.offsetWidth / 2 - a; return (rtl ? w - c : c) / w; });
    Y = secs.map(function (s) { return s.getBoundingClientRect().top + scrollY; }); Y.push(document.documentElement.scrollHeight);
    draw();
  }
  function mark(cur, x) {
    dot.style.transform = "scaleX(" + Math.min(1, x).toFixed(4) + ")"; if (cur === was) return;
    was = cur; now.textContent = links[cur].textContent;
    links.forEach(function (a, i) { a.classList.toggle("on", i === cur); if (i === cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
  }
  // when the home page plays as scenes (home.js), the scenes say where the visitor is
  document.addEventListener("askon-scene", function (e) {
    var i = -1; secs.forEach(function (s, k) { if (s.id === e.detail.id) i = k; }); if (i < 0) i = Math.max(0, was);
    var a = X[i], z = i < secs.length - 1 ? X[i + 1] : 1; mark(i, i === secs.length - 1 ? 1 : a + (z - a) * e.detail.f * 0.8); bar.classList.toggle("lt", e.detail.light); document.body.classList.toggle("at-top", i === 0);
  });
  function draw() {
    tick = false; if (document.documentElement.classList.contains("deck")) return;
    var y = scrollY + innerHeight * 0.4, cur = 0, end = scrollY >= document.documentElement.scrollHeight - innerHeight - 4;
    for (var i = 0; i < secs.length; i++) if (Y[i] <= y) cur = i;
    if (end) cur = secs.length - 1;
    // the dot rests under a name while its section is read, then rides to the next one over the last stretch
    var p = Math.max(0, Math.min(1, (y - Y[cur]) / Math.max(1, Y[cur + 1] - Y[cur]))), k = Math.max(0, (p - 0.75) / 0.25); k = k * k * (3 - 2 * k);
    var x = X[cur] + ((cur < secs.length - 1 ? X[cur + 1] : X[cur]) - X[cur]) * k;
    mark(cur, end ? 1 : x); bar.classList.toggle("lt", !secs[cur].classList.contains("on-ink"));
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
  if (document.body.classList.contains("page-suite") || document.body.classList.contains("page-map")) setActive(byKey.projects);
  else {
    var secs = ["services", "about", "contact"].map(function (k) { return document.getElementById(k); }).filter(Boolean);
    if (secs.length && "IntersectionObserver" in window) {
      document.addEventListener("askon-scene", function (e) { var a = byKey[e.detail.id] || null; if (a !== active) setActive(a); });
      var io = new IntersectionObserver(function (es) {
        if (document.documentElement.classList.contains("deck")) return;
        es.forEach(function (e) { if (e.isIntersecting && (!hot || hot === active)) setActive(byKey[e.target.id]); else if (e.isIntersecting) active = byKey[e.target.id]; });
      }, { rootMargin: "-45% 0px -50% 0px" });
      secs.forEach(function (s) { io.observe(s); });
      var top = document.getElementById("top");
      if (top) new IntersectionObserver(function (es) { if (es[0].isIntersecting && !document.documentElement.classList.contains("deck")) setActive(null); }, { rootMargin: "-45% 0px -50% 0px" }).observe(top);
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
  var hosts = [].slice.call(document.querySelectorAll("main section")); if (!hosts.length) hosts = [main];
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var small = window.matchMedia && matchMedia("(max-width: 900px)").matches;
  var cv = document.createElement("canvas"); cv.className = "bgfx"; cv.setAttribute("aria-hidden", "true");
  document.body.insertBefore(cv, document.body.firstChild);
  var ctx = cv.getContext("2d"); if (!ctx) return;
  document.documentElement.classList.add("has-bgfx"); cv.id = "bgfx";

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
    var D = window.ASKON && ASKON.deck && ASKON.deck.on ? ASKON.deck : null; if (D && !cv.parentNode) return;
    var sy = D ? D.flow : scrollY, span = vh + 140, B = window.ASKON && ASKON.ball;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, vw, vh);
    for (var i = 0; i < S.length; i++) {
      var s = S[i], par = 0.12 + s.z * 0.38;
      var x = s.u * vw + Math.sin(time * s.w1 + s.ph) * s.amp - mx * (6 + s.z * 18);
      var y = s.v * span - sy * par + Math.cos(time * s.w2 + s.ph) * s.amp - my * (6 + s.z * 18);
      y = ((y % span) + span) % span - 70;
      if (B && D) {      // the dot parts them as it passes, and a slide carries them along
        var ex = x + (s.ox || 0) - B.x, ey = y + (s.oy || 0) - B.y, dd = Math.sqrt(ex * ex + ey * ey) || 1, near = Math.max(0, 1 - dd / 380), sp = Math.min(60, Math.sqrt(B.vx * B.vx + B.vy * B.vy));
        s.ox = ((s.ox || 0) + (ex / dd) * near * near * sp * 1.5 + B.vx * near * 0.7 + D.wind.x * (0.3 + s.z)) * 0.93; s.oy = ((s.oy || 0) + (ey / dd) * near * near * sp * 1.5 + B.vy * near * 0.7 + D.wind.y * (0.3 + s.z)) * 0.93;
        x += s.ox; y += s.oy;
      }
      var tone = D ? D.tone : toneAt(y + sy), col = s.acc || (tone === "lt" ? "ink" : "paper");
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
  var last = performance.now(), run = !document.hidden, rid = 0, prev = 0, seen = 0, slow = 0;
  function loop(now) {
    rid = 0; if (!run) return;
    var gap = now - prev; prev = now; if (gap < 400 && ++seen > 40) { slow += gap > 34 ? 1 : 0; if (seen === 160) { if (slow > 70) { document.documentElement.classList.add("lite"); run = false; return; } seen = 40; slow = 0; } }      // a slow machine: the drifting shapes stop first, so that the dot stays smooth
    var dt = (now - last) / 1000;
    if (dt >= 1 / 30 - 0.002) { last = now; frame(Math.min(dt, 0.1)); }
    kick();
  }
  function kick() { if (!rid) rid = requestAnimationFrame(loop); }      // never more than one loop at a time
  frame(0); kick();
  document.addEventListener("visibilitychange", function () { if (document.documentElement.classList.contains("lite")) return; run = !document.hidden; if (run) { last = prev = performance.now(); kick(); } });
})();

/* Small helpers shared by home.js and projects.js */
var ASKON = (function () {
  var de = document.documentElement, reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var small = window.matchMedia && matchMedia("(max-width: 900px)").matches, net = navigator.connection || {};
  return {
    rtl: de.dir === "rtl", reduce: reduce,
    video: !reduce && !small && !net.saveData && !/2g|3g/.test(net.effectiveType || ""),      // phones and slow lines keep the still photos
    small: function () { return matchMedia("(max-width: 900px)").matches; },
    all: function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); },
    clamp: function (x, a, b) { return Math.max(a, Math.min(b, x)); },
    src: function (img) { var d = img && img.getAttribute("data-src"); if (d) { img.src = d; img.removeAttribute("data-src"); } },
    ring: function (el) {              // the answer to a press: one ring leaves the dot
      if (reduce) return; var r = document.createElement("i"); r.className = "ringfx"; var b = el.getBoundingClientRect(), s = Math.min(b.width, b.height);
      r.style.cssText = "left:" + (b.left + b.width / 2) + "px;top:" + (b.top + b.height / 2) + "px;width:" + s + "px;height:" + s + "px"; document.body.appendChild(r); setTimeout(function () { r.remove(); }, 700);
    },
    press: function (list, i) { list.forEach(function (b, k) { b.setAttribute("aria-pressed", k === i ? "true" : "false"); }); },
    see: function (el, fn, opt) {      // fn(true / false) when el enters / leaves the screen
      if (!("IntersectionObserver" in window)) { fn(true); return; }
      new IntersectionObserver(function (es) { fn(es[es.length - 1].isIntersecting); }, opt || {}).observe(el);
    },
    swipe: function (el, fn) {         // sideways swipe only: up and down stays with the page (touch-action: pan-y)
      var x = 0, y = 0, id = null;
      el.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") { id = e.pointerId; x = e.clientX; y = e.clientY; } });
      el.addEventListener("pointerup", function (e) {
        if (e.pointerId !== id) return; id = null; var dx = e.clientX - x, dy = e.clientY - y;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) { el._sw = Date.now(); fn((dx < 0 ? 1 : -1) * (ASKON.rtl ? -1 : 1)); }
      });
      el.addEventListener("pointercancel", function () { id = null; });
      el.addEventListener("click", function (e) { if (Date.now() - (el._sw || 0) < 350) { e.preventDefault(); e.stopPropagation(); } }, true);
    }
  };
})();

/* Whether the dot travels: not for "reduce motion", not without the observers it needs */
(function () {
  var A = ASKON, de = document.documentElement; if (!A.reduce && "IntersectionObserver" in window) de.classList.add("dotted");
  A.dotted = de.classList.contains("dotted");
  A.ez = function (x) { x = A.clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  A.hd = function () { return parseFloat(getComputedStyle(document.body).getPropertyValue("--hd")) || 0; };
  A.stage = function () { return innerHeight - A.hd() - (parseFloat(getComputedStyle(document.body).getPropertyValue("--bar")) || 0); };
  A.top = function (el) { return el.getBoundingClientRect().top + scrollY; };
  A.pins = [];
  /* A scene that stays still for `room` extra screens while the scroll drives it: fn(progress 0..1).
     The page itself is never held: this is only a taller section with a sticky inside. Scenes that do not fit the screen stay ordinary. */
  /* A short window (a Windows laptop with its bars, or with 125% scaling): the scene is drawn a little smaller instead of losing its motion */
  A.shrink = function (w, avail) {
    w.style.transform = w.style.marginBlock = ""; var h = w.offsetHeight; if (h <= avail + 1) return true; var r = avail / h; if (r < 0.66) return false;
    w.style.transform = "scale(" + r.toFixed(4) + ")"; w.style.marginBlock = (-(h - avail) / 2 - 0.5).toFixed(1) + "px"; return true;
  };
  A.pin = function (sec, room, fn, tell) {
    var box = sec.querySelector(".pn"), stage = box.firstElementChild, o = { box: box, on: false, p: -1, px: 1, fn: fn };
    o.size = function () {
      var y = scrollY; box.classList.remove("pinned"); box.style.height = "";
      var was = o.on, w = stage.querySelector(".wrap"); if (w) w.style.transform = w.style.marginBlock = ""; o.on = A.dotted && (stage.offsetHeight <= A.stage() + 2 || (!!w && A.shrink(w, A.stage()) && stage.offsetHeight <= A.stage() + 2)); if (w && !o.on) w.style.transform = w.style.marginBlock = "";
      if (o.on) { o.px = Math.round(innerHeight * room); box.classList.add("pinned"); box.style.height = A.stage() + o.px + "px"; }
      if (o.on && Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: "instant" });      // measuring makes the page short for a moment: the visitor stays where he was
      if (was !== o.on || !o.told) { o.told = 1; if (tell) tell(o.on); } o.p = -1;
    };
    o.start = function () { return A.top(box) - A.hd(); };
    o.want = function () { return A.clamp((scrollY - o.start()) / o.px, 0, 1); };
    o.to = function (p, now) { scrollTo({ top: Math.round(o.start() + A.clamp(p, 0.002, 0.998) * o.px), behavior: now ? "instant" : "smooth" }); if (now) o.p = p; };
    A.pins.push(o); o.size(); return o;
  };

  /* The pace. On a pinned stage nothing moves under the finger, so the wheel and the finger are read as intent, not as distance:
     one push moves one step, however hard it is, and the rest of its momentum is ignored. Leaving a scene asks for a little more than moving inside it,
     and every step has a rest during which nothing can push past it, longer where there is more to read.
     o: on(), i() index now, n() how many, go(i), y(i) scroll place of a step, busy(), need(i, dir) pixels to push, rest(i) ms */
  A.gentle = function (want) { return want; };
  A.pace = function (o) {
    var acc = 0, dir = 0, last = -1e4, size = 0, low = 1e9, spent = false, free = 0, same = 0, touch = null, fromTouch = -1e4, out = false;
    function inside(d) { var i = o.i(), n = o.n() - 1; return o.on() && scrollY <= o.y(n) + 2 && scrollY >= o.y(0) - 2 && !(d > 0 && i >= n) && !(d < 0 && i <= 0); }
    function hold() { free = performance.now() + o.rest(o.i()); }
    function step(d) { acc = 0; spent = true; low = 1e9; same = 0; o.go(o.i() + d); hold(); }
    addEventListener("wheel", function (e) {
      if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return; var d = e.deltaY > 0 ? 1 : -1, now = performance.now(), v = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? innerHeight : 1), gap = now - last; last = now;
      if (!inside(d)) { out = o.on() && (scrollY > o.y(o.n() - 1) + 2 || (d > 0 && o.i() >= o.n() - 1));      // the end of a stage: the push that arrived here does not also carry the visitor out of it
        if (o.on() && spent && gap < 160 && (d > 0 ? o.i() >= o.n() - 1 && scrollY <= o.y(o.n() - 1) + 2 : false)) { if (v > low * 1.6 + 6 && now > free) spent = false; else { low = Math.min(low, v); e.preventDefault(); } }
        return;
      }
      e.preventDefault();
      if (out) { out = false; spent = true; dir = d; acc = 0; low = v; hold(); scrollTo({ top: o.y(o.i()), behavior: "instant" }); return; }      // back from below: the push that returns here ends here
      if (gap > 900 || d !== dir) acc = 0;
      if (gap > 160 || d !== dir) { spent = false; low = 1e9; if (d !== dir) free = Math.min(free, now + 120); }
      dir = d; same = v === size ? same + 1 : 0; size = v;
      if (o.busy()) { hold(); low = Math.min(low, v); return; }
      if (now < free) { low = Math.min(low, v); return; }
      if (spent) { if (v > low * 1.6 + 6 || (same > 1 && v >= 50)) spent = false; else { low = Math.min(low, v); return; } }      // momentum only fades: a real new push grows again, or comes in even clicks
      acc += v; if (acc >= o.need(o.i(), d)) step(d);
    }, { passive: false });
    addEventListener("touchstart", function (e) { touch = e.touches.length === 1 && getComputedStyle(e.target).touchAction !== "none" ? { x: e.touches[0].clientX, y: e.touches[0].clientY, way: 0 } : null; }, { passive: true });
    addEventListener("touchmove", function (e) {
      if (!touch || !e.cancelable) return; fromTouch = performance.now(); var dx = e.touches[0].clientX - touch.x, dy = touch.y - e.touches[0].clientY;
      if (!touch.way) { if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return; touch.way = Math.abs(dy) >= Math.abs(dx) ? 1 : 2; }
      if (touch.way === 2) return; var d = dy > 0 ? 1 : -1; if (!touch.mine && !inside(d)) { touch = null; return; } touch.mine = true; e.preventDefault();
      if (o.busy() || performance.now() < free) { touch.y = e.touches[0].clientY; return; }
      if (inside(d) && Math.abs(dy) >= (touch.done ? 220 : 42)) { touch.done = true; touch.y = e.touches[0].clientY; step(d); }
    }, { passive: false });
    ["touchend", "touchcancel"].forEach(function (t) { addEventListener(t, function () { if (touch) fromTouch = performance.now(); touch = null; }, { passive: true }); });
    /* a flick that comes back up from below the stage lands on its last step, not ten steps earlier */
    A.gentle = function (want) { var i = o.i(); if (performance.now() - Math.max(fromTouch, last) < 1600 && Math.abs(want - i) > 1) { want = i + (want > i ? 1 : -1); scrollTo({ top: o.y(want), behavior: "instant" }); } return want; };
  };

  /* Leaving through the dot: it fills the screen, and the next page opens under it (enter.js) */
  A.leave = function (e, url, dot) {
    if (A.reduce || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); var r = dot.getBoundingClientRect(), c = document.createElement("div");
    c.className = "pm-fill"; c.style.setProperty("--x", r.left + r.width / 2 + "px"); c.style.setProperty("--y", r.top + r.height / 2 + "px"); document.body.appendChild(c); try { sessionStorage.setItem("askon-dot", "1"); } catch (x) {}
    setTimeout(function () { location.href = url; }, 480);
  };
  addEventListener("pageshow", function (e) { if (e.persisted) { A.all(".pm-fill").forEach(function (c) { c.remove(); }); try { sessionStorage.removeItem("askon-dot"); } catch (x) {} } });
  var nx = document.getElementById("nx"); if (nx) {
    A.see(nx, function (on) { if (on) { nx.classList.add("in"); A.src(nx.querySelector("img")); } }, { threshold: 0.15 });
    nx.querySelector("h2 a").addEventListener("click", function (e) { A.leave(e, this.href, nx.querySelector(".nx-dot")); });
  }
})();
