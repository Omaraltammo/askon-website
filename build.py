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

CSP = ("default-src 'self'; script-src 'self' https://challenges.cloudflare.com; "
       "style-src 'self'; font-src 'self'; img-src 'self' data:; media-src 'self'; "
       "connect-src 'self' https://api.emailjs.com; "
       "frame-src https://challenges.cloudflare.com; "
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
 tag="Keep on asking.", city="Based in Damascus", copy="&copy; 2026 Askon Creative Agency",
 t="Askon Creative Agency | Creative agency in Syria",
 d="Askon Creative: creative ideas, disciplined delivery. Video production, photography, design and social media content across Syria.",
 h1a="Keep on", h1b="asking", tl="Intro",
 lead="We start with a question and end with an impact you can see.<br>Askon is a creative agency in Syria that turns the question into an idea, and the idea into finished work.",
 b1="New project", b1h="Start your project", b2="See our work", next_shot="Next shot", shots="Shots from our work", rec="REC",
 mc="Why we ask", show_all="Show all",
 fclip="Every platform",
 why=["Start with the problem, not the service.", "We understand the problem first, then choose the service.", "What result do you want to reach?"], nums="What we commit to.",
 stats=[("3","specialist teams"),("12h","maximum time to our first reply"),("4","quality reviews before anything is delivered"),("1","project manager, from the first question to the final file")],
 mk="The first answer is easy. We look for the one after it.",
 wh="Projects", wk_h="Work from the field.", wk_all="See all our work", sh="What we make",
 makes=[("Video production","Commercials and brand films, followed from the script to the last detail of sound and colour."),
        ("Cinematic production","Short and documentary films, for stories that need time and room."),
        ("Documentation","Projects, heritage sites and official occasions, as they happened and in good order."),
        ("Photography","One picture that saves the explanation."),
        ("Design","An identity that is easy to recognise, and rules that protect it."),
        ("Social media content management","A steady presence, with content worth following."),
        ("Consulting and project management","When the picture isn't clear: we understand the need, propose the solution, and run it.")],
 pr="How we work", pr_h="From your question to the final file.", pr_p="Every step ends with something you can hold.",
 gets_label="What you get",
 gets=["A written summary of the problem and the result you need.",
       "A written idea, a named team, and a plan.",
       "A creative and financial proposal, a scope of work, and a timeline.",
       "A reviewed version, ready for your notes.",
       "Files in order and in every format, with safe copies."],
 steps=[("Ask.","We sit with you and understand what you want to change, and for whom."),("Think.","We develop the idea, and choose its form and who will work on it."),("Agree.","We put everything on paper before we begin."),("Make.","We work to the plan, and review every piece four times."),("Deliver.","We hand over the work, then follow up with you after launch.")],
 ah="From Damascus, across Syria.",
 ap1="Our office is in Damascus, and our work is across Syria. We work with government bodies, organisations and companies, and take the deadline as seriously as the idea. Behind every project is a specialist team, and one manager who stays with you until delivery.",
 ap2="Our mark holds two buttons: play and record.<br>The triangle is the A in Ask. The circle is the O in On.<br>We ask, then we press record.",
 ch="Let&rsquo;s start with a question.", mail="Email", tel="Phone", addr="Office",
 address="64/26 Al-Adawi Commercial Complex, Al-Adawi District, Damascus",
 n="Name", e="Email or phone", m="Your question", send="Send", wa="WhatsApp",
 vf=dict(ph="Write your question and see it on screen.", hint="We reply within 12 hours.", ready="Ready", recording="Recording", saved="Saved", rec="Record &amp; send",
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
 tag="خليك عم تسأل.", city="المقرّ: دمشق", copy="&copy; 2026 آسكون كرييتف",
 t="آسكون كرييتف | وكالة إبداعية في سوريا",
 d="آسكون كرييتف: أفكار إبداعية وتنفيذ منضبط. إنتاج مرئي، وتصوير، وتصميم، وإدارة محتوى السوشيال ميديا في سوريا.",
 h1a="خليك عم", h1b="تسأل", tl="المقدمة",
 lead="نبدأ بالسؤال، وننتهي بأثر يُرى.<br>آسكون كرييتف وكالة إبداعية في سوريا، تحوّل السؤال إلى فكرة، والفكرة إلى عمل مكتمل.",
 b1="مشروع جديد", b1h="ابدأ مشروعك", b2="شاهد أعمالنا", next_shot="اللقطة التالية", shots="لقطات من أعمالنا", rec="REC",
 mc="لماذا نسأل", show_all="اعرض الكل",
 fclip="لكل منصة",
 why=["ابدأ بالمشكلة، لا بالخدمة.", "نفهم المشكلة أولاً، ثم نختار الخدمة.", "ما النتيجة التي تريد الوصول إليها؟"], nums="ما نلتزم به.",
 stats=[("3","فرق عمل متخصصة"),("12h","أقصى مدة للرد الأول"),("4","مراحل مراجعة قبل أي تسليم"),("1","مدير مشروع واحد، من أول سؤال حتى آخر ملف")],
 mk="الجواب الأول سهل. نحن نبحث عمّا بعده.",
 wh="المشاريع", wk_h="أعمال خرجت من الميدان.", wk_all="شاهد كل الأعمال", sh="ما نصنعه",
 makes=[("الإنتاج المرئي","إعلانات وأفلام تعريفية، نتابعها من السيناريو حتى آخر تفصيل في الصوت واللون."),
        ("الإنتاج السينمائي","أفلام قصيرة ووثائقية، للقصص التي تحتاج وقتاً ومساحة."),
        ("التوثيق","المشاريع والمواقع الأثرية والمناسبات الرسمية، كما حدثت، وفي أرشيف مرتّب."),
        ("التصوير الفوتوغرافي","صورة تختصر الشرح."),
        ("التصميم","هوية تُعرَف بسهولة، وقواعد تحافظ عليها."),
        ("إدارة محتوى السوشيال ميديا","حضور منتظم، بمحتوى يستحق المتابعة."),
        ("الاستشارات وإدارة المشاريع","حين لا تكون الصورة واضحة: نفهم الاحتياج، ونقترح الحل، ونديره.")],
 pr="الطريقة", pr_h="من سؤالك إلى الملف الأخير.", pr_p="كل خطوة تنتهي بشيء ملموس بين يديك.",
 gets_label="ما تحصل عليه",
 gets=["ملخّص مكتوب للمشكلة والنتيجة المطلوبة.",
       "فكرة مكتوبة، وفريق محدّد، وخطة تنفيذ.",
       "عرض فني ومالي، ونطاق عمل، وجدول زمني.",
       "نسخة مراجَعة، جاهزة لملاحظاتك.",
       "ملفات مرتّبة بكل الصيغ، ونسخ محفوظة بأمان."],
 steps=[("نسأل.","نجلس معك، ونفهم ما تريد تغييره، ولمن تتوجّه."),("نفكّر.","نطوّر الفكرة، ونختار شكلها ومن سيعمل عليها."),("نتّفق.","نضع كل شيء على الورق قبل أن نبدأ."),("ننفّذ.","نعمل بحسب الخطة، ونراجع كل مادة أربع مرات."),("نسلّم ونتابع.","نسلّم العمل، ثم نتابع معك بعد النشر.")],
 ah="من دمشق، إلى كل سوريا.",
 ap1="مقرّنا في دمشق، وعملنا في كل سوريا. نعمل مع جهات حكومية ومنظمات وشركات، ونأخذ الموعد على محمل الجد كما نأخذ الفكرة. خلف كل مشروع فريق متخصص، ومدير واحد يبقى معك حتى التسليم.",
 ap2="في شعارنا زرّان: التشغيل والتسجيل.<br>المثلث حرف A من Ask، والدائرة حرف O من On.<br>نسأل، ثم نضغط تسجيل.",
 ch="لنبدأ بسؤال.", mail="البريد", tel="الهاتف", addr="المكتب",
 address="مجمع العدوي التجاري ٦٤/٢٦، حي العدوي، دمشق",
 n="الاسم", e="البريد أو الهاتف", m="سؤالك", send="إرسال", wa="واتساب",
 vf=dict(ph="اكتب سؤالك، وشاهده على الشاشة.", hint="نردّ عليك خلال 12 ساعة.", ready="جاهز", recording="تسجيل", saved="تم الحفظ", rec="سجّل وأرسل",
         ok_h="وصلنا سؤالك.", ok_p="نردّ عليك خلال 12 ساعة. رقم سؤالك:", again="اطرح سؤالاً آخر", sending="جارٍ التسجيل", you="أنت"),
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

def header(lang, en_path, ar_path):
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

PHONE = "+963959401656"; PHONE_T = "+963 959 401 656"
SOCIAL = ["https://www.instagram.com/askon.sy/", "https://www.youtube.com/@AskonCreative"]
SOC_ICON = {"Instagram": '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle class="f" cx="16.9" cy="7.1" r="1.1"/></svg>',
            "YouTube": '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path class="f" d="M10 9.2v5.6l5-2.8z"/></svg>',
            "WhatsApp": '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 20l1.2-4A8.3 8.3 0 1 1 8.3 19z"/><path d="M9 8.6c0 3.4 3 6.4 6.4 6.4l.6-1.8-2-1-.9 1c-1.2-.5-1.9-1.2-2.3-2.3l1-.9-1-2z"/></svg>'}
def social(l, wa=False):
    x = [("Instagram", SOCIAL[0]), ("YouTube", SOCIAL[1])] + ([("WhatsApp", "https://wa.me/" + PHONE[1:])] if wa else [])
    return '<ul class="soc">' + "".join(f'<li><a href="{h}" target="_blank" rel="noopener" aria-label="{n}">{SOC_ICON[n]}</a></li>' for n, h in x) + "</ul>"

def footer(lang):
    c = C[lang]
    return (f'<footer id="site-footer" class="site-footer"><div class="wrap">{brand(lang,44)}<p>{c["tag"]}</p>'
            f'<p>{c["city"]}<span class="sep"></span><a class="ltr" href="mailto:info@askonltd.com">info@askonltd.com</a></p>'
            f'{social(lang, True)}'
            f'<p>{c["copy"]}<span class="sep"></span><a href="{"/ar" if lang == "ar" else ""}/privacy.html">{PRIV[lang]["link"]}</a></p>'
            f'<button type="button" class="motion-tgl" id="motion-tgl" aria-pressed="false" data-on="{MOTION[lang][0]}" data-off="{MOTION[lang][1]}">'
            f'<span class="mi" aria-hidden="true"></span><span class="ml">{MOTION[lang][0]}</span></button></div></footer>')

MOTION = {"ar": ("إيقاف الحركة", "تشغيل الحركة"), "en": ("Stop motion", "Play motion")}

SCRIPTS = f'''<script src="{ver("main.js")}" defer></script>
</body>
</html>
'''   # main.js brings in EmailJS and Turnstile itself when a form comes near
TS = f'<div class="cf-turnstile" data-sitekey="{SK}" data-theme="auto"></div>'

# ---------------------------------------------------------------- pages
def jsonld(lang):
    c = C[lang]
    pre = "/ar" if lang == "ar" else ""
    return {"@context": "https://schema.org", "@type": ["Organization", "ProfessionalService"], "name": "Askon Creative Agency",
            "areaServed": {"@type": "Country", "name": "Syria"}, "priceRange": "$$",
            "hasOfferCatalog": {"@type": "OfferCatalog", "name": SVC_TXT[lang]["all"], "itemListElement": [
                {"@type": "Offer", "itemOffered": {"@type": "Service", "name": svc_name(k, lang), "url": SITE + svc_path(sv, lang)}} for k, sv in enumerate(SVC)]},
            "alternateName": "آسكون كرييتف", "url": SITE + "/", "logo": SITE + "/assets/askon-logo-ink.svg",
            "description": C["en"]["d"], "email": "info@askonltd.com", "telephone": PHONE, "sameAs": SOCIAL,
            "address": {"@type": "PostalAddress", "streetAddress": "64/26 Al-Adawi Commercial Complex, Al-Adawi District",
                        "addressLocality": "Damascus", "addressCountry": "SY"}}


# "From Damascus" as a hand-drawn storyboard: six panels, the About text split across them, the mark sketched last.
SB = {      # the six panels of the canvas: name, sentence
"ar": [
 ("سوريا", "مقرّنا في دمشق، وعملنا في كل سوريا."),
 ("الفريق", "نعمل مع جهات حكومية ومنظمات وشركات، ونأخذ الموعد على محمل الجد كما نأخذ الفكرة."),
 ("معك", "خلف كل مشروع فريق متخصص، ومدير واحد يبقى معك حتى التسليم."),
 ("تشغيل", "في شعارنا زرّان: التشغيل والتسجيل. المثلث حرف A من Ask،"),
 ("تسجيل", "والدائرة حرف O من On."),
 ("الشعار", "نسأل، ثم نضغط تسجيل."),
],
"en": [
 ("Syria", "Our office is in Damascus, and our work is across Syria."),
 ("The team", "We work with government bodies, organisations and companies, and take the deadline as seriously as the idea."),
 ("With you", "Behind every project is a specialist team, and one manager who stays with you until delivery."),
 ("Play", "Our mark holds two buttons: play and record. The triangle is the A in Ask,"),
 ("Record", "the circle is the O in On."),
 ("The mark", "We ask, then we press record."),
]}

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
 "ar": dict(user="آسكون", ci="ع", nav="لوحات القصة", all="كل اللوحات", q="من يتابع معنا المشروع؟", a="مدير واحد، يبقى معك حتى التسليم."),
 "en": dict(user="Askon", ci="C", nav="Storyboard panels", all="Whole board", q="Who follows our project?", a="One manager, with you until delivery."),
}

def storyboard_block(l, title):
    t = SB[l]; u = CV_UI[l]; frs = []; nav = ""
    for k, ((shot, cap), sk) in enumerate(zip(t, SKETCH)):
        main = "".join(_el(c, e, i) for i, (c, e) in enumerate(sk))
        ghost = "".join(_el(c, e, i) for i, (c, e) in enumerate(sk) if c in ("sk", "sk-f"))
        frs.append(f'''<div class="cv-fr{" cv-last" if k == 5 else ""}">
     <div class="cv-lab"><b>{k+1}</b> {shot}</div>
     <svg class="cv-box" viewBox="0 0 320 180" width="320" height="180" aria-hidden="true" focusable="false"><rect class="cv-bd" x="0" y="0" width="320" height="180" rx="8"/><g class="cv-g">{main}</g><g class="cv-ghost">{ghost}</g></svg>
     <p class="cv-cap">{cap}</p></div>''')
        nav += f'<button type="button" aria-pressed="false" aria-label="{k+1}. {shot}"><b>{k+1}</b><span>{shot}</span></button>'
    return f'''<div class="cv" id="cv">
  <div class="cv-view" id="cv-view">
   <div class="cv-world" id="cv-world"><svg class="cv-links" id="cv-links" width="10" height="10" aria-hidden="true" focusable="false"></svg>
    <p class="cv-title" id="cv-title" aria-hidden="true">{title}</p>
    {"".join(frs)}
    <div class="cv-pin" id="cv-pin"><span class="cv-av2" aria-hidden="true">{u["ci"]}</span><p class="cv-bub q">{u["q"]}</p><p class="cv-bub a">{u["a"]}</p></div>
   </div>
   <i class="cv-ball" id="cv-ball" aria-hidden="true"></i>
   <div class="cv-cursor" id="cv-cursor" aria-hidden="true"><svg viewBox="0 0 20 22"><path d="M2 2l15 8.5-6.6 1.6L7.2 19z"/></svg><span>{u["user"]}</span></div>
  </div>
  <div class="cv-nav" role="group" aria-label="{u["nav"]}"><button type="button" class="cv-all" aria-pressed="true">{u["all"]}</button>{nav}</div>
  <svg class="sb-defs" width="0" height="0" aria-hidden="true" focusable="false"><filter id="pencil"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="1.4"/></filter></svg>
 </div>'''


# ---------------------------------------------------------------- home page
# Everything below is styled by home.css and driven by home.js. Without JavaScript every scene is still readable.
CURVE_ORDER = [6, 0, 1, 2, 3, 4, 5]          # services in the order of the curve: indexes into C[l]["makes"]
CURVE_PHOTOS = [f"/assets/services/{k:02d}.webp" for k in range(1, 8)]     # one per service, in curve order (1600x900)
CURVE_TXT = {
"ar": dict(hint="سبع خدمات تحت سقف واحد. اسحب النقطة لتتنقّل بينها.", btn="تفاصيل الخدمة", list="الخدمات",
           io=[("سؤال", "خطة"), ("فكرة", "إعلان"), ("قصة", "فيلم"), ("حدث", "أرشيف"), ("لحظة", "صورة"), ("هوية", "نظام بصري"), ("محتوى", "جمهور")]),
"en": dict(hint="Seven services under one roof. Drag the dot to move between them.", btn="About this service", list="Services",
           io=[("Question", "Plan"), ("Idea", "Commercial"), ("Story", "Film"), ("Event", "Archive"), ("Moment", "Photograph"), ("Identity", "Visual system"), ("Content", "Audience")]),
}
# Hero shots: assets/home/hero-N.mp4 (one single shot each, no sound) + hero-N.webp (its first frame) + hero-N-t.webp (thumbnail)
SHOTS = {"ar": ["خربة الجوز، إدلب", "بصرى الشام، درعا", "ريف اللاذقية", "ريف السويداء"],
         "en": ["Khirbet al-Joz, Idlib", "Bosra al-Sham, Daraa", "Latakia countryside", "Sweida countryside"]}
# "Every platform": one shot, four frames. key, label, where, rule
RF = {
"ar": dict(fh="لكل منصة لغتها.", fp="المشهد واحد، والإيقاع يتغيّر من شاشة إلى أخرى.", drag="اسحب الإطار", pos="مكان الإطار على المشهد",
           alt="لقطة من مشروع كنف في سوريا، في خربة الجوز", group="المنصات",
           formats=[("916", "9:16", "ريلز، تيك توك، شورتس", "ثلاث ثوانٍ لتكسب المشاهد، ونص يغنيه عن الصوت."),
                    ("11", "1:1", "منشورات وإعلانات", "إطار في المنتصف، ورسالة تُقرأ في لمحة."),
                    ("169", "16:9", "يوتيوب، عروض، شاشات", "إيقاع أهدأ، وقصة أطول، وفصول واضحة."),
                    ("tv", "TV", "بث تلفزيوني", "مناطق آمنة للعناوين، وألوان ضمن معايير البث.")]),
"en": dict(fh="Every platform speaks its own language.", fp="One scene, and a rhythm that changes from screen to screen.", drag="Drag the frame", pos="Position of the frame on the scene",
           alt="A shot from Kanaf in Syria, in Khirbet al-Joz", group="Platforms",
           formats=[("916", "9:16", "Reels, TikTok, Shorts", "Three seconds to win the viewer, and text that works without sound."),
                    ("11", "1:1", "Feed posts and ads", "A centred frame, and a message you can read at a glance."),
                    ("169", "16:9", "YouTube, presentations, screens", "A calmer rhythm, a longer story, clear chapters."),
                    ("tv", "TV", "Broadcast", "Safe areas for titles, and colour within broadcast standards.")]),
}

def hero_block(l):
    c = C[l]; pre = "/ar" if l == "ar" else ""; places = SHOTS[l]
    imgs = "".join(f'<img class="hs{" on" if k == 0 else ""}" {"src" if k == 0 else "data-src"}="/assets/home/hero-{k+1}.webp" alt="" width="1280" height="720" '
                   f'{"fetchpriority=high " if k == 0 else ""}data-v="/assets/home/hero-{k+1}.mp4">' for k in range(len(places)))
    th = "".join(f'<button type="button" aria-label="{p}" aria-pressed="{"true" if k == 0 else "false"}"><img src="/assets/home/hero-{k+1}-t.webp" alt="" width="184" height="104"></button>'
                 for k, p in enumerate(places))
    return f'''<section id="top" data-clip="{c["tl"]}" class="hx on-ink"><div class="in">
 <div class="hx-ph" id="hx" aria-hidden="true">{imgs}</div>
 <div class="wrap">
  <div class="hx-t">
   <div class="hx-h"><h1>{c["h1a"]} <br>{c["h1b"]}</h1><button type="button" class="hx-dot" id="hx-dot" aria-label="{c["next_shot"]}"></button></div>
   <p class="lead">{c["lead"]}</p>
   <div class="actions"><a class="btn" href="{pre}/quote.html">{c["b1h"]}</a><a class="btn ghost" href="{pre}/projects.html">{c["b2"]}</a></div>
  </div>
  <div class="hx-s"><span id="hx-place" aria-live="polite">{places[0]}</span><div class="hx-th" id="hx-th" role="group" aria-label="{c["shots"]}">{th}</div></div>
 </div>
</div></section>'''

def _mark_path():   # the question mark the line ends as; also what visitors without JavaScript see. Same maths as home.js
    from math import cos, sin, pi
    pts = []
    for i in range(141):
        u = i / 140
        if u < .72:
            g = pi * (1 + 1.35 * u / .72); pts.append((640 + 88 * cos(g), 345 + 88 * sin(g)))
        else:
            k = (u - .72) / .28; x0 = 640 + 88 * cos(pi * 2.35); y0 = 345 + 88 * sin(pi * 2.35)
            pts.append(((1-k)**2 * x0 + 2*k*(1-k) * 642 + k*k * 640, (1-k)**2 * y0 + 2*k*(1-k) * 440 + k*k * 492))
    return "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in pts)

def why_block(l):
    c = C[l]; w = c["why"]
    return f'''<section id="why" data-clip="{c["mc"]}" class="wy on-ink">
 <div class="in wy-stage" id="wy">
  <svg class="wy-svg" viewBox="240 215 800 345" aria-hidden="true" focusable="false"><path id="wy-p" d="{_mark_path()}"/><circle id="wy-d" cx="640" cy="540" r="18"/></svg>
  <div class="wrap"><h2 class="sr-only">{c["mc"]}</h2>
   <p class="wy-b" data-b="0">{w[0]}</p><p class="wy-b" data-b="1">{w[1]}</p>
   <div class="wy-b" data-b="2"><p>{w[2]}</p><p class="wy-s">{c["mk"]}</p></div></div>
 </div>
</section>'''

def work_block(l):
    c = C[l]; pre = "/ar" if l == "ar" else ""; out = ""
    for i, p in enumerate(PROJECTS):
        s0 = 1 if i == 0 else 0      # which coverage the card opens on; the first card must match IRIS in home.js
        cov = p["coverages"]; url = f'{pre}/projects/{p["slug"]}.html'
        ph = "".join(f'<img class="wk-i{" on" if k == s0 else ""}" {"src" if k == s0 else "data-src"}="/assets/home/{v["slug"]}.webp" alt="" width="1280" height="720"{" loading=lazy" if k == s0 else ""}>' for k, v in enumerate(cov))
        th = "".join(f'<button type="button" aria-label="{place_line(v, l)}" aria-pressed="{"true" if k == s0 else "false"}"><img src="/assets/work/{v["slug"]}/{v["stills"][0]}-t.webp" alt="" width="320" height="180" loading="lazy"></button>' for k, v in enumerate(cov))
        out += (f'<article class="wk-p{" on" if i == 0 else ""}"><div class="wk-ph" aria-hidden="true">{ph}</div><i class="wk-head" aria-hidden="true"></i>'
                f'<div class="wk-t"><h3><a href="{url}">{p[l]["title"]}</a></h3><p class="wk-place">{place_line(cov[s0], l)}</p>'
                f'<p class="wk-c">{cov_count(len(cov), l)} <span aria-hidden="true">·</span> {CLIENTS[p["client"]][l]}</p><div class="wk-th">{th}</div></div></article>')
    return f'''<section id="work" data-clip="{c["wh"]}" class="wk"><div class="in"><div class="wrap">
 <div class="hd"><h2>{c["wk_h"]}</h2><a class="more" href="{pre}/projects.html">{c["wk_all"]}</a></div>
 <div class="wk-g" id="wk">{out}</div>
</div><div class="wk-full" id="wk-full" aria-hidden="true"><img alt="" width="1280" height="720"></div></div></section>'''

def services_block(l):
    c = C[l]; t = CURVE_TXT[l]; ar = l == "ar"
    arrow = '<svg width="46" height="16" viewBox="0 0 46 16" aria-hidden="true"><path d="M3 8h40M36 1l7 7-7 7"/></svg>'
    ph = art = st = ""
    for k, i in enumerate(CURVE_ORDER):
        (n, d), (a, b), on = c["makes"][i], t["io"][k], " on" if k == 0 else ""
        ph += f'<img class="{on.strip()}" {"src" if k == 0 else "data-src"}="/assets/home/svc-{k+1:02d}.webp" alt="" width="1280" height="720"{" loading=lazy" if k == 0 else ""}>'
        art += (f'<article class="sv-a{on}"><h3>{n}</h3><p>{d}</p><p class="sv-io"><span>{a}</span>{arrow}<span>{b}</span></p>'
                f'<a class="btn" href="{"/ar" if l == "ar" else ""}/services.html#{SVC[i]["slug"]}">{t["btn"]}<span class="sr-only">: {n}</span></a></article>')
        st += f'<button type="button" aria-label="{n}" aria-pressed="{"true" if k == 0 else "false"}"><i></i></button>'
    return f'''<section id="services" data-clip="{c["sh"]}" class="sv on-ink"><div class="in"><div class="sv-ph" id="sv-ph" aria-hidden="true">{ph}<div class="sv-iris" id="sv-iris"><img alt=""></div></div>
 <div class="wrap"><div class="sv-h"><h2>{c["sh"]}</h2><p>{t["hint"]}</p></div>
  <div class="sv-l" id="sv-l">{art}</div></div>
 <div class="sv-c" id="sv-c"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d=""/></svg>
  <div role="group" aria-label="{t["list"]}">{st}</div><span class="sv-d" aria-hidden="true"></span></div>
</div></section>'''

def formats_block(l):
    c = C[l]; t = RF[l]
    b = "".join(f'<button type="button" data-f="{k}" aria-pressed="{"true" if k == "916" else "false"}"><span class="pf-ic" aria-hidden="true"><i class="i{k}"></i></span><b class="ltr">{a}</b><span>{w}</span></button>' for k, a, w, r in t["formats"])
    r = "".join(f'<p data-f="{k}"{" class=on" if k == "916" else ""}>{x}</p>' for k, a, w, x in t["formats"])
    return f'''<section id="formats" data-clip="{c["fclip"]}" class="pf on-ink"><div class="in"><div class="wrap pf-g" id="pf" data-f="916">
 <div class="pf-t"><h2>{t["fh"]}</h2><p>{t["fp"]}</p><div class="pf-b" role="group" aria-label="{t["group"]}">{b}</div></div>
 <div class="pf-v"><div class="pf-st"><img src="/assets/home/hero-1.webp" alt="{t["alt"]}" width="1280" height="720" loading="lazy" data-v="/assets/home/hero-1.mp4">
   <div class="pf-crop" id="pf-crop" role="slider" tabindex="0" aria-label="{t["pos"]}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="45"><i class="pf-safe"></i><i class="pf-dot" aria-hidden="true"></i><span class="pf-drag" aria-hidden="true">{t["drag"]}</span></div></div>
  <div class="pf-r" aria-live="polite">{r}</div></div>
</div></div></section>'''

def process_block(l):
    c = C[l]; unit = {"ar": "ساعة", "en": "hours"}[l]
    stats = "".join(f'<li><b><span class="nn">{n.rstrip("h")}</span>{f"<small>{unit}</small>" if n.endswith("h") else ""}</b><span>{t}</span></li>' for n, t in c["stats"])
    li = "".join(f'<li{" class=on" if k == 0 else ""}><h3><button type="button" aria-expanded="{"true" if k == 0 else "false"}" aria-controls="pr-{k}">{a}</button></h3>'
                 f'<div class="pr-b" id="pr-{k}"><div><p>{b}</p><p class="pr-g"><b>{c["gets_label"]}</b>{g}</p></div></div></li>' for k, ((a, b), g) in enumerate(zip(c["steps"], c["gets"])))
    return f'''<section id="process" data-clip="{c["pr"]}" class="pr"><div class="in"><div class="wrap">
 <div class="hd"><div><h2>{c["pr_h"]}</h2><p>{c["pr_p"]}</p></div></div>
 <div class="pr-r" id="pr-r" aria-hidden="true"><i></i></div>
 <ol class="pr-l" id="pr">{li}</ol>
</div></div></section>
<section id="nums" class="nm on-ink"><div class="in"><div class="wrap wy-n"><h2>{c["nums"]}</h2><ul>{stats}</ul></div></div></section>'''

def contact_block(l):
    c = C[l]; v = c["vf"]
    return f'''<section id="contact" data-clip="{c["nav_contact"]}" class="ct on-ink"><div class="in">
 <img class="ct-ph" src="/assets/home/kiswa-latakia.webp" alt="" width="1280" height="720" loading="lazy">
 <form id="contact-form" class="wrap" novalidate data-sending="{v["sending"]}">
  <div class="ct-top"><p class="ct-st" id="ct-st" data-stby="{v["ready"]}" data-count="{v["ready"]}" data-rec="{v["recording"]}" data-done="{v["saved"]}"><i></i><span>{v["ready"]}</span></p>
   <ul class="ct-in"><li><a class="ltr" href="mailto:info@askonltd.com">info@askonltd.com</a></li><li><a class="ltr" href="tel:{PHONE}">{PHONE_T}</a></li>
    <li><a class="ct-wa" href="https://wa.me/{PHONE[1:]}" target="_blank" rel="noopener">{c["wa"]}</a></li></ul>{social(l)}</div>
  <div class="ct-sc" id="ct-sc"><h2>{c["ch"]}</h2><p class="ct-q" id="ct-q" aria-hidden="true"></p><p class="ct-w" id="ct-w" aria-hidden="true">{v["ph"]}</p>
   <div class="ct-ok" id="ct-ok"><b>{v["ok_h"]}</b><p>{v["ok_p"]} <span class="ltr" id="ct-ref"></span></p><button type="button" class="linkbtn" id="ct-again">{v["again"]}</button></div>
   <b class="ct-n" id="ct-n" aria-hidden="true">3</b></div>
  <div class="hp" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
  <div class="ct-f">
   <div class="f-q"><label for="cm">{c["m"]}</label><textarea id="cm" name="message" rows="2" maxlength="4000" required></textarea></div>
   <div><label for="cn">{c["n"]}</label><input id="cn" type="text" name="name" autocomplete="name" maxlength="120" required></div>
   <div><label for="ce">{c["e"]}</label><input id="ce" type="text" name="email" autocomplete="email" maxlength="160" data-reach required></div>
   <button class="ct-b" type="submit"><i aria-hidden="true"></i><span class="rl">{v["rec"]}</span></button>
  </div>
  <div class="ct-e"><p>{v["hint"]}</p><p>{c["address"]}</p>{TS}</div>
  <p class="status" role="status" aria-live="polite"></p>
 </form>
</div></section>'''

def home(l):
    c = C[l]
    pre_img = '<link rel="preload" href="/assets/home/hero-1.webp" as="image" type="image/webp">\n'
    h = head(l, c["t"], c["d"], "/", "/ar/", jsonld(l)).replace('<link rel="stylesheet"', pre_img + '<link rel="stylesheet"', 1)
    h = h.replace('</head>', f'<link rel="stylesheet" href="{ver("home.css")}">\n</head>', 1)
    return h + f'''<body class="page-home">
<a class="skip" href="#main">{c["skip"]}</a>
{header(l, "/", "/ar/")}
<main id="main"><div class="scenes" id="track"><div class="vp" id="vp">
{hero_block(l)}
{why_block(l)}
{work_block(l)}
{services_block(l)}
{formats_block(l)}
{process_block(l)}
<section id="about" data-clip="{c["nav_about"]}" class="on-ink cv-sec"><div class="in"><div class="wrap">
 <h2 class="sr-only">{c["ah"]}</h2>
  {storyboard_block(l, c["ah"])}
</div></div></section>
</div></div>
{contact_block(l)}
</main>
{footer(l)}
''' + SCRIPTS.replace("</body>", f'<script src="{ver("home.js")}" defer></script>\n</body>')

BRIEF = {
"ar": dict(
 qt="مشروع جديد | آسكون كرييتف", qd="خمسة أسئلة قصيرة، وتحصل على ملخّص واضح لمشروعك في صفحة واحدة.",
 kicker="مشروع جديد", bh="خمسة أسئلة قبل أي فكرة.",
 bp="خمس إجابات قصيرة، وملخّص لمشروعك في صفحة واحدة.",
 next="التالي", back="السابق", toReview="راجع الملخّص", send="أرسل الطلب", print="احفظ نسخة PDF", edit="عدّل الإجابات",
 words="أو بكلماتك", optional="اختياري", q_label="السؤال", of="من",
 noscript="هذه الصفحة تحتاج JavaScript. يمكنك مراسلتنا مباشرة على info@askonltd.com.",
 rv_h="ملخّص مشروعك جاهز.", rv_p="راجعه، ثم أرسله إلينا. ويمكنك حفظ نسخة PDF لك.",
 doc_title="ملخّص المشروع", doc_by="أُعدّ عبر askonltd.com",
 err_step="أجب عن هذا السؤال قبل المتابعة.", err_contact="أكمل الاسم والبريد الإلكتروني والهاتف.",
 sent="وصل طلبك. سنعود إليك بفكرة أولى وعرض.",
 steps=[
  dict(id="format", type="check", label="ما تحتاجه", q="ما الذي تحتاجه؟", hint="يمكنك اختيار أكثر من خيار.",
       opts=["الإنتاج المرئي","الإنتاج السينمائي","التوثيق","التصوير الفوتوغرافي","التصميم","إدارة محتوى السوشيال ميديا","استشارة وإدارة مشروع","لم أحسم بعد"]),
  dict(id="timing", type="date", label="الموعد", q="متى تحتاجه؟", hint="تاريخ تقريبي يكفي.", optional_step=True, field="التاريخ"),
  dict(id="location", type="line", label="المكان", q="أين سيكون المشروع؟", hint="المدينة أو الموقع.", field="المدينة أو الموقع"),
  dict(id="idea", type="text", label="الفكرة", q="حدّثنا عن الفكرة.", hint="بكلماتك، وبما تعرفه الآن."),
  dict(id="contact", type="contact", label="من", q="لمن نوجّه ردّنا؟", hint="نعود إليك بفكرة أولى وعرض.",
       name="الاسم", org="الجهة", email="البريد الإلكتروني", phone="الهاتف"),
 ]),
"en": dict(
 qt="New project | Askon Creative Agency", qd="Five short questions, and a clear one-page summary of your project.",
 kicker="New project", bh="Five questions before any idea.",
 bp="Five short answers, and a one-page summary of your project.",
 next="Next", back="Back", toReview="Review the summary", send="Send the request", print="Save a PDF copy", edit="Edit answers",
 words="Or in your own words", optional="optional", q_label="Question", of="of",
 noscript="This page needs JavaScript. You can email us directly at info@askonltd.com.",
 rv_h="Your project summary is ready.", rv_p="Review it, then send it to us. You can save a PDF copy too.",
 doc_title="Project summary", doc_by="Prepared at askonltd.com",
 err_step="Answer this one before moving on.", err_contact="Add your name, email and phone.",
 sent="Request received. We'll come back with a first idea and a proposal.",
 steps=[
  dict(id="format", type="check", label="What you need", q="What do you need?", hint="You can choose more than one.",
       opts=["Video production","Cinematic production","Documentation","Photography","Design","Social media content management","Consulting and project management","Not decided yet"]),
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
{header(l, "/quote.html", "/ar/quote.html")}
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

PJ = {
"ar": dict(t="المشاريع | آسكون كرييتف", d="مشاريع آسكون كرييتف: توثيق وإنتاج مرئي وتصوير من الميدان في سوريا، مكاناً بعد مكان.",
           h="المشاريع", folder="100ASKON", by_project="حسب المشاريع", by_client="حسب الجهات", all="الكل",
           back="رجوع", soon="قريباً", disp="DISP", wheel="عجلة التحكم", open="فتح", count_cov="{n} تغطيات", one_cov="تغطية واحدة",
           count_proj="{n} مشاريع", one_proj="مشروع واحد", up="أعلى", down="أسفل", left="يسار", right="يمين",
           hint="اختر بالأسهم وافتح بـ Enter، أو اضغط على البطاقة.", skip="تخطَّ", projects_of="أعمال",
           # detail page
           index="المشاريع", scene="مشهد", project="المشروع", place="المكان", client="الجهة", date="التاريخ",
           note="ملاحظة المخرج", yours="مشروعك", stills="لقطات من التغطية", tracks="التغطيات",
           next="المشروع التالي", shot="لقطة", yt="شاهد الفيلم كاملاً على يوتيوب", yt_new="(يفتح في نافذة جديدة)"),
"en": dict(t="Projects | Askon Creative Agency", d="Projects by Askon Creative: documentation, video production and photography from the field in Syria, place by place.",
           h="Projects", folder="100ASKON", by_project="By project", by_client="By client", all="All",
           back="Back", soon="Coming soon", disp="DISP", wheel="Control wheel", open="Open", count_cov="{n} coverages", one_cov="1 coverage",
           count_proj="{n} projects", one_proj="1 project", up="Up", down="Down", left="Left", right="Right",
           hint="Pick with the arrow keys and open with Enter, or click a card.", skip="Skip", projects_of="Work for",
           index="Projects", scene="Scene", project="Project", place="Place", client="Client", date="Date",
           note="Director's note", yours="Your project", stills="Frames from this coverage", tracks="Coverages",
           next="Next project", shot="Frame", yt="Watch the full film on YouTube", yt_new="(opens in a new tab)"),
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

# ---------------------------------------------------------------- the projects map (projects.js draws it from map-data.js)
# Where each coverage was filmed is in tools/map/places.json: [longitude, latitude, governorate]. After changing it run tools/map/gen.js.
# Governorates in the order the bar shows them, north to south; those without work stay quiet on the map and are named under the list.
GOVS = [("al", "حلب", "Aleppo"), ("id", "إدلب", "Idlib"), ("lt", "اللاذقية", "Latakia"), ("dz", "دير الزور", "Deir ez-Zor"), ("rd", "دمشق وريفها", "Damascus"),
        ("qn", "القنيطرة", "Quneitra"), ("dr", "درعا", "Daraa"), ("sw", "السويداء", "Sweida"),
        ("hs", "الحسكة", "Al-Hasakah"), ("rq", "الرقة", "Raqqa"), ("ha", "حماة", "Hama"), ("hm", "حمص", "Homs"), ("tr", "طرطوس", "Tartus")]      # Damascus and its countryside are one governorate here
PLACES = json.load(open(os.path.join(HERE, "tools/map/places.json"), encoding="utf-8"))
MAP_IMG = {("kiswa-daraa", "qn"): "kiswa-daraa-qn"}      # a coverage in two governorates can show another frame in the second one
MONTHS = {"ar": ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"],
          "en": ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]}
PM = {"ar": dict(open="افتح المشروع", f_proj="المشروع", f_gov="المحافظة", f_place="الموقع", f_client="العميل", f_sup="الداعم", f_kind="نوع العمل", f_date="التاريخ", bar="خريطة المشاريع", zoom="تقريب الخريطة", z_in="تقريب", z_out="إبعاد", z_back="إعادة الخريطة إلى مكانها", earth="الأرض", syria="سوريا", where="موقعك على الخريطة", projects="المشاريع", govs="المحافظات",
                 credit='حدود المحافظات: <span class="ltr">OCHA</span> عبر <a href="https://www.geoboundaries.org" rel="noopener" target="_blank" class="ltr">geoBoundaries</a>، مبسّطة، برخصة <a href="https://creativecommons.org/licenses/by/3.0/igo/" rel="noopener" target="_blank" class="ltr">CC BY 3.0 IGO</a>. أسماء المدن: <a href="https://www.geonames.org" rel="noopener" target="_blank" class="ltr">GeoNames</a>.'),
      "en": dict(open="Open the project", f_proj="Project", f_gov="Governorate", f_place="Place", f_client="Client", f_sup="Supporter", f_kind="Work", f_date="Date", bar="Projects map", zoom="Map zoom", z_in="Zoom in", z_out="Zoom out", z_back="Reset the map", earth="Earth", syria="Syria", where="Where you are on the map", projects="Projects", govs="Governorates",
                 credit='Governorate boundaries: OCHA via <a href="https://www.geoboundaries.org" rel="noopener" target="_blank">geoBoundaries</a>, simplified, <a href="https://creativecommons.org/licenses/by/3.0/igo/" rel="noopener" target="_blank">CC BY 3.0 IGO</a>. Towns: <a href="https://www.geonames.org" rel="noopener" target="_blank">GeoNames</a>.')}
UNITS = {"cov": ("تغطية واحدة", "تغطيتان", "تغطيات", "تغطية", "coverage", "coverages"), "proj": ("مشروع واحد", "مشروعان", "مشاريع", "مشروعاً", "project", "projects"),
         "gov": ("محافظة واحدة", "محافظتان", "محافظات", "محافظة", "governorate", "governorates")}
def units(n, u, l):
    a = UNITS[u]
    if l == "en": return f"{n} {a[4] if n == 1 else a[5]}"
    return a[0] if n == 1 else a[1] if n == 2 else f"{n} {a[2] if n % 100 in range(3, 11) else a[3]}"
def day(iso, l): y, m, d = iso.split("-"); return f"{int(d)} {MONTHS[l][int(m) - 1]} {y}"

# names around the map, in map units (tools/map/gen.js): kind, x, y
GEO = [("ld", 345, 42, "تركيا", "Türkiye"), ("ld", 905, 480, "العراق", "Iraq"), ("ld", 430, 850, "الأردن", "Jordan"), ("ld", 58, 585, "لبنان", "Lebanon"), ("sea", -70, 420, "البحر المتوسط", "Mediterranean"), ("riv", 508, 324, "نهر الفرات", "Euphrates")]

def projects_index(l):
    c = C[l]; p = PJ[l]; pm = PM[l]; ar = l == "ar"; pre = "/ar" if ar else ""; nm = 1 if ar else 2; sep = "، " if ar else ", "
    by = {g[0]: [] for g in GOVS}
    for pr in PROJECTS:
        for cv in pr["coverages"]:
            for pt, (_, _, g) in enumerate(PLACES[cv["slug"]]): by[g].append((cv["date"], pr, cv, pt))
    work = [g for g in GOVS if by[g[0]]]; quiet = [g for g in GOVS if not by[g[0]]]
    rows = ticks = secs = ""; data = []
    for i, g in enumerate(work):
        cvs = sorted(by[g[0]], key=lambda x: x[0]); name = g[nm]; np = len({x[1]["slug"] for x in cvs}); places = []; items = ""; ds = []
        for k, (_, pr, cv, pt) in enumerate(cvs):
            img = MAP_IMG.get((cv["slug"], g[0]), cv["slug"]); place = cv[l]["place"]; title = pr[l]["title"]
            if place not in places: places.append(place)
            ds.append(dict(s=cv["slug"], i=img, p=pt, n=place, v=cv.get("loop", "")))
            sup = re.sub(r"^(بدعم من|Supported by) ", "", pr[l].get("support", "")); rows_ = [("f_proj", title), ("f_place", place), ("f_gov", name), ("f_client", CLIENTS[pr["client"]][l]), ("f_sup", sup), ("f_kind", kind_label(pr["kind"], l)), ("f_date", f'<time datetime="{cv["date"]}">{day(cv["date"], l)}</time>')]
            facts = "".join(f'<div class="{f}"><dt>{pm[f]}</dt><dd>{v}</dd></div>' for f, v in rows_ if v)
            items += (f'<li{ON if k == 0 else ""}><button type="button" data-c="{k}" aria-pressed="{"true" if k == 0 else "false"}"><img src="/assets/map/{img}-s.webp" alt="" width="640" height="360" loading="lazy">'
                      f'<span class="t"><b>{place}</b><span>{title}</span><span>{CLIENTS[pr["client"]][l]}</span></span></button>'
                      f'<dl>{facts}</dl><a class="btn" href="{pre}/projects/{pr["slug"]}.html#{cv["slug"]}">{pm["open"]}<span class="sr-only">: {title}{sep}{place}</span></a></li>')
        data.append(dict(g=g[0], c=ds))
        rows += (f'<li><button type="button" data-g="{i}"><span class="t"><b>{name}</b><span>{sep.join(places)}</span></span><img src="/assets/map/{ds[0]["i"]}-s.webp" alt="" width="640" height="360"></button></li>')
        ticks += f'<button type="button" data-g="{i}"><i></i><span>{name}</span></button>'
        secs += f'<section class="pb-g" data-g="{i}"><h2>{name}</h2><p class="n">{units(len(cvs), "cov", l)}{sep}{units(np, "proj", l)}</p><ul{" class=few" if len(cvs) < 3 else ""}>{items}</ul></section>'
    total = sum(len(pr["coverages"]) for pr in PROJECTS)
    projs = "".join(f'<li><a href="{pre}/projects/{pr["slug"]}.html"><img src="/assets/map/{pr["coverages"][-1]["slug"]}-s.webp" alt="" width="640" height="360" loading="lazy"><span class="t"><b>{pr[l]["title"]}</b>'
                    f'<span>{CLIENTS[pr["client"]][l]}</span><span>{pr[l].get("support", "")}</span><span>{units(len(pr["coverages"]), "cov", l)}</span></span></a></li>' for pr in PROJECTS)
    labels = "".join(f'<span data-g="{g[0]}"{"" if by[g[0]] else " class=q"}>{g[nm]}</span>' for g in GOVS)
    labels += "".join(f'<span class="geo {k}" data-at="{x},{y}">{a if ar else e}</span>' for k, x, y, a, e in GEO)
    h = head(l, p["t"], p["d"], "/projects.html", "/ar/projects.html").replace("</head>", f'<link rel="stylesheet" href="{ver("projects.css")}">\n</head>', 1)
    return h + f'''<body class="page-map">
<a class="skip" href="#main">{c["skip"]}</a>
{header(l, "/projects.html", "/ar/projects.html")}
<main id="main" class="mp on-ink">
 <div class="pn"><div class="stg" id="mp" data-lv="1">
  <h1 class="sr-only">{p["h"]}</h1>
  <canvas id="mp-s" aria-hidden="true"></canvas>
  <canvas id="mp-c" aria-hidden="true"></canvas>
  <div class="mp-l" id="mp-l" aria-hidden="true">{labels}<span class="mp-e" id="mp-e">{pm["syria"]}</span></div>
  <div class="pb" id="pb" role="region" aria-label="{pm["bar"]}">
   <nav class="pb-n" aria-label="{pm["where"]}"><button type="button" data-s="0">{pm["earth"]}</button><button type="button" data-s="1">{pm["syria"]}</button><b id="pb-at" aria-live="polite"></b></nav>
   <div class="pb-s" id="pb-s" role="group" aria-label="{pm["govs"]}">{ticks}</div>
   <div class="pb-0"><button type="button" class="ctry" data-s="1"><img src="/assets/map/{data[1]["c"][0]["i"]}-s.webp" alt="" width="640" height="360"><span class="t"><b>{pm["syria"]}</b><span>{units(len(work), "gov", l)}{sep}{units(len(PROJECTS), "proj", l)}{sep}{units(total, "cov", l)}</span></span></button><h2>{pm["projects"]}</h2><ul>{projs}</ul></div>
   <ol class="pb-1">{rows}</ol>
   <p class="pb-q">{sep.join(g[nm] for g in quiet)}</p>
   <div class="pb-2">{secs}</div>
  </div>
  <div class="mp-z" role="group" aria-label="{pm["zoom"]}"><button type="button" data-z="+" aria-label="{pm["z_in"]}">+</button><button type="button" data-z="-" aria-label="{pm["z_out"]}">−</button><button type="button" data-z="0" aria-label="{pm["z_back"]}"><i></i></button></div>
  <button type="button" class="pm-dot" id="mp-dot" tabindex="-1" aria-hidden="true"></button>
 </div></div>
 <p class="mp-cr wrap">{pm["credit"]}</p>
 <script type="application/json" id="mp-data">{json.dumps(data, ensure_ascii=False)}</script>
</main>
{footer(l)}
<script src="{ver("main.js")}" defer></script>
<script src="{ver("map-data.js")}" defer></script>
<script src="{ver("space.js")}" defer></script>
<script src="{ver("projects.js")}" defer></script>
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
    client = CLIENTS[pr["client"]][l]; client_href = f'{pre}/projects.html'
    strip = "".join(f'<button type="button"{ON if i == 0 else ""} aria-pressed="{"true" if i == 0 else "false"}" aria-label="{p["shot"]} {i+1}">'
                    f'<img src="{base}{s}-t.webp" alt="" width="160" height="90" loading="lazy"></button>' for i, s in enumerate(c0["stills"]))
    lanes = ""
    for i, cv in enumerate(covs):
        clip = (f'<button type="button" class="clip2{" on" if i == 0 else ""}" data-p="{i}">'
                f'<img src="/assets/work/{cv["slug"]}/{cv["stills"][0]}-t.webp" alt="" width="80" height="45">{cv[l]["place"]}</button>')
        end = f'<a class="clip2 end" href="{pre}/quote.html">{p["yours"]} <span aria-hidden="true">{"←" if ar else "→"}</span></a>' if i == 0 else ""
        lanes += (f'<div class="track"><div class="lab"><span>V{i+1} · {cv[l]["region"]}</span><span class="tk ltr">TK {i+1:02d}</span></div>'
                  f'<div class="lane">{clip}{end}</div></div>')
    data = json.dumps([dict(slug=cv["slug"], date=cv["date"], tc=cv["tc"], loop=cv.get("loop", ""), stills=cv["stills"],
                            take=f"{i+1:02d}", place=cv[l]["place"], region=cv[l]["region"], line=place_line(cv, l), note=cv[l]["note"], yt=yt_url(cv, pr))
                       for i, cv in enumerate(covs)], ensure_ascii=False)
    video = (f'<video src="{base}{c0["loop"]}" poster="{base}{c0["stills"][0]}.webp" autoplay muted loop playsinline preload="metadata" aria-hidden="true"></video>'
             if c0.get("loop") else "")
    allp = sorted_projects(); nxt = allp[num % len(allp)]
    support = f'<span class="support">{pr[l]["support"]}</span>' if pr[l].get("support") else ""
    title = pr[l]["title"]
    en_path, ar_path = f'/projects/{pr["slug"]}.html', f'/ar/projects/{pr["slug"]}.html'
    return head(l, f'{title} | {c["name"]}', f'{title}: {", ".join(cv[l]["place"] for cv in covs)}. {c0[l]["note"]}', en_path, ar_path,
                og=f'/assets/work/{pr["slug"]}-og.jpg', og_alt=f'{title}, {c0[l]["place"]}').replace("</head>", f'<link rel="stylesheet" href="{ver("projects.css")}">\n<link rel="stylesheet" href="{ver("project.css")}">\n<script src="{ver("enter.js")}"></script>\n</head>', 1) + f'''<body class="page-suite">
<a class="skip" href="#main">{c["skip"]}</a>
{header(l, en_path, ar_path)}
<main id="main" class="suite">
 <div class="pn"><div class="stg" id="stg">
 <div class="amb" id="amb" aria-hidden="true"><img src="{base}{c0["stills"][0]}-t.webp" alt=""><div class="amb-in" id="amb-in"><img src="{base}{c0["stills"][0]}-t.webp" alt=""></div></div>
 <div class="wrap">
  <div class="suite-top"><div class="l"><a class="idx-btn" href="{pre}/projects.html"><span aria-hidden="true">{"→" if ar else "←"}</span> {p["index"]}</a><h1>{title}</h1><span class="tc" id="tc-top" aria-hidden="true">{c0["tc"]}</span></div>
   <span class="cov-count">{cov_count(len(covs), l)}</span></div>
  <div class="stage">
   <div class="monitor" id="monitor">
    {video}<img class="still" id="still" src="{base}{c0["stills"][0]}.webp" alt="{title}{"،" if ar else ","} {f["place"]}" width="1600" height="900">
    <div class="mon-iris" id="mon-iris" aria-hidden="true"><img src="{base}{c0["stills"][0]}.webp" alt=""></div>
    <i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i>
    <span class="rec" aria-hidden="true"><span class="dot"></span>REC</span><span class="scn ltr" id="scn" aria-hidden="true">SC {num:02d} · TK 01</span>
    <span class="lower" id="lower" aria-hidden="true">{place_line(c0, l)}</span><span class="tcm" id="tc-mon" aria-hidden="true">{c0["tc"]}</span>
   </div>
   <div class="desk">
    <article class="slate" id="slate" aria-live="polite">
     <div class="clap" aria-hidden="true"><span class="arm"></span><span class="base"></span></div>
     <dl class="slate-body">
      <div class="slate-row title"><dt>{p["project"]}</dt><dd>{title}</dd></div>
      <div class="slate-row loc"><dt>{p["place"]}</dt><dd id="s-loc">{place_line(c0, l)}</dd></div>
      <div class="slate-row"><dt>{p["client"]}</dt><dd><a class="client-link" href="{client_href}">{client}</a>{support}</dd></div>
      <div class="slate-row date"><dt>{p["date"]}</dt><dd><span class="pair"><span class="ltr" id="s-date">{c0["date"]}</span><span class="kind">{kind_label(pr["kind"], l)}</span></span></dd></div>
     </dl>
     <p class="slate-note"><b>{p["note"]}</b><span id="s-note">{f["note"]}</span></p>
     <a class="yt-btn" id="s-yt" href="{yt_url(c0, pr) or "#"}" target="_blank" rel="noopener"{"" if yt_url(c0, pr) else " hidden"}><span class="yt-ico" aria-hidden="true"></span><span>{p["yt"]}</span><span class="sr-only">{p["yt_new"]}</span></a>
    </article>
    <div class="strip" id="strip" role="group" aria-label="{p["stills"]}" data-shot="{p["shot"]}">{strip}</div>
   </div>
   <div class="side" id="side" aria-hidden="true"><b></b></div>
  </div>
  <div class="tl2" id="tl2" role="group" aria-label="{p["tracks"]}">
   <div class="tl2-ruler" id="ruler" aria-hidden="true"></div>
   <div class="tracks" id="tracks"><div class="phd" id="head" aria-hidden="true"><button type="button" tabindex="-1"><i></i></button></div>{lanes}</div>
  </div>
 </div>
 </div></div>
 {next_block(l, f'{pre}/projects/{nxt["slug"]}.html', nxt[l]["title"], (p["next"], cov_count(len(nxt["coverages"]), l)), f'/assets/work/{nxt["coverages"][0]["slug"]}/{nxt["coverages"][0]["stills"][0]}.webp', c)}
 <script type="application/json" id="projects-data">{data}</script>
</main>
<script src="{ver("main.js")}" defer></script>
<script src="{ver("project.js")}" defer></script>
</body>
</html>
'''

# ---------------------------------------------------------------- service pages (one page per service, for search)
# Slugs keep the old site's addresses where the service still exists (video-production, photography, graphic-design),
# so Google refreshes those pages instead of dropping them. Order follows C[l]["makes"].
SVC = [
 dict(slug="video-production", img=1, projects=["kanaf", "keswat-farah"],
  ar=dict(title="الإنتاج المرئي", seo="الإنتاج المرئي وإنتاج الفيديو في سوريا | آسكون كرييتف",
          desc="إنتاج إعلانات وأفلام تعريفية للشركات والمؤسسات في سوريا، من الفكرة والسيناريو إلى التصوير والمونتاج وتصحيح الألوان والمكساج الصوتي.",
          intro="نصنع إعلانات وأفلاماً تعريفية للشركات والمؤسسات والمنظمات. نسأل أولاً: ما الذي يجب أن يبقى في ذهن المشاهد؟ نكتب السيناريو على هذا الجواب، ونصوّر بأمر عمل واضح، ونراجع الفيلم حتى آخر إطار.",
          inc=["الفكرة والسيناريو والقصة المصوّرة", "التحضير: أمر العمل، المواقع، والتصاريح", "التصوير بفريق داخلي ومعدّات سينمائية", "المونتاج، تصحيح الألوان، والمكساج الصوتي", "نسخ جاهزة لكل منصة: 16:9 و9:16 و1:1"]),
  en=dict(title="Video production", seo="Video production in Syria | Askon Creative",
          desc="Commercials and brand films for companies and organisations in Syria, from idea and script to shooting, editing, colour grading and sound mix.",
          intro="We make commercials and brand films for companies, institutions and organisations. We ask first: what should stay in the viewer's mind? We write the script on that answer, shoot to a clear call sheet, and review the film to the last frame.",
          inc=["Idea, script and storyboard", "Preparation: call sheet, locations and permits", "Shooting with our in-house crew and cinema gear", "Editing, colour grading and sound mix", "Versions for every platform: 16:9, 9:16 and 1:1"])),
 dict(slug="cinematic-production", img=2, projects=["kanaf", "keswat-farah"],
  ar=dict(title="الإنتاج السينمائي والأفلام الوثائقية", seo="إنتاج أفلام وثائقية وقصيرة في سوريا | آسكون كرييتف",
          desc="أفلام قصيرة ووثائقية في سوريا، مصوّرة من الأرض ومن الجو، من البحث والقصة حتى التسليم بصيغ العرض والبث.",
          intro="بعض القصص لا تُحكى في دقيقة. نبحث فيها، ونجلس مع أصحابها، ونصوّرها من الأرض ومن الجو، ثم نبنيها في غرفة المونتاج بالصبر الذي تحتاجه.",
          inc=["البحث وتطوير القصة", "المقابلات وتسجيل الصوت في الميدان", "التصوير الميداني", "التصوير الجوي", "ما بعد الإنتاج والتسليم بصيغ العرض والبث"]),
  en=dict(title="Cinematic and documentary production", seo="Documentary and short film production in Syria | Askon Creative",
          desc="Short and documentary films in Syria, filmed from the ground and from the air, from research and story to delivery for screening and broadcast.",
          intro="Some stories can't be told in a minute. We research them, sit with the people in them, film from the ground and from the air, then build them in the edit suite with the patience they need.",
          inc=["Research and story development", "Interviews and location sound", "Filming on location", "Aerial filming", "Post-production and delivery for screening and broadcast"])),
 dict(slug="documentation", img=3, projects=["keswat-farah", "kanaf"],
  ar=dict(title="التوثيق بالصورة والفيديو", seo="توثيق المشاريع والمناسبات بالصورة والفيديو في سوريا | آسكون كرييتف",
          desc="توثيق المشاريع والمواقع الأثرية والمناسبات الرسمية بالصورة والفيديو في سوريا، مع أرشفة منظمة.",
          intro="نوثّق المشاريع الميدانية والمواقع الأثرية والمناسبات الرسمية كما حدثت، ونحفظ كرامة من نصوّرهم. ثم نسمّي المواد ونرتّبها، لتجدها بعد سنة بالسهولة نفسها.",
          inc=["تغطية ميدانية بالصورة والفيديو في المحافظات", "توثيق المشاريع ومراحلها والمواقع الأثرية", "مقابلات مع المستفيدين والعاملين في الميدان", "فيديو قصير لكل تغطية، جاهز للنشر والتقارير", "أرشفة منظمة 3-2-1 لكل المواد"]),
  en=dict(title="Photo and video documentation", seo="Project and event documentation in Syria | Askon Creative",
          desc="Photo and video documentation of projects, heritage sites and official occasions in Syria, properly archived.",
          intro="We document field projects, heritage sites and official occasions as they happened, and protect the dignity of the people we film. Then we name and order the material, so you find it a year from now just as easily.",
          inc=["Field coverage in photo and video across the governorates", "Projects, their phases, and heritage sites", "Interviews with people and field teams", "A short film for each coverage, ready to publish and report", "3-2-1 archiving for all material"])),
 dict(slug="photography", img=4, projects=[],
  ar=dict(title="التصوير الفوتوغرافي", seo="التصوير الفوتوغرافي في سوريا: منتجات، عمارة، بورتريه | آسكون كرييتف",
          desc="تصوير فوتوغرافي احترافي في كل سوريا: منتجات، عمارة ومساحات، بورتريه للأفراد والفرق، وتصوير سياحي، مع معالجة وتسليم بأحجام النشر والطباعة.",
          intro="صورة واحدة صحيحة تختصر صفحة كاملة. نصوّر المنتجات والعمارة والناس والأماكن، ونعالج كل صورة بحيث تبقى صادقة وجاهزة للنشر والطباعة.",
          inc=["تصوير المنتجات للمتاجر والإعلانات", "تصوير العمارة والمساحات الداخلية", "بورتريه للأفراد والفرق", "تصوير سياحي للأماكن", "معالجة الصور وتسليمها بأحجام النشر والطباعة"]),
  en=dict(title="Photography", seo="Photography in Syria: products, architecture, portraits | Askon Creative",
          desc="Professional photography across Syria: products, architecture and interiors, portraits of people and teams, and travel, retouched and delivered for web and print.",
          intro="One right photograph says what a whole page tries to. We photograph products, architecture, people and places, and process every image so it stays honest and ready for web and print.",
          inc=["Product photography for shops and ads", "Architecture and interiors", "Portraits of people and teams", "Travel and places", "Retouching and delivery in web and print sizes"])),
 dict(slug="graphic-design", img=5, projects=[],
  ar=dict(title="التصميم والهويات البصرية", seo="تصميم الهويات البصرية والمطبوعات والموشن غرافيك | آسكون كرييتف",
          desc="تصميم هويات بصرية ومطبوعات وموشن غرافيك للشركات والمؤسسات في سوريا، بنظام واضح يُستخدم في كل مكان تظهر فيه علامتك.",
          intro="نصمّم الشعار والألوان والخطوط والمطبوعات والحركة كنظام واحد. ونسلّمك معه دليل استخدام واضحاً، فتبقى علامتك متماسكة مهما تعدّدت الأيدي التي تعمل عليها.",
          inc=["الهوية البصرية: الشعار، الألوان، والخطوط", "دليل استخدام الهوية", "المطبوعات: بروشورات، تقارير، ولوحات", "الموشن غرافيك والعناوين المتحركة", "قوالب جاهزة للسوشيال ميديا"]),
  en=dict(title="Design and visual identity", seo="Visual identity, print and motion graphics design | Askon Creative",
          desc="Visual identities, print and motion graphics for companies and organisations in Syria, built as one clear system for everywhere your brand appears.",
          intro="We design logo, colours, type, print and motion as one system. A clear guide comes with it, so your brand holds together however many hands work on it.",
          inc=["Visual identity: logo, colours and type", "Brand guidelines", "Print: brochures, reports and signage", "Motion graphics and animated titles", "Ready templates for social media"])),
 dict(slug="social-media", img=6, projects=[],
  ar=dict(title="إدارة محتوى السوشيال ميديا", seo="إدارة محتوى السوشيال ميديا في سوريا | آسكون كرييتف",
          desc="إدارة محتوى السوشيال ميديا للشركات والمؤسسات في سوريا: خطة نشر شهرية، ومحتوى مصوّر ومصمّم ومفصّل لكل منصة، وكتابة الكابشن، وقراءة الاتجاهات.",
          intro="نخطّط للشهر قبل أن يبدأ: نقرأ الاتجاهات، ونضع خطة النشر، وننفّذ المحتوى ونكتب نصوصه. تستلم كل مادة جاهزة للنشر، وتبقى حساباتك بإدارتك.",
          inc=["خطة نشر شهرية وتقويم محتوى", "تنفيذ المحتوى: تصوير، ومونتاج، وتصميم", "كتابة الكابشن لكل منشور", "تفصيل كل مادة لكل منصة", "قراءة الاتجاهات وتحليلها، وبناء الخطة عليها"]),
  en=dict(title="Social media content management", seo="Social media content management in Syria | Askon Creative",
          desc="Social media content management for companies and organisations in Syria: a monthly publishing plan, content shot, designed and cut for each platform, captions, and trend analysis.",
          intro="We plan the month before it starts: we read the trends, set the publishing plan, make the content and write its captions. You receive every piece ready to publish, and your accounts stay in your hands.",
          inc=["A monthly publishing plan and content calendar", "Making the content: filming, editing and design", "A caption for every post", "Every piece cut for each platform", "Reading and analysing trends, and building the plan on them"])),
 dict(slug="consulting", img=0, projects=[],
  ar=dict(title="الاستشارات وإدارة المشاريع الإبداعية", seo="الاستشارات الإبداعية وإدارة المشاريع في سوريا | آسكون كرييتف",
          desc="استشارات إبداعية وإدارة مشاريع للشركات والمؤسسات في سوريا: نشخّص الاحتياج، ونصمّم الحل، ونقدّم عرضاً واحداً بسعر واحد وجدولاً زمنياً واضحاً.",
          intro="قد تعرف إلى أين تريد الوصول، ولا تعرف بعد كيف. نجلس معك، ونحدّد المشكلة، ثم نقترح حلاً كاملاً بعرض واحد وجدول واضح، ونديره حتى التسليم.",
          inc=["اجتماع لتشخيص الاحتياج والنتيجة المطلوبة", "تصميم الحل والفريق المناسب", "عرض فني ومالي واحد بسعر واحد", "جدول زمني ونطاق عمل واضحان", "إدارة المشروع حتى التسليم"]),
  en=dict(title="Creative consulting and project management", seo="Creative consulting and project management in Syria | Askon Creative",
          desc="Creative consulting and project management for companies and organisations in Syria: we diagnose the need, design the solution, and give one proposal at one price with a clear timeline.",
          intro="You may know where you want to get to, and not yet how. We sit with you, define the problem, then propose a complete solution with one proposal and a clear timeline, and run it through to delivery.",
          inc=["A meeting to diagnose the need and the result you want", "Designing the solution and the right team", "One creative and financial proposal at one price", "A clear timeline and scope of work", "Running the project through to delivery"])),
]
SVC_TXT = {
 "ar": dict(home="الرئيسية", all="ما نصنعه", all_t="خدماتنا | آسكون كرييتف",
            all_d="خدمات آسكون كرييتف في سوريا: الإنتاج المرئي، الإنتاج السينمائي، التوثيق، التصوير الفوتوغرافي، التصميم، إدارة محتوى السوشيال ميديا، والاستشارات.",
            all_intro="كل ما يحتاجه العمل الإبداعي، من الفكرة إلى التسليم.",
            inc="ماذا تشمل", close="إغلاق", how="كيف نعمل", work="من أعمالنا", other="خدمات أخرى", start="ابدأ مشروعاً", see="شاهد المشاريع",
            more="اعرف أكثر", cta_h="أخبرنا بما تفكّر فيه.", cta_p="نردّ عليك خلال 12 ساعة.", area="سوريا"),
 "en": dict(home="Home", all="What we make", all_t="Services | Askon Creative Agency",
            all_d="Askon Creative services across Syria: video production, cinematic production, documentation, photography, design, social media content management and consulting.",
            all_intro="Everything creative work needs, from the idea to delivery.",
            inc="What's included", close="Close", how="How we work", work="From our work", other="Other services", start="Start a project", see="See the projects",
            more="Learn more", cta_h="Tell us what you're thinking about.", cta_p="We reply within 12 hours.", area="Syria"),
}

def svc_path(sv, l): return ("/ar/" if l == "ar" else "/") + sv["slug"] + ".html"
def svc_name(i, l): return C[l]["makes"][i][0]

def svc_crumbs(l, items):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList",
            "itemListElement": [{"@type": "ListItem", "position": k + 1, "name": n, "item": SITE + u} for k, (n, u) in enumerate(items)]}

# ---------------------------------------------------------------- service pages: every service shows itself (service.js, service.css)
# One line per step: (title, sentence). The number of steps is the length of the scroll.
DEMO_TXT = {
"ar": {
 "video-production": [("نكتب.", "مشهد واحد على الورق، قبل أن تتحرّك الكاميرا."), ("نرسم.", "نرسم الإطار، فيعرف الفريق ما سيصوّره."), ("نصوّر.", "نلتقط المشهد بأكبر قدر من التفاصيل."), ("نلوّن.", "نمنحه لونه ومزاجه."), ("نسلّم.", "نسخة لكل شاشة.")],
 "cinematic-production": [("المكان.", "نبدأ من المكان، ونترك له وقته."), ("الاقتراب.", "ندخل إليه مع أهله."), ("الذروة.", "هنا يقع السؤال الذي بُني عليه الفيلم."), ("الصمت.", "لقطة طويلة، بلا كلام."), ("النهاية.", "ونترك للمشاهد ما يحمله معه.")],
 "documentation": [("نوثّق.", "في الميدان، كما يحدث."), ("نرتّب.", "كل مادة في مكانها."), ("نسمّي.", "المكان، والتاريخ، والرقم."), ("نحفظ.", "ثلاث نسخ، على وسيطين، وواحدة خارج المكتب.")],
 "photography": [("نركّز.", "التركيز يقول للعين أين تنظر أولاً. اسحب النقطة."), ("ننقل التركيز.", "تتغيّر القصة، والمكان نفسه."), ("نضبط الضوء.", "بلا زيادة ولا نقصان."), ("نسلّم.", "صورة جاهزة للنشر والطباعة.")],
 "graphic-design": [("نقيس.", "يبدأ الشعار بشبكة، لا بزخرفة."), ("نبني.", "شكل واحد، يُعرف من بعيد."), ("ننظّم.", "ألوان وخطوط وقواعد تجمعها."), ("نطبّق.", "العلامة نفسها، في كل مكان تظهر فيه.")],
 "social-media": [("نقرأ.", "نقرأ الاتجاهات، ونختار ما يناسبك منها."), ("نخطّط.", "شهر كامل على صفحة واحدة."), ("ننفّذ.", "تصوير، ومونتاج، وتصميم."), ("نكتب.", "كابشن لكل منشور."), ("تستلم.", "كل مادة جاهزة للنشر، وحساباتك بإدارتك.")],
 "consulting": [("نسأل.", "ما النتيجة التي تريد الوصول إليها؟"), ("نشخّص.", "نستبعد ما لا يخدمها."), ("نختار.", "طريق واحد، وفريق يناسبه."), ("نقدّم.", "عرض واحد، بسعر واحد، وجدول واضح.")],
},
"en": {
 "video-production": [("Write.", "One scene on paper, before the camera moves."), ("Draw.", "We draw the frame, so the crew knows what to shoot."), ("Shoot.", "We capture the scene with as much detail as it holds."), ("Grade.", "We give it its colour and its mood."), ("Deliver.", "A version for every screen.")],
 "cinematic-production": [("Place.", "We start with the place, and give it time."), ("Closer.", "We enter it with its people."), ("Peak.", "Here is the question the film was built on."), ("Silence.", "One long shot, no words."), ("End.", "And the viewer keeps something to carry.")],
 "documentation": [("Document.", "In the field, as it happens."), ("Order.", "Every piece in its place."), ("Name.", "The place, the date, the number."), ("Keep.", "Three copies, on two media, one outside the office.")],
 "photography": [("Focus.", "Focus tells the eye where to look first. Drag the dot."), ("Shift.", "The story changes. The place stays the same."), ("Light.", "No more than it needs, and no less."), ("Deliver.", "A photograph ready for web and print.")],
 "graphic-design": [("Measure.", "A mark starts with a grid, not with decoration."), ("Build.", "One shape, known from a distance."), ("Organise.", "Colours, type, and the rules that join them."), ("Apply.", "The same mark, everywhere it appears.")],
 "social-media": [("Read.", "We read the trends, and choose the ones that suit you."), ("Plan.", "A whole month on one page."), ("Make.", "Filming, editing and design."), ("Write.", "A caption for every post."), ("Yours.", "Every piece ready to publish, and your accounts in your hands.")],
 "consulting": [("Ask.", "What result do you want to reach?"), ("Diagnose.", "We rule out what doesn't serve it."), ("Choose.", "One road, and the right team for it."), ("Propose.", "One proposal, one price, a clear timeline.")],
}}
DEMO_UI = {
"ar": dict(steps="الخطوات", script="خارجي. نهار. مخيم على سفح جبل.", script2="رجلان يمشيان بين الخيام. الكاميرا خلفهما، على مستوى الكتف.", scene="المشهد 05", copies=["نسخة العمل", "نسخة احتياطية", "خارج المكتب"],
           type_="أ ب ج", days="خطة الشهر", caption="بصرى الشام من الأعلى. مدرّج من حجر أسود، ومدينة تكبر حوله.", ready="جاهز للنشر", kinds=["ريل", "صورة", "تصميم"], trend="الاتجاه", plan="خطة المشروع", lines=["الاحتياج", "الحل", "الفريق", "الجدول", "السعر"], next="الخدمة التالية"),
"en": dict(steps="Steps", script="EXT. DAY. A camp on a hillside.", script2="Two men walk between the tents. The camera follows at shoulder height.", scene="Scene 05", copies=["Working copy", "Backup", "Off site"],
           type_="Aa Bb", days="The month", caption="Bosra al-Sham from above. A theatre of black stone, and a town growing around it.", ready="Ready to publish", kinds=["Reel", "Photo", "Design"], trend="Trend", plan="Project plan", lines=["The need", "The solution", "The team", "The timeline", "The price"], next="Next service"),
}
MARK = '<path class="mk-a" d="M161.6 27.2 L177.8 55.5 L140.6 119.8 L215.1 119.8 L231.2 147.9 L92 147.9 Z"/><circle class="mk-o" cx="182.4" cy="98.5" r="16.3"/>'
W_ = "/assets/work/"

def svc_demo(slug, l):
    u = DEMO_UI[l]
    def im(p, cls="", lazy=False): return f'<img{f" class={chr(34)}{cls}{chr(34)}" if cls else ""} src="{p}" alt="" width="1600" height="900"{" loading=" + chr(34) + "lazy" + chr(34) if lazy else ""}>'
    def mark(cls): return f'<svg class="{cls}" viewBox="88 20 148 132" focusable="false">{MARK}</svg>'
    if slug == "video-production":
        g = W_ + "kanaf-idlib/05-camp.webp"
        return (f'<div class="dv fr"><div class="ly dv-s"><small>{u["scene"]}</small><b>{u["script"]}</b><p>{u["script2"]}</p></div>'
                f'<div class="ly">{im("/assets/services/frame-sketch.webp")}</div><div class="ly dv-r">{im("/assets/services/frame-flat.webp")}<i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i></div><div class="ly">{im(g)}</div>'
                f'<div class="ly dv-v"><span class="a169">{im(g)}</span><span class="a11">{im(g)}</span><span class="a916">{im(g)}</span></div>'
                f'<u data-at="0 2 4"></u><u data-at="1 3"></u></div>')
    if slug == "cinematic-production":
        S = ["kiswa-latakia/02-mountain", "kanaf-latakia/05-ruins", "kanaf-sweida/06-ruins", "kanaf-latakia/01-child", "kanaf-idlib/01-flare"]
        return ('<div class="dc"><div class="dc-f fr">' + "".join(f'<div class="ly">{im(W_ + s + ".webp")}</div>' for s in S) + '</div>'
                '<svg class="dc-a" viewBox="0 0 1000 170" focusable="false"><path class="dc-p" d="M20 150 C230 150 330 20 500 20 S790 150 980 118"/></svg></div>')
    if slug == "documentation":
        F = ["kanaf-busra/01-theatre", "kanaf-idlib/02-aerial", "kanaf-busra/02-ruins-bag", "kanaf-latakia/03-aerial", "kanaf-busra/05-bag", "kanaf-latakia/05-ruins", "kanaf-sweida/02-aerial", "kanaf-idlib/05-camp"]
        dates = {cv["slug"]: cv["date"] for p in PROJECTS for cv in p["coverages"]}; seen = {}
        def fig(k, f):
            d = f.split("/")[0]; seen[d] = seen.get(d, 0) + 1
            return f'<span class="dd-i">{im(W_ + f + "-t.webp")}<em class="ltr">{d.split("-", 1)[1]}_{dates[d]}_{seen[d]:02d}</em></span>'
        a = "".join(fig(k, f) for k, f in enumerate(F)); b = "".join(f'<span class="dd-i">{im(W_ + f + "-t.webp", lazy=True)}</span>' for f in F)
        return (f'<div class="dd"><div class="dd-set s0">{a}<b>{u["copies"][0]}</b><u data-at="3"></u><u class="p2" data-at="2"></u></div><div class="dd-set s1">{b}<b>{u["copies"][1]}</b><i></i></div><div class="dd-set s2">{b}<b>{u["copies"][2]}</b><i></i></div>'
                '<u class="p0" data-at="0"></u><u class="p1" data-at="1"></u></div>')
    if slug == "photography":
        g = W_ + "kanaf-busra/05-bag.webp"
        return f'<div class="dp"><div class="dp-f">{im(g, "bl")}{im(g, "sh")}<span class="dp-m"></span><u class="p0" data-at="0"></u><u class="p1" data-at="1"></u><u class="p2" data-at="2"></u><u class="p3" data-at="3"></u></div></div>'
    if slug == "graphic-design":
        grid = "".join(f'<path d="M{x} 0V180"/>' for x in range(80, 250, 17)) + "".join(f'<path d="M60 {y}H260"/>' for y in range(12, 180, 17))
        return (f'<div class="dg"><svg class="dg-m" viewBox="60 0 200 180" focusable="false"><g class="gr">{grid}</g><circle class="gl" cx="182.4" cy="98.5" r="26"/><circle class="gl" cx="182.4" cy="98.5" r="70"/>{MARK}<circle class="gp" data-at="0 1" cx="182.4" cy="98.5" r="16.3"/></svg>'
                f'<div class="dg-s"><span class="w1"></span><span class="w2" data-at="2"></span><span class="w3"></span><span class="w4"></span><b>{u["type_"]}</b></div>'
                f'<div class="dg-u"><span class="u1">{mark("mk")}</span><span class="u2">{mark("mk")}<i></i><i></i><i></i></span><span class="u3">{mark("mk")}</span><span class="u4"><svg class="mk" viewBox="88 20 148 132" focusable="false">{MARK}<circle class="gp" data-at="3" cx="182.4" cy="98.5" r="16.3"/></svg></span></div></div>')
    if slug == "social-media":
        kind = "0.1..2.|.0.2.1.|1..0..2|.2.1.0."
        cells = ""; n = 0
        for r, row in enumerate(kind.split("|")):
            for ch in row:
                n += 1; at = {9: ' data-at="1"', 13: ""}.get(n, "")
                cells += f'<span class="{"k" + ch if ch != "." else "e"}"{at}><em>{n}</em>{"<i></i>" if ch != "." else ""}</span>'
        leg = "".join(f'<span class="k{k}"><i></i>{x}</span>' for k, x in enumerate(u["kinds"]))
        return (f'<div class="ds"><div class="ds-c"><div class="ds-h"><b>{u["days"]}</b>{leg}</div><div class="ds-g">{cells}<svg class="ds-t" viewBox="0 0 700 240" preserveAspectRatio="none" focusable="false"><path d="M10 206 C80 196 120 214 180 176 S290 190 340 128 S430 150 480 74 S620 60 690 22"/></svg><u class="p0" data-at="0"></u></div></div>'
                f'<div class="ds-p"><div class="ds-i">{im(W_ + "kanaf-busra/01-theatre.webp")}<u data-at="2"></u><u class="p3" data-at="3"></u></div><p>{u["caption"]}</p><span class="ds-ok"><u data-at="4"></u>{u["ready"]}</span></div></div>')
    # consulting
    return (f'<div class="dk"><svg viewBox="0 0 640 400" focusable="false"><g class="no"><path d="M70 200 C170 200 170 60 270 60"/><path d="M270 60 C360 60 360 24 440 24 M270 60 C360 60 360 96 440 96"/><path d="M70 200 C170 200 170 340 270 340"/><path d="M270 340 C360 340 360 304 440 304 M270 340 C360 340 360 376 440 376"/><circle cx="270" cy="60" r="9"/><circle cx="270" cy="340" r="9"/><circle cx="440" cy="24" r="7"/><circle cx="440" cy="96" r="7"/><circle cx="440" cy="304" r="7"/><circle cx="440" cy="376" r="7"/></g>'
            '<path class="no2" d="M270 200 C360 200 360 160 440 160"/><circle class="no2" cx="440" cy="160" r="7"/><path class="w0" d="M70 200 H270"/><path class="w1" d="M270 200 C360 200 360 240 440 240"/><circle class="st" cx="70" cy="200" r="11"/><circle class="st" cx="270" cy="200" r="9"/><circle class="st" cx="440" cy="240" r="7"/>'
            '<circle class="gp" data-at="0" cx="70" cy="200" r="22"/><circle class="gp" data-at="1" cx="270" cy="200" r="17"/><circle class="gp" data-at="2" cx="440" cy="240" r="17"/></svg>'
            f'<div class="dk-p"><b>{u["plan"]}</b><ul>' + "".join(f"<li>{x}</li>" for x in u["lines"]) + '</ul><u data-at="3"></u></div></div>')

def next_block(l, href, title, line, img, c):
    head_, _, tail = title.rpartition(" "); dot = '<span class="nx-dot" aria-hidden="true"></span>'; title = f'{head_ + " " if head_ else ""}<span class="nw">{tail}{dot}</span>'      # the dot never drops to a line of its own
    return f'''<section class="nx on-ink" id="nx" aria-labelledby="nx-t">
  <img data-src="{img}" alt="" width="1600" height="900">
  <div class="wrap"><div><p>{line[0]}</p><h2 id="nx-t"><a href="{href}">{title}</a></h2>{f"<p>{line[1]}</p>" if line[1] else ""}</div>
  <a class="btn" href="{"/ar" if l == "ar" else ""}/quote.html">{c["b1h"]}</a></div>
 </section>'''

def service_page(i, l):
    sv = SVC[i]; f = sv[l]; t = SVC_TXT[l]; c = C[l]; ar = l == "ar"; pre = "/ar" if ar else ""; slug = sv["slug"]; steps = DEMO_TXT[l][slug]; u = DEMO_UI[l]
    en_path, ar_path = svc_path(sv, "en"), svc_path(sv, "ar")
    ld = [{"@context": "https://schema.org", "@type": "Service", "name": svc_name(i, l), "serviceType": svc_name(i, "en"),
           "description": f["desc"], "url": SITE + svc_path(sv, l), "areaServed": {"@type": "Country", "name": t["area"]},
           "provider": {"@type": "ProfessionalService", "name": C["en"]["name"], "alternateName": C["ar"]["name"], "url": SITE + "/",
                        "telephone": PHONE, "email": "info@askonltd.com", "sameAs": SOCIAL,
                        "address": {"@type": "PostalAddress", "addressLocality": "Damascus", "addressCountry": "SY"}}},
          svc_crumbs(l, [(t["home"], pre + "/"), (t["all"], pre + "/services.html"), (svc_name(i, l), svc_path(sv, l))])]
    inc = "".join(f'<li>{x}</li>' for x in f["inc"]); last = len(steps) - 1
    caps = "".join(f'<li><button type="button" aria-pressed="{"true" if k == last else "false"}"><b>{a}</b></button><p>{b}</p></li>' for k, (a, b) in enumerate(steps))
    projs = [p for s in sv["projects"] for p in PROJECTS if p["slug"] == s]
    work = ""
    if projs:
        cards = "".join(
            f'<a class="svp-proj" href="{pre}/projects/{p["slug"]}.html"><img src="{W_}{p["coverages"][0]["slug"]}/{p["coverages"][0]["stills"][0]}.webp" alt="" width="1600" height="900" loading="lazy">'
            f'<span class="svp-proj-t"><b>{p[l]["title"]}</b><small>{cov_count(len(p["coverages"]), l)} · {CLIENTS[p["client"]][l]}</small></span></a>' for p in projs)
        work = f'<section class="sx-w on-ink"><div class="wrap"><h2>{t["work"]}</h2><div class="svp-projs">{cards}</div></div></section>'
    j = (i + 1) % len(SVC); nx = SVC[j]
    return head(l, f["seo"], f["desc"], en_path, ar_path, jsonld=ld, og=None, og_alt=f["title"]).replace("</head>", f'<link rel="stylesheet" href="{ver("service.css")}">\n<script src="{ver("enter.js")}"></script>\n</head>', 1) + f'''<body class="page-svx">
<a class="skip" href="#main">{c["skip"]}</a>
{header(l, en_path, ar_path)}
<main id="main">
 <section class="sx on-ink" id="sx" data-svc="{slug}"><div class="pn"><div class="stg"><i class="sx-gl" aria-hidden="true"></i><div class="wrap">
  <div class="sx-t"><nav class="sx-cr" aria-label="{"مسار الصفحة" if ar else "Breadcrumb"}"><a href="{pre}/services.html#{slug}">{t["all"]}</a><span aria-hidden="true">/</span><span aria-current="page">{svc_name(i, l)}</span></nav>
   <h1>{f["title"]}</h1><p class="sx-in">{f["intro"]}</p><a class="btn" href="{pre}/quote.html">{t["start"]}</a></div>
  <div class="sx-d d-{slug}" data-k="{last}" data-n="{len(steps)}" aria-hidden="true">{svc_demo(slug, l)}<button type="button" class="sx-dot" tabindex="-1"><i></i></button></div>
  <ol class="sx-k" aria-label="{u["steps"]}">{caps}</ol>
 </div></div></div></section>
 <section class="sx-i"><div class="wrap"><h2>{t["inc"]}</h2><ul id="sx-i">{inc}</ul></div></section>
 {work}
 {next_block(l, f"{pre}/services.html#{nx['slug']}", svc_name(j, l), (u["next"], ""), CURVE_PHOTOS[nx["img"]], c)}
</main>
{footer(l)}
<script src="{ver("main.js")}" defer></script>
<script src="{ver("service.js")}" defer></script>
</body>
</html>
'''

def services_index(l):
    t = SVC_TXT[l]; c = C[l]; ar = l == "ar"; pre = "/ar" if ar else ""
    ld = [{"@context": "https://schema.org", "@type": "ItemList", "itemListElement": [
              {"@type": "ListItem", "position": k + 1, "name": svc_name(k, l), "url": SITE + svc_path(sv, l)} for k, sv in enumerate(SVC)]},
          svc_crumbs(l, [(t["home"], pre + "/"), (t["all"], pre + "/services.html")])]
    u = DEMO_UI[l]; scenes = ""
    for k, sv in enumerate(SVC):
        s = sv["slug"]; st = DEMO_TXT[l][s]; last = len(st) - 1
        caps = "".join(f'<li><button type="button" aria-pressed="{"true" if q == last else "false"}"><b>{a}</b></button><p>{b}</p></li>' for q, (a, b) in enumerate(st))
        scenes += f'''<article class="vs-s t{k % 3}" id="{s}"><div class="wrap">
   <div class="sx-t"><h2>{svc_name(k, l)}</h2><p class="sx-in">{c["makes"][k][1]}</p><div class="vs-b"><a class="btn" href="{pre}/quote.html">{t["start"]}</a><button type="button" class="vs-m" aria-expanded="false" aria-controls="i-{s}">{t["inc"]}</button></div></div>
   <div class="sx-d d-{s}" data-k="{last}" data-n="{len(st)}" aria-hidden="true">{svc_demo(s, l)}<button type="button" class="sx-dot" tabindex="-1"><i></i></button></div>
   <ol class="sx-k" aria-label="{u["steps"]}">{caps}</ol>
   <div class="vs-i" id="i-{s}" role="group" aria-label="{t["inc"]}: {svc_name(k, l)}"><div><h3>{svc_name(k, l)}</h3><p>{sv[l]["intro"]}</p></div><ul>{"".join(f"<li>{x}</li>" for x in sv[l]["inc"])}</ul><button type="button" class="vs-x">{t["close"]}</button></div>
  </div></article>'''
    nav = "".join(f'<a href="{svc_path(sv, l)}"{" class=on" if k == 0 else ""}><span>{svc_name(k, l)}</span></a>' for k, sv in enumerate(SVC))
    return head(l, t["all_t"], t["all_d"], "/services.html", "/ar/services.html", jsonld=ld).replace("</head>", f'<link rel="stylesheet" href="{ver("service.css")}">\n<script src="{ver("enter.js")}"></script>\n</head>', 1) + f'''<body class="page-svx">
<a class="skip" href="#main">{c["skip"]}</a>
{header(l, "/services.html", "/ar/services.html")}
<main id="main">
 <section class="vs on-ink" id="vs"><div class="pn"><div class="stg">
  <nav class="vs-n" aria-label="{t["all"]}"><h1>{t["all"]}</h1>{nav}</nav>
  {scenes}
  <i class="vs-rim" id="vs-rim" aria-hidden="true"></i><i class="vs-ball" id="vs-ball" aria-hidden="true"></i>
 </div></div></section>
 <section class="sx-e on-ink"><div class="wrap"><h2>{t["cta_h"]}</h2><p>{t["cta_p"]}</p><a class="btn" href="{pre}/quote.html">{c["b1h"]}</a></div></section>
</main>
{footer(l)}
<script src="{ver("main.js")}" defer></script>
<script src="{ver("service.js")}" defer></script>
</body>
</html>
'''

PRIV = {
"ar": dict(t="الخصوصية | آسكون كرييتف", d="ما الذي نجمعه عندما تراسلنا من الموقع، ولماذا، وكيف تطلب حذفه.", h="الخصوصية.", link="الخصوصية", note="ببيانات قليلة، ولغرض واحد: أن نردّ عليك.", upd="آخر تحديث: 27 كانون الأول 2026",
 s=[("ما نجمعه", "ما تكتبه أنت في نموذج التواصل أو نموذج المشروع فقط: الاسم، والبريد الإلكتروني أو الهاتف، والجهة إن ذكرتها، وتفاصيل مشروعك."),
    ("لماذا نجمعه", "لنردّ على سؤالك ونحضّر لك عرضاً. لا نبيعه، ولا نستخدمه في إعلانات."),
    ("كيف يصلنا", "تصل الرسالة إلى بريدنا عبر خدمة EmailJS. وتتحقّق خدمة Cloudflare Turnstile من أن المرسل إنسان، وقد تعالج لذلك بيانات تقنية مثل عنوان الإنترنت ونوع المتصفّح. لا تُحمَّل الخدمتان إلا عند الاقتراب من النموذج."),
    ("الموقع نفسه", "لا نستخدم أدوات إحصاء ولا إعلانات ولا ملفات تعريف ارتباط للتتبّع. يحفظ متصفّحك اختيارك إيقاف الحركة فقط، على جهازك. الموقع مستضاف على GitHub Pages، وقد تسجّل خوادمها عنوان الإنترنت لأسباب أمنية."),
    ("روابط خارجية", "عندما تفتح واتساب أو إنستغرام أو يوتيوب من موقعنا، تسري سياسة تلك المنصّة."),
    ("حقّك", "اكتب إلينا لتعرف ما لدينا من بياناتك، أو لنصحّحها، أو لنحذفها.")]),
"en": dict(t="Privacy | Askon Creative Agency", d="What we collect when you write to us from this site, why, and how to ask us to delete it.", h="Privacy.", link="Privacy", note="Little data, and one purpose: to reply to you.", upd="Last updated: 27 December 2026",
 s=[("What we collect", "Only what you write in the contact form or the project form: your name, your email or phone, your organisation if you mention it, and the details of your project."),
    ("Why", "To answer your question and prepare a proposal. We don't sell it, and we don't use it for advertising."),
    ("How it reaches us", "Your message reaches our inbox through EmailJS. Cloudflare Turnstile checks that the sender is a person, and may process technical data for that, such as your IP address and browser type. Neither service loads until you come near a form."),
    ("The site itself", "We use no analytics, no ads and no tracking cookies. Your browser only remembers, on your own device, if you chose to stop the motion. The site is hosted on GitHub Pages, whose servers may log IP addresses for security."),
    ("Links to other platforms", "When you open WhatsApp, Instagram or YouTube from our site, that platform's own policy applies."),
    ("Your right", "Write to us to know what we hold about you, to correct it, or to have it deleted.")]),
}
def privacy_page(l):
    c = C[l]; p = PRIV[l]
    body = "".join(f'<section><h2>{a}</h2><p>{b}</p></section>' for a, b in p["s"])
    return head(l, p["t"], p["d"], "/privacy.html", "/ar/privacy.html").replace("</head>", f'<link rel="stylesheet" href="{ver("service.css")}">\n</head>', 1) + f'''<body class="page-svx">
<a class="skip" href="#main">{c["skip"]}</a>
{header(l, "/privacy.html", "/ar/privacy.html")}
<main id="main" class="pv">
 <section class="pv-h on-ink"><div class="wrap"><h1>{p["h"]}</h1><p>{p["note"]}</p></div></section>
 <section class="pv-b"><div class="wrap">{body}<p class="pv-c"><a class="ltr" href="mailto:info@askonltd.com">info@askonltd.com</a></p><p class="pv-u">{p["upd"]}</p></div></section>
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
{header("en", "/", "/ar/")}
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
            + url("/services.html", "/ar/services.html") + url("/privacy.html", "/ar/privacy.html") + "".join(url(svc_path(sv, "en"), svc_path(sv, "ar")) for sv in SVC) + '</urlset>\n')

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
        write(d + "privacy.html", privacy_page(l))
        write(d + "services.html", services_index(l))
        for i, sv in enumerate(SVC):
            write(d + f"{sv['slug']}.html", service_page(i, l))
    write("404.html", notfound())
    write("sitemap.xml", sitemap())
    print("built: index, quote, projects, services (en + ar), 404, sitemap")
