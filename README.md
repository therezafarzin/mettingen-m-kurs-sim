# شبیه‌ساز آزمون ورودی Studienkolleg Mettingen (M-Kurs)

سایت کاملاً استاتیک است (بدون سرور و بدون وابستگی خارجی؛ بدون CDN). پاسخ‌ها فقط در `localStorage` مرورگر خودت ذخیره می‌شوند.

> ⚠️ **این پروژه غیررسمی است.** ساختار، زمان و امتیازدهی رسمی آزمون Mettingen از منبع قابل‌دسترس تأیید نشد. جزئیات: `docs/SOURCES.md`. فایل‌های صوتی **صدای مصنوعی (macOS TTS، Anna)** هستند و صوت رسمی آزمون نیستند.

## محتوا
| آزمون | موضوع | منبع |
|---|---|---|
| ۱ | Klimawandel | بازسازی از نمونهٔ ارائه‌شده (بخش شنیداری تألیفی) |
| ۲ | Landnutzung و Konflikte | بازسازی + تکمیل (نمودار تا حدی با داده‌های Our World in Data) |
| ۳ | Wissenschaft und Forschung | تألیفی، دادهٔ فرضی |
| ۴ | Bildung und Digitalisierung | تألیفی، دادهٔ فرضی |
| ۵ | Umwelt und Landwirtschaft | تألیفی، دادهٔ فرضی |

هر آزمون: ۱۰ سؤال Grafik (درست/غلط)، ۱۰ سؤال Relativpronomen، یک C-Test با ۴۰ جای خالی، ۱۰ سؤال Hörverstehen = ۳۱ آیتم، ۱۰۰ امتیاز خام (فرض پروژه، نه قانون رسمی).

## اجرای محلی روی macOS
```bash
cd مسیر/mettingen-sim
open index.html                 # ساده‌ترین راه (file://)
# یا با سرور محلی (توصیه‌شده برای صوت در Safari؛ Range-request را پشتیبانی می‌کند):
python3 tools/serve.py          # سپس http://localhost:8000
```
نکته: `python3 -m http.server` از HTTP Range پشتیبانی نمی‌کند و ممکن است Safari صوت را پخش نکند؛ به‌جایش از `tools/serve.py` استفاده کن.

## حالت‌ها
- **Prüfungsmodus**: تایمر (پیش‌فرض ۹۰ دقیقه، قابل تغییر ۵–۲۴۰)، بدون پاسخ، ارسال خودکار پس از پایان زمان.
- **Trainingsmodus**: بدون محدودیت زمان، دکمهٔ «Prüfen» برای دیدن پاسخ و توضیح.
- پس از ارسال: نتیجهٔ هر بخش، جدول مرور همهٔ پاسخ‌ها، و «Wiederholungsmodus» برای سؤال‌های غلط/بی‌پاسخ یا یک بخش.
- ذخیرهٔ خودکار پیشرفت (موقعیت، پاسخ‌ها، پرچم‌ها، زمان پایان) پس از Refresh. اگر مرورگر ذخیره‌سازی را مسدود کند (مثلاً حالت خصوصی)، هشدار نمایش داده می‌شود.
- محدودیت تعداد پخش صوت: در فایل آزمون `audio:{maxPlays:N}` (۰ = نامحدود).

## فایل‌های صوتی
- `audio/exam01.m4a … exam05.m4a` (AAC، ۲۲٫۰۵ kHz، مونو، ~۶۴ kbps). متن‌ها: `audio/scripts/`.
- نسخهٔ اصلی (قبل از افزودن ۰٫۵ ثانیه سکوت ابتدا، ۱٫۲ ثانیه انتها و کاهش ۱٫۵ dB برای جلوگیری از clipping) در `audio/original-backup/` نگهداری می‌شود. `CHECKSUMS.sha256` هر دو را ثبت کرده است.
- بازتولید (فقط macOS): `./gen_audio.sh --voices` برای دیدن نام صداها، سپس `VOICE="Anna (Premium)" RATE=140 ./gen_audio.sh`. اسکریپت پیش از رونویسی، نسخهٔ قبلی را در `audio/original-backup/` پشتیبان می‌گیرد. ⚠️ این اسکریپت در محیط تست من (Linux) اجرا نشده، فقط `bash -n`.
- اگر فایل صوتی نباشد یا مرورگر کدک را نشناسد، پیام «⚠ Audiodatei fehlt …» نمایش داده می‌شود.

## انتشار روی GitHub Pages
```bash
./publish.sh            # فقط بررسی (Trockenlauf) – هیچ چیزی commit/push نمی‌شود
./publish.sh --push     # بعد از بررسی و تایپ دقیق «JA» commit و push می‌کند
```
بررسی‌ها: وجود git، فایل‌های لازم، تست‌ها، اسکن توکن/رمز، برنچ (`main`)، Remote، دسترس‌پذیری Remote، عقب‌بودن از Remote، وضعیت تغییرات. با هر مشکل متوقف می‌شود و `--force` هرگز استفاده نمی‌شود. Workflow (`.github/workflows/pages.yml`) تست‌های Node را اجرا می‌کند و فقط `index.html`، `exams/` و پنج فایل m4a را منتشر می‌کند.
تنظیم دستی در صورت نیاز: Repo ▸ Settings ▸ Pages ▸ Source = **GitHub Actions**.

## تست‌ها
```bash
node tests/validate.js   # ساختار، ۳۱ آیتم، ۱۰۰ امتیاز، ۴۰ جای خالی، قاعدهٔ C-Test، وجود صوت/اسکریپت
node tests/scoring.js    # نمره‌دهی (کامل=۱۰۰، خالی=۰، امتیاز جزئی)
node tests/e2e.js        # مرورگر (Playwright+Chromium): npm i playwright && npx playwright install chromium
```
گزارش اجراهای واقعی: `VERIFICATION_REPORT.md`. مشکلات باز: `KNOWN_ISSUES.md`. تغییرات: `CHANGELOG.md`.

## ساختار پوشه
`index.html` (موتور) · `exams/` (دادهٔ آزمون‌ها) · `audio/` · `tools/ctest.js` (مولد C-Test) · `tools/serve.py` · `tests/` · `docs/SOURCES.md` · `reference/` (بانک سؤال قدیمی) · `publish.sh` · `gen_audio.sh`
