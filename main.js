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
  var q = /[?&]client=([^&]+)/.exec(location.search);
  if (q && names[decodeURIComponent(q[1])]) openClient(decodeURIComponent(q[1])); else apply();
  addEventListener("pageshow", function (e) { if (e.persisted) { var z = document.querySelector(".zoom"); if (z) z.remove(); } });

  askonLeader(main.getAttribute("data-skip"));
})();

/* Project page: the edit suite. Each coverage is a take on its own track */
(function () {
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
  function playLoop() { if (video && !video.hidden) { mon.classList.remove("show-still"); video.play().catch(function () {}); } }

  function setStill(i) {
    var p = P[cur];
    [].forEach.call(strip.children, function (b, k) { b.classList.toggle("on", k === i); });
    cut();
    if (i === 0 && video && p.loop) { playLoop(); return; }
    still.src = base(p) + p.stills[i] + ".webp"; mon.classList.add("show-still");
    if (video) video.pause();
  }

  function show(i) {
    if (i < 0 || i >= P.length || (i === cur && show.done)) return;
    show.done = true; cur = i; var p = P[i], b = base(p);
    $("s-scene").textContent = scene + " · TK " + p.take; $("scn").textContent = "SC " + scene + " · TK " + p.take;
    $("s-loc").textContent = p.line; $("s-date").textContent = p.date; $("s-note").textContent = p.note;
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
    if (k === nextKey || k === "l" || k === "arrowdown") { e.preventDefault(); show(Math.min(cur + 1, P.length - 1)); }
    else if (k === prevKey || k === "j" || k === "arrowup") { e.preventDefault(); show(Math.max(cur - 1, 0)); }
    else if (k === "k" && video && !video.hidden) { e.preventDefault(); video.paused ? video.play() : video.pause(); }
  });

  var y0 = null, stage = mon.parentNode;
  stage.addEventListener("touchstart", function (e) { y0 = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener("touchend", function (e) {
    if (y0 === null) return; var dy = e.changedTouches[0].clientY - y0; y0 = null;
    if (Math.abs(dy) > 60) show(dy < 0 ? Math.min(cur + 1, P.length - 1) : Math.max(cur - 1, 0));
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
    document.getElementById("sc-name").textContent = it.name; document.getElementById("sc-desc").textContent = it.desc;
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
  function loop(now) { if (!visible) return; if (auto && W[fmt] < 1) layout(now); requestAnimationFrame(loop); }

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
      if (visible) { if (!reduce) video.play().catch(function () {}); requestAnimationFrame(loop); } else video.pause();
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
  function tick(now) {
    if (!playing) return;
    t = Math.min(T, t + (now - last) / 1000); last = now; render(t);
    if (t >= T) { playing = false; setBtn(); return; }
    requestAnimationFrame(tick);
  }
  function start() { if (t >= T) t = 0; playing = true; started = true; last = performance.now(); setBtn(); requestAnimationFrame(tick); }
  function stop() { playing = false; setBtn(); }
  function seek(x) { t = Math.max(0, Math.min(T, x)); render(t); setBtn(); }
  play.addEventListener("click", function () { autoPaused = false; playing ? stop() : start(); });

  var drag = false;
  function fromEvent(e) { var r = track.getBoundingClientRect(); return (e.clientX - r.left) / r.width * T; }
  track.addEventListener("pointerdown", function (e) { drag = true; track.setPointerCapture(e.pointerId); var was = playing; stop(); seek(fromEvent(e)); track.dataset.was = was ? "1" : ""; });
  track.addEventListener("pointermove", function (e) { if (drag) seek(fromEvent(e)); });
  track.addEventListener("pointerup", function () { drag = false; if (track.dataset.was) start(); });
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

/* Site-wide background: the brand's own shapes (the A triangle, the record dot, plus marks, frame corners)
   drift in every section, with depth, following the mouse and the scroll. Only sections on screen move. */
(function () {
  var hosts = [].slice.call(document.querySelectorAll("main > section, main.suite, main.playback, main.notfound"));
  if (!hosts.length) return;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var small = window.matchMedia && matchMedia("(max-width: 900px)").matches;
  var SH = {
    tri: '<svg viewBox="0 0 100 88"><polygon points="50,2 98,86 2,86" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>',
    mark: '<svg viewBox="0 0 120 104"><path d="M60 0 74 28 42 92 106 92 120 104 0 104Z" fill="currentColor"/><circle cx="73" cy="64" r="14" fill="currentColor"/></svg>',
    dot: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="currentColor"/></svg>',
    ring: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>',
    plus: '<svg viewBox="0 0 100 100"><path d="M50 8v84M8 50h84" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
    corner: '<svg viewBox="0 0 100 100"><path d="M6 46V18a12 12 0 0 1 12-12h28M94 54v28a12 12 0 0 1-12 12H54" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
    play: '<svg viewBox="0 0 100 100"><polygon points="20,8 92,50 20,92" fill="currentColor"/></svg>'
  };
  var KINDS = ["tri", "dot", "ring", "plus", "corner", "mark", "play", "ring", "plus", "tri"];
  function rnd(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }
  var items = [];   // {host, el, d, rot}
  hosts.forEach(function (host, hi) {
    if (host.querySelector(":scope > .deco")) return;
    var cls = host.classList, tone = cls.contains("on-ghost") ? "gh" : (cls.contains("on-ink") || cls.contains("hero") || host.matches("main.suite, main.playback") ? "dk" : "lt");
    host.classList.add("has-deco");
    var deco = document.createElement("div"); deco.className = "deco " + tone; deco.setAttribute("aria-hidden", "true");
    var R = rnd(hi * 7 + 3), n = small ? 4 : 8;
    for (var k = 0; k < n; k++) {
      var kind = KINDS[(hi * 3 + k) % KINDS.length], z = document.createElement("span");
      var size = kind === "mark" ? 160 + R() * 140 : kind === "plus" || kind === "corner" ? 26 + R() * 30 : 36 + R() * 110;
      var accent = R(); z.className = "dz" + (accent > 0.8 ? " acc" : accent > 0.72 ? " gold" : "");
      z.innerHTML = SH[kind];
      var x = R(), y = R(); if (x > 0.3 && x < 0.7) x = x < 0.5 ? x - 0.25 : x + 0.25;   // keep the reading column calm
      z.style.left = (x * 100) + "%"; z.style.top = (y * 92) + "%"; z.style.width = size + "px";
      var sv = z.firstChild; sv.style.setProperty("--dur", (10 + R() * 12) + "s"); sv.style.setProperty("--fx", (R() * 24 - 12) + "px");
      sv.style.setProperty("--fy", (R() * 30 - 15) + "px"); sv.style.setProperty("--fr", (R() * 24 - 12) + "deg");
      if (reduce) sv.style.animation = "none";
      deco.appendChild(z); items.push({ host: host, el: z, d: 0.25 + R() * 0.9, rot: R() * 360 });
      z.style.transform = "rotate(" + items[items.length - 1].rot + "deg)";
    }
    host.insertBefore(deco, host.firstChild);
  });
  if (reduce) return;
  var on = new Set(), mx = 0, my = 0, raf = 0;
  function frame() {
    raf = 0; var vh = innerHeight;
    items.forEach(function (it) {
      if (!on.has(it.host)) return;
      var r = it.host.getBoundingClientRect(), p = ((r.top + r.height / 2) - vh / 2) / vh;
      it.el.style.transform = "translate(" + (mx * it.d * 46) + "px," + (my * it.d * 46 + p * it.d * 90) + "px) rotate(" + (it.rot + p * it.d * 50) + "deg)";
    });
  }
  function ask() { if (!raf) raf = requestAnimationFrame(frame); }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) on.add(e.target); else on.delete(e.target); }); ask(); });
    hosts.forEach(function (h) { io.observe(h); });
  } else hosts.forEach(function (h) { on.add(h); });
  addEventListener("scroll", ask, { passive: true });
  if (!small) addEventListener("mousemove", function (e) { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; ask(); }, { passive: true });
  ask();
})();

/* About storyboard: panels are drawn one after another like an animatic; click a frame to redraw it */
(function () {
  var root = document.getElementById("sb"); if (!root) return;
  var panels = [].slice.call(root.querySelectorAll(".sb-p")), btn = document.getElementById("sb-play");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, timers = [];
  var STEP = 0.9;
  function clear() { timers.forEach(clearTimeout); timers = []; panels.forEach(function (p) { p.classList.remove("cur"); }); }
  function reset(list) {
    list.forEach(function (p) { p.classList.add("rd"); p.classList.remove("in"); });
    void root.offsetWidth;
    list.forEach(function (p) { p.classList.remove("rd"); });
  }
  function play(fromZero) {
    clear();
    if (fromZero) reset(panels);
    panels.forEach(function (p, k) {
      p.style.setProperty("--pd", (k * STEP).toFixed(2) + "s");
      timers.push(setTimeout(function () { panels.forEach(function (q) { q.classList.remove("cur"); }); p.classList.add("cur"); }, k * STEP * 1000));
    });
    timers.push(setTimeout(function () { panels.forEach(function (q) { q.classList.remove("cur"); }); }, (panels.length * STEP + 1.4) * 1000));
    requestAnimationFrame(function () { panels.forEach(function (p) { p.classList.add("in"); }); });
  }
  if (reduce || !("IntersectionObserver" in window)) { panels.forEach(function (p) { p.classList.add("in"); }); }
  else {
    if (matchMedia("(max-width: 600px)").matches) {
      // one column: each board draws as it scrolls into view
      var io1 = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.style.setProperty("--pd", "0s"); e.target.classList.add("in"); io1.unobserve(e.target); } });
      }, { threshold: 0.35 });
      panels.forEach(function (p) { io1.observe(p); });
    } else {
      var io = new IntersectionObserver(function (es) {
        if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); play(false); }
      }, { threshold: 0.2 });
      io.observe(root);
    }
  }
  if (btn) btn.addEventListener("click", function () { if (!reduce) play(true); });
  panels.forEach(function (p) {
    p.querySelector(".sb-frame").addEventListener("click", function () {
      if (reduce) return;
      reset([p]); p.style.setProperty("--pd", "0s");
      requestAnimationFrame(function () { p.classList.add("in"); });
    });
  });
})();
