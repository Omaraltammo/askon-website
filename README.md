# موقع آسكون كرييتف

موقع ثابت لـ GitHub Pages. الإنكليزي على `/` والعربي على `/ar/`.

## الرفع
1. احذف كل الملفات القديمة من المستودع (بما فيها `rtl.css` و`lottie.json` و`Codex.html` و`CNAME.txt`).
2. ارفع **محتويات** هذا المجلد كلها إلى جذر المستودع (بما فيها الملفات المخفية `.nojekyll`).
3. Settings > Pages > Deploy from a branch > `main` / root، والدومين `askonltd.com`، وفعّل Enforce HTTPS.

## الملفات
| الملف | الدور |
|---|---|
| `build.py` | كل النصوص (عربي وإنكليزي) + يولّد الصفحات والـ sitemap و404 |
| `main.js` | لكل الصفحات: القائمة، النماذج، خط الأقسام أسفل الشاشة، الخلفية |
| `home.js` / `home.css` | مشاهد الصفحة الأولى فقط |
| `style.css` | التصميم، الألوان متغيّرات أعلى الملف |
| `fonts/` | الخطوط المستضافة محلياً ورخصها |
| `assets/` | الشعار (حبر ومعكوس)، الرمز، favicon، og-image، apple-touch-icon |

بعد أي تعديل نصي: `python3 build.py` ثم ارفع الملفات المتغيّرة. **لا تعدّل ملفات HTML يدوياً** لأن build.py يستبدلها.

## إضافة الفيديوهات
في أعلى `build.py`:
- لقطات المقدمة: `assets/home/hero-1..4.mp4` (لقطة واحدة بلا صوت) ومعها `.webp` أول إطار و`-t.webp` مصغّرة، وأسماء الأماكن في `SHOTS`.
- قسم المشاريع في الصفحة الأولى يُبنى تلقائياً من `PROJECTS`، وصورة كل تغطية في `assets/home/<اسم التغطية>.webp` (1280×720).

## أمان (مهم)
- فعّل 2FA على GitHub والريجستري وCloudflare، وDNSSEC، وCAA لـ letsencrypt.org.
- GitHub Pages لا يرسل HTTP headers: ضع الدومين خلف Cloudflare (proxy، SSL Full strict، HSTS) وأضف Transform Rule: `X-Content-Type-Options: nosniff` و`X-Frame-Options: DENY` و`Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- مفاتيح EmailJS علنية بطبيعتها: قيّد الدومين `askonltd.com` وحدّد حداً شهرياً من لوحة EmailJS.
- Turnstile: قيّده على `askonltd.com`. التحقق حالياً في المتصفح فقط؛ للحماية الحقيقية من السبام نحتاج Cloudflare Worker يتحقق من التوكن.
- الخطوط (Archivo وIBM Plex Sans Arabic) مستضافة في `fonts/` مع رخصها، ولا يُطلب أي خط من Google.
- سكربت EmailJS وTurnstile لا يُحمّلان إلا عند الاقتراب من نموذج (في `main.js`).
- `_config.yml` يستثني `README.md` و`build.py` من الموقع المنشور.
- سكربت EmailJS محفوظ في `vendor/` بنسخة ثابتة (4.4.1)، ولا يُحمّل من أي موقع خارجي.
- قالب EmailJS `template_6akujta` يستلم الآن `selected_services` و`project_type` (نفس القيمة) و`event_date` و`location` و`project_description` و`full_name` و`company_name` و`email` و`phone`.

## ما زال ناقصاً
- خط Overcame: الملف غير موجود وهو نسخة Demo، فأزلته من CSS (العناوين بخط Archivo). عند شراء الترخيص: ضع `fonts/overcame.woff2` وفعّل السطر المعلّق أعلى `style.css`.
- صفحة سياسة خصوصية (النماذج تمر عبر EmailJS وTurnstile).
- جرّب الموقع من داخل سوريا: قد تُحجب أو تبطؤ بعض الخدمات الخارجية (الخطوط، jsDelivr، EmailJS، Turnstile).

## المشاريع (شاشة الكاميرا وغرفة المونتاج)
الترتيب بثلاث مستويات: **الجهة ← المشروع ← التغطية**. المشروع بتغطية واحدة يظهر كبطاقة عادية، وبأكثر من تغطية يظهر كبطاقة مجلد.

لإضافة شغل جديد في `build.py`:
1. الجهة: أضفها إلى `CLIENTS` إن لم تكن موجودة.
2. المشروع: أضفه إلى `PROJECTS` مع تغطياته (المكان، المنطقة، التاريخ، الملاحظة، بالعربي والإنكليزي).
3. لكل تغطية مجلد في `assets/work/<اسم-التغطية>/`: كل لقطة بملفين `اسم.webp` (1600×900) و`اسم-t.webp` (320×180)، ومقطع قصير صامت `loop.mp4` (5 إلى 8 ثوانٍ).
4. شغّل `python3 build.py` وارفع الملفات المتغيّرة مع مجلدات اللقطات.

الترتيب تلقائي: الأحدث أولاً حسب تاريخ آخر تغطية. عدد البطاقات على الشاشة 8، والفارغ منها يظهر «قريباً» (`SLOTS`).
أو أرسل الفيديوهات لـ Claude وهو يجهّز كل شيء.
