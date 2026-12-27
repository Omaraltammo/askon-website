#!/usr/bin/env python3
"""Askon site generator. Run:  python3 build.py
Writes: index.html, quote.html, 404.html, ar/index.html, ar/quote.html, sitemap.xml
All page text lives in C below (both languages). Menu behaviour lives in main.js.
"""
import os, re, json, datetime, hashlib

HERE = os.path.dirname(os.path.abspath(__file__))
ON = ' class="on"'   # (kept outside f-strings so the script runs on Python 3.8+)
SITE = "https://askonltd.com"
SK = "0x4AAAAAACewk_qC2RQSIRfS"          # Cloudflare Turnstile site key

# ---------------------------------------------------------------- content switches
# Showreel: put the YouTube video id here (e.g. "abc123XYZ_0"). Empty = decorative viewfinder, no fake player.
SHOWREEL_ID = ""
# Selected work: add real projects and the section, menu link and hero button appear automatically.
# Each item: (youtube_id, en_title, en_meta, ar_title, ar_meta)
WORK = [
    # ("VIDEO_ID", "Project name", "Client, service", "اسم المشروع", "العميل، الخدمة"),
]

CSP = ("default-src 'self'; script-src 'self' https://challenges.cloudflare.com; "
       "style-src 'self'; font-src 'self'; img-src 'self' data:; media-src 'self'; "
       "connect-src 'self' https://api.emailjs.com; "
       "frame-src https://challenges.cloudflare.com" + (" https://www.youtube-nocookie.com" if SHOWREEL_ID or WORK else "") + "; "
       "object-src 'none'; base-uri 'none'; form-action 'self'; upgrade-insecure-requests")
def ver(name):   # short content hash, so a visitor never mixes a new page with an old cached file
    return "/" + name + "?v=" + hashlib.sha256(open(os.path.join(HERE, name), "rb").read()).hexdigest()[:8]
def preload(ar):  # the fonts of the first screen
    return "".join(f'<link rel="preload" href="/fonts/{f}.woff2" as="font" type="font/woff2" crossorigin>\n'
                   for f in (("plex-arabic-700", "plex-arabic-400") if ar else ("archivo-latin",)))

C = {
"en": dict(
 name="Askon Creative Agency", skip="Skip to content", menu="Menu",
 nav_work="Projects", nav_services="What we make", nav_about="About", nav_contact="Contact", other="AR", other_label="العربية",
 tag="Keep on asking.", city="Damascus", copy="&copy; 2026 Askon Creative Agency",
 t="Askon Creative Agency | Creative agency in Damascus",
 d="A creative agency in Damascus bringing strategy, creativity and quality execution together: video and cinematic production, documentation, photography, design and social media.",
 h1a="Keep on", h1b="asking", tl="Intro",
 lead="We start with a question and end with an impact you can see.<br>A creative agency in Damascus bringing strategy, creativity and quality execution together.",
 b1="New project", b2="Projects", rec="REC",
 mc="Why we ask", show_all="Show all",
 film=dict(play="Play", pause="Pause", replay="Replay", nums="How we work, in numbers.",
           chapters=["The problem", "Not the service", "The question", "After the first answer", "In numbers"]), fclip="Every platform", mh="Start with the problem, not the service.",
 mp="We don't begin with what we can offer. We begin with one question: what result are you trying to reach?",
 stats=[("3","specialist teams"),("12h","maximum time to our first reply"),("4","quality reviews before anything is delivered"),("1","project manager, from the first question to the final file")],
 mk="The first answer is easy.<br>We look for the one after it.",
 wh="Selected work", sh="What we make",
 makes=[("Video production","Commercials and brand films, from script to colour grade and sound mix."),
        ("Cinematic production","Short and documentary films, shot on cinema cameras, prime lenses and drones."),
        ("Documentation","Projects, heritage sites and official occasions in photo and video, properly archived."),
        ("Photography","Products, architecture, portraits and travel."),
        ("Design","Visual identities, print and motion graphics."),
        ("Social media management","Publishing plans, content cut for each platform, paid campaigns and performance reports."),
        ("Consulting and project management","Diagnosing the need, designing the solution, one proposal at one price.")],
 fh="Every platform speaks its own language.", fp="We never publish one file in one format. Every piece is cut to fit where it will be seen.",
 formats=[("16:9","YouTube, presentations, screens"),("9:16","Reels · TikTok · Shorts"),("1:1","Feed posts and ads"),("TV","Broadcast")],
 common="We write, shoot and finish every piece ourselves.",
 pr="How we work",
 gets_label="What you get", seq_hint="Drag the playhead, or tap a step.",
 gets=["A meeting within 12 hours of your message, and a clear summary of the problem and the result you need.",
       "An idea, a team, and a plan for making it.",
       "A creative and financial proposal, a scope of work, and a timeline.",
       "Work on location, and four quality reviews before anything reaches you.",
       "Every format, safe 3-2-1 archiving, and impact measured after launch."],
 steps=[("Ask.","A meeting to find the real problem, and the result you need."),("Design.","The idea, who will work on it, and how."),("Agree.","A clear creative and financial proposal, scope and timeline."),("Make.","Every deliverable passes four quality reviews before it reaches you."),("Deliver.","In every format, safely archived, with impact measured after launch.")],
 ah="From Damascus.",
 ap1="Askon Creative is a creative agency in Damascus working with government bodies, organisations and companies: three in-house teams, a network of field specialists for larger projects, and one project manager who stays with you from the first question to the final file.",
 ap2="Our mark holds two buttons: play and record.<br>The triangle is the A in Ask. The circle is the O in On.<br>We ask, then we press record.",
 ch="Let&rsquo;s start with a question.", mail="Email", tel="Phone", addr="Office",
 address="64/26 Al-Adawi Commercial Complex, Al-Adawi District, Damascus",
 n="Name", e="Email", m="Project", send="Send",
 vf=dict(ph="Your question appears here, like a subtitle, as you type.", hint="The record button sends your message.", rec="Record &amp; send",
         ok_h="We have your question.", ok_p="We reply within 12 hours. Your reference:", again="Ask another question", sending="Recording", you="You"),
 qt="New project | Askon Creative Agency", qd="A few questions, then we come back with an idea and a proposal.",
 qh="New project", qp="A few questions, then we come back with an idea and a proposal.",
 s1="What do you need?", svcs=["Creative idea and strategy","Commercial or brand film","Documentary","Photography","Post-production","Something else"],
 s2="About the project", date="Date", loc="Location", desc="The idea, in your words",
 s3="About you", fn="Name", co="Organisation", em="Email", ph2="Phone", qs="Send",
 nf_t="Page not found | Askon Creative Agency", nf_h="Nothing here.", nf_p="But it was a fair question.", nf_a="Back to the start",
 og_locale="en_US", og_alt="Askon Creative Agency logo"),
"ar": dict(
 name="آسكون كرييتف", skip="انتقل إلى المحتوى", menu="القائمة",
 nav_work="المشاريع", nav_services="ما نصنعه", nav_about="عنّا", nav_contact="تواصل", other="EN", other_label="English",
 tag="خليك عم تسأل.", city="دمشق", copy="&copy; 2026 آسكون كرييتف",
 t="آسكون كرييتف | وكالة إبداعية في دمشق",
 d="وكالة إبداعية في دمشق تجمع الاستراتيجية والإبداع وجودة التنفيذ: إنتاج مرئي وسينمائي، توثيق، تصوير، تصميم، وإدارة سوشيال ميديا.",
 h1a="خليك عم", h1b="تسأل", tl="المقدمة",
 lead="نبدأ بالسؤال، وننتهي بأثر يُرى.<br>وكالة إبداعية في دمشق تجمع الاستراتيجية والإبداع وجودة التنفيذ.",
 b1="مشروع جديد", b2="المشاريع", rec="REC",
 mc="لماذا نسأل", show_all="اعرض الكل",
 film=dict(play="تشغيل", pause="إيقاف", replay="إعادة", nums="كيف نعمل، بالأرقام.",
           chapters=["المشكلة", "لا الخدمة", "السؤال", "ما بعد الجواب", "بالأرقام"]), fclip="لكل منصة", mh="ابدأ بالمشكلة، لا بالخدمة.",
 mp="لا نبدأ من الخدمة التي نستطيع تقديمها، بل من سؤال واحد: ما النتيجة التي تريد الوصول إليها؟",
 stats=[("3","فرق عمل متخصصة"),("12h","أقصى مدة للرد الأول"),("4","مراحل مراجعة قبل أي تسليم"),("1","مدير مشروع واحد، من أول سؤال حتى آخر ملف")],
 mk="الجواب الأول سهل.<br>نحن نبحث عمّا بعده.",
 wh="أعمال مختارة", sh="ما نصنعه",
 makes=[("الإنتاج المرئي","إعلانات وأفلام تعريفية، من السيناريو حتى تصحيح الألوان والمكساج الصوتي."),
        ("الإنتاج السينمائي","أفلام قصيرة ووثائقية، بكاميرات سينما وعدسات Prime وتصوير جوي."),
        ("التوثيق","المشاريع والمواقع الأثرية والمناسبات الرسمية بالصورة والفيديو، مع أرشفة منظمة."),
        ("التصوير الفوتوغرافي","منتجات، عمارة، بورتريه، وسياحة."),
        ("التصميم","هويات بصرية، مطبوعات، وموشن غرافيك."),
        ("إدارة السوشيال ميديا","خطة نشر، ومحتوى مفصّل لكل منصة، وحملات ممولة، وتقارير أداء."),
        ("الاستشارات وإدارة المشاريع","تشخيص الاحتياج، وتصميم الحل، وعرض واحد بسعر واحد.")],
 fh="لكل منصة لغتها.", fp="لا ننشر مادة واحدة بتنسيق واحد. نفصّل كل عمل على مقاس المكان الذي سيُعرض فيه.",
 formats=[("16:9","يوتيوب، عروض، شاشات"),("9:16","Reels · TikTok · Shorts"),("1:1","منشورات وإعلانات"),("TV","بث تلفزيوني")],
 common="نكتب ونصوّر ونُنهي كل عمل بأنفسنا.",
 pr="الطريقة",
 gets_label="ما تحصل عليه", seq_hint="اسحب رأس التشغيل، أو اضغط على أي خطوة.",
 gets=["اجتماع خلال ١٢ ساعة من تواصلك، وملخّص واضح للمشكلة والنتيجة المطلوبة.",
       "فكرة، وفريق، وخطة تنفيذ.",
       "عرض فني ومالي، ونطاق عمل، وجدول زمني.",
       "تنفيذ ميداني، وأربع مراحل مراجعة قبل أن يصلك أي شيء.",
       "كل الصيغ، وأرشفة آمنة 3-2-1، وقياس الأثر بعد النشر."],
 steps=[("نسأل.","اجتماع نفهم فيه المشكلة الحقيقية، والنتيجة المطلوبة."),("نصمّم الحل.","الفكرة، ومن سيعمل عليها، وكيف."),("نتّفق.","عرض فني ومالي واضح، ونطاق عمل، وجدول زمني."),("ننفّذ.","كل مخرج يمر بأربع مراحل مراجعة قبل أن يصلك."),("نسلّم ونتابع.","بكل الصيغ، مع أرشفة آمنة، وقياس الأثر بعد النشر.")],
 ah="من دمشق.",
 ap1="آسكون كرييتف وكالة إبداعية في دمشق، نعمل مع جهات حكومية ومنظمات وشركات: ثلاث فرق عمل، وشبكة من الخبراء الميدانيين للمشاريع الكبيرة، ومدير مشروع واحد يبقى معك من أول سؤال حتى آخر ملف.",
 ap2="في شعارنا زرّان: التشغيل والتسجيل.<br>المثلث حرف A من Ask، والدائرة حرف O من On.<br>نسأل، ثم نضغط تسجيل.",
 ch="لنبدأ بسؤال.", mail="البريد", tel="الهاتف", addr="المكتب",
 address="مجمع العدوي التجاري ٦٤/٢٦، حي العدوي، دمشق",
 n="الاسم", e="البريد الإلكتروني", m="المشروع", send="إرسال",
 vf=dict(ph="سؤالك يظهر هنا كترجمة على الشاشة وأنت تكتب.", hint="زر التسجيل يرسل رسالتك.", rec="سجّل وأرسل",
         ok_h="وصلنا سؤالك.", ok_p="نردّ عليك خلال ١٢ ساعة. رقم سؤالك:", again="اطرح سؤالاً آخر", sending="جارٍ التسجيل", you="أنت"),
 qt="مشروع جديد | آسكون كرييتف", qd="بضعة أسئلة، ثم نعود إليك بفكرة وعرض.",
 qh="مشروع جديد", qp="بضعة أسئلة، ثم نعود إليك بفكرة وعرض.",
 s1="ما الذي تحتاجه؟", svcs=["فكرة واستراتيجية إبداعية","إعلان أو فيلم علامة","فيلم وثائقي","تصوير فوتوغرافي","ما بعد الإنتاج","شيء آخر"],
 s2="عن المشروع", date="الموعد", loc="المكان", desc="الفكرة، بكلماتك",
 s3="عنك", fn="الاسم", co="الجهة", em="البريد الإلكتروني", ph2="الهاتف", qs="إرسال",
 og_locale="ar_AR", og_alt="شعار آسكون كرييتف"),
}

# ---------------------------------------------------------------- shared pieces
def head(lang, title, desc, en_path, ar_path, jsonld=None, og=None, og_alt=None):
    c = C[lang]; ar = lang == "ar"; cur = SITE + (ar_path if ar else en_path)
    other = "en" if ar else "ar"
    ld = ('<script type="application/ld+json">' + json.dumps(jsonld, ensure_ascii=False) + '</script>\n') if jsonld else ""
    return f'''<!DOCTYPE html>
<html lang="{lang}" dir="{'rtl' if ar else 'ltr'}">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#211029">
<link rel="canonical" href="{cur}">
<link rel="alternate" hreflang="en" href="{SITE+en_path}">
<link rel="alternate" hreflang="ar" href="{SITE+ar_path}">
<link rel="alternate" hreflang="x-default" href="{SITE+en_path}">
<meta property="og:site_name" content="{c['name']}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="{cur}">
<meta property="og:locale" content="{c['og_locale']}">
<meta property="og:locale:alternate" content="{C[other]['og_locale']}">
<meta property="og:image" content="{SITE}{og or "/assets/og-image.jpg"}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{og_alt or c['og_alt']}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{SITE}{og or "/assets/og-image.jpg"}">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
{preload(ar)}<link rel="stylesheet" href="{ver("style.css")}">
{ld}</head>
'''

def brand(lang, h):
    pre = "/ar" if lang == "ar" else ""
    w = round(h * 494.56 / 171.14)
    return (f'<a class="brand" href="{pre}/" aria-label="{C[lang]["name"]}">'
            f'<img src="/assets/askon-logo-reversed.svg" alt="" width="{w}" height="{h}"></a>')

def header(lang, en_path, ar_path, with_work):
    c = C[lang]; ar = lang == "ar"; pre = "/ar" if ar else ""
    other_href = en_path if ar else ar_path
    # Logo always on the left and the menu always on the right, in both languages.
    # The section links sit on a small Premiere-style timeline: ruler, playhead, and a marker on hover.
    links = (f'<a href="{pre}/projects.html" data-sec="projects">{c["nav_work"]}</a>'
             f'<a href="{pre}/#services" data-sec="services">{c["nav_services"]}</a>'
             f'<a href="{pre}/#about" data-sec="about">{c["nav_about"]}</a>'
             f'<a href="{pre}/#contact" data-sec="contact">{c["nav_contact"]}</a>')
    return (f'<header id="site-header" class="site-header"><div class="wrap">{brand(lang,52)}'
            f'<button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">{c["menu"]}</button>'
            f'<nav class="nav" id="nav" aria-label="{"الرئيسية" if ar else "Main"}">'
            f'<div class="nav-tl"><span class="nav-ruler" aria-hidden="true"></span><span class="nav-head" aria-hidden="true"></span>'
            f'<span class="nav-marker" aria-hidden="true"><span class="flag"></span><span class="mtc"></span></span>{links}</div>'
            f'<a class="lang" href="{other_href}" hreflang="{"en" if ar else "ar"}" lang="{"en" if ar else "ar"}" aria-label="{c["other_label"]}">{c["other"]}</a>'
            f'<a class="btn" href="{pre}/quote.html">{c["b1"]}</a></nav></div></header>')

def footer(lang):
    c = C[lang]
    return (f'<footer id="site-footer" class="site-footer"><div class="wrap">{brand(lang,44)}<p>{c["tag"]}</p>'
            f'<p>{c["city"]}<span class="sep"></span><a class="ltr" href="mailto:info@askonltd.com">info@askonltd.com</a></p>'
            f'<p>{c["copy"]}</p>'
            f'<button type="button" class="motion-tgl" id="motion-tgl" aria-pressed="false" data-on="{MOTION[lang][0]}" data-off="{MOTION[lang][1]}">'
            f'<span class="mi" aria-hidden="true"></span><span class="ml">{MOTION[lang][0]}</span></button></div></footer>')

MOTION = {"ar": ("إيقاف الحركة", "تشغيل الحركة"), "en": ("Stop motion", "Play motion")}

SCRIPTS = f'''<script src="{ver("main.js")}" defer></script>
</body>
</html>
'''   # main.js brings in EmailJS and Turnstile itself when a form comes near
TS = f'<div class="cf-turnstile" data-sitekey="{SK}" data-theme="auto"></div>'

def iframe(vid, title):
    return f'<iframe src="https://www.youtube-nocookie.com/embed/{vid}" title="{title}" allow="fullscreen" loading="lazy"></iframe>'

# ---------------------------------------------------------------- pages
def jsonld(lang):
    c = C[lang]
    pre = "/ar" if lang == "ar" else ""
    return {"@context": "https://schema.org", "@type": ["Organization", "ProfessionalService"], "name": "Askon Creative Agency",
            "areaServed": {"@type": "Country", "name": "Syria"}, "priceRange": "$$",
            "hasOfferCatalog": {"@type": "OfferCatalog", "name": SVC_TXT[lang]["all"], "itemListElement": [
                {"@type": "Offer", "itemOffered": {"@type": "Service", "name": svc_name(k, lang), "url": SITE + svc_path(sv, lang)}} for k, sv in enumerate(SVC)]},
            "alternateName": "آسكون كرييتف", "url": SITE + "/", "logo": SITE + "/assets/askon-logo-ink.svg",
            "description": C["en"]["d"], "email": "info@askonltd.com", "telephone": "+963959654951",
            "address": {"@type": "PostalAddress", "streetAddress": "64/26 Al-Adawi Commercial Complex, Al-Adawi District",
                        "addressLocality": "Damascus", "addressCountry": "SY"}}


# "What we make" as a Lightroom tone curve. Points run from shadows (the first question) to highlights (publishing).
CURVE_ORDER = [6, 0, 1, 2, 3, 4, 5]          # indexes into C[l]["makes"]
CURVE_TXT = {
"ar": dict(hint="اسحب النقاط في كل الاتجاهات، وبدّل أماكنها، وشاهد الصورة تتغيّر. أو اضغط على أي نقطة لتعرف ماذا نصنع.",
           panel="منحنى النغمات", reset="إعادة الضبط", inp="الإدخال", out="الإخراج", compare="قبل / بعد", before="قبل", after="بعد",
           presets=[("cine", "سينمائي"), ("doc", "وثائقي"), ("social", "سوشيال")],
           regions=["الظلال", "الداكن", "الفاتح", "الإضاءات"],
           io=[("سؤال", "خطة"), ("فكرة", "إعلان"), ("قصة", "فيلم"), ("حدث", "أرشيف"), ("لحظة", "صورة"), ("هوية", "نظام بصري"), ("محتوى", "جمهور")]),
"en": dict(hint="Drag the points any way you like, swap their places, and watch the photo change. Or tap any point to see what we make.",
           panel="Tone curve", reset="Reset", inp="Input", out="Output", compare="Before / After", before="Before", after="After",
           presets=[("cine", "Cinematic"), ("doc", "Documentary"), ("social", "Social")],
           regions=["Shadows", "Darks", "Lights", "Highlights"],
           io=[("Question", "Plan"), ("Idea", "Commercial"), ("Story", "Film"), ("Event", "Archive"), ("Moment", "Photograph"), ("Identity", "Visual system"), ("Content", "Audience")]),
}
# One photo per service, in curve order: replace assets/services/01.webp ... 07.webp (1600x900) with your own.
CURVE_PHOTOS = [f"/assets/services/{k:02d}.webp" for k in range(1, 8)]

def curve_block(l):
    c = C[l]; t = CURVE_TXT[l]
    items = [c["makes"][k] for k in CURVE_ORDER]
    urls = [svc_path(SVC[k], l) for k in CURVE_ORDER]
    data = json.dumps(dict(items=[dict(name=n, desc=d, inp=i, out=o, img=im, url=u) for (n, d), (i, o), im, u in zip(items, t["io"], CURVE_PHOTOS, urls)],
                           inp=t["inp"], out=t["out"]), ensure_ascii=False)
    grid = "".join(f'<line x1="{x}" y1="0" x2="{x}" y2="560"/>' for x in (250, 500, 750)) + "".join(f'<line x1="0" y1="{y}" x2="1000" y2="{y}"/>' for y in (140, 280, 420))
    legend = "".join(f'<li><button type="button" data-i="{k}"{ON if k == 0 else ""}><span class="n ltr">{k+1:02d}</span>{n}</button></li>' for k, (n, d) in enumerate(items))
    presets = "".join(f'<button type="button" class="preset" data-preset="{k}" aria-pressed="false">{v}</button>' for k, v in t["presets"])
    n0, d0 = items[0]; i0, o0 = t["io"][0]
    regions = "".join(f"<span>{r}</span>" for r in t["regions"])
    return f'''<div class="curve" id="curve">
  <svg class="tone-defs" width="0" height="0" aria-hidden="true" focusable="false"><filter id="tone" color-interpolation-filters="sRGB"><feComponentTransfer>
   <feFuncR type="table" tableValues="0 1"/><feFuncG type="table" tableValues="0 1"/><feFuncB type="table" tableValues="0 1"/></feComponentTransfer></filter></svg>
  <div class="curve-bar"><span class="ttl">{t["panel"]}</span><span class="chan ltr">RGB</span>
   <span class="presets" role="group">{presets}</span>
   <span class="readout" id="readout"><span>{t["inp"]} <b class="ltr" id="ro-in">0%</b></span><span>{t["out"]} <b class="ltr" id="ro-out">0%</b></span></span>
   <button type="button" class="tgl" id="curve-compare" aria-pressed="false">{t["compare"]}</button><button type="button" class="reset" id="curve-reset">{t["reset"]}</button></div>
  <div class="curve-panel" id="curve-panel">
   <div class="curve-photo" id="curve-photo"><img class="orig" src="{CURVE_PHOTOS[0]}" alt="" width="1600" height="900" loading="lazy"><img class="graded" src="{CURVE_PHOTOS[0]}" alt="" width="1600" height="900" loading="lazy"></div>
   <svg class="curve-svg" viewBox="0 0 1000 560" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path class="hist" id="hist" d=""/><g class="grid">{grid}</g>
    <line class="diag" x1="0" y1="560" x2="1000" y2="0"/><path class="cpath" id="cpath" d="M0 560 L1000 0"/>
   </svg>
   <div class="ba" id="ba" hidden><span class="ba-l">{t["before"]}</span><span class="ba-r">{t["after"]}</span><button type="button" class="ba-h" aria-label="{t["compare"]}"></button></div>
   <div class="svc-title" id="svc-title" aria-hidden="true"></div>
   <div class="pts" id="pts"></div>
   <div class="regions">{regions}</div>
  </div>
  <div class="curve-foot">
   <ol class="legend" id="legend">{legend}</ol>
   <article class="svc-card" id="svc-card" aria-live="polite"><span class="n ltr" id="sc-n">01</span><h3 id="sc-name">{n0}</h3><p id="sc-desc">{d0}</p>
    <p class="io"><span>{t["inp"]}: <b id="sc-in">{i0}</b></span><span class="arrow" aria-hidden="true"></span><span>{t["out"]}: <b id="sc-out">{o0}</b></span></p>
    <a class="sc-more" id="sc-more" href="{urls[0]}">{SVC_TXT[l]["more"]} <span aria-hidden="true">{"←" if l == "ar" else "→"}</span></a></article>
  </div>
  <script type="application/json" id="curve-data">{data}</script>
 </div>'''


# "Every platform speaks its own language" as Premiere's Auto Reframe: one shot, re-cut live for each screen.
RF = {
"ar": dict(fh="لكل منصة لغتها.", fp="نصوّر مرة، ونقصّ لكل شاشة بلغتها. بدّل المنصة وشاهد الإطار يتغيّر، أو اسحب الإطار بنفسك.",
           panel="إعادة التأطير", track="تتبّع تلقائي", export="تصدير الكل", queue="طابور التصدير",
           waiting="بالانتظار", rendering="جارٍ التصدير", done="جاهز", all_done="جاهز لكل المنصات",
           platforms="المنصات", rule="قاعدتنا", caption="askon · كنف في سوريا", hook="الخطّاف",
           lower="آسكون كرييتف", lower2="دمشق", title_safe="منطقة العنوان الآمنة", action_safe="منطقة الحركة الآمنة",
           formats=[
               ("169", "16:9", "يوتيوب، عروض، شاشات", "إيقاع أهدأ، وقصة أطول، وفصول واضحة.", "1920 × 1080 · 25fps"),
               ("916", "9:16", "Reels · TikTok · Shorts", "خطّاف في أول ٣ ثوانٍ، ونص على الشاشة لمن يشاهد بلا صوت.", "1080 × 1920 · 25fps"),
               ("11", "1:1", "منشورات وإعلانات", "إطار في المنتصف، ورسالة تُقرأ في لمحة.", "1080 × 1080 · 25fps"),
               ("tv", "TV", "بث تلفزيوني", "مناطق آمنة للعناوين، وألوان ضمن معايير البث.", "1920 × 1080 · 25i · Rec.709"),
           ]),
"en": dict(fh="Every platform speaks its own language.", fp="We shoot once and cut for every screen in its own language. Switch the platform and watch the frame change, or drag the frame yourself.",
           panel="Auto reframe", track="Auto track", export="Export all", queue="Export queue",
           waiting="Waiting", rendering="Exporting", done="Ready", all_done="Ready for every platform",
           platforms="Platforms", rule="Our rule", caption="askon · Kanaf in Syria", hook="Hook",
           lower="Askon Creative", lower2="Damascus", title_safe="Title safe", action_safe="Action safe",
           formats=[
               ("169", "16:9", "YouTube, presentations, screens", "A calmer rhythm, a longer story, clear chapters.", "1920 × 1080 · 25fps"),
               ("916", "9:16", "Reels · TikTok · Shorts", "A hook in the first 3 seconds, and on-screen text for people watching without sound.", "1080 × 1920 · 25fps"),
               ("11", "1:1", "Feed posts and ads", "A centred frame and a message you can read at a glance.", "1080 × 1080 · 25fps"),
               ("tv", "TV", "Broadcast", "Safe areas for titles, and colour within broadcast standards.", "1920 × 1080 · 25i · Rec.709"),
           ]),
}
RF_VIDEO, RF_POSTER = "/assets/work/kanaf-idlib/loop.mp4", "/assets/work/kanaf-idlib/01-flare.webp"
ICON = {
 "heart": '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.5 1.2 4.3 2.4h2c.8-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>',
 "chat": '<svg viewBox="0 0 24 24"><path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-5 4V5a1 1 0 0 1 1-1z"/></svg>',
 "send": '<svg viewBox="0 0 24 24"><path d="M3 11 21 3l-8 18-2-8-8-2z"/></svg>',
 "save": '<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
 "play": '<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>',
}


# "From Damascus" as a hand-drawn storyboard: six panels, the About text split across them, the mark sketched last.
SB = {
"ar": dict(sheet="ستوري بورد · آسكون · لوحة ٠١", scenes="٦ لقطات", play="شغّل الأنيماتيك",
  panels=[
   ("لقطة عامة · دمشق", "PAN →", "آسكون كرييتف وكالة إبداعية في دمشق."),
   ("لقطة متوسطة · الفريق", "TRACK →", "نعمل مع جهات حكومية ومنظمات وشركات: ثلاث فرق عمل، وشبكة من الخبراء الميدانيين للمشاريع الكبيرة."),
   ("لقطة قريبة · معك", "OTS", "ومدير مشروع واحد يبقى معك من أول سؤال حتى آخر ملف."),
   ("إدراج · تشغيل", "INSERT", "في شعارنا زرّان: التشغيل والتسجيل. المثلث حرف A من Ask،"),
   ("إدراج · تسجيل", "INSERT", "والدائرة حرف O من On."),
   ("اللقطة الأخيرة", "HOLD · REC", "نسأل، ثم نضغط تسجيل."),
  ]),
"en": dict(sheet="Storyboard · Askon · Sheet 01", scenes="6 shots", play="Play animatic",
  panels=[
   ("Wide · Damascus", "PAN →", "Askon Creative is a creative agency in Damascus."),
   ("Medium · The team", "TRACK →", "We work with government bodies, organisations and companies: three in-house teams, and a network of field specialists for larger projects."),
   ("Close-up · With you", "OTS", "And one project manager who stays with you from the first question to the final file."),
   ("Insert · Play", "INSERT", "Our mark holds two buttons: play and record. The triangle is the A in Ask,"),
   ("Insert · Record", "INSERT", "the circle is the O in On."),
   ("Final shot", "HOLD · REC", "We ask, then we press record."),
  ]),
}

def _fig(x, y, s=1.0, cls="sk"):
    r = 11 * s
    return [(cls, f'<circle cx="{x}" cy="{y}" r="{r:.1f}"/>'),
            (cls, f'<path d="M{x-22*s:.1f} {y+46*s:.1f} C{x-22*s:.1f} {y+26*s:.1f} {x-12*s:.1f} {y+16*s:.1f} {x} {y+16*s:.1f} S{x+22*s:.1f} {y+26*s:.1f} {x+22*s:.1f} {y+46*s:.1f}"/>')]

# each sketch: list of (class, element). Order = drawing order.
SKETCH = [
 # 1 Damascus skyline
 [("sk-h", '<path d="M0 96 C40 74 80 62 122 74 S204 50 244 66 S300 78 320 70"/>'),
  ("sk-h", '<path d="M60 84 l14 -10 M96 78 l14 -8 M196 66 l14 -9 M232 70 l12 -7"/>'),
  ("sk-g", '<circle cx="262" cy="38" r="13"/>'),
  ("sk", '<path d="M14 136 H306"/>'),
  ("sk", '<path d="M28 136 v-26 h30 v26 M58 136 v-36 h26 v36 M68 112 h6 M68 122 h6"/>'),
  ("sk", '<path d="M118 136 v-22 a21 21 0 0 1 42 0 v22 M139 92 v-8 M112 136 v-22 h54 v22"/>'),
  ("sk", '<path d="M196 136 V72 M190 80 h12 M191 72 l5 -12 l5 12 M196 60 v-6"/>'),
  ("sk", '<path d="M222 136 v-30 h34 v30 M256 136 v-18 h44 v18 M232 116 h6 M244 116 h6"/>'),
  ("sk-f", '<path d="M44 24 H104 M96 18 l8 6 l-8 6"/>')],
 # 2 three teams + field network
 [("sk-h", '<path d="M36 40 L155 22 M96 18 L156 21 M224 18 L164 21 M284 40 L165 22"/>'),
  ("sk-h", '<circle cx="36" cy="40" r="4"/>'), ("sk-h", '<circle cx="96" cy="18" r="4"/>'),
  ("sk-h", '<circle cx="224" cy="18" r="4"/>'), ("sk-h", '<circle cx="284" cy="40" r="4"/>'),
  *_fig(84, 78), *_fig(160, 68, 1.12, "sk-f"), *_fig(236, 78),
  ("sk", '<path d="M40 150 H280"/>'),
  ("sk-g", '<circle cx="160" cy="22" r="6"/>')],
 # 3 PM with you: question bubble -> file
 [*_fig(78, 96, 1.0, "sk-f"), *_fig(244, 96),
  ("sk", '<path d="M44 26 h52 a10 10 0 0 1 10 10 v22 a10 10 0 0 1 -10 10 h-30 l-12 12 v-12 h-10 a10 10 0 0 1 -10 -10 v-22 a10 10 0 0 1 10 -10z"/>'),
  ("sk-f", '<path d="M62 38 c0 -8 18 -8 18 0 c0 6 -9 6 -9 13 M71 57 v1"/>'),
  ("sk-h", '<path d="M110 46 C150 14 196 14 222 38"/>'),
  ("sk", '<path d="M226 28 h20 l10 10 v32 h-30z M246 28 v10 h10"/>'),
  ("sk-g", '<path d="M232 52 l6 6 l12 -12"/>'),
  ("sk", '<path d="M30 150 H290"/>')],
 # 4 play triangle = A
 [("sk-h", '<rect x="40" y="34" width="112" height="112" rx="18"/>'),
  ("sk", '<path d="M76 56 L76 124 L134 90 Z"/>'),
  ("sk-h", '<path d="M164 90 H194 M186 84 l8 6 l-8 6"/>'),
  ("sk-f", '<path d="M212 136 L246 44 L280 136 M224 106 H268"/>'),
  ("sk-h", '<path d="M206 146 H286"/>')],
 # 5 record circle = O
 [("sk-h", '<rect x="40" y="34" width="112" height="112" rx="18"/>'),
  ("sk", '<circle cx="96" cy="90" r="30"/>'),
  ("fill", '<circle cx="96" cy="90" r="22"/>'),
  ("sk-h", '<path d="M164 90 H194 M186 84 l8 6 l-8 6"/>'),
  ("sk-f", '<ellipse cx="246" cy="90" rx="30" ry="44"/>'),
  ("sk-h", '<path d="M206 146 H286"/>')],
 # 6 the mark, sketched then inked
 [("sk-h", '<path d="M160 14 V166 M70 98 H250"/>'),
  ("sk-h", '<circle cx="182" cy="98" r="26"/>'),
  ("sk", '<path d="M161.6 27.2 L177.8 55.5 L140.6 119.8 L215.1 119.8 L231.2 147.9 L92 147.9 Z"/>'),
  ("sk", '<path d="M163 25 L179 54 M93 149 L232 146"/>'),
  ("sk-f", '<circle cx="182.4" cy="98.5" r="16.3"/>'),
  ("logo", '<g><path class="lg-a" d="M161.6 27.2 L177.8 55.5 L140.6 119.8 L215.1 119.8 L231.2 147.9 L92 147.9 Z"/><circle class="lg-o" cx="182.4" cy="98.5" r="16.3"/></g>')],
]

def _el(cls, el, i):
    if cls == "logo":
        return el.replace("<g>", f'<g class="logo d{i}">', 1)
    if cls == "fill":
        return el.replace(" ", f' class="fill d{i}" ', 1)
    tag_end = el.index(" ")
    return el[:tag_end] + f' class="{cls} d{i}" pathLength="1"' + el[tag_end:]

CV_UI = {
 "ar": dict(user="آسكون", client="العميل", ci="ع", layers="الطبقات", resume="متابعة التسجيل", paused="متوقف",
            q="من يتابع معنا المشروع؟", a="مدير مشروع واحد، من أول سؤال حتى آخر ملف."),
 "en": dict(user="Askon", client="Client", ci="C", layers="Layers", resume="Resume recording", paused="Paused",
            q="Who follows our project?", a="One project manager, from the first question to the final file."),
}
CV_TOOLS = [
 ("move", '<path d="M6 3l12 7-5 1.6L10.5 17z"/>'),
 ("frame", '<path d="M7 3v18M17 3v18M3 7h18M3 17h18"/>'),
 ("pen", '<path d="M4 20l3-1 11-11-2-2L5 17zM14 6l2 2"/>'),
 ("text", '<path d="M5 5h14M12 5v14M9 19h6"/>'),
 ("fill", '<path d="M5 12l7-7 7 7-7 7zM19 15c1 1.6 1.6 2.6 1.6 3.3a1.6 1.6 0 0 1-3.2 0c0-.7.6-1.7 1.6-3.3z"/>'),
 ("comment", '<path d="M4 5h16v11H9l-5 4z"/>'),
]

def storyboard_block(l, title):
    t = SB[l]; u = CV_UI[l]; frs = []; layers = []
    for k, ((shot, cam, cap), sk) in enumerate(zip(t["panels"], SKETCH)):
        main = "".join(_el(c, e, i) for i, (c, e) in enumerate(sk))
        ghost = "".join(_el(c, e, i) for i, (c, e) in enumerate(sk) if c in ("sk", "sk-f"))
        frs.append(f'''<div class="cv-fr{" cv-last" if k == 5 else ""}" data-k="{k}">
     <div class="cv-lab"><span class="ltr">SC {k+1:02d}</span>{shot}</div>
     <svg class="cv-box" viewBox="0 0 320 180" width="320" height="180" focusable="false"><rect class="cv-bd" x="0" y="0" width="320" height="180" rx="8"/><path class="cv-thirds" d="M106.7 0V180M213.3 0V180M0 60H320M0 120H320"/><g class="cv-g">{main}</g><g class="cv-ghost">{ghost}</g></svg>
     <span class="cv-dim ltr">1920 × 1080</span>
     <p class="cv-cap" data-full="{cap}"></p><span class="cv-cam ltr">{cam}</span></div>''')
        layers.append(f'<li data-k="{k}"><i></i><span class="ltr">SC {k+1:02d}</span> {shot}</li>')
    tools = "".join(f'<span class="cv-tool" data-tool="{n}"><svg viewBox="0 0 24 24">{p}</svg></span>' for n, p in CV_TOOLS)
    plain = title.replace("&rsquo;", "’")
    return f'''<div class="cv" id="cv">
  <div class="cv-view" id="cv-view" aria-hidden="true">
   <div class="cv-world" id="cv-world"><svg class="cv-links" id="cv-links" width="10" height="10" focusable="false"></svg>
    <div class="cv-title" id="cv-title" data-full="{plain}"><span class="tt"></span></div>
    {"".join(frs)}
    <div class="cv-pin" id="cv-pin"><span class="cv-av2">{u["ci"]}</span>
     <p class="cv-bub q" data-full="{u["q"]}"></p><p class="cv-bub a" data-full="{u["a"]}"></p></div>
   </div>
   <div class="cv-tb"><span class="cv-tools">{tools}</span><span class="cv-sep"></span>
    <span class="cv-avs"><span class="cv-av">A</span><span class="cv-av c2">{u["ci"]}</span></span>
    <span class="cv-rec"><span class="dot"></span><b class="ltr" id="cv-rtc">00:00</b></span></div>
   <aside class="cv-layers"><b>{u["layers"]}</b><ol id="cv-layers">{"".join(layers)}</ol></aside>
   <div class="cv-cursor" id="cv-cursor"><svg viewBox="0 0 20 22"><path d="M2 2l15 8.5-6.6 1.6L7.2 19z"/></svg><span>{u["user"]}</span></div>
   <div class="cv-cursor c2" id="cv-cursor2"><svg viewBox="0 0 20 22"><path d="M2 2l15 8.5-6.6 1.6L7.2 19z"/></svg><span>{u["client"]}</span></div>
   <span class="cv-ripple" id="cv-ripple"></span>
   <span class="cv-key ltr" id="cv-key"></span>
   <span class="cv-paused" id="cv-paused">{u["paused"]}</span>
   <button type="button" class="cv-resume" id="cv-resume" tabindex="-1">{u["resume"]}</button>
  </div>
  <svg class="sb-defs" width="0" height="0" aria-hidden="true" focusable="false"><filter id="pencil"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="1.4"/></filter></svg>
 </div>
 <div class="sr-only"><p>{t["panels"][0][2]} {t["panels"][1][2]} {t["panels"][2][2]}</p><p>{t["panels"][3][2]} {t["panels"][4][2]} {t["panels"][5][2]}</p></div>'''


def reframe_block(l):
    t = RF[l]; f0 = t["formats"][0]
    btns = "".join(f'<button type="button" class="rf-fmt{" on" if k == 0 else ""}" data-f="{key}" aria-pressed="{"true" if k == 0 else "false"}">'
                   f'<span class="rf-ico ico-{key}" aria-hidden="true"></span><span class="ltr">{lab}</span></button>'
                   for k, (key, lab, plat, rule, res) in enumerate(t["formats"]))
    queue = "".join(f'<li data-f="{key}"><span class="q-name ltr">{lab}</span><span class="q-res ltr">{res.split(" · ")[0]}</span>'
                    f'<span class="q-bar"><i></i></span><span class="q-st">{t["waiting"]}</span></li>'
                    for key, lab, plat, rule, res in t["formats"])
    data = json.dumps(dict(formats=[dict(key=k, label=a, platforms=p, rule=r, res=s) for k, a, p, r, s in t["formats"]],
                           waiting=t["waiting"], rendering=t["rendering"], done=t["done"], all_done=t["all_done"]), ensure_ascii=False)
    return f'''<div class="reframe" id="reframe">
  <div class="head"><h2>{t["fh"]}</h2><p>{t["fp"]}</p></div>
  <div class="curve-bar rf-bar"><span class="ttl">{t["panel"]}</span><span class="rf-fmts" role="group">{btns}</span>
   <span class="readout ltr" id="rf-res">{f0[4]}</span>
   <button type="button" class="tgl" id="rf-track" aria-pressed="true">{t["track"]}</button></div>
  <div class="rf-stage f-169" id="rf-stage">
   <video src="{RF_VIDEO}" poster="{RF_POSTER}" muted loop playsinline preload="none" aria-hidden="true"></video>
   <div class="rf-crop" id="rf-crop">
    <i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i>
    <span class="rf-target" id="rf-target" aria-hidden="true"></span>
    <div class="ui ui-169" aria-hidden="true"><span class="pl">{ICON["play"]}</span><span class="chap"><i></i><i></i><i></i><i></i></span><span class="tm ltr">00:42 / 02:10</span></div>
    <div class="ui ui-916" aria-hidden="true"><span class="segs"><i></i><i></i><i></i></span><span class="hook"><b class="ltr" id="rf-hook">3</b>{t["hook"]}</span>
     <span class="rail">{ICON["heart"]}{ICON["chat"]}{ICON["send"]}</span><span class="cap"><b>{t["caption"]}</b><i></i><i></i></span></div>
    <div class="ui ui-11" aria-hidden="true"><span class="top"><i class="av"></i><b class="ltr">askon</b><i class="dots"></i></span>
     <span class="bot">{ICON["heart"]}{ICON["chat"]}{ICON["send"]}<span class="sp"></span>{ICON["save"]}</span></div>
    <div class="ui ui-tv" aria-hidden="true"><span class="safe a"><em>{t["action_safe"]}</em></span><span class="safe t"><em>{t["title_safe"]}</em></span>
     <span class="bug"><img src="/assets/askon-symbol-reversed.svg" alt="" width="34" height="30"></span><span class="l3"><b>{t["lower"]}</b><span>{t["lower2"]}</span></span></div>
   </div>
  </div>
  <div class="rf-foot">
   <article class="svc-card rf-card" id="rf-card" aria-live="polite"><span class="n ltr" id="rf-lab">{f0[1]}</span>
    <h3 id="rf-plat">{f0[2]}</h3><p id="rf-rule">{f0[3]}</p></article>
   <div class="rf-queue"><div class="q-head"><b>{t["queue"]}</b><button type="button" class="btn rf-export" id="rf-export">{t["export"]}</button></div>
    <ol id="rf-q">{queue}</ol><p class="q-done" id="rf-done" aria-live="polite"></p></div>
  </div>
  <script type="application/json" id="rf-data">{data}</script>
 </div>'''

def home(l):
    c = C[l]; ar = l == "ar"; pre = "/ar" if ar else ""
    has_work = bool(WORK)
    makes = "".join(f'<li><span class="n">{i:02d}</span><div><h3>{t}</h3><p>{d}</p></div></li>' for i, (t, d) in enumerate(c["makes"], 1))
    stats = "".join(f'<li><b class="ltr" data-n="{n}">{n}</b><i class="ln" aria-hidden="true"></i><span>{t}</span></li>' for n, t in c["stats"])
    head_, _, q = c["mp"].partition(":")
    mp_html = f'{head_}: <em class="hl">{q.strip()}</em>' if q else c["mp"]
    fmts = "".join(f'<li class="f{k}"><div class="fr"><span class="ltr">{r}</span></div><p>{t}</p></li>' for k, (r, t) in enumerate(c["formats"], 1))
    steps = "".join(f'<li class="clip g{g}" data-i="{i-1}" tabindex="0"><span class="n">{i}</span><h3>{a}</h3><p>{b}</p>'
                    f'<p class="get"><b>{c["gets_label"]}</b>{gt}</p><span class="wave" aria-hidden="true"></span></li>'
                    for i, ((a, b), g, gt) in enumerate(zip(c["steps"], (3, 4, 4, 4, 3), c["gets"]), 1))
    if SHOWREEL_ID:
        hero_frame = f'<div class="frame">{iframe(SHOWREEL_ID, "Askon showreel")}</div>'
    else:  # decorative viewfinder: brand mark + live scroll timecode, no fake player
        hero_frame = (f'<div class="frame vf" aria-hidden="true"><i></i><i></i><i></i><i></i>'
                      f'<span class="rec"><span class="dot"></span>{c["rec"]}</span>'
                      f'<img class="mark" src="/assets/askon-symbol-reversed.svg" alt="">'
                      f'<span class="tc" data-tc>00:00:00:00</span></div>')
    b2 = f'<a class="btn ghost" href="{pre}/projects.html">{c["b2"]}</a>'
    work = ""
    if has_work:
        W1 = ' class="w1"'
        arts = "".join(
            f'<article{W1 if i == 0 else ""}><div class="frame">{iframe(v, (at if ar else et))}</div>'
            f'<h3>{at if ar else et}</h3><p>{am if ar else em_}</p></article>'
            for i, (v, et, em_, at, am) in enumerate(WORK))
        work = (f'<section id="work" data-clip="{c["wh"]}"><div class="wrap">\n'
                f' <div class="head"><h2>{c["wh"]}</h2></div>\n <div class="work-grid">{arts}</div>\n</div></section>\n')
    ph1 = '<span class="ltr">+963 959 654 951</span>'; ph2 = '<span class="ltr">+963 959 401 656</span>'
    return head(l, c["t"], c["d"], "/", "/ar/", jsonld(l)) + f'''<body>
<a class="skip" href="#main">{c["skip"]}</a>
{header(l, "/", "/ar/", has_work)}
<main id="main">
<section id="top" data-clip="{c["tl"]}" class="hero on-ink">
 <div class="bgmark" aria-hidden="true"></div>
 <div class="wrap">
  <p class="meta"><span class="dot rec-dot"></span>{c["rec"]}<span class="tc" data-tc>00:00:00:00</span><span class="sep"></span>{c["city"]}</p>
  <h1><span class="ln"><span class="in">{c["h1a"]}</span></span><span class="ln"><span class="in">{c["h1b"]}<span class="dot"></span></span></span></h1>
  <div class="rule"></div>
  <div class="hero-grid">
   <div><p class="lead">{c["lead"]}</p>
    <div class="actions"><a class="btn" href="{pre}/quote.html">{c["b1"]}</a>{b2}</div></div>
   {hero_frame}
  </div>
 </div>
</section>
<section id="why" data-clip="{c["mc"]}" class="film-sec"><div class="wrap">
 <div class="film" id="film">
  <div class="film-screen" id="film-screen">
   <svg class="film-svg" viewBox="0 0 1600 760" aria-hidden="true" focusable="false">
    <g id="fm-mir">
     <path id="fm-tangle" class="ink-line" d="M500 440 C 580 300, 690 570, 750 430 S 900 270, 860 440 S 690 580, 820 510 S 1010 300, 960 430 S 810 540, 900 380 S 1060 470, 1100 440"/>
     <path id="fm-straight" class="ink-line" d="M500 440 L1100 440"/>
     <g id="fm-roll"><circle r="38" class="fm-fuchsia"/><circle cx="16" cy="-12" r="7" class="fm-paper"/></g>
     <path id="fm-q" class="ink-line" d="M700 300 C 700 200, 900 200, 900 300 C 900 370, 800 380, 800 460 L 800 490"/>
     <circle id="fm-qdot" cx="800" cy="556" r="14" class="fm-fuchsia"/>
     <path id="fm-short" class="path-line" d="M360 370 L 760 370"/>
     <rect id="fm-wall" x="772" y="292" width="12" height="156" rx="4" class="fm-paper"/>
     <path id="fm-long" class="path-line" d="M360 370 C 560 370, 600 500, 860 500 S 1160 370, 1260 370"/>
     <circle id="fm-target" cx="1260" cy="370" r="18" class="fm-gold"/>
     <polygon id="fm-tri" points="-26,-26 30,0 -26,26" class="fm-paper"/>
    </g>
   </svg>
   <div class="film-title" id="film-title"></div>
   <div class="film-sub" id="film-sub"></div>
   <ul class="film-stats" id="film-stats">
    <li data-k="0"><svg viewBox="0 0 120 80" aria-hidden="true"><circle class="t1" cx="38" cy="42" r="22"/><circle class="t2" cx="60" cy="42" r="22"/><circle class="t3" cx="82" cy="42" r="22"/></svg><b class="ltr" data-n="{c["stats"][0][0]}">{c["stats"][0][0]}</b><span>{c["stats"][0][1]}</span></li>
    <li data-k="1"><svg viewBox="0 0 120 80" aria-hidden="true"><circle class="dial" cx="60" cy="42" r="30"/><line class="hand" x1="60" y1="42" x2="60" y2="20"/><circle class="hub" cx="60" cy="42" r="4"/></svg><b class="ltr" data-n="{c["stats"][1][0]}">{c["stats"][1][0]}</b><span>{c["stats"][1][1]}</span></li>
    <li data-k="2"><svg viewBox="0 0 120 80" aria-hidden="true"><rect class="strip" x="6" y="22" width="108" height="40" rx="5"/><path class="ck c1" d="M14 42 l7 7 l12 -14"/><path class="ck c2" d="M40 42 l7 7 l12 -14"/><path class="ck c3" d="M66 42 l7 7 l12 -14"/><path class="ck c4" d="M92 42 l7 7 l12 -14"/></svg><b class="ltr" data-n="{c["stats"][2][0]}">{c["stats"][2][0]}</b><span>{c["stats"][2][1]}</span></li>
    <li data-k="3"><svg viewBox="0 0 120 80" aria-hidden="true"><polygon class="lead" points="10,26 36,42 10,58"/><circle class="f1" cx="58" cy="42" r="9"/><circle class="f2" cx="82" cy="42" r="9"/><circle class="f3" cx="106" cy="42" r="9"/></svg><b class="ltr" data-n="{c["stats"][3][0]}">{c["stats"][3][0]}</b><span>{c["stats"][3][1]}</span></li>
   </ul>
   <i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i>
   <span class="film-rec"><span class="dot"></span>REC</span>
  </div>
  <div class="film-bar">
   <button type="button" class="fb-play" id="film-play" aria-label="{c["film"]["play"]}" data-play="{c["film"]["play"]}" data-pause="{c["film"]["pause"]}" data-replay="{c["film"]["replay"]}"></button>
   <span class="fb-tc ltr" id="film-tc">00:00:00:00</span>
   <div class="fb-track" id="film-track" role="slider" tabindex="0" aria-label="{c["mc"]}" aria-valuemin="0" aria-valuemax="16" aria-valuenow="0"><i id="film-fill"></i><span class="fb-head" id="film-head"></span></div>
   <span class="fb-tc ltr">00:00:16:00</span>
  </div>
  <div class="film-chapters" id="film-chapters">{"".join(f'<button type="button" data-ch="{k}"><span class="ltr">{k+1:02d}</span>{n}</button>' for k, n in enumerate(c["film"]["chapters"]))}</div>
 </div>
 <div class="sr-only"><h2>{c["mh"]}</h2><p>{c["mp"]}</p><p>{c["mk"].replace("<br>", " ")}</p><ul>{"".join(f"<li>{n} {t}</li>" for n, t in c["stats"])}</ul></div>
 <script type="application/json" id="film-data">{json.dumps(dict(t1=c["mh"].replace("،", ",").split(",")[0] + ("،" if l == "ar" else ","), t2=c["mh"], q=mp_html, k=c["mk"], nums=c["film"]["nums"]), ensure_ascii=False)}</script>
</div></section>
<section id="services" data-clip="{c["sh"]}" class="on-ink ambi"><div class="wrap">
 <div class="head"><h2>{c["sh"]}</h2><p>{CURVE_TXT[l]["hint"]}</p></div>
 {curve_block(l)}
</div></section>
<section id="formats" data-clip="{c["fclip"]}" class="on-ghost" data-f="169">
 <div class="fbg" id="fbg" aria-hidden="true"><i class="fb-169"></i><i class="fb-916"></i><i class="fb-11"></i><i class="fb-tv"></i></div>
 <div class="cutline" aria-hidden="true"><span class="ltr">CUT · 00:01:12:00</span></div>
 <div class="wrap">{reframe_block(l)}</div>
</section>
{work}<section id="process" data-clip="{c["pr"]}"><div class="wrap">
 <div class="head"><h2>{c["pr"]}</h2><p class="seq-hint">{c["seq_hint"]}</p></div>
 <div class="seq" id="seq">
  <div class="seq-top" aria-hidden="true"><span class="dot rec-dot"></span><span class="tc ltr" id="seq-tc">00:00:00:00</span></div>
  <div class="ruler" id="seq-ruler" aria-hidden="true"></div>
  <span class="seq-head" id="seq-head" aria-hidden="true"></span>
  <ol class="reel" id="reel">{steps}</ol>
 </div>
</div></section>
<section id="about" data-clip="{c["nav_about"]}" class="on-ink cv-sec"><div class="wrap">
 <h2 class="sr-only">{c["ah"]}</h2>
  {storyboard_block(l, c["ah"])}
</div></section>
<section id="contact" data-clip="{c["nav_contact"]}"><div class="wrap contact-grid">
 <div><h2>{c["ch"]}</h2>
  <dl><dt>{c["mail"]}</dt><dd><a class="ltr" href="mailto:info@askonltd.com">info@askonltd.com</a></dd>
  <dt>{c["tel"]}</dt><dd><a href="tel:+963959654951">{ph1}</a></dd><dd><a href="tel:+963959401656">{ph2}</a></dd>
  <dt>{c["addr"]}</dt><dd>{c["address"]}</dd></dl></div>
 <form id="contact-form" class="on-paper vf-form" novalidate data-sending="{c["vf"]["sending"]}">
  <div class="cvf" id="vf" aria-hidden="true">
   <i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i><span class="vf-thirds"></span>
   <span class="vf-st ltr"><b class="vf-dot"></b><span id="vf-st">STBY</span></span><span class="vf-sc ltr">SC 01 · TK 01</span>
   <span class="vf-tc ltr" id="vf-tc">00:00:00:00</span><span class="vf-fmt ltr">4K · 25p</span>
   <p class="vf-ph" id="vf-ph">{c["vf"]["ph"]}</p>
   <div class="vf-l3" id="vf-l3"><b id="vf-name"></b><span id="vf-mail" class="ltr"></span></div>
   <p class="vf-sub" id="vf-sub"><span></span></p>
   <div class="vf-count" id="vf-count"><b>3</b></div>
   <div class="vf-slate" id="vf-slate"><div class="sl-top"></div>
    <div class="sl-row ltr"><span>SC 01</span><span>TK 01</span><span id="sl-date"></span></div>
    <p class="sl-h">{c["vf"]["ok_h"]}</p><p class="sl-p">{c["vf"]["ok_p"]} <b class="ltr" id="sl-ref"></b></p></div>
  </div>
  <div class="hp" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
  <div class="vf-fields">
   <div><label for="cn">{c["n"]}</label><input id="cn" type="text" name="name" autocomplete="name" maxlength="120" required></div>
   <div><label for="ce">{c["e"]}</label><input id="ce" type="email" name="email" autocomplete="email" maxlength="160" required></div>
  </div>
  <div><label for="cm">{c["m"]}</label><textarea id="cm" name="message" maxlength="4000" required></textarea></div>
  {TS}
  <div class="vf-act"><button class="recbtn" type="submit"><span class="rb" aria-hidden="true"></span><span class="rl">{c["vf"]["rec"]}</span></button>
   <span class="vf-hint">{c["vf"]["hint"]}</span>
   <button type="button" class="linkbtn vf-again" id="vf-again" hidden>{c["vf"]["again"]}</button></div>
  <p class="status" role="status" aria-live="polite"></p>
 </form>
</div></section>
</main>
{footer(l)}
''' + SCRIPTS

BRIEF = {
"ar": dict(
 qt="مشروع جديد | آسكون كرييتف", qd="خمسة أسئلة قصيرة، وتحصل على ملخّص واضح لمشروعك في صفحة واحدة.",
 kicker="مشروع جديد", bh="خمسة أسئلة قبل أي كاميرا.",
 bp="أجب عنها بما تعرفه الآن. ستحصل في النهاية على ملخّص واضح لمشروعك في صفحة واحدة، لك ولنا.",
 next="التالي", back="السابق", toReview="راجع الملخّص", send="أرسل الطلب", print="احفظ نسخة PDF", edit="عدّل الإجابات",
 words="أو بكلماتك", optional="اختياري", q_label="السؤال", of="من",
 noscript="هذه الصفحة تحتاج JavaScript. يمكنك مراسلتنا مباشرة على info@askonltd.com.",
 rv_h="ملخّص مشروعك جاهز.", rv_p="راجعه، ثم أرسله إلينا. ويمكنك حفظ نسخة PDF لك.",
 doc_title="ملخّص المشروع", doc_by="أُعدّ عبر askonltd.com",
 err_step="أجب عن هذا السؤال قبل المتابعة.", err_contact="أكمل الاسم والبريد الإلكتروني والهاتف.",
 sent="وصل طلبك. سنعود إليك بفكرة أولى وعرض.",
 steps=[
  dict(id="format", type="check", label="ما تحتاجه", q="ما الذي تحتاجه؟", hint="يمكنك اختيار أكثر من خيار.",
       opts=["الإنتاج المرئي","الإنتاج السينمائي","التوثيق","التصوير الفوتوغرافي","التصميم","إدارة السوشيال ميديا","استشارة وإدارة مشروع","لم أحسم بعد"]),
  dict(id="timing", type="date", label="الموعد", q="متى تحتاجه؟", hint="تاريخ تقريبي يكفي.", optional_step=True, field="التاريخ"),
  dict(id="location", type="line", label="المكان", q="أين سيكون المشروع؟", hint="المدينة أو الموقع.", field="المدينة أو الموقع"),
  dict(id="idea", type="text", label="الفكرة", q="حدّثنا عن الفكرة.", hint="بكلماتك، وبما تعرفه الآن."),
  dict(id="contact", type="contact", label="من", q="لمن نوجّه ردّنا؟", hint="نعود إليك بفكرة أولى وعرض.",
       name="الاسم", org="الجهة", email="البريد الإلكتروني", phone="الهاتف"),
 ]),
"en": dict(
 qt="New project | Askon Creative Agency", qd="Five short questions, and a clear one-page summary of your project.",
 kicker="New project", bh="Five questions before any camera.",
 bp="Answer with what you know today. At the end you'll have a clear one-page project summary, for you and for us.",
 next="Next", back="Back", toReview="Review the summary", send="Send the request", print="Save a PDF copy", edit="Edit answers",
 words="Or in your own words", optional="optional", q_label="Question", of="of",
 noscript="This page needs JavaScript. You can email us directly at info@askonltd.com.",
 rv_h="Your project summary is ready.", rv_p="Review it, then send it to us. You can save a PDF copy too.",
 doc_title="Project summary", doc_by="Prepared at askonltd.com",
 err_step="Answer this one before moving on.", err_contact="Add your name, email and phone.",
 sent="Request received. We'll come back with a first idea and a proposal.",
 steps=[
  dict(id="format", type="check", label="What you need", q="What do you need?", hint="You can choose more than one.",
       opts=["Video production","Cinematic production","Documentation","Photography","Design","Social media management","Consulting and project management","Not decided yet"]),
  dict(id="timing", type="date", label="Date", q="When do you need it?", hint="A rough date is enough.", optional_step=True, field="Date"),
  dict(id="location", type="line", label="Location", q="Where will the project take place?", hint="City or location.", field="City or location"),
  dict(id="idea", type="text", label="The idea", q="Tell us about the idea.", hint="In your own words, with what you know today."),
  dict(id="contact", type="contact", label="From", q="Who should we reply to?", hint="We'll come back with a first idea and a proposal.",
       name="Name", org="Organisation", email="Email", phone="Phone"),
 ]),
}

def esc(s):
    return s.replace("&","&amp;").replace("<","&lt;").replace(">","&gt;").replace('"',"&quot;")

def brief_step(i, s, b):
    n = f"{i:02d}"
    head_ = f'<legend id="q-{s["id"]}"><span class="q-n">{n}</span>{s["q"]}</legend><p class="hint">{s["hint"]}</p>'
    t = s["type"]
    if t in ("radio", "radio+text", "check"):
        kind = "checkbox" if t == "check" else "radio"
        opts = "".join(f'<label class="opt"><input type="{kind}" name="{s["id"]}" value="{esc(o)}"><span>{o}</span></label>' for o in s["opts"])
        body = f'<div class="opts">{opts}</div>'
        if t == "radio+text":
            body += f'<div class="more"><label for="{s["id"]}-text">{b["words"]}</label><textarea id="{s["id"]}-text" name="{s["id"]}_text" maxlength="3000" rows="3"></textarea></div>'
    elif t == "text":
        body = f'<textarea id="{s["id"]}-text" name="{s["id"]}_text" maxlength="3000" rows="5" aria-labelledby="q-{s["id"]}"></textarea>'
    elif t == "date":
        body = f'<div class="one"><label for="t-date">{s["field"]} <small>({b["optional"]})</small></label><input id="t-date" type="date" name="timing_date"></div>'
    elif t == "line":
        body = f'<div class="one"><label for="{s["id"]}-line">{s["field"]}</label><input id="{s["id"]}-line" type="text" name="{s["id"]}" autocomplete="address-level2" maxlength="160"></div>'
    elif t == "date+text":
        body = (f'<div class="row2"><div><label for="t-date">{s["date"]}</label><input id="t-date" type="date" name="timing_date"></div>'
                f'<div><label for="t-reason">{s["reason"]}</label><input id="t-reason" type="text" name="timing_reason" maxlength="300"></div></div>')
    else:  # contact
        body = (f'<div class="row2"><div><label for="fn">{s["name"]}</label><input id="fn" type="text" name="full_name" autocomplete="name" maxlength="120" required></div>'
                f'<div><label for="co">{s["org"]} <small>({b["optional"]})</small></label><input id="co" type="text" name="company_name" autocomplete="organization" maxlength="160"></div></div>'
                f'<div class="row2"><div><label for="em">{s["email"]}</label><input id="em" type="email" name="email" autocomplete="email" maxlength="160" required></div>'
                f'<div><label for="ph">{s["phone"]}</label><input id="ph" type="tel" name="phone" autocomplete="tel" maxlength="40" required></div></div>')
    opt = ' data-optional="1"' if s.get("optional_step") else ""
    return f'<fieldset class="bstep" data-step="{s["id"]}" data-type="{t}"{opt}>{head_}{body}</fieldset>'

def quote(l):
    c = C[l]; b = BRIEF[l]
    steps = "".join(brief_step(i, s, b) for i, s in enumerate(b["steps"], 1))
    i18n = json.dumps({k: b[k] for k in ("next","back","toReview","q_label","of","err_step","err_contact","sent","doc_title","doc_by")}
                      | {"labels": {s["id"]: s["label"] for s in b["steps"]}}, ensure_ascii=False)
    return head(l, b["qt"], b["qd"], "/quote.html", "/ar/quote.html") + f'''<body>
<a class="skip" href="#main">{c["skip"]}</a>
{header(l, "/quote.html", "/ar/quote.html", bool(WORK))}
<main id="main"><section class="brief-page"><div class="wrap">
 <div class="brief-head">
  <p class="meta"><span class="dot rec-dot"></span>{b["kicker"]}<span class="sep"></span><span class="ltr" data-count>01 / 07</span></p>
  <h1>{b["bh"]}</h1><p>{b["bp"]}</p>
  <div class="brief-bar" aria-hidden="true"><span></span></div>
 </div>
 <noscript><p class="status err">{b["noscript"]}</p></noscript>
 <form id="brief-form" class="on-paper brief" novalidate>
  <div class="hp" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
  {steps}
  <section class="bstep review" data-step="review" hidden>
   <h2 tabindex="-1">{b["rv_h"]}</h2><p>{b["rv_p"]}</p>
   <article class="brief-doc" id="brief-doc" aria-label="{b["doc_title"]}"></article>
   {TS}
   <div class="bnav"><button class="btn" type="submit">{b["send"]}</button><button class="btn ghost-ink" type="button" data-print>{b["print"]}</button><button class="linkbtn" type="button" data-edit>{b["edit"]}</button></div>
  </section>
  <div class="bnav steps-nav"><button class="btn ghost-ink" type="button" data-prev>{b["back"]}</button><button class="btn" type="button" data-next>{b["next"]}</button></div>
  <p class="status" role="status" aria-live="polite"></p>
 </form>
 <script type="application/json" id="brief-i18n">{i18n}</script>
</div></section></main>
{footer(l)}
''' + SCRIPTS

# ---------------------------------------------------------------- projects (camera playback screen + edit suite)
# Three levels, like a camera card:  CLIENT  >  PROJECT  >  COVERAGE (one shoot / one place)
# A project with one coverage is simply a single piece of work. Newest first, by its latest coverage date.
# Media for each coverage lives in assets/work/<coverage slug>/ : stills as name.webp (1600x900) + name-t.webp (320x180),
# and an optional short silent loop.mp4 (5 to 8 seconds).
CLIENTS = {
    "olive-branch": dict(ar="منظمة غصن الزيتون", en="Olive Branch"),
}
KINDS = [("doc", "توثيق", "Documentation"), ("video", "إنتاج مرئي", "Video production"), ("photo", "تصوير", "Photography")]
PROJECTS = [
    dict(slug="kanaf", client="olive-branch", kind="doc",
         ar=dict(title="كنف في سوريا", support="بدعم من مركز الملك سلمان للإغاثة"),
         en=dict(title="Kanaf in Syria", support="Supported by KSrelief"),
         coverages=[
             dict(slug="kanaf-idlib", date="2026-01-06", tc="01:00:12:08", loop="loop.mp4",
                  stills=["01-flare", "02-aerial", "03-walk", "04-street", "05-camp", "06-kids", "07-alley", "08-logo"],
                  ar=dict(place="خربة الجوز", region="إدلب",
                          note="رافقنا حملة توزيع المساعدات بين المخيمات، ووثّقناها من الأرض ومن الجو. كان السؤال: كيف ننقل الأثر بصدق، دون أن نمسّ كرامة أحد؟"),
                  en=dict(place="Khirbet al-Joz", region="Idlib",
                          note="We followed an aid distribution campaign across the camps and documented it from the ground and from the air. The question was: how do we show the impact honestly, without taking anyone's dignity?")),
             dict(slug="kanaf-busra", date="2026-01-25", tc="02:00:04:16", loop="loop.mp4",
                  stills=["01-theatre", "02-ruins-bag", "04-arch", "05-bag", "06-cards", "03-aerial"],
                  ar=dict(place="بصرى الشام", region="درعا",
                          note="بين حجارة المدرج الروماني والقلعة، وصلت المساعدات إلى العائلات عبر مركز التوزيع في المدينة. صوّرنا بصرى من الجو، وجلسنا مع وجهائها ليرووا الحكاية بأصواتهم."),
                  en=dict(place="Bosra al-Sham", region="Daraa",
                          note="Between the stones of the Roman theatre and the citadel, aid reached families through the town's distribution centre. We filmed Bosra from the air and sat with its elders so they could tell the story in their own voices.")),
             dict(slug="kanaf-latakia", date="2026-01-21", tc="03:00:20:11", loop="loop.mp4",
                  stills=["01-child", "02-together", "03-aerial", "04-alley", "05-ruins", "06-walk", "07-bag", "08-town"],
                  ar=dict(place="سلمى وكنسبا", region="ريف اللاذقية",
                          note="قرى جبلية ما زالت تحمل آثار الحرب. مشينا مع فريق التوزيع بين البيوت المهدّمة، وصوّرنا الطريق كما هو: بارداً وطويلاً، وفي آخره عائلة تنتظر."),
                  en=dict(place="Salma and Kansaba", region="Latakia countryside",
                          note="Mountain villages that still carry the marks of war. We walked with the distribution team between ruined homes and filmed the road as it is: cold and long, with a family waiting at the end.")),
             dict(slug="kanaf-sweida", date="2026-01-15", tc="04:01:00:04", loop="loop.mp4",
                  stills=["01-walk", "02-aerial", "03-trucks", "05-carry", "06-ruins", "04-village", "07-hill", "08-girl"],
                  ar=dict(place="ريف السويداء", region="جنوب سوريا",
                          note="أرض بازلتية سوداء وبيوت مهدّمة، وعائلات نازحة تنتظر الشتاء. صوّرنا الطريق من الجو، ثم نزلنا إلى الأرض حيث حمل الأهل وأطفالهم السلال إلى بيوتهم. وُزّعت هنا ٢٠٢٠ سلة شتوية."),
                  en=dict(place="Sweida countryside", region="Southern Syria",
                          note="Black basalt ground, broken homes, and displaced families waiting for winter. We filmed the road from the air, then came down to the ground where parents and their children carried the baskets home. 2,020 winter baskets were handed out here.")),
             dict(slug="kanaf-musayfira", date="2026-01-26", tc="05:00:14:07", loop="loop.mp4",
                  stills=["01-smile", "02-walk", "03-aerial", "04-olives", "05-queue", "06-peace", "07-bag", "08-town"],
                  ar=dict(place="المسيفرة", region="درعا",
                          note="صوّرنا توزيع كسوة الشتاء في مركز البلدة وتحت أشجار الزيتون، وتركنا العاملين في الميدان يروون الحكاية بأصواتهم. وانتهى اليوم كما يجب أن ينتهي: بابتسامة طفل."),
                  en=dict(place="Al-Musayfira", region="Daraa",
                          note="We filmed the winter clothing distribution at the town centre and under the olive trees, and let the people working in the field tell the story in their own voices. The day ended the way it should: with a child's smile.")),
             dict(slug="kanaf-andan", date="2026-02-06", tc="06:01:20:06", loop="loop.mp4",
                  stills=["01-rack", "03-outside", "05-coats", "02-banner", "06-carry", "07-pink", "04-team", "08-bags"],
                  ar=dict(place="عندان", region="حلب",
                          note="داخل مستودع في عندان، صار التوزيع أشبه بمتجر صغير: معاطف معلّقة بألوانها، وأمهات يخترن مقاسات أطفالهن. صوّرنا بهدوء ومن مسافة، احتراماً لخصوصية العائلات."),
                  en=dict(place="Andan", region="Aleppo",
                          note="Inside a warehouse in Andan, the distribution became something like a small shop: coats hanging in their colours, mothers choosing sizes for their children. We filmed quietly and from a distance, out of respect for the families' privacy.")),
             dict(slug="kanaf-deir-asafir", date="2026-02-13", tc="07:00:08:20", loop="loop.mp4",
                  stills=["01-elder", "02-cards", "03-street", "04-centre", "05-card", "06-bag", "07-hands", "08-desk"],
                  ar=dict(place="دير العصافير", region="ريف دمشق",
                          note="بدأ اليوم من طاولة التسجيل: بطاقات وأوراق ودور ينتظر. جلسنا مع مختار البلدة ليحكي عن الحاجة وعن الشتاء، وانتهينا في الشارع مع رجل يحمل سلّته إلى البيت."),
                  en=dict(place="Deir al-Asafir", region="Rural Damascus",
                          note="The day began at the registration table: cards, papers and a queue waiting its turn. We sat with the town's mukhtar so he could speak about the need and the winter, and ended in the street with a man carrying his basket home.")),
         ]),
    dict(slug="keswat-farah", client="olive-branch", kind="doc",
         ar=dict(title="كسوة فرح", support="بدعم من مركز الملك سلمان للإغاثة"),
         en=dict(title="Keswat Farah", support="Supported by KSrelief"),
         coverages=[
             dict(slug="kiswa-deir-ez-zor", date="2026-03-25", tc="01:01:23:03", loop="loop.mp4",
                  stills=["01-smile", "02-aerial", "03-bags", "04-receive", "05-ruins", "06-friends", "07-courtyard", "08-laugh"],
                  ar=dict(place="دير الزور", region="شرق سوريا",
                          note="مدارس قائمة بين الأبنية المهدّمة، وأطفال ينتظرون ثياب العيد في الصفوف. صوّرنا الحقائب وهي تنتقل من يد إلى يد، والوجوه وهي تفتحها. وصلت الكسوة هنا إلى ٦٠٠٠ مستفيد."),
                  en=dict(place="Deir ez-Zor", region="Eastern Syria",
                          note="Schools standing between ruined buildings, and children waiting in their classrooms for Eid clothes. We filmed the bags passing from hand to hand, and the faces as they opened them. The clothing reached 6,000 people here.")),
             dict(slug="kiswa-aleppo", date="2026-04-21", tc="02:01:04:11", loop="loop.mp4",
                  stills=["01-boy", "02-girl", "03-class", "04-desks", "05-friends", "06-bag", "07-laugh", "08-smile"],
                  ar=dict(place="حلب", region="شمال سوريا",
                          note="صفّ بعد صف، دخل فريق التوزيع إلى الغرف وقال للأطفال: كل عام وأنتم بخير. صوّرنا من داخل الصفوف، بضوئها الخافت وطاولاتها الخشبية، لأن الفرحة كانت هناك."),
                  en=dict(place="Aleppo", region="Northern Syria",
                          note="Class after class, the distribution team walked into the rooms and wished the children a happy Eid. We filmed from inside the classrooms, with their dim light and wooden desks, because that is where the joy was.")),
             dict(slug="kiswa-daraa", date="2026-04-10", tc="03:01:56:03", loop="loop.mp4",
                  stills=["01-smile", "02-bikes", "03-bags", "04-mascot", "05-tent", "06-girl", "07-road", "08-wave"],
                  ar=dict(place="معربا والقنيطرة", region="جنوب سوريا",
                          note="من دراجات الأطفال في شوارع معربا إلى خيام القنيطرة. تحدّث إلينا رئيس مجلس البلدة والعاملون في الميدان، وتابعنا الكسوة حتى وصلت إلى ٤٢٠٠ طفل."),
                  en=dict(place="Muarriba and Quneitra", region="Southern Syria",
                          note="From children on their bikes in the streets of Muarriba to the tents of Quneitra. The head of the town council and the field team spoke to us, and we followed the clothing until it reached 4,200 children.")),
             dict(slug="kiswa-idlib", date="2026-04-03", tc="04:01:43:00", loop="loop.mp4",
                  stills=["01-boy", "02-girls", "03-hat", "04-centre", "05-hands", "06-street", "07-banner", "08-group"],
                  ar=dict(place="إدلب", region="شمال غرب سوريا",
                          note="مركز توزيع على طرف شارع ما زالت آثار الحرب على جانبيه. بدأنا من طاولة التسجيل، حيث يكتب الأطفال أسماءهم بأنفسهم، وانتهينا معهم في الحقل وهم يضحكون."),
                  en=dict(place="Idlib", region="North-western Syria",
                          note="A distribution centre at the edge of a street still marked by the war on both sides. We started at the registration table, where children wrote their own names, and ended with them in the field, laughing.")),
             dict(slug="kiswa-latakia", date="2026-04-10", tc="05:01:10:24", loop="loop.mp4",
                  stills=["01-smile", "02-mountain", "03-bags", "04-orange", "05-hand", "06-queue", "07-kids", "08-girl"],
                  ar=dict(place="ريف اللاذقية", region="الساحل السوري",
                          note="جبال تغطيها الغيوم، وقرى ينزل منها الأطفال إلى نقطة التوزيع. صوّرنا بين أشجار البرتقال، حيث حمل الصغار حقائبهم وعادوا بها إلى بيوتهم."),
                  en=dict(place="Latakia countryside", region="Syrian coast",
                          note="Cloud-covered mountains, and villages the children came down from to reach the distribution point. We filmed among the orange trees, where the little ones picked up their bags and carried them home.")),
             dict(slug="kiswa-rif-dimashq", date="2026-04-21", tc="06:01:59:22", loop="loop.mp4",
                  stills=["01-smile", "02-aerial", "03-friends", "04-bags", "05-elder", "06-walk", "07-queue", "08-group"],
                  ar=dict(place="مخيم الرمدان", region="ريف دمشق",
                          note="مخيم في البادية، بيوته منخفضة وطرقه ترابية. وصلت الكسوة إلى ٧٩٥ طفلاً بين سنة و١٥ سنة. صوّرنا المخيم من الجو، ثم نزلنا إلى الأرض حيث الأهل وأطفالهم في طريق العودة."),
                  en=dict(place="Al-Ramadan camp", region="Rural Damascus",
                          note="A camp in the desert, with low houses and dirt roads. The clothing reached 795 children aged one to fifteen. We filmed the camp from the air, then came down to the ground where parents and children were on their way home.")),
         ]),
]
SLOTS = 8   # the index screen always shows this many cards; empty slots read "coming soon"

PJ = {
"ar": dict(t="المشاريع | آسكون كرييتف", d="مشاريع آسكون كرييتف: توثيق وإنتاج مرئي وتصوير، معروضة كشاشة كاميرا وغرفة مونتاج.",
           h="المشاريع", folder="100ASKON", by_project="حسب المشاريع", by_client="حسب الجهات", all="الكل",
           back="رجوع", soon="قريباً", disp="DISP", wheel="عجلة التحكم", open="فتح", count_cov="{n} تغطيات", one_cov="تغطية واحدة",
           count_proj="{n} مشاريع", one_proj="مشروع واحد", up="أعلى", down="أسفل", left="يسار", right="يمين",
           hint="اختر بالأسهم وافتح بـ Enter، أو اضغط على البطاقة.", skip="تخطَّ", projects_of="أعمال",
           # detail page
           index="المشاريع", scene="مشهد", project="المشروع", place="المكان", client="الجهة", date="التاريخ",
           note="ملاحظة المخرج", yours="مشروعك", stills="لقطات من التغطية", tracks="التغطيات",
           keys="بين التغطيات", keys2="بين لقطات التغطية", keys3="أو كالمونتير:", jkl="رجوع · إيقاف · تقديم", shot="لقطة", yt="شاهد الفيلم كاملاً على يوتيوب", yt_new="(يفتح في نافذة جديدة)"),
"en": dict(t="Projects | Askon Creative Agency", d="Projects by Askon Creative: documentation, video production and photography, shown as a camera screen and an edit suite.",
           h="Projects", folder="100ASKON", by_project="By project", by_client="By client", all="All",
           back="Back", soon="Coming soon", disp="DISP", wheel="Control wheel", open="Open", count_cov="{n} coverages", one_cov="1 coverage",
           count_proj="{n} projects", one_proj="1 project", up="Up", down="Down", left="Left", right="Right",
           hint="Pick with the arrow keys and open with Enter, or click a card.", skip="Skip", projects_of="Work for",
           index="Projects", scene="Scene", project="Project", place="Place", client="Client", date="Date",
           note="Director's note", yours="Your project", stills="Frames from this coverage", tracks="Coverages",
           keys="between coverages", keys2="between frames of a coverage", keys3="or like an editor:", jkl="back · pause · forward", shot="Frame", yt="Watch the full film on YouTube", yt_new="(opens in a new tab)"),
}
AR_DIGITS = str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")

def latest(p): return max(c["date"] for c in p["coverages"])
def sorted_projects(): return sorted(PROJECTS, key=latest, reverse=True)
def kind_label(k, l): return next(x[1] if l == "ar" else x[2] for x in KINDS if x[0] == k)
def cov_count(n, l):
    p = PJ[l]; return p["one_cov"] if n == 1 else p["count_cov"].format(n=n)
def proj_count(n, l):
    p = PJ[l]; return p["one_proj"] if n == 1 else p["count_proj"].format(n=n)
def place_line(c, l): return f'{c[l]["place"]}، {c[l]["region"]}' if l == "ar" else f'{c[l]["place"]}, {c[l]["region"]}'

def card_project(p, i, l, pre):
    c0 = p["coverages"][0]; n = len(p["coverages"]); b = f'/assets/work/{c0["slug"]}/'
    places = " · ".join(c[l]["place"] for c in p["coverages"])
    info = " · ".join([p[l]["title"], places, latest(p)[:4], cov_count(n, l), kind_label(p["kind"], l), CLIENTS[p["client"]][l]])
    loop = f'{b}{c0["loop"]}' if c0.get("loop") else ""
    return (f'<a class="card{" folder" if n > 1 else ""}" href="{pre}/projects/{p["slug"]}.html" data-client="{p["client"]}" data-kind="{p["kind"]}" '
            f'data-info="{esc(info)}" data-loop="{loop}">'
            f'<span class="thumb"><img src="{b}{c0["stills"][1 if len(c0["stills"]) > 1 else 0]}-t.webp" alt="" width="320" height="180">'
            f'<span class="fno ltr">ASK-{i:04d}</span>{"<span class=play aria-hidden=true></span>" if loop else ""}'
            f'{f"<span class=stackn>{n}</span>" if n > 1 else ""}</span>'
            f'<span class="meta"><b>{p[l]["title"]}</b><span>{cov_count(n, l) if n > 1 else place_line(c0, l)}</span></span></a>')

def card_client(key, l):
    ps = [p for p in sorted_projects() if p["client"] == key]; c0 = ps[0]["coverages"][0]
    ncov = sum(len(p["coverages"]) for p in ps)
    info = " · ".join([CLIENTS[key][l], proj_count(len(ps), l), cov_count(ncov, l)])
    return (f'<button type="button" class="card client" data-client-open="{key}" data-info="{esc(info)}">'
            f'<span class="thumb"><img src="/assets/work/{c0["slug"]}/{c0["stills"][2 if len(c0["stills"]) > 2 else 0]}-t.webp" alt="" width="320" height="180">'
            f'<span class="fno">◉</span></span>'
            f'<span class="meta"><b>{CLIENTS[key][l]}</b><span>{proj_count(len(ps), l)} · {cov_count(ncov, l)}</span></span></button>')

def soon_cards(n, l):
    return "".join(f'<span class="card soon" aria-hidden="true"><span class="thumb"><span class="fno">—</span></span>'
                   f'<span class="meta"><b>{PJ[l]["soon"]}</b><span>&nbsp;</span></span></span>' for _ in range(max(0, n)))

def projects_index(l):
    c = C[l]; p = PJ[l]; ar = l == "ar"; pre = "/ar" if ar else ""
    ps = sorted_projects()
    cards = "".join(card_project(pr, i + 1, l, pre) for i, pr in enumerate(ps)) + soon_cards(SLOTS - len(ps), l)
    ckeys = list(dict.fromkeys(pr["client"] for pr in ps))
    ccards = "".join(card_client(k, l) for k in ckeys) + soon_cards(SLOTS - len(ckeys), l)
    kinds = f'<button type="button" class="on" data-kind="all" aria-pressed="true">{p["all"]}</button>' + "".join(
        f'<button type="button" data-kind="{k}" aria-pressed="false">{a if ar else e}</button>' for k, a, e in KINDS)
    names = json.dumps({k: v[l] for k, v in CLIENTS.items()}, ensure_ascii=False)
    first_info = ps[0] and esc(" · ".join([ps[0][l]["title"], latest(ps[0])[:4], cov_count(len(ps[0]["coverages"]), l)]))
    return head(l, p["t"], p["d"], "/projects.html", "/ar/projects.html") + f'''<body class="page-suite page-index">
<a class="skip" href="#main">{c["skip"]}</a>
{header(l, "/projects.html", "/ar/projects.html", True)}
<main id="main" class="playback" data-skip="{p["skip"]}">
 <div class="wrap">
  <div class="cam">
   <div class="lcd" id="lcd">
    <div class="status">
     <div class="st-l"><span class="pb" aria-hidden="true"></span><h1 class="path"><span class="ltr">{p["folder"]}</span><span id="crumb" hidden> › <b></b></span></h1>
      <button type="button" class="crumb-back" id="crumb-back" hidden>{p["back"]}</button></div>
     <div class="st-c ltr" id="counter">1/{len(ps)}</div>
     <div class="st-r ltr"><span>SD 1</span><span class="clock" id="clock">--:--</span><span class="batt" aria-hidden="true"><i></i></span></div>
    </div>
    <div class="modes">
     <div class="views" role="group"><button type="button" class="on" data-view="projects" aria-pressed="true">▦ {p["by_project"]}</button><button type="button" data-view="clients" aria-pressed="false">◉ {p["by_client"]}</button></div>
     <div class="kinds" id="kinds" role="group">{kinds}</div>
    </div>
    <div class="grid" id="grid-projects">{cards}</div>
    <div class="grid" id="grid-clients" hidden>{ccards}</div>
    <div class="infobar"><span class="dot" aria-hidden="true"></span><span id="info" aria-live="polite">{first_info}</span><button type="button" class="disp" id="disp" aria-pressed="false">{p["disp"]}</button></div>
   </div>
   <div class="wheel" role="group" aria-label="{p["wheel"]}">
    <button type="button" class="w-up" data-move="up" aria-label="{p["up"]}"></button>
    <button type="button" class="w-right" data-move="right" aria-label="{p["right"]}"></button>
    <button type="button" class="w-down" data-move="down" aria-label="{p["down"]}"></button>
    <button type="button" class="w-left" data-move="left" aria-label="{p["left"]}"></button>
    <button type="button" class="w-ok" data-move="ok" aria-label="{p["open"]}"></button>
   </div>
  </div>
  <p class="keys">{p["hint"]}</p>
 </div>
 <script type="application/json" id="clients-data">{names}</script>
</main>
<script src="{ver("main.js")}" defer></script>
</body>
</html>
'''

def yt_url(cv, pr):
    """Full-film link for a coverage: its own `youtube`, else the project's. Only YouTube links are accepted."""
    u = (cv.get("youtube") or pr.get("youtube") or "").strip()
    return u if re.match(r"^https://(www\.|m\.)?(youtube\.com/(watch\?v=|shorts/|playlist\?list=)|youtu\.be/)[\w\-=&?/]+$", u) else ""

def project_page(pr, l):
    c = C[l]; p = PJ[l]; ar = l == "ar"; pre = "/ar" if ar else ""
    num = sorted_projects().index(pr) + 1
    covs = pr["coverages"]; c0 = covs[0]; f = c0[l]; base = f'/assets/work/{c0["slug"]}/'
    client = CLIENTS[pr["client"]][l]; client_href = f'{pre}/projects.html?client={pr["client"]}'
    strip = "".join(f'<button type="button"{ON if i == 0 else ""} aria-label="{p["shot"]} {i+1}">'
                    f'<img src="{base}{s}-t.webp" alt="" width="160" height="90" loading="lazy"></button>' for i, s in enumerate(c0["stills"]))
    lanes = ""
    for i, cv in enumerate(covs):
        clip = (f'<button type="button" class="clip2{" on" if i == 0 else ""}" data-p="{i}">'
                f'<img src="/assets/work/{cv["slug"]}/{cv["stills"][0]}-t.webp" alt="" width="80" height="45">{cv[l]["place"]}</button>')
        end = f'<a class="clip2 end" href="{pre}/quote.html">{p["yours"]} <span aria-hidden="true">{"←" if ar else "→"}</span></a>' if i == 0 else ""
        lanes += (f'<div class="track"><div class="lab"><span>V{i+1} · {cv[l]["region"]}</span><span class="tk ltr">TK {i+1:02d}</span></div>'
                  f'<div class="lane" data-off="{round(i * 62 / max(len(covs) - 1, 1))}">{clip}{end}</div></div>')
    data = json.dumps([dict(slug=cv["slug"], date=cv["date"], tc=cv["tc"], loop=cv.get("loop", ""), stills=cv["stills"],
                            take=f"{i+1:02d}", place=cv[l]["place"], region=cv[l]["region"], line=place_line(cv, l), note=cv[l]["note"], yt=yt_url(cv, pr))
                       for i, cv in enumerate(covs)], ensure_ascii=False)
    video = (f'<video src="{base}{c0["loop"]}" poster="{base}{c0["stills"][0]}.webp" autoplay muted loop playsinline preload="metadata" aria-hidden="true"></video>'
             if c0.get("loop") else "")
    support = f'<div class="slate-row"><dt>&nbsp;</dt><dd class="support">{pr[l]["support"]}</dd></div>' if pr[l].get("support") else ""
    title = pr[l]["title"]
    en_path, ar_path = f'/projects/{pr["slug"]}.html', f'/ar/projects/{pr["slug"]}.html'
    return head(l, f'{title} | {c["name"]}', f'{title}: {", ".join(cv[l]["place"] for cv in covs)}. {c0[l]["note"]}', en_path, ar_path,
                og=f'/assets/work/{pr["slug"]}-og.jpg', og_alt=f'{title}, {c0[l]["place"]}') + f'''<body class="page-suite">
<a class="skip" href="#main">{c["skip"]}</a>
{header(l, en_path, ar_path, True)}
<main id="main" class="suite">
 <div class="wrap">
  <div class="suite-top"><div class="l"><a class="idx-btn" href="{pre}/projects.html"><span aria-hidden="true">▦</span> {p["index"]}</a><span class="sep"></span><h1>{title}</h1><span class="tc" id="tc-top">{c0["tc"]}</span></div>
   <span class="cov-count">{cov_count(len(covs), l)}</span></div>
  <div class="stage">
   <div class="monitor" id="monitor">
    {video}<img class="still" id="still" src="{base}{c0["stills"][0]}.webp" alt="{title}{"،" if ar else ","} {f["place"]}" width="1600" height="900">
    <i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i>
    <span class="rec"><span class="dot"></span>REC</span><span class="scn ltr" id="scn">SC {num:02d} · TK 01</span>
    <span class="lower" id="lower">{place_line(c0, l)}</span><span class="tcm" id="tc-mon">{c0["tc"]}</span>
    <div class="flash" id="flash"></div>
   </div>
   <article class="slate" id="slate" aria-live="polite">
    <div class="clap" aria-hidden="true"><span class="arm"></span><span class="base"></span></div>
    <dl class="slate-body">
     <div class="slate-row"><dt>{p["scene"]}</dt><dd class="ltr" id="s-scene">{num:02d} · TK 01</dd></div>
     <div class="slate-row title"><dt>{p["project"]}</dt><dd>{title}</dd></div>
     <div class="slate-row loc"><dt>{p["place"]}</dt><dd id="s-loc">{place_line(c0, l)}</dd></div>
     <div class="slate-row"><dt>{p["client"]}</dt><dd><a class="client-link" href="{client_href}">{client}</a></dd></div>
     {support}
     <div class="slate-row"><dt>{p["date"]}</dt><dd><span class="pair"><span class="ltr" id="s-date">{c0["date"]}</span><span class="kind">{kind_label(pr["kind"], l)}</span></span></dd></div>
    </dl>
    <p class="slate-note"><b>{p["note"]}</b><span id="s-note">{f["note"]}</span></p>
    <a class="yt-btn" id="s-yt" href="{yt_url(c0, pr) or "#"}" target="_blank" rel="noopener"{"" if yt_url(c0, pr) else " hidden"}><span class="yt-ico" aria-hidden="true"></span><span>{p["yt"]}</span><span class="sr-only">{p["yt_new"]}</span></a>
   </article>
   <div class="side" aria-hidden="true"><span id="side-bar"></span></div>
  </div>
  <div class="strip" id="strip" role="group" aria-label="{p["stills"]}">{strip}</div>
  <div class="tl2" role="group" aria-label="{p["tracks"]}">
   <div class="tl2-ruler" aria-hidden="true"></div>
   <div class="tracks" id="tracks"><span class="tl2-head" id="tl-head" aria-hidden="true"></span>{lanes}</div>
   <p class="keys"><kbd>↑</kbd><kbd>↓</kbd> {p["keys"]}<span class="ksep">·</span><kbd>{"→" if ar else "←"}</kbd><kbd>{"←" if ar else "→"}</kbd> {p["keys2"]}<span class="ksep">·</span>{p["keys3"]} <kbd>J</kbd> <kbd>K</kbd> <kbd>L</kbd> <span>({p["jkl"]})</span></p>
  </div>
 </div>
 <script type="application/json" id="projects-data">{data}</script>
</main>
<script src="{ver("main.js")}" defer></script>
</body>
</html>
'''

# ---------------------------------------------------------------- service pages (one page per service, for search)
# Slugs keep the old site's addresses where the service still exists (video-production, photography, graphic-design),
# so Google refreshes those pages instead of dropping them. Order follows C[l]["makes"].
SVC = [
 dict(slug="video-production", img=1, projects=["kanaf", "keswat-farah"],
  ar=dict(title="الإنتاج المرئي في دمشق", seo="الإنتاج المرئي وإنتاج الفيديو في دمشق | آسكون كرييتف",
          desc="إنتاج إعلانات وأفلام تعريفية للشركات والمؤسسات في سوريا، من الفكرة والسيناريو إلى التصوير والمونتاج وتصحيح الألوان والمكساج الصوتي.",
          intro="نصنع إعلانات وأفلاماً تعريفية للشركات والمؤسسات والمنظمات. نبدأ من سؤال واحد: ماذا تريد أن يفهم من يشاهد؟ ثم نكتب، ونصوّر بفريقنا، ونُنهي العمل بأنفسنا حتى آخر إطار.",
          inc=["الفكرة والسيناريو والقصة المصوّرة", "التحضير: أمر العمل، المواقع، والتصاريح", "التصوير بفريق داخلي ومعدّات سينمائية", "المونتاج، تصحيح الألوان، والمكساج الصوتي", "نسخ جاهزة لكل منصة: 16:9 و9:16 و1:1"]),
  en=dict(title="Video production in Damascus", seo="Video production in Damascus, Syria | Askon Creative",
          desc="Commercials and brand films for companies and organisations in Syria, from idea and script to shooting, editing, colour grading and sound mix.",
          intro="We make commercials and brand films for companies, institutions and organisations. We start with one question: what should the viewer understand? Then we write, shoot with our own crew, and finish every frame ourselves.",
          inc=["Idea, script and storyboard", "Preparation: call sheet, locations and permits", "Shooting with our in-house crew and cinema gear", "Editing, colour grading and sound mix", "Versions for every platform: 16:9, 9:16 and 1:1"])),
 dict(slug="cinematic-production", img=2, projects=["kanaf", "keswat-farah"],
  ar=dict(title="الإنتاج السينمائي والأفلام الوثائقية", seo="إنتاج أفلام وثائقية وقصيرة في سوريا | آسكون كرييتف",
          desc="أفلام قصيرة ووثائقية في سوريا، بكاميرات سينما وعدسات Prime وتصوير جوي، من البحث والقصة حتى التسليم بصيغ العرض والبث.",
          intro="للقصص التي تحتاج وقتاً ومساحة. نبحث، ونجلس مع الناس، ونصوّر بكاميرات سينما وعدسات Prime ومن الجو، ثم نبني الفيلم في غرفة المونتاج.",
          inc=["البحث وتطوير القصة", "المقابلات وتسجيل الصوت في الميدان", "التصوير بكاميرات سينما وعدسات Prime", "التصوير الجوي", "ما بعد الإنتاج والتسليم بصيغ العرض والبث"]),
  en=dict(title="Cinematic and documentary production", seo="Documentary and short film production in Syria | Askon Creative",
          desc="Short and documentary films in Syria, shot on cinema cameras, prime lenses and drones, from research and story to delivery for screening and broadcast.",
          intro="For stories that need time and room. We research, sit with people, and shoot on cinema cameras, prime lenses and from the air, then build the film in the edit suite.",
          inc=["Research and story development", "Interviews and location sound", "Shooting on cinema cameras and prime lenses", "Aerial filming", "Post-production and delivery for screening and broadcast"])),
 dict(slug="documentation", img=3, projects=["keswat-farah", "kanaf"],
  ar=dict(title="التوثيق بالصورة والفيديو", seo="توثيق المشاريع والمناسبات بالصورة والفيديو في سوريا | آسكون كرييتف",
          desc="توثيق المشاريع والمواقع الأثرية والمناسبات الرسمية بالصورة والفيديو في كل المحافظات السورية، مع أرشفة منظمة وتسليم سريع.",
          intro="نوثّق المشاريع الميدانية والمواقع الأثرية والمناسبات الرسمية كما حدثت، بصدق ودون أن نمسّ كرامة أحد. ونرتّب المواد بحيث تجدها بعد سنة كما تجدها اليوم.",
          inc=["تغطية ميدانية بالصورة والفيديو في المحافظات", "توثيق المشاريع ومراحلها والمواقع الأثرية", "مقابلات مع المستفيدين والعاملين في الميدان", "فيديو قصير لكل تغطية، جاهز للنشر والتقارير", "أرشفة منظمة 3-2-1 لكل المواد"]),
  en=dict(title="Photo and video documentation", seo="Project and event documentation in Syria | Askon Creative",
          desc="Photo and video documentation of projects, heritage sites and official occasions across Syria's governorates, properly archived and delivered fast.",
          intro="We document field projects, heritage sites and official occasions as they happened, honestly and without taking anyone's dignity. And we organise the material so you find it a year from now as easily as today.",
          inc=["Field coverage in photo and video across the governorates", "Projects, their phases, and heritage sites", "Interviews with people and field teams", "A short film for each coverage, ready to publish and report", "3-2-1 archiving for all material"])),
 dict(slug="photography", img=4, projects=[],
  ar=dict(title="التصوير الفوتوغرافي في دمشق", seo="التصوير الفوتوغرافي في دمشق: منتجات، عمارة، بورتريه | آسكون كرييتف",
          desc="تصوير فوتوغرافي احترافي في دمشق وسوريا: منتجات، عمارة ومساحات، بورتريه للأفراد والفرق، وتصوير سياحي، مع معالجة وتسليم بأحجام النشر والطباعة.",
          intro="صورة واحدة صحيحة تختصر صفحة كاملة. نصوّر المنتجات والعمارة والناس والأماكن، ونعالج كل صورة بحيث تبقى صادقة وجاهزة للنشر والطباعة.",
          inc=["تصوير المنتجات للمتاجر والإعلانات", "تصوير العمارة والمساحات الداخلية", "بورتريه للأفراد والفرق", "تصوير سياحي للأماكن", "معالجة الصور وتسليمها بأحجام النشر والطباعة"]),
  en=dict(title="Photography in Damascus", seo="Photography in Damascus: products, architecture, portraits | Askon Creative",
          desc="Professional photography in Damascus and across Syria: products, architecture and interiors, portraits of people and teams, and travel, retouched and delivered for web and print.",
          intro="One right photograph says what a whole page tries to. We photograph products, architecture, people and places, and process every image so it stays honest and ready for web and print.",
          inc=["Product photography for shops and ads", "Architecture and interiors", "Portraits of people and teams", "Travel and places", "Retouching and delivery in web and print sizes"])),
 dict(slug="graphic-design", img=5, projects=[],
  ar=dict(title="التصميم والهويات البصرية", seo="تصميم الهويات البصرية والمطبوعات والموشن غرافيك | آسكون كرييتف",
          desc="تصميم هويات بصرية ومطبوعات وموشن غرافيك للشركات والمؤسسات في سوريا، بنظام واضح يُستخدم في كل مكان تظهر فيه علامتك.",
          intro="الهوية ليست شعاراً فقط. نصمّم نظاماً بصرياً كاملاً، من الشعار والألوان والخطوط إلى المطبوعات والحركة، بحيث تبدو علامتك واحدة أينما ظهرت.",
          inc=["الهوية البصرية: الشعار، الألوان، والخطوط", "دليل استخدام الهوية", "المطبوعات: بروشورات، تقارير، ولوحات", "الموشن غرافيك والعناوين المتحركة", "قوالب جاهزة للسوشيال ميديا"]),
  en=dict(title="Design and visual identity", seo="Visual identity, print and motion graphics design | Askon Creative",
          desc="Visual identities, print and motion graphics for companies and organisations in Syria, built as one clear system for everywhere your brand appears.",
          intro="An identity is more than a logo. We design a complete visual system, from logo, colours and type to print and motion, so your brand looks like one brand wherever it appears.",
          inc=["Visual identity: logo, colours and type", "Brand guidelines", "Print: brochures, reports and signage", "Motion graphics and animated titles", "Ready templates for social media"])),
 dict(slug="social-media", img=6, projects=[],
  ar=dict(title="إدارة السوشيال ميديا", seo="إدارة السوشيال ميديا وصناعة المحتوى في سوريا | آسكون كرييتف",
          desc="إدارة صفحات السوشيال ميديا للشركات والمؤسسات في سوريا: خطة نشر، ومحتوى مصوّر ومفصّل لكل منصة، وحملات ممولة، وتقارير أداء شهرية.",
          intro="لا ننشر مادة واحدة بتنسيق واحد. نخطّط، ونصوّر المحتوى بأنفسنا، ونفصّله على مقاس كل منصة، ثم نقيس ما نجح ونبني عليه.",
          inc=["خطة نشر شهرية وتقويم محتوى", "تصوير المحتوى وإنتاجه داخلياً", "تفصيل كل مادة لكل منصة", "إدارة الحملات الممولة", "تقارير أداء واضحة كل شهر"]),
  en=dict(title="Social media management", seo="Social media management and content in Syria | Askon Creative",
          desc="Social media management for companies and organisations in Syria: a publishing plan, content shot and cut for each platform, paid campaigns and monthly performance reports.",
          intro="We never publish one file in one format. We plan, shoot the content ourselves, cut it for every platform, then measure what worked and build on it.",
          inc=["A monthly publishing plan and content calendar", "Content shot and produced in-house", "Every piece cut for each platform", "Paid campaign management", "Clear monthly performance reports"])),
 dict(slug="consulting", img=0, projects=[],
  ar=dict(title="الاستشارات وإدارة المشاريع الإبداعية", seo="الاستشارات الإبداعية وإدارة المشاريع في دمشق | آسكون كرييتف",
          desc="استشارات إبداعية وإدارة مشاريع للشركات والمؤسسات في سوريا: نشخّص الاحتياج، ونصمّم الحل، ونقدّم عرضاً واحداً بسعر واحد وجدولاً زمنياً واضحاً.",
          intro="أحياناً لا تعرف بعد ما الذي تحتاجه، وهذا طبيعي. نجلس معك، ونفهم المشكلة الحقيقية، ثم نقترح الحل كاملاً ونديره حتى التسليم.",
          inc=["اجتماع لتشخيص الاحتياج والنتيجة المطلوبة", "تصميم الحل والفريق المناسب", "عرض فني ومالي واحد بسعر واحد", "جدول زمني ونطاق عمل واضحان", "إدارة المشروع حتى التسليم وقياس الأثر"]),
  en=dict(title="Creative consulting and project management", seo="Creative consulting and project management in Damascus | Askon Creative",
          desc="Creative consulting and project management for companies and organisations in Syria: we diagnose the need, design the solution, and give one proposal at one price with a clear timeline.",
          intro="Sometimes you don't know yet what you need, and that's normal. We sit with you, find the real problem, then propose the whole solution and run it through to delivery.",
          inc=["A meeting to diagnose the need and the result you want", "Designing the solution and the right team", "One creative and financial proposal at one price", "A clear timeline and scope of work", "Running the project to delivery and measuring impact"])),
]
SVC_TXT = {
 "ar": dict(home="الرئيسية", all="ما نصنعه", all_t="خدماتنا | آسكون كرييتف",
            all_d="خدمات آسكون كرييتف في دمشق: الإنتاج المرئي، الإنتاج السينمائي، التوثيق، التصوير الفوتوغرافي، التصميم، إدارة السوشيال ميديا، والاستشارات.",
            all_intro="وكالة إبداعية في دمشق. سبع خدمات، وفريق واحد يكتب ويصوّر ويُنهي كل عمل بنفسه.",
            inc="ماذا تشمل", how="كيف نعمل", work="من أعمالنا", other="خدمات أخرى", start="ابدأ مشروعاً", see="شاهد المشاريع",
            more="اعرف أكثر", cta_h="عندك سؤال؟", cta_p="ابدأ بخمسة أسئلة قصيرة، ونرجع لك خلال ١٢ ساعة بملخّص واضح.", area="سوريا"),
 "en": dict(home="Home", all="What we make", all_t="Services | Askon Creative Agency",
            all_d="Askon Creative services in Damascus: video production, cinematic production, documentation, photography, design, social media management and consulting.",
            all_intro="A creative agency in Damascus. Seven services, and one team that writes, shoots and finishes every piece itself.",
            inc="What's included", how="How we work", work="From our work", other="Other services", start="Start a project", see="See the projects",
            more="Learn more", cta_h="Got a question?", cta_p="Start with five short questions, and we'll get back to you within 12 hours with a clear summary.", area="Syria"),
}

def svc_path(sv, l): return ("/ar/" if l == "ar" else "/") + sv["slug"] + ".html"
def svc_name(i, l): return C[l]["makes"][i][0]

def svc_crumbs(l, items):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList",
            "itemListElement": [{"@type": "ListItem", "position": k + 1, "name": n, "item": SITE + u} for k, (n, u) in enumerate(items)]}

def service_page(i, l):
    sv = SVC[i]; f = sv[l]; t = SVC_TXT[l]; c = C[l]; ar = l == "ar"; pre = "/ar" if ar else ""
    en_path, ar_path = svc_path(sv, "en"), svc_path(sv, "ar")
    arrow = "←" if ar else "→"
    ld = [{"@context": "https://schema.org", "@type": "Service", "name": svc_name(i, l), "serviceType": svc_name(i, "en"),
           "description": f["desc"], "url": SITE + svc_path(sv, l), "areaServed": {"@type": "Country", "name": t["area"]},
           "provider": {"@type": "ProfessionalService", "name": C["en"]["name"], "alternateName": C["ar"]["name"], "url": SITE + "/",
                        "telephone": "+963959654951", "email": "info@askonltd.com",
                        "address": {"@type": "PostalAddress", "addressLocality": "Damascus", "addressCountry": "SY"}}},
          svc_crumbs(l, [(t["home"], pre + "/"), (t["all"], pre + "/services.html"), (svc_name(i, l), svc_path(sv, l))])]
    inc = "".join(f'<li><span class="tc ltr">{k+1:02d}</span><span>{x}</span></li>' for k, x in enumerate(f["inc"]))
    steps = "".join(f'<li><b>{h}</b><span>{d}</span></li>' for h, d in c["steps"])
    projs = [p for s in sv["projects"] for p in PROJECTS if p["slug"] == s]
    work = ""
    if projs:
        cards = "".join(
            f'<a class="svp-proj" href="{pre}/projects/{p["slug"]}.html"><img src="/assets/work/{p["coverages"][0]["slug"]}/{p["coverages"][0]["stills"][0]}.webp" alt="" width="1600" height="900" loading="lazy">'
            f'<span class="svp-proj-t"><b>{p[l]["title"]}</b><small>{cov_count(len(p["coverages"]), l)} · {CLIENTS[p["client"]][l]}</small></span></a>' for p in projs)
        work = f'<section class="svp-sec"><div class="wrap"><h2>{t["work"]}</h2><div class="svp-projs">{cards}</div></div></section>'
    others = "".join(f'<li><a href="{svc_path(o, l)}"><span class="tc ltr">{k+1:02d}</span>{svc_name(k, l)}</a></li>' for k, o in enumerate(SVC) if k != i)
    img = CURVE_PHOTOS[sv["img"]]
    return head(l, f["seo"], f["desc"], en_path, ar_path, jsonld=ld, og=None, og_alt=f["title"]) + f'''<body class="page-svc">
<a class="skip" href="#main">{c["skip"]}</a>
{header(l, en_path, ar_path, True)}
<main id="main" class="svp">
 <section class="svp-hero on-ink"><div class="wrap">
  <nav class="svp-crumbs" aria-label="{"مسار الصفحة" if ar else "Breadcrumb"}"><a href="{pre}/">{t["home"]}</a><span aria-hidden="true">/</span><a href="{pre}/services.html">{t["all"]}</a><span aria-hidden="true">/</span><span aria-current="page">{svc_name(i, l)}</span></nav>
  <div class="svp-grid">
   <div class="svp-copy"><span class="svp-tc ltr">SVC {i+1:02d} / {len(SVC):02d}</span><h1>{f["title"]}</h1><p class="svp-intro">{f["intro"]}</p>
    <div class="svp-cta"><a class="btn" href="{pre}/quote.html">{t["start"]}</a><a class="btn ghost" href="{pre}/projects.html">{t["see"]}</a></div></div>
   <figure class="svp-frame"><img src="{img}" alt="{f["title"]}" width="1600" height="900"><i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i><span class="rec"><span class="dot"></span>REC</span></figure>
  </div>
 </div></section>
 <section class="svp-sec"><div class="wrap svp-two">
  <div><h2>{t["inc"]}</h2><ol class="svp-inc">{inc}</ol></div>
  <div><h2>{t["how"]}</h2><ol class="svp-steps">{steps}</ol></div>
 </div></section>
 {work}
 <section class="svp-sec svp-others"><div class="wrap"><h2>{t["other"]}</h2><ul>{others}</ul></div></section>
 <section class="svp-end on-ink"><div class="wrap"><h2>{t["cta_h"]}</h2><p>{t["cta_p"]}</p><a class="btn" href="{pre}/quote.html">{c["b1"]} <span aria-hidden="true">{arrow}</span></a></div></section>
</main>
{footer(l)}
<script src="{ver("main.js")}" defer></script>
</body>
</html>
'''

def services_index(l):
    t = SVC_TXT[l]; c = C[l]; ar = l == "ar"; pre = "/ar" if ar else ""
    ld = [{"@context": "https://schema.org", "@type": "ItemList", "itemListElement": [
              {"@type": "ListItem", "position": k + 1, "name": svc_name(k, l), "url": SITE + svc_path(sv, l)} for k, sv in enumerate(SVC)]},
          svc_crumbs(l, [(t["home"], pre + "/"), (t["all"], pre + "/services.html")])]
    rows = "".join(f'<li><a href="{svc_path(sv, l)}"><span class="tc ltr">{k+1:02d}</span><span class="svi-n">{svc_name(k, l)}</span>'
                   f'<span class="svi-d">{c["makes"][k][1]}</span><span class="svi-a" aria-hidden="true">{"←" if ar else "→"}</span></a></li>' for k, sv in enumerate(SVC))
    return head(l, t["all_t"], t["all_d"], "/services.html", "/ar/services.html", jsonld=ld) + f'''<body class="page-svc">
<a class="skip" href="#main">{c["skip"]}</a>
{header(l, "/services.html", "/ar/services.html", True)}
<main id="main" class="svp">
 <section class="svp-hero on-ink"><div class="wrap">
  <nav class="svp-crumbs" aria-label="{"مسار الصفحة" if ar else "Breadcrumb"}"><a href="{pre}/">{t["home"]}</a><span aria-hidden="true">/</span><span aria-current="page">{t["all"]}</span></nav>
  <h1>{t["all"]}</h1><p class="svp-intro">{t["all_intro"]}</p>
 </div></section>
 <section class="svp-sec"><div class="wrap"><ul class="svi">{rows}</ul></div></section>
 <section class="svp-end on-ink"><div class="wrap"><h2>{t["cta_h"]}</h2><p>{t["cta_p"]}</p><a class="btn" href="{pre}/quote.html">{c["b1"]} <span aria-hidden="true">{"←" if ar else "→"}</span></a></div></section>
</main>
{footer(l)}
<script src="{ver("main.js")}" defer></script>
</body>
</html>
'''

def notfound():
    """One 404 for the whole site (GitHub Pages serves a single 404.html). English first, Arabic line below."""
    c = C["en"]; a = C["ar"]
    h = head("en", c["nf_t"], c["nf_p"], "/", "/ar/").replace('<link rel="canonical" href="https://askonltd.com/">\n', '<meta name="robots" content="noindex">\n')
    return h + f'''<body>
<a class="skip" href="#main">{c["skip"]}</a>
{header("en", "/", "/ar/", bool(WORK))}
<main id="main" class="notfound on-ink"><div class="wrap"><h1>{c["nf_h"]}</h1><p>{c["nf_p"]} <a href="/">{c["nf_a"]}</a></p>
<p lang="ar" dir="rtl">لا شيء هنا. لكن السؤال في محله. <a href="/ar/">العودة إلى البداية</a></p></div></main>
{footer("en")}
<script src="{ver("main.js")}" defer></script>
</body>
</html>
'''

def sitemap():
    today = datetime.date.today().isoformat()
    def url(en, ar):
        alt = (f'<xhtml:link rel="alternate" hreflang="en" href="{SITE+en}"/>'
               f'<xhtml:link rel="alternate" hreflang="ar" href="{SITE+ar}"/>'
               f'<xhtml:link rel="alternate" hreflang="x-default" href="{SITE+en}"/>')
        return "".join(f'<url><loc>{SITE+p}</loc><lastmod>{today}</lastmod>{alt}</url>\n' for p in (en, ar))
    return ('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
            'xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + url("/", "/ar/") + url("/quote.html", "/ar/quote.html") + url("/projects.html", "/ar/projects.html") + "".join(url(f"/projects/{p['slug']}.html", f"/ar/projects/{p['slug']}.html") for p in PROJECTS)
            + url("/services.html", "/ar/services.html") + "".join(url(svc_path(sv, "en"), svc_path(sv, "ar")) for sv in SVC) + '</urlset>\n')

def write(rel, text):
    p = os.path.join(HERE, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf-8").write(text)

if __name__ == "__main__":
    for l, d in (("en", ""), ("ar", "ar/")):
        write(d + "index.html", home(l))
        write(d + "quote.html", quote(l))
        write(d + "projects.html", projects_index(l))
        for pr in PROJECTS:
            write(d + f"projects/{pr['slug']}.html", project_page(pr, l))
        write(d + "services.html", services_index(l))
        for i, sv in enumerate(SVC):
            write(d + f"{sv['slug']}.html", service_page(i, l))
    write("404.html", notfound())
    write("sitemap.xml", sitemap())
    print("built: index, quote, projects, services (en + ar), 404, sitemap")
