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
 d="A creative agency in Damascus. Commercials, documentaries and photography, from the first idea to the final frame.",
 h1a="Keep on", h1b="asking", tl="Intro",
 lead="A creative agency in Damascus.<br>We make commercials, films and photographs, from the first idea to the final frame.",
 b1="New project", b2="Work", rec="REC",
 mc="Why we ask", mh="The question comes before the camera.",
 mp="Every piece of work we make starts with a question: why should it be seen? By whom? And what stays with people once it ends?",
 mk="The first answer is easy.<br>We look for the one after it.",
 wh="Selected work", sh="What we make",
 makes=["Creative ideas and strategy","Commercials and brand films","Documentaries","Photography","Post-production: edit, colour, sound, motion"],
 common="We write, shoot and finish every piece ourselves.",
 pr="How we work",
 steps=[("Ask.","To understand what the brief leaves out."),("Write.","The idea first, on paper, before any kit."),("Shoot.","With our own crew and cameras, wherever the story is."),("Finish.","Edit, colour and sound, down to the final frame.")],
 ah="From Damascus.",
 ap1="Askon Creative is a creative agency in Damascus. One team writes, shoots and finishes every piece, so the idea never gets lost between hands.",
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
 d="وكالة إبداعية في دمشق. إعلانات، أفلام وثائقية، وتصوير فوتوغرافي، من الفكرة حتى الإطار الأخير.",
 h1a="خليك عم", h1b="تسأل", tl="المقدمة",
 lead="وكالة إبداعية في دمشق.<br>نصنع الإعلانات والأفلام والصور، من الفكرة حتى الإطار الأخير.",
 b1="مشروع جديد", b2="الأعمال", rec="REC",
 mc="لماذا نسأل", mh="السؤال قبل الكاميرا.",
 mp="كل عمل نصنعه سبقه سؤال: لماذا يجب أن يُرى؟ لمن؟ وماذا يبقى منه بعد أن ينتهي؟",
 mk="الجواب الأول سهل.<br>نحن نبحث عمّا بعده.",
 wh="أعمال مختارة", sh="ما نصنعه",
 makes=["الفكرة والاستراتيجية الإبداعية","الإعلانات وأفلام العلامات","الأفلام الوثائقية","التصوير الفوتوغرافي","ما بعد الإنتاج: مونتاج، تلوين، صوت، موشن"],
 common="نكتب ونصوّر ونُنهي كل عمل بأنفسنا.",
 pr="الطريقة",
 steps=[("نسأل.","حتى نفهم ما لا يقوله الطلب."),("نكتب.","الفكرة أولاً، على الورق، قبل أي معدات."),("نصوّر.","بفريقنا وكاميراتنا، حيث تكون القصة."),("نُنهي.","مونتاج وتلوين وصوت، حتى الإطار الأخير.")],
 ah="من دمشق.",
 ap1="آسكون كرييتف وكالة إبداعية في دمشق. فريق واحد يكتب ويصوّر ويُنهي كل عمل بنفسه، فلا تضيع الفكرة بين الأيدي.",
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
    makes = "".join(f'<li><span class="n">{i:02d}</span><span>{t}</span></li>' for i, t in enumerate(c["makes"], 1))
    steps = "".join(f'<li class="clip g{g}"><span class="n">{i}</span><h3>{a}</h3><p>{b}</p></li>'
                    for i, ((a, b), g) in enumerate(zip(c["steps"], (3, 4, 5, 3)), 1))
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
</div></section>
<section id="services" data-clip="{c["sh"]}" class="on-ink"><div class="wrap">
 <div class="head"><h2>{c["sh"]}</h2></div>
 <ol class="makes">{makes}</ol>
 <p class="common"><span class="dot"></span>{c["common"]}</p>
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

def quote(l):
    c = C[l]
    opts = "".join(f'<label class="opt"><input type="checkbox" name="svc" value="{s}"><span>{s}</span></label>' for s in c["svcs"])
    return head(l, c["qt"], c["qd"], "/quote.html", "/ar/quote.html") + f'''<body>
<a class="skip" href="#main">{c["skip"]}</a>
{header(l, "/quote.html", "/ar/quote.html", bool(WORK))}
<main id="main"><section class="quote-page"><div class="wrap">
 <h1>{c["qh"]}</h1><p>{c["qp"]}</p>
 <form id="quote-form" class="on-paper" novalidate>
  <div class="hp" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
  <fieldset class="step"><legend>{c["s1"]}</legend><div class="opts">{opts}</div>
   <input type="hidden" id="selected-services" name="selected_services"><input type="hidden" id="project-type" name="project_type"></fieldset>
  <div class="step"><h2 class="h3x">{c["s2"]}</h2>
   <div class="row2"><div><label for="ed">{c["date"]}</label><input id="ed" type="date" name="event_date"></div>
   <div><label for="lc">{c["loc"]}</label><input id="lc" type="text" name="location" required></div></div>
   <div><label for="pd">{c["desc"]}</label><textarea id="pd" name="project_description" required></textarea></div></div>
  <div class="step"><h2 class="h3x">{c["s3"]}</h2>
   <div class="row2"><div><label for="fn">{c["fn"]}</label><input id="fn" type="text" name="full_name" autocomplete="name" required></div>
   <div><label for="co">{c["co"]}</label><input id="co" type="text" name="company_name" autocomplete="organization"></div></div>
   <div class="row2"><div><label for="em">{c["em"]}</label><input id="em" type="email" name="email" autocomplete="email" required></div>
   <div><label for="ph">{c["ph2"]}</label><input id="ph" type="tel" name="phone" autocomplete="tel" required></div></div></div>
  {TS}
  <button class="btn" type="submit">{c["qs"]}</button>
  <p class="status" role="status" aria-live="polite"></p>
 </form>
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
