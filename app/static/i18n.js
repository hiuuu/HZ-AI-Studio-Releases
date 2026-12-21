(function () {
"use strict";
var STORAGE_KEY = "hz_lang";
var DEFAULT_LANG = "en";
var DICT = {
en: {
"app.title": "H.Z. AI Studio",
"topbar.user": "\uD83D\uDC64 User: connecting...",
"topbar.credit": "\uD83D\uDCB0 Credit: -- / --",
"topbar.update": "\u2601\uFE0F Check Updates",
"topbar.proxy": "\uD83C\uDF10 Proxy",
"topbar.proxy_ph": "http://127.0.0.1:7890 or socks5://127.0.0.1:10808",
"topbar.proxy_title": "Local HTTP or SOCKS5 proxy (empty = direct connection)",
"topbar.about": "\u2139\uFE0F About",
"topbar.license": "\uD83D\uDCDC Apache 2.0",
"topbar.donate": "\uD83D\uDC9B Donate",
"lang.toggle_title": "Switch language (EN / FA)",
"tab.workflow": "\u26A1 Cloud Render",
"tab.promptforge": "\u2728 Prompt Engineering",
"tab.analyzer": "\uD83D\uDD0E Smart Analyzer",
"tab.upscale": "\uD83E\uDDF0 Offline Tools",
"tab.videoedit": "\uD83C\uDFAC Video Editor",
"offline.title": "\uD83E\uDDF0 Offline Tools",
"offline.upscale": "Upscale & Denoise",
"offline.rife": "Frame Rate & Slow-Mo",
"offline.vtool": "Trim & Frame Extract",
"offline.tts": "Voice Studio (Chatterbox)",
"offline.tts_sub": "Persian + 23 languages \u00B7 CPU-only",
"offline.whisper": "Auto Subtitles",
"offline.cleaner": "Metadata & Watermark Cleaner",
"offline.folder": "\uD83D\uDCC2 Output Folder",
"wf.list": "\u26A1 Workflows",
"wf.loading": "Loading...",
"wf.folder_shot": "\uD83D\uDCC2 Shot Folder",
"wf.refresh": "\uD83D\uDD04 Refresh",
"wf.no_workflow": "No workflow selected",
"wf.project": "Project",
"wf.project_ph": "Project (optional)",
"wf.episode": "Episode",
"wf.clip": "Clip",
"wf.shot": "Shot",
"wf.next_shot": "Next shot",
"wf.open_shot_folder": "Open shot folder",
"wf.refresh_folders": "Refresh folder list",
"wf.path_title": "Shot folder path",
"wf.settings_run": "1. Settings & Run",
"wf.render_btn": "\uD83D\uDE80 Start Cloud Render",
"wf.ready": "Ready to run",
"wf.output": "\uD83C\uDFAC Render Output",
"wf.open_shot_folder_full": "\uD83D\uDCC2 Open Shot Folder",
"wf.output_placeholder": "After rendering, the video/image output appears here and the Meta file is saved in the shot folder.",
"wf.meta_summary": "\uD83D\uDCC4 Show Meta JSON details",
"pf.generate": "\uD83D\uDD0D Analyze & Build Prompt",
"pf.reset": "\uD83D\uDD04 Reset & Start Over",
"btn.run": "Run",
"btn.stop": "\u23F9\uFE0F Stop",
"btn.save": "Save",
"btn.copy": "Copy",
"btn.clear": "Clear",
"btn.reset": "Reset",
"btn.close": "Close \u2715",
"btn.later": "Later",
"btn.retry": "\uD83D\uDD04 Retry",
"status.copied": "\u2705 Copied",
"status.auth_check": "\uD83D\uDD10 Checking account permissions and loading tabs...",
"status.auth_net_title": "\uD83C\uDF10 Could not connect to the server",
"status.auth_net_hint": "\uD83D\uDCA1 Leave this empty if you use a system VPN.",
"status.auth_net_save": "\uD83D\uDD04 Save proxy & reconnect",
"status.tech_details": "Technical details (for support)",
"upd.title": "\u2601\uFE0F Software Update",
"upd.changes": "Changes in this version:",
"upd.update_now": "\u2B06\uFE0F Update Now",
"upd.preparing": "Preparing...",
"upd.done": "\u2705 Update completed",
"upd.files_toggle": "\u25B8 Updated files list",
"upd.restart": "\uD83D\uDD01 To apply backend changes, close the run_studio.bat window and run it again.",
"upd.reload": "\uD83D\uDD04 Reload page",
"about.title": "\u2139\uFE0F About",
"about.author": "Author",
"about.email": "Email (Contact)",
"about.license": "License",
"about.repo": "GitHub Repository",
"about.copyright": "Copyright",
"about.arch": "Architecture & Platform",
"about.version": "Version",
"about.copy_email": "Copy",
"about.arch_value": "AI Production Studio (FastAPI + Local Offline Engines + Cloud Render Gateway)",
"license.summary": "Freedom to use, modify and distribute commercially/non-commercially while keeping copyright and license notices, with no warranty / AS-IS.",
"license.copy": "\uD83D\uDCCB Copy license text",
"donate.title": "\uD83D\uDC9B Donate",
"donate.summary": "If this tool helped you, you can support its development. All addresses and QR codes are generated fully offline.",
"donate.note": "\u26A0\uFE0F When sending, make sure the selected network (TRC-20 or ERC-20) matches the card exactly.",
"donate.copy_trc": "\uD83D\uDCCB Copy TRC-20 address",
"donate.copy_erc": "\uD83D\uDCCB Copy ERC-20 address"
},
fa: {
"app.title": "H.Z. AI Studio",
"topbar.user": "\uD83D\uDC64 کاربر: در حال اتصال...",
"topbar.credit": "\uD83D\uDCB0 مصرف امروز: -- / --",
"topbar.update": "\u2601\uFE0F بررسی آپدیت",
"topbar.proxy": "\uD83C\uDF10 پروکسی",
"topbar.proxy_ph": "http://127.0.0.1:7890 یا socks5://127.0.0.1:10808",
"topbar.proxy_title": "پروکسی محلی HTTP یا SOCKS5 (خالی = اتصال مستقیم)",
"topbar.about": "\u2139\uFE0F درباره",
"topbar.license": "\uD83D\uDCDC Apache 2.0",
"topbar.donate": "\uD83D\uDC9B حمایت",
"lang.toggle_title": "تغییر زبان (EN / FA)",
"tab.workflow": "\u26A1 موتور رندر ابری",
"tab.promptforge": "\u2728 مهندسی پرامپت",
"tab.analyzer": "\uD83D\uDD0E تحلیل‌گر هوشمند",
"tab.upscale": "\uD83E\uDDF0 ابزارهای آفلاین",
"tab.videoedit": "\uD83C\uDFAC ادیتور ویدیو",
"offline.title": "\uD83E\uDDF0 ابزارهای آفلاین",
"offline.upscale": "آپاسکیل و حذف نویز",
"offline.rife": "فریم ریت و اسلوموشن",
"offline.vtool": "برش و استخراج فریم",
"offline.tts": "استودیو صدا (Chatterbox)",
"offline.tts_sub": "فارسی + ۲۳ زبان \u00B7 CPU-only",
"offline.whisper": "زیرنویس خودکار",
"offline.cleaner": "پاکساز متادیتا و واترمارک",
"offline.folder": "\uD83D\uDCC2 پوشه خروجی‌ها",
"wf.list": "\u26A1 لیست ورک‌فلوها",
"wf.loading": "در حال دریافت...",
"wf.folder_shot": "\uD83D\uDCC2 پوشه شات",
"wf.refresh": "\uD83D\uDD04 بروزرسانی",
"wf.no_workflow": "ورک‌فلویی انتخاب نشده",
"wf.project": "پروژه",
"wf.project_ph": "پروژه (اختیاری)",
"wf.episode": "اپیزود",
"wf.clip": "کلیپ",
"wf.shot": "شات",
"wf.next_shot": "شات بعدی",
"wf.open_shot_folder": "باز کردن پوشه شات",
"wf.refresh_folders": "بروزرسانی لیست پوشه‌ها",
"wf.path_title": "مسیر پوشه شات",
"wf.settings_run": "۱. تنظیمات و اجرا",
"wf.render_btn": "\uD83D\uDE80 شروع رندر ابری",
"wf.ready": "آماده برای اجرا",
"wf.output": "\uD83C\uDFAC خروجی رندر",
"wf.open_shot_folder_full": "\uD83D\uDCC2 باز کردن پوشه شات",
"wf.output_placeholder": "پس از اتمام رندر، خروجی ویدیو/تصویر اینجا نمایش داده می‌شود و فایل Meta در پوشه شات ذخیره می‌گردد.",
"wf.meta_summary": "\uD83D\uDCC4 نمایش جزئیات فایل Meta (JSON)",
"pf.generate": "\uD83D\uDD0D ارزیابی و ساخت پرامپت",
"pf.reset": "\uD83D\uDD04 ریست و شروع مجدد",
"btn.run": "اجرا",
"btn.stop": "\u23F9\uFE0F توقف",
"btn.save": "ذخیره",
"btn.copy": "کپی",
"btn.clear": "پاک کردن",
"btn.reset": "ریست",
"btn.close": "بستن \u2715",
"btn.later": "بعداً",
"btn.retry": "\uD83D\uDD04 تلاش مجدد",
"status.copied": "\u2705 کپی شد",
"status.auth_check": "\uD83D\uDD10 در حال بررسی مجوزهای حساب کاربری و بارگذاری تب‌ها...",
"status.auth_net_title": "\uD83C\uDF10 ارتباط با سرور برقرار نشد",
"status.auth_net_hint": "\uD83D\uDCA1 برای VPN سیستمی این کادر را خالی بگذارید.",
"status.auth_net_save": "\uD83D\uDD04 ذخیره پروکسی و اتصال مجدد",
"status.tech_details": "جزئیات فنی (برای پشتیبانی)",
"upd.title": "\u2601\uFE0F به‌روزرسانی نرم‌افزار",
"upd.changes": "تغییرات این نسخه:",
"upd.update_now": "\u2B06\uFE0F همین حالا آپدیت کن",
"upd.preparing": "در حال آماده‌سازی...",
"upd.done": "\u2705 آپدیت انجام شد",
"upd.files_toggle": "\u25B8 فهرست فایل‌های به‌روزرسانی‌شده",
"upd.restart": "\uD83D\uDD01 برای اعمال تغییرات بک‌اند، پنجره run_studio.bat را ببندید و دوباره اجرا کنید.",
"upd.reload": "\uD83D\uDD04 بارگذاری مجدد صفحه",
"about.title": "\u2139\uFE0F درباره نرم‌افزار",
"about.author": "توسعه‌دهنده (Author)",
"about.email": "ایمیل (Contact)",
"about.license": "لایسنس (License)",
"about.repo": "مخزن گیت‌هاب (Repository)",
"about.copyright": "کپی‌رایت (Copyright)",
"about.arch": "معماری و پلتفرم",
"about.version": "نسخه",
"about.copy_email": "کپی",
"about.arch_value": "AI Production Studio (FastAPI + Local Offline Engines + Cloud Render Gateway)",
"license.summary": "آزادی استفاده، تغییر و توزیع تجاری/غیرتجاری با حفظ اعلان کپی‌رایت و لایسنس، بدون ضمانت / AS-IS.",
"license.copy": "\uD83D\uDCCB کپی متن لایسنس",
"donate.title": "\uD83D\uDC9B حمایت مالی",
"donate.summary": "اگر این ابزار برای شما مفید بود، می‌توانید از توسعه آن حمایت کنید. آدرس‌ها و QR Codeها کاملاً آفلاین تولید شده‌اند.",
"donate.note": "\u26A0\uFE0F لطفاً هنگام انتقال، شبکه انتخابی (TRC-20 یا ERC-20) را دقیقاً مطابق کارت مربوطه انتخاب کنید.",
"donate.copy_trc": "\uD83D\uDCCB کپی آدرس TRC-20",
"donate.copy_erc": "\uD83D\uDCCB کپی آدرس ERC-20"
}
};
window.HZ_I18N = DICT;
function normalize(lang) {
return String(lang || "").toLowerCase() === "fa" ? "fa" : "en";
}
function current() {
return normalize(document.documentElement.getAttribute("lang") || DEFAULT_LANG);
}
window.t = function (key, fallback) {
var lang = current();
var v = DICT[lang] && DICT[lang][key];
if (v == null) v = DICT.en && DICT.en[key];
if (v == null) return fallback == null ? key : fallback;
return v;
};
window.hzLang = current;
function setToggle(lang) {
var en = document.getElementById("lang_en");
var fa = document.getElementById("lang_fa");
if (en) en.classList.toggle("active", lang === "en");
if (fa) fa.classList.toggle("active", lang === "fa");
var btn = document.getElementById("lang_toggle");
if (btn) btn.title = window.t("lang.toggle_title", "Language");
}
window.applyLang = function (lang, persist) {
lang = normalize(lang);
document.documentElement.setAttribute("lang", lang);
document.documentElement.setAttribute("dir", lang === "fa" ? "rtl" : "ltr");
if (persist) {
try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
}
document.querySelectorAll("[data-i18n]").forEach(function (el) {
var key = el.getAttribute("data-i18n");
if (!el.dataset.i18nOrig) el.dataset.i18nOrig = el.textContent;
var val = DICT[lang] && DICT[lang][key];
if (val != null) el.textContent = val;
else if (DICT.en && DICT.en[key] != null) el.textContent = DICT.en[key];
});
document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
var key = el.getAttribute("data-i18n-placeholder");
if (!el.dataset.i18nPhOrig) el.dataset.i18nPhOrig = el.getAttribute("placeholder") || "";
var val = (DICT[lang] && DICT[lang][key]) || (DICT.en && DICT.en[key]);
if (val != null) el.setAttribute("placeholder", val);
});
document.querySelectorAll("[data-i18n-title]").forEach(function (el) {
var key = el.getAttribute("data-i18n-title");
if (!el.dataset.i18nTitleOrig) el.dataset.i18nTitleOrig = el.getAttribute("title") || "";
var val = (DICT[lang] && DICT[lang][key]) || (DICT.en && DICT.en[key]);
if (val != null) el.setAttribute("title", val);
});
if (DICT[lang] && DICT[lang]["app.title"]) document.title = DICT[lang]["app.title"];
setToggle(lang);
try {
document.dispatchEvent(new CustomEvent("hz-lang-changed", { detail: { lang: lang } }));
} catch (e) {}
};
window.hzToggleLang = function () {
window.applyLang(current() === "en" ? "fa" : "en", true);
};
function boot() {
var saved = null;
try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) {}
window.applyLang(normalize(saved || DEFAULT_LANG), false);
}
if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", boot);
} else {
boot();
}
})();
