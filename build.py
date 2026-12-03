#!/usr/bin/env python3
"""Askon site generator. Run:  python3 build.py
Writes: index.html, quote.html, 404.html, ar/index.html, ar/quote.html, sitemap.xml
All page text lives in C below (both languages). Menu behaviour lives in main.js.
"""
import os, json, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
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

CSP = ("default-src 'self'; script-src 'self' https://cdn.jsdelivr.net https://challenges.cloudflare.com; "
       "style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; "
       "img-src 'self' data:; connect-src 'self' https://api.emailjs.com; "
       "frame-src https://challenges.cloudflare.com https://www.youtube-nocookie.com; "
       "object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests")
F_ARCHIVO = "family=Archivo:wdth,wght@62..125,400..900"
F_PLEX = "family=IBM+Plex+Sans+Arabic:wght@400;500;700"
def fonts(ar):  # Arabic font is only requested on Arabic pages
    return "https://fonts.googleapis.com/css2?" + F_ARCHIVO + ("&" + F_PLEX if ar else "") + "&display=swap"

C = {
"en": dict(
 name="Askon Creative Agency", skip="Skip to content", menu="Menu",
 nav_work="Work", nav_services="What we make", nav_about="About", nav_contact="Contact", other="AR", other_label="العربية",
 tag="Keep on asking.", city="Damascus", copy="&copy; 2026 Askon Creative Agency",
 t="Askon Creative Agency | Creative agency in Damascus",
 d="A creative agency in Damascus bringing strategy, creativity and quality execution together: video and cinematic production, documentation, photography, design and social media.",
 h1a="Keep on", h1b="asking", tl="Intro",
 lead="We start with a question and end with an impact you can see.<br>A creative agency in Damascus bringing strategy, creativity and quality execution together.",
 b1="New project", b2="Work", rec="REC",
 mc="Why we ask", mh="Start with the problem, not the service.",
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
 steps=[("Ask.","A meeting to find the real problem, and the result you need."),("Design.","The idea, who will work on it, and how."),("Agree.","A clear creative and financial proposal, scope and timeline."),("Make.","Every deliverable passes four quality reviews before it reaches you."),("Deliver.","In every format, safely archived, with impact measured after launch.")],
 ah="From Damascus.",
 ap1="Askon Creative is a creative agency in Damascus working with government bodies, organisations and companies: three in-house teams, a network of field specialists for larger projects, and one project manager who stays with you from the first question to the final file.",
 ap2="Our mark holds two buttons: play and record.<br>The triangle is the A in Ask. The circle is the O in On.<br>We ask, then we press record.",
 ch="Let&rsquo;s start with a question.", mail="Email", tel="Phone", addr="Office",
 address="64/26 Al-Adawi Commercial Complex, Al-Adawi District, Damascus",
 n="Name", e="Email", m="Project", send="Send",
 qt="New project | Askon Creative Agency", qd="A few questions, then we come back with an idea and a proposal.",
 qh="New project", qp="A few questions, then we come back with an idea and a proposal.",
 s1="What do you need?", svcs=["Creative idea and strategy","Commercial or brand film","Documentary","Photography","Post-production","Something else"],
 s2="About the project", date="Date", loc="Location", desc="The idea, in your words",
 s3="About you", fn="Name", co="Organisation", em="Email", ph2="Phone", qs="Send",
 nf_t="Page not found | Askon Creative Agency", nf_h="Nothing here.", nf_p="But it was a fair question.", nf_a="Back to the start",
 og_locale="en_US", og_alt="Askon Creative Agency logo"),
"ar": dict(
 name="آسكون كرييتف", skip="انتقل إلى المحتوى", menu="القائمة",
 nav_work="الأعمال", nav_services="ما نصنعه", nav_about="عنّا", nav_contact="تواصل", other="EN", other_label="English",
 tag="خليك عم تسأل.", city="دمشق", copy="&copy; 2026 آسكون كرييتف",
 t="آسكون كرييتف | وكالة إبداعية في دمشق",
 d="وكالة إبداعية في دمشق تجمع الاستراتيجية والإبداع وجودة التنفيذ: إنتاج مرئي وسينمائي، توثيق، تصوير، تصميم، وإدارة سوشيال ميديا.",
 h1a="خليك عم", h1b="تسأل", tl="المقدمة",
 lead="نبدأ بالسؤال، وننتهي بأثر يُرى.<br>وكالة إبداعية في دمشق تجمع الاستراتيجية والإبداع وجودة التنفيذ.",
 b1="مشروع جديد", b2="الأعمال", rec="REC",
 mc="لماذا نسأل", mh="ابدأ بالمشكلة، لا بالخدمة.",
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
 steps=[("نسأل.","اجتماع نفهم فيه المشكلة الحقيقية، والنتيجة المطلوبة."),("نصمّم الحل.","الفكرة، ومن سيعمل عليها، وكيف."),("نتّفق.","عرض فني ومالي واضح، ونطاق عمل، وجدول زمني."),("ننفّذ.","كل مخرج يمر بأربع مراحل مراجعة قبل أن يصلك."),("نسلّم ونتابع.","بكل الصيغ، مع أرشفة آمنة، وقياس الأثر بعد النشر.")],
 ah="من دمشق.",
 ap1="آسكون كرييتف وكالة إبداعية في دمشق، نعمل مع جهات حكومية ومنظمات وشركات: ثلاث فرق عمل، وشبكة من الخبراء الميدانيين للمشاريع الكبيرة، ومدير مشروع واحد يبقى معك من أول سؤال حتى آخر ملف.",
 ap2="في شعارنا زرّان: التشغيل والتسجيل.<br>المثلث حرف A من Ask، والدائرة حرف O من On.<br>نسأل، ثم نضغط تسجيل.",
 ch="لنبدأ بسؤال.", mail="البريد", tel="الهاتف", addr="المكتب",
 address="مجمع العدوي التجاري ٦٤/٢٦، حي العدوي، دمشق",
 n="الاسم", e="البريد الإلكتروني", m="المشروع", send="إرسال",
 qt="مشروع جديد | آسكون كرييتف", qd="بضعة أسئلة، ثم نعود إليك بفكرة وعرض.",
 qh="مشروع جديد", qp="بضعة أسئلة، ثم نعود إليك بفكرة وعرض.",
 s1="ما الذي تحتاجه؟", svcs=["فكرة واستراتيجية إبداعية","إعلان أو فيلم علامة","فيلم وثائقي","تصوير فوتوغرافي","ما بعد الإنتاج","شيء آخر"],
 s2="عن المشروع", date="الموعد", loc="المكان", desc="الفكرة، بكلماتك",
 s3="عنك", fn="الاسم", co="الجهة", em="البريد الإلكتروني", ph2="الهاتف", qs="إرسال",
 og_locale="ar_AR", og_alt="شعار آسكون كرييتف"),
}

# ---------------------------------------------------------------- shared pieces
def head(lang, title, desc, en_path, ar_path, jsonld=None):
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
<meta property="og:image" content="{SITE}/assets/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{c['og_alt']}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{SITE}/assets/og-image.jpg">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{fonts(ar)}">
<link rel="stylesheet" href="/style.css">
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
    work = f'<a href="{pre}/#work">{c["nav_work"]}</a>' if with_work else ""
    return (f'<header id="site-header" class="site-header"><div class="wrap">{brand(lang,52)}'
            f'<button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">{c["menu"]}</button>'
            f'<nav class="nav" id="nav" aria-label="{"الرئيسية" if ar else "Main"}">{work}'
            f'<a href="{pre}/#services">{c["nav_services"]}</a><a href="{pre}/#about">{c["nav_about"]}</a>'
            f'<a href="{pre}/#contact">{c["nav_contact"]}</a>'
            f'<a class="lang" href="{other_href}" hreflang="{"en" if ar else "ar"}" lang="{"en" if ar else "ar"}" aria-label="{c["other_label"]}">{c["other"]}</a>'
            f'<a class="btn" href="{pre}/quote.html">{c["b1"]}</a></nav></div></header>')

def footer(lang):
    c = C[lang]
    return (f'<footer id="site-footer" class="site-footer"><div class="wrap">{brand(lang,44)}<p>{c["tag"]}</p>'
            f'<p>{c["city"]}<span class="sep"></span><a class="ltr" href="mailto:info@askonltd.com">info@askonltd.com</a></p>'
            f'<p>{c["copy"]}</p></div></footer>')

SCRIPTS = '''<script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@4.4.1/dist/email.min.js" defer></script>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" defer></script>
<script src="/main.js" defer></script>
</body>
</html>
'''
TS = f'<div class="cf-turnstile" data-sitekey="{SK}" data-theme="auto"></div>'

def iframe(vid, title):
    return f'<iframe src="https://www.youtube-nocookie.com/embed/{vid}" title="{title}" allow="fullscreen" loading="lazy"></iframe>'

# ---------------------------------------------------------------- pages
def jsonld(lang):
    c = C[lang]
    return {"@context": "https://schema.org", "@type": "Organization", "name": "Askon Creative Agency",
            "alternateName": "آسكون كرييتف", "url": SITE + "/", "logo": SITE + "/assets/askon-logo-ink.svg",
            "description": C["en"]["d"], "email": "info@askonltd.com", "telephone": "+963959654951",
            "address": {"@type": "PostalAddress", "streetAddress": "64/26 Al-Adawi Commercial Complex, Al-Adawi District",
                        "addressLocality": "Damascus", "addressCountry": "SY"}}

def home(l):
    c = C[l]; ar = l == "ar"; pre = "/ar" if ar else ""
    has_work = bool(WORK)
    makes = "".join(f'<li><span class="n">{i:02d}</span><div><h3>{t}</h3><p>{d}</p></div></li>' for i, (t, d) in enumerate(c["makes"], 1))
    stats = "".join(f'<li><b class="ltr">{n}</b><span>{t}</span></li>' for n, t in c["stats"])
    fmts = "".join(f'<li class="f{k}"><div class="fr"><span class="ltr">{r}</span></div><p>{t}</p></li>' for k, (r, t) in enumerate(c["formats"], 1))
    steps = "".join(f'<li class="clip g{g}"><span class="n">{i}</span><h3>{a}</h3><p>{b}</p></li>'
                    for i, ((a, b), g) in enumerate(zip(c["steps"], (3, 4, 4, 4, 3)), 1))
    if SHOWREEL_ID:
        hero_frame = f'<div class="frame">{iframe(SHOWREEL_ID, "Askon showreel")}</div>'
    else:  # decorative viewfinder: brand mark + live scroll timecode, no fake player
        hero_frame = (f'<div class="frame vf" aria-hidden="true"><i></i><i></i><i></i><i></i>'
                      f'<span class="rec"><span class="dot"></span>{c["rec"]}</span>'
                      f'<img class="mark" src="/assets/askon-symbol-reversed.svg" alt="">'
                      f'<span class="tc" data-tc>00:00:00:00</span></div>')
    b2 = f'<a class="btn ghost" href="#work">{c["b2"]}</a>' if has_work else ""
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
<section id="why" data-clip="{c["mc"]}"><div class="wrap manifesto">
 <h2>{c["mh"]}</h2>
 <div><p>{c["mp"]}</p><p class="kicker">{c["mk"]}</p></div>
</div><div class="wrap"><ul class="stats">{stats}</ul></div></section>
<section id="services" data-clip="{c["sh"]}" class="on-ink"><div class="wrap">
 <div class="head"><h2>{c["sh"]}</h2></div>
 <ol class="makes">{makes}</ol>
 <p class="common"><span class="dot"></span>{c["common"]}</p>
 <div class="formats"><div class="head"><h3 class="h2s">{c["fh"]}</h3><p>{c["fp"]}</p></div><ul>{fmts}</ul></div>
</div></section>
{work}<section id="process" data-clip="{c["pr"]}"><div class="wrap">
 <div class="head"><h2>{c["pr"]}</h2></div>
 <div class="ruler" aria-hidden="true"></div>
 <ol class="reel">{steps}</ol>
</div></section>
<section id="about" data-clip="{c["nav_about"]}" class="on-ink"><div class="wrap">
 <h2 class="statement">{c["ah"]}</h2>
 <div class="about"><div><p>{c["ap1"]}</p><p class="markstory">{c["ap2"]}</p></div>
 <figure class="markfig" aria-hidden="true"><img src="/assets/askon-symbol-reversed.svg" alt="" width="260" height="227"></figure></div>
</div></section>
<section id="contact" data-clip="{c["nav_contact"]}"><div class="wrap contact-grid">
 <div><h2>{c["ch"]}</h2>
  <dl><dt>{c["mail"]}</dt><dd><a class="ltr" href="mailto:info@askonltd.com">info@askonltd.com</a></dd>
  <dt>{c["tel"]}</dt><dd><a href="tel:+963959654951">{ph1}</a></dd><dd><a href="tel:+963959401656">{ph2}</a></dd>
  <dt>{c["addr"]}</dt><dd>{c["address"]}</dd></dl></div>
 <form id="contact-form" class="on-paper" novalidate>
  <div class="hp" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
  <div><label for="cn">{c["n"]}</label><input id="cn" type="text" name="name" autocomplete="name" required></div>
  <div><label for="ce">{c["e"]}</label><input id="ce" type="email" name="email" autocomplete="email" required></div>
  <div><label for="cm">{c["m"]}</label><textarea id="cm" name="message" required></textarea></div>
  {TS}
  <button class="btn" type="submit">{c["send"]}</button>
  <p class="status" role="status" aria-live="polite"></p>
 </form>
</div></section>
</main>
{footer(l)}
''' + SCRIPTS

BRIEF = {
"ar": dict(
 qt="البريف | آسكون كرييتف", qd="سبعة أسئلة قبل أي كاميرا. أجب عنها، واحصل على بريف إبداعي واضح في صفحة واحدة.",
 kicker="البريف", bh="سبعة أسئلة قبل أي كاميرا.",
 bp="أجب عنها بما تعرفه الآن. ستحصل في النهاية على بريف واضح في صفحة واحدة، لك ولنا.",
 next="التالي", back="السابق", toReview="راجع البريف", send="أرسل البريف", print="احفظ نسخة PDF", edit="عدّل الإجابات",
 words="أو بكلماتك", optional="اختياري", q_label="السؤال", of="من",
 noscript="هذه الصفحة تحتاج JavaScript. يمكنك مراسلتنا مباشرة على info@askonltd.com.",
 rv_h="بريفك جاهز.", rv_p="راجعه، ثم أرسله إلينا. ويمكنك حفظ نسخة لك.",
 doc_title="بريف إبداعي", doc_by="أُعدّ عبر askonltd.com",
 err_step="أجب عن هذا السؤال قبل المتابعة.", err_contact="أكمل الاسم والبريد الإلكتروني والهاتف.",
 sent="وصل البريف. سنعود إليك بفكرة أولى وعرض.",
 steps=[
  dict(id="goal", type="radio+text", label="الهدف",
       q="ما الذي يجب أن يتغيّر بعد أن يشاهد الناس هذا العمل؟",
       hint="النتيجة التي تريدها، لا الشكل الذي تتخيّله.",
       opts=["أن يعرفوا من نحن","أن يثقوا بنا","أن يشتروا أو يسجّلوا أو يتواصلوا","أن يغيّروا نظرتهم إلينا"]),
  dict(id="audience", type="text", label="الجمهور",
       q="من الذي يجب أن يصل إليه هذا العمل قبل أي أحد آخر؟",
       hint="صِفه كما لو كان أمامك: من هو، وما الذي يشغله، وماذا يعرف عنكم اليوم."),
  dict(id="format", type="check", label="الشكل",
       q="ما الشكل الذي تتصوّره لهذا العمل؟",
       hint="اختر ما يناسب. وإن لم تكن متأكداً، فهذا سؤالنا نحن.",
       opts=["الإنتاج المرئي","الإنتاج السينمائي","التوثيق","التصوير الفوتوغرافي","التصميم","إدارة السوشيال ميديا","استشارة وإدارة مشروع","لم أحسم بعد"]),
  dict(id="channels", type="check", label="أين سيُعرض",
       q="أين سيلتقي جمهورك بهذا العمل؟",
       hint="المكان يحدّد المدة والإيقاع، وحتى موضع الكاميرا.",
       opts=["وسائل التواصل الاجتماعي","التلفاز","الموقع الإلكتروني","شاشات في فعالية أو معرض","عرض داخلي للفريق أو الشركاء","لم أحدّد بعد"]),
  dict(id="timing", type="date+text", label="الموعد",
       q="متى يجب أن يكون جاهزاً، وما الذي يحدّد هذا الموعد؟",
       hint="إطلاق، أو مناسبة، أو موسم. السبب يهمنا بقدر التاريخ.",
       date="التاريخ", reason="ما الذي يحدّده؟"),
  dict(id="budget", type="radio", label="الميزانية",
       q="ما النطاق الذي رصدتموه لهذا المشروع؟",
       hint="رقم تقريبي يكفي. يساعدنا على اقتراح ما يمكن صنعه به فعلاً، لا ما يمكن تخيّله.",
       opts=["أقل من 1,000 دولار","1,000 إلى 3,000 دولار","3,000 إلى 10,000 دولار","أكثر من 10,000 دولار","لم نحدّده بعد"]),
  dict(id="contact", type="contact", label="من",
       q="لمن نوجّه البريف؟",
       hint="نعود إليك بفكرة أولى وعرض.",
       name="الاسم", org="الجهة", email="البريد الإلكتروني", phone="الهاتف"),
 ]),
"en": dict(
 qt="The brief | Askon Creative Agency", qd="Seven questions before any camera. Answer them and get a clear, one-page creative brief.",
 kicker="The brief", bh="Seven questions before any camera.",
 bp="Answer with what you know today. At the end you'll have a clear one-page brief, for you and for us.",
 next="Next", back="Back", toReview="Review the brief", send="Send the brief", print="Save a PDF copy", edit="Edit answers",
 words="Or in your own words", optional="optional", q_label="Question", of="of",
 noscript="This page needs JavaScript. You can email us directly at info@askonltd.com.",
 rv_h="Your brief is ready.", rv_p="Review it, then send it to us. You can keep a copy too.",
 doc_title="Creative brief", doc_by="Prepared at askonltd.com",
 err_step="Answer this one before moving on.", err_contact="Add your name, email and phone.",
 sent="Brief received. We'll come back with a first idea and a proposal.",
 steps=[
  dict(id="goal", type="radio+text", label="Objective",
       q="What should change once people have seen this work?",
       hint="The outcome you want, not the format you imagine.",
       opts=["They learn who we are","They trust us","They buy, sign up or get in touch","They see us differently"]),
  dict(id="audience", type="text", label="Audience",
       q="Who must this reach before anyone else?",
       hint="Describe them as if they were in the room: who they are, what is on their mind, what they already know about you."),
  dict(id="format", type="check", label="Format",
       q="What form do you picture it taking?",
       hint="Pick what fits. If you're not sure, that's our question to answer.",
       opts=["Video production","Cinematic production","Documentation","Photography","Design","Social media management","Consulting and project management","Not decided yet"]),
  dict(id="channels", type="check", label="Where it lives",
       q="Where will your audience meet this work?",
       hint="Where it lives decides its length, its rhythm, even where the camera stands.",
       opts=["Social media","Television","Website","Screens at an event or exhibition","Internal, for the team or partners","Not decided yet"]),
  dict(id="timing", type="date+text", label="Timing",
       q="When must it be ready, and what sets that date?",
       hint="A launch, an occasion, a season. The reason matters as much as the date.",
       date="Date", reason="What sets it?"),
  dict(id="budget", type="radio", label="Budget",
       q="What range have you set aside for this?",
       hint="A rough figure is enough. It lets us propose what can actually be made with it, not just imagined.",
       opts=["Under $1,000","$1,000 to $3,000","$3,000 to $10,000","Over $10,000","Not set yet"]),
  dict(id="contact", type="contact", label="From",
       q="Who should we address the brief to?",
       hint="We'll come back with a first idea and a proposal.",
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
            body += f'<div class="more"><label for="{s["id"]}-text">{b["words"]}</label><textarea id="{s["id"]}-text" name="{s["id"]}_text" rows="3"></textarea></div>'
    elif t == "text":
        body = f'<textarea id="{s["id"]}-text" name="{s["id"]}_text" rows="5" aria-labelledby="q-{s["id"]}"></textarea>'
    elif t == "date+text":
        body = (f'<div class="row2"><div><label for="t-date">{s["date"]}</label><input id="t-date" type="date" name="timing_date"></div>'
                f'<div><label for="t-reason">{s["reason"]}</label><input id="t-reason" type="text" name="timing_reason"></div></div>')
    else:  # contact
        body = (f'<div class="row2"><div><label for="fn">{s["name"]}</label><input id="fn" type="text" name="full_name" autocomplete="name" required></div>'
                f'<div><label for="co">{s["org"]} <small>({b["optional"]})</small></label><input id="co" type="text" name="company_name" autocomplete="organization"></div></div>'
                f'<div class="row2"><div><label for="em">{s["email"]}</label><input id="em" type="email" name="email" autocomplete="email" required></div>'
                f'<div><label for="ph">{s["phone"]}</label><input id="ph" type="tel" name="phone" autocomplete="tel" required></div></div>')
    return f'<fieldset class="bstep" data-step="{s["id"]}" data-type="{t}">{head_}{body}</fieldset>'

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
<script src="/main.js" defer></script>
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
            'xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + url("/", "/ar/") + url("/quote.html", "/ar/quote.html") + '</urlset>\n')

def write(rel, text):
    p = os.path.join(HERE, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf-8").write(text)

if __name__ == "__main__":
    for l, d in (("en", ""), ("ar", "ar/")):
        write(d + "index.html", home(l))
        write(d + "quote.html", quote(l))
    write("404.html", notfound())
    write("sitemap.xml", sitemap())
    print("built: index, quote, ar/index, ar/quote, 404, sitemap")
