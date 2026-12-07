<div dir="rtl">

# نادي الأمن السيبراني — جامعة حائل (CSC | UOH)

الموقع التعريفي الرسمي للنادي: **https://cscuoh.github.io**

موقع ثابت بسيط (HTML + CSS + JavaScript) بدون أي frameworks وبدون build step، يُنشر تلقائيًا على GitHub Pages عبر GitHub Actions عند كل push إلى الفرع `main`.

## هيكل المستودع

```
.
├── index.html                  # الصفحة الوحيدة للموقع (كل الأقسام)
├── css/style.css               # التصميم والألوان
├── js/main.js                  # يقرأ data/site.json ويعرض المحتوى + العدّاد + قائمة الجوال
├── data/site.json              # ← المحتوى القابل للتحديث (الأرقام، الفريق، الروابط)
├── assets/
│   ├── logo-square.png         # الشعار المربّع (يُستخدم كأيقونة favicon)
│   ├── logo-banner.png         # الشعار العريض (صورة المشاركة Open Graph)
│   ├── partners/               # شعارات الشركاء
│   ├── s-navy.png              # رمز S بالكحلي (الهيدر)
│   └── s-white.png             # رمز S بالأبيض (الواجهة)
├── .well-known/security.txt    # جهة الإبلاغ عن الثغرات
├── robots.txt / sitemap.xml    # لمحركات البحث
└── .github/workflows/pages.yml # النشر التلقائي على GitHub Pages
```

## كيف أحدّث المحتوى؟

كل المحتوى المتغيّر موجود في ملف واحد: **`data/site.json`** — لا تحتاج تلمس التصميم أو الكود.

1. افتح الملف `data/site.json` على GitHub واضغط أيقونة القلم ✏️.
2. عدّل القيمة المطلوبة (أمثلة بالأسفل).
3. اضغط **Commit changes** — الموقع يتحدّث تلقائيًا خلال دقيقة أو دقيقتين.

### تحديث الأرقام

```json
"stats": {
  "members": 194,
  "teams": 5
}
```

الرقم `members` يظهر في قسم الأرقام، وفي نافذة الـ terminal، وفي نبذة "من نحن". والرقم `teams` يظهر في قسم الأرقام وفي نبذة "من نحن".

### تحديث الفريق القيادي

كل وحدة لها `en` (الاسم الإنجليزي) و`ar` (الاسم العربي) وقائمة `members`:

```json
{
  "id": "media",
  "en": "CyberMedia",
  "ar": "فريق الإعلام",
  "members": [
    { "name": "ناصر الشمري", "role": "قائد الإعلام" }
  ]
}
```

- لإضافة عضو: أضف سطر `{ "name": "...", "role": "..." }` داخل `members` (وانتبه للفاصلة بين العناصر).
- قيم `id` المتاحة للألوان: `core`، `media`، `events`، `projects`.
- لتغيير السنة: عدّل `"teamYear": "2026/2027"`.

### تحديث الشراكات

كل شراكة عنصر داخل `partners`:

```json
{
  "name": "INE Security",
  "logo": "assets/partners/ine.png",
  "type": "شريك تدريبي",
  "description": "...",
  "offer": {
    "title": "عرض حصري لطلاب جامعة حائل",
    "items": ["12 شهرًا من INE Professional Access", "..."],
    "price": "$350",
    "priceLabel": "سعر خاص للطلاب",
    "url": "https://...",
    "cta": "استفد من العرض",
    "expires": "2027-06-30"
  }
}
```

- ارفع الشعار إلى مجلد `assets/partners/` (الصور الخارجية ممنوعة بسياسة CSP).
- `url`: رابط العرض، ويُضاف له تلقائيًا `rel="sponsored"`. لو تركته فاضي يظهر زر "تواصل معنا للاستفادة" ويودّي لـ Discord.
- `expires`: تاريخ انتهاء العرض بصيغة `YYYY-MM-DD`. بعده يختفي صندوق العرض تلقائيًا وتبقى الشراكة ظاهرة. اتركه فاضي لو ما له نهاية.
- لو الشراكة ما فيها عرض، احذف `offer` كاملًا.

### تحديث روابط الحسابات

```json
"social": [
  { "name": "Discord", "url": "https://discord.gg/...", "icon": "discord" }
]
```

قيم `icon` المتاحة: `discord`، `x`، `instagram`، `linkedin`، `telegram`، `youtube`، `tiktok` (أيقونات Bootstrap Icons بترخيص MIT، موجودة داخل `index.html`). لو حطيت قيمة غير موجودة يظهر الاسم كنص بدل الأيقونة.

ورابط Discord لأزرار "انضم إلينا" موجود في `links.discord`، والبريد في `links.email`.
الروابط لازم تبدأ بـ `https://` وإلا يتم تجاهلها لأسباب أمنية.

> ⚠️ تأكد أن الملف JSON صحيح (الفواصل وعلامات التنصيص). خطوة النشر تتحقق منه تلقائيًا، ولو فيه خطأ يفشل النشر ويبقى الموقع على النسخة السابقة.

## التشغيل محليًا

لازم تشغيل خادم محلي (لأن الصفحة تقرأ ملف JSON):

```bash
python3 -m http.server 8000
```

ثم افتح http://localhost:8000

## الأمان

- لا توجد أي مفاتيح أو أسرار في الكود، ولا سكربتات خارجية (فقط خطوط Google Fonts).
- سياسة Content-Security-Policy تسمح فقط بالمصادر المستخدمة.
- المحتوى من JSON يُعرض عبر `textContent` فقط (بدون `innerHTML`).
- جميع الروابط الخارجية فيها `rel="noopener noreferrer"`.
- للإبلاغ عن ثغرة: راجع [`.well-known/security.txt`](.well-known/security.txt).

---

جميع الحقوق محفوظة © نادي الأمن السيبراني - جامعة حائل

</div>
