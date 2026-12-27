(function () {
"use strict";
var STORAGE_KEY = "hz_lang";
var DEFAULT_LANG = "en";
var DICT = {
en: {
"app.title": "H.Z. AI Studio",
"topbar.user": "\uD83D\uDC64 User: connecting...",
"topbar.credit": "\uD83D\uDCB0 Credit: -- / --",
"topbar.guest_user": "\uD83D\uDC64 Guest (Free Mode)",
"topbar.guest_credit": "\u2728 4 Free Tabs Active",
"topbar.buy_credits": "Buy Credits",
"guest.title": "Cloud Render Requires an Account",
"guest.desc": "You are using H.Z. AI Studio in Free / Offline Mode. Prompt Engineering, Smart Analyzer, Offline AI Tools, and Video Editor are 100% free. Enter your access token below or get credits to unlock Cloud Render.",
"guest.buy_btn": "Get Access / Buy Credits",
"guest.token_ph": "Paste your Access Token (USER_TOKEN)...",
"guest.save_btn": "Unlock Cloud Render",
"topbar.settings_title": "Settings, Proxy & About",
"topbar.sec_proxy": "Network / Local Proxy",
"topbar.sec_studio": "Studio & Support",
"topbar.proxy_save": "Save & Test",
"topbar.update": "Check for Updates",
"topbar.update_available": "New version v{ver} available — click to update",
"topbar.proxy": "Proxy",
"topbar.proxy_ph": "http://127.0.0.1:7890 or socks5://127.0.0.1:10808",
"topbar.proxy_title": "Local HTTP or SOCKS5 proxy (empty = direct connection)",
"topbar.about": "About & Apache 2.0 License",
"topbar.about_title": "About H.Z. AI Studio",
"topbar.license": "Apache 2.0",
"topbar.license_title": "Apache 2.0 license",
"topbar.donate": "Support / Donate",
"topbar.donate_title": "Support development",
"lang.toggle_title": "Switch language (EN / FA)",
"tab.workflow": "Cloud Render",
"tab.promptforge": "PromptForge",
"tab.analyzer": "Smart Analyzer",
"tab.upscale": "Offline Tools",
"tab.videoedit": "Video Editor",
"offline.title": "\uD83E\uDDF0 Offline Tools",
"offline.upscale": "Upscale & Denoise",
"offline.upscale_sub": "Real-ESRGAN / Real-CUGAN",
"offline.rife": "FPS & Slow-Mo",
"offline.rife_sub": "RIFE AI / FFmpeg FPS",
"offline.vtool": "Cut & Frame Extract",
"offline.vtool_sub": "FFprobe · Frame · Clip",
"offline.tts": "Voice Studio (Chatterbox)",
"offline.tts_sub": "Persian + 23 languages \u00B7 CPU-only",
"offline.whisper": "Auto Subtitles",
"offline.whisper_sub": "Whisper.cpp · SRT / TXT",
"offline.cleaner": "Metadata & Watermark Cleaner",
"offline.cleaner_sub": "C2PA · EXIF · SynthID",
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
"pf.models_head": "\uD83E\uDD16 Target Models",
"pf.refresh_specs": "Reload model specifications",
"pf.loading_models": "Loading models\u2026",
"pf.history_btn": "\uD83D\uDDC2\uFE0F History",
"pf.engine_ready": "\uD83E\uDDE0 Engine: Ready",
"pf.pick_model": "Select a model\u2026",
"pf.summary_ph": "A short description of the selected model appears here.",
"pf.tool_target_head": "\uD83C\uDFAF Target Model Settings",
"pf.target_model_lbl": "\uD83C\uDFAF Target Model (Image)",
"pf.version_lbl": "Model Version",
"pf.mode_lbl": "Mode",
"pf.variants_lbl": "Variants",
"pf.var_1": "1 variant",
"pf.var_2": "2 variants",
"pf.var_3": "3 variants",
"pf.drop_hint": "\uD83D\uDCCE Drop files here or click \u2014 image / video / audio / PDF (max 15 MB each)",
"pf.idea_ph": "Write your idea or request in English or Persian\u2026",
"pf.clear": "\uD83E\uDDF9 Clear",
"pf.paste": "\uD83D\uDCE5 Paste",
"pf.copy_text": "\uD83D\uDCCB Copy Text",
"pf.generate": "\uD83D\uDD0D Analyze & Build Prompt",
"pf.direct": "\u26A1 Direct build (skip questions)",
"pf.busy": "Processing\u2026",
"pf.hist_title": "\uD83D\uDDC2\uFE0F History (last 30)",
"pf.hist_clear": "\uD83D\uDDD1\uFE0F Clear All",
"pf.reset": "\uD83D\uDD04 Reset & Start Over",
"btn.run": "Run",
"btn.stop": "\u23F9\uFE0F Stop",
"btn.save": "Save",
"btn.copy": "Copy",
"btn.paste": "Paste",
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
"upd.restart": "\u2705 Core app files updated. To activate the new version, please close the app and the server console (run_studio.bat), then launch it again.",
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
"donate.copy_erc": "\uD83D\uDCCB Copy ERC-20 address",
"guide.title": "Guide"
},
fa: {
"app.title": "H.Z. AI Studio",
"topbar.user": "\uD83D\uDC64 کاربر: در حال اتصال...",
"topbar.credit": "\uD83D\uDCB0 مصرف امروز: -- / --",
"topbar.guest_user": "\uD83D\uDC64 مهمان (حالت رایگان)",
"topbar.guest_credit": "\u2728 ۴ تب رایگان فعال",
"topbar.buy_credits": "خرید کردیت",
"guest.title": "رندر ابری نیازمند حساب کاربری است",
"guest.desc": "شما در حالت رایگان و آفلاین از H.Z. AI Studio استفاده می‌کنید. مهندسی پرامپت، تحلیل‌گر هوشمند، ابزارهای آفلاین و ادیتور ویدیو ۱۰۰٪ رایگان هستند. برای فعال‌سازی رندر ابری، توکن دسترسی خود را وارد کنید یا کردیت تهیه نمایید.",
"guest.buy_btn": "دریافت اشتراک / خرید کردیت",
"guest.token_ph": "توکن دسترسی (USER_TOKEN) را اینجا وارد کنید...",
"guest.save_btn": "فعال‌سازی رندر ابری",
"topbar.settings_title": "تنظیمات، پروکسی و درباره",
"topbar.sec_proxy": "شبکه / پروکسی محلی",
"topbar.sec_studio": "استودیو و حمایت",
"topbar.proxy_save": "ذخیره و تست",
"topbar.update": "بررسی آپدیت",
"topbar.update_available": "نسخه جدید v{ver} منتشر شده — برای آپدیت کلیک کنید",
"topbar.proxy": "پروکسی",
"topbar.proxy_ph": "http://127.0.0.1:7890 یا socks5://127.0.0.1:10808",
"topbar.proxy_title": "پروکسی محلی HTTP یا SOCKS5 (خالی = اتصال مستقیم)",
"topbar.about": "درباره و لایسنس Apache 2.0",
"topbar.about_title": "درباره H.Z. AI Studio",
"topbar.license": "Apache 2.0",
"topbar.license_title": "لایسنس Apache 2.0",
"topbar.donate": "حمایت مالی",
"topbar.donate_title": "حمایت از توسعه",
"lang.toggle_title": "تغییر زبان (EN / FA)",
"tab.workflow": "رندر ابری",
"tab.promptforge": "مهندسی پرامپت",
"tab.analyzer": "تحلیل‌گر هوشمند",
"tab.upscale": "ابزارهای آفلاین",
"tab.videoedit": "ادیتور ویدیو",
"offline.title": "\uD83E\uDDF0 ابزارهای آفلاین",
"offline.upscale": "آپ‌اسکیل و حذف نویز",
"offline.upscale_sub": "Real-ESRGAN / Real-CUGAN",
"offline.rife": "فریم ریت و اسلوموشن",
"offline.rife_sub": "RIFE AI / FFmpeg FPS",
"offline.vtool": "برش و استخراج فریم",
"offline.vtool_sub": "FFprobe · فریم · کلیپ",
"offline.tts": "استودیو صدا (Chatterbox)",
"offline.tts_sub": "فارسی + ۲۳ زبان \u00B7 CPU-only",
"offline.whisper": "زیرنویس خودکار",
"offline.whisper_sub": "Whisper.cpp · SRT / TXT",
"offline.cleaner": "پاکساز متادیتا و واترمارک",
"offline.cleaner_sub": "C2PA · EXIF · SynthID",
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
"pf.models_head": "\uD83E\uDD16 مدل‌های هدف",
"pf.refresh_specs": "بارگذاری مجدد مشخصات",
"pf.loading_models": "در حال بارگذاری مدل‌ها…",
"pf.history_btn": "\uD83D\uDDC2\uFE0F تاریخچه",
"pf.engine_ready": "\uD83E\uDDE0 موتور: آماده",
"pf.pick_model": "انتخاب مدل…",
"pf.summary_ph": "توضیح کوتاه مدل انتخاب‌شده اینجا نمایش داده می‌شود.",
"pf.tool_target_head": "\uD83C\uDFAF تنظیمات مدل مقصد",
"pf.target_model_lbl": "\uD83C\uDFAF مدل مقصد (تصویر)",
"pf.version_lbl": "نسخه مدل",
"pf.mode_lbl": "حالت اجرا",
"pf.variants_lbl": "تعداد نسخه‌ها",
"pf.var_1": "۱ نسخه",
"pf.var_2": "۲ نسخه",
"pf.var_3": "۳ نسخه",
"pf.drop_hint": "\uD83D\uDCCE فایل‌ها را اینجا رها کنید یا کلیک کنید — تصویر / ویدیو / صدا / PDF (هر فایل حداکثر ۱۵ مگابایت)",
"pf.idea_ph": "ایده یا درخواست خود را به فارسی یا انگلیسی بنویسید…",
"pf.clear": "\uD83E\uDDF9 پاک کردن",
"pf.paste": "\uD83D\uDCE5 چسباندن",
"pf.copy_text": "\uD83D\uDCCB کپی متن",
"pf.generate": "\uD83D\uDD0D ارزیابی و ساخت پرامپت",
"pf.direct": "\u26A1 ساخت مستقیم (بدون سوال)",
"pf.busy": "در حال پردازش…",
"pf.hist_title": "\uD83D\uDDC2\uFE0F تاریخچه (۳۰ مورد اخیر)",
"pf.hist_clear": "\uD83D\uDDD1\uFE0F پاک کردن همه",
"pf.reset": "\uD83D\uDD04 ریست و شروع مجدد",
"btn.run": "اجرا",
"btn.stop": "\u23F9\uFE0F توقف",
"btn.save": "ذخیره",
"btn.copy": "کپی",
"btn.paste": "پیست",
"btn.clear": "پاک",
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
"upd.restart": "✅ فایل‌های هسته برنامه آپدیت شدند. برای فعال شدن نسخه جدید، لطفاً پنجره برنامه و پنجره سیاه سرور (run_studio.bat) را ببندید و دوباره اجرا کنید.",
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
"donate.copy_erc": "\uD83D\uDCCB کپی آدرس ERC-20",
"guide.title": "راهنما"
}
};
var SPEC_FA_TO_EN = {
"🖼️ تصویر": "🖼️ Image",
"🎬 ویدیو": "🎬 Video",
"🎵 صدا": "🎵 Audio",
"🎵 صدا و موسیقی": "🎵 Audio & Music",
"🧠 متن، کد و عمومی": "🧠 Text, Code & General",
"🖼️ تفسیر دقیق تصویر": "🖼️ Detailed Image Analysis",
"🎨 تصویر به پرامپت": "🎨 Image to Prompt",
"📄 OCR چندزبانه": "📄 Multilingual OCR",
"🎬 تحلیل ویدیو و صدا": "🎬 Video & Audio Analysis",
"🎥 ویدیو به پرامپت بازسازی": "🎥 Video to Remake Prompt",
"🎵 تحلیل صدا و موسیقی": "🎵 Audio & Music Analysis",
"🎙️ تبدیل صدا به متن": "🎙️ Speech to Text",
"🌐 ترجمه متن و تصویر": "🌐 Text & Image Translation",
"💻 کدنویسی و دیباگ": "💻 Coding & Debugging",
"🤖 دستیار هوشمند عمومی": "🤖 General AI Assistant",
"این تصویر را با جزئیات کامل و فقط بر پایه چیزهایی که دیده می‌شود تحلیل کن.": "Analyze this image in full detail based only on what is visible.",
"این تصویر را به یک پرامپت تولید تصویر باکیفیت تبدیل کن.": "Convert this image into a high-quality image generation prompt.",
"تمام متن تصویر را عیناً استخراج کن.": "Extract all text from this image verbatim.",
"این ویدیو را به ترتیب زمانی تحلیل کن.": "Analyze this video in chronological order.",
"این ویدیو را به پرامپت بازسازی ویدیویی تبدیل کن.": "Convert this video into a video remake prompt.",
"این فایل صوتی را تحلیل کن.": "Analyze this audio file.",
"این فایل صوتی را با دقت کامل پیاده‌سازی کن.": "Transcribe this audio file accurately.",
"متن را ترجمه کن (زبان مقصد را بنویسید؛ مثلاً به انگلیسی / فارسی)…": "Translate the text (specify target language, e.g. English / Persian)…",
"کد، خطا یا درخواست فنی خود را بنویسید…": "Paste your code, error, or technical question…",
"هر سوال یا درخواستی…": "Ask any question or request…"
};
var WF_EXACT = {
"تصویر": "Image",
"ویدیو": "Video",
"صدا": "Audio",
"عمومی": "General",
"سایر": "Other",
"متن و پرامپت": "Prompts & Text",
"پرامپت و متن": "Prompts & Text",
"مدیا و ورودی‌ها": "Media & Inputs",
"مدیا": "Media",
"تنظیمات": "Settings",
"ماسک و Inpaint": "Inpaint / Mask",
"Inpaint و ماسک": "Inpaint / Mask",
"ابزارها": "Tools",
"پرامپت": "Prompt",
"پرامپت مثبت": "Positive Prompt",
"پرامپت منفی": "Negative Prompt",
"پرامپت سیستم": "System Prompt",
"متن": "Text",
"متن ورودی": "Input Text",
"دستور": "Instruction",
"تصویر ورودی": "Input Image",
"تصویر مرجع": "Reference Image",
"تصویر اول": "First Image",
"تصویر آخر": "Last Image",
"تصویر شروع": "Start Frame",
"تصویر پایان": "End Frame",
"ویدیو ورودی": "Input Video",
"ویدیو مرجع": "Reference Video",
"فایل صوتی": "Audio File",
"صدا مرجع": "Reference Audio",
"صدای مرجع": "Reference Audio",
"عرض": "Width",
"ارتفاع": "Height",
"ابعاد": "Dimensions",
"نسبت تصویر": "Aspect Ratio",
"نسبت": "Ratio",
"مدت": "Duration",
"مدت زمان": "Duration",
"تعداد فریم": "Frames",
"فریم ریت": "FPS",
"نرخ فریم": "FPS",
"مراحل": "Steps",
"تعداد مراحل": "Steps",
"بذر": "Seed",
"سید": "Seed",
"قدرت": "Strength",
"شدت": "Strength",
"وزن": "Weight",
"کیفیت": "Quality",
"سبک": "Style",
"حالت": "Mode",
"نسخه": "Version",
"مدل": "Model",
"زبان": "Language",
"خروجی": "Output",
"اختیاری": "Optional",
"پیش‌فرض": "Default",
"پیشفرض": "Default",
"خالی": "Empty",
"ندارد": "None",
"بدون LoRA (خام)": "No LoRA (Raw)",
"تفکر عمیق": "Deep Thinking",
"حداکثر توکن": "Max Tokens",
"دما": "Temperature",
"رزولوشن": "Resolution",
"بله": "Yes",
"خیر": "No",
"خودکار": "Auto",
"عمودی": "Portrait",
"افقی": "Landscape",
"مربعی": "Square",
"آهسته": "Slow",
"سریع": "Fast",
"متعادل": "Balanced",
"بالا": "High",
"پایین": "Low",
"متوسط": "Medium",
"کوچک": "Small",
"بزرگ": "Large",
"شروع": "Start",
"پایان": "End",
"توضیحات": "Description",
"نام فایل": "Filename",
"پوشه": "Folder",
"لیپ‌سینک": "Lip Sync",
"دوبله": "Dubbing",
"تبدیل تصویر به ویدیو": "Image to Video",
"تبدیل متن به ویدیو": "Text to Video",
"تبدیل متن به تصویر": "Text to Image",
"ویرایش تصویر": "Image Edit",
"ساخت تصویر": "Image Generation",
"ساخت ویدیو": "Video Generation",
"ساخت صدا": "Audio Generation",
"ساخت موسیقی": "Music Generation",
"تحلیل‌گر": "Analyzer",
"حذف نویز": "Denoise",
"تغییر چهره": "Face Swap",
"افزایش کیفیت": "Upscale",
"آپ‌اسکیل": "Upscale"
};
var WF_PHRASES = [
["تبدیل متن به ویدیو", "Text to Video"],
["تبدیل تصویر به ویدیو", "Image to Video"],
["تبدیل متن به تصویر", "Text to Image"],
["پرامپت مثبت", "Positive Prompt"],
["پرامپت منفی", "Negative Prompt"],
["پرامپت سیستم", "System Prompt"],
["تصویر مرجع", "Reference Image"],
["تصویر ورودی", "Input Image"],
["تصویر شروع", "Start Frame"],
["تصویر پایان", "End Frame"],
["ویدیو مرجع", "Reference Video"],
["ویدیو ورودی", "Input Video"],
["فایل صوتی", "Audio File"],
["صدای مرجع", "Reference Audio"],
["صدا مرجع", "Reference Audio"],
["بدون LoRA", "No LoRA"],
["تعداد فریم", "Frames"],
["نرخ فریم", "FPS"],
["فریم ریت", "FPS"],
["تعداد مراحل", "Steps"],
["نسبت تصویر", "Aspect Ratio"],
["تفکر عمیق", "Deep Thinking"],
["مدت زمان", "Duration"],
["ویرایش تصویر", "Image Edit"],
["ساخت تصویر", "Image Gen"],
["ساخت ویدیو", "Video Gen"],
["ساخت موسیقی", "Music Gen"],
["ساخت صدا", "Audio Gen"],
["آپ‌اسکیل", "Upscale"],
["حذف پس‌زمینه", "Remove Background"],
["تغییر لباس", "Outfit Change"],
["تغییر چهره", "Face Swap"],
["انیمیشن", "Animation"],
["شخصیت", "Character"],
["کاراکتر", "Character"],
["استایل", "Style"],
["پرامپت", "Prompt"],
["تصویر", "Image"],
["ویدیو", "Video"],
["موزیک", "Music"],
["موسیقی", "Music"],
["صدا", "Audio"],
["اختیاری", "Optional"],
["اجباری", "Required"],
["پیش‌فرض", "Default"],
["پیشفرض", "Default"],
["رزولوشن", "Resolution"],
["کیفیت", "Quality"],
["قدرت", "Strength"],
["شدت", "Strength"],
["وزن", "Weight"],
["مدت", "Duration"],
["ثانیه", "s"],
["مراحل", "Steps"],
["عرض", "Width"],
["ارتفاع", "Height"],
["مدل", "Model"],
["حالت", "Mode"],
["نسخه", "Version"],
["زبان", "Language"],
["خروجی", "Output"],
["ورودی", "Input"],
["خودکار", "Auto"],
["مرجع", "Ref"],
["شروع", "Start"],
["پایان", "End"],
["آخر", "End"],
["اول", "First"],
["دوم", "Second"],
["سوم", "Third"],
["متن", "Text"],
["توضیح", "Description"],
["دستور", "Prompt"],
["بنر", "Banner"],
["کاور", "Cover"],
["پوستر", "Poster"],
["ساده", "Simple"],
["حرفه‌ای", "Pro"],
["سریع", "Fast"],
["دقیق", "Precise"],
["طولانی", "Long"],
["کوتاه", "Short"],
["بالا", "High"],
["پایین", "Low"],
["متوسط", "Medium"],
["عمودی", "Portrait"],
["افقی", "Landscape"],
["مربعی", "Square"],
["بله", "Yes"],
["خیر", "No"],
["ندارد", "None"],
["خالی", "Empty"],
["خام", "Raw"],
["فریم", "Frame"],
["فایل", "File"],
["ماسک", "Mask"],
["رنگ", "Color"],
["نور", "Light"],
["دوربین", "Camera"],
["حرکت", "Motion"],
["سرعت", "Speed"],
["تنوع", "Diversity"],
["حساسیت", "Sensitivity"],
["تنظیمات", "Settings"],
["ابزار", "Tool"],
["تحلیل‌گر", "Analyzer"],
["تحلیل", "Analysis"],
["کپی", "Copy"],
["چهره", "Face"],
["صوتی", "Audio"]
];
var FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
function toLatinDigits(s) {
return String(s).replace(/[۰-۹]/g, function (d) { return String(FA_DIGITS.indexOf(d)); });
}
function hasPersian(s) {
return /[\u0600-\u06FF]/.test(String(s || ""));
}
window.HZ_I18N = DICT;
window.HZ_ON_LANG_CHANGE = window.HZ_ON_LANG_CHANGE || [];
function normalize(lang) {
return String(lang || "").toLowerCase() === "fa" ? "fa" : "en";
}
function current() {
var attr = document.documentElement.getAttribute("lang");
if (attr === "fa" || attr === "en") return attr;
try { return normalize(localStorage.getItem(STORAGE_KEY) || DEFAULT_LANG); } catch (e) { return DEFAULT_LANG; }
}
window.hzLang = current;
window.L = function (en, fa) {
return current() === "fa" ? fa : en;
};
window.t = function (key, fallback) {
var lang = current();
var v = DICT[lang] && DICT[lang][key];
if (v == null) v = DICT.en && DICT.en[key];
if (v == null) return fallback == null ? key : fallback;
return v;
};
window.tSpecText = function (str) {
if (str == null) return "";
var s = String(str);
if (current() === "fa") return s;
var trimmed = s.trim();
if (SPEC_FA_TO_EN[trimmed]) return SPEC_FA_TO_EN[trimmed];
for (var k in SPEC_FA_TO_EN) {
if (Object.prototype.hasOwnProperty.call(SPEC_FA_TO_EN, k) && trimmed.indexOf(k) === 0 && k.length > 6) {
return SPEC_FA_TO_EN[k];
}
}
return window.tWorkflowText(s);
};
window.tWorkflowText = function (str) {
if (str == null) return "";
var s = String(str);
if (current() === "fa" || !hasPersian(s)) return s;
var trimmed = s.trim();
if (SPEC_FA_TO_EN[trimmed]) return SPEC_FA_TO_EN[trimmed];
if (WF_EXACT[trimmed]) return WF_EXACT[trimmed];
var out = toLatinDigits(s);
for (var i = 0; i < WF_PHRASES.length; i++) {
var fa = WF_PHRASES[i][0], en = WF_PHRASES[i][1];
if (out.indexOf(fa) !== -1) {
out = out.split(fa).join(en);
}
}
out = out
.replace(/\s*\u0648\s+/g, " & ")
.replace(/،/g, ", ")
.replace(/؛/g, "; ")
.replace(/؟/g, "?")
.replace(/[«»]/g, '"')
.replace(/[\u0600-\u06FF]+/g, "")
.replace(/\(\s*\)/g, "")
.replace(/\s{2,}/g, " ")
.trim();
return out || s.replace(/[\u0600-\u06FF]+/g, "").trim() || "Field";
};
function syncShellDirs(lang) {
var dir = lang === "fa" ? "rtl" : "ltr";
document.documentElement.setAttribute("lang", lang);
document.documentElement.setAttribute("dir", dir);
var sels = [".wf-shell", ".lai-shell", ".pf-shell", ".an-shell", ".az-shell", "#tab_videoedit", "#tab_workflow", "#tab_promptforge", "#tab_analyzer", "#tab_upscale"];
sels.forEach(function (sel) {
document.querySelectorAll(sel).forEach(function (el) {
el.setAttribute("dir", dir);
});
});
}
function applyStaticAttrs(lang) {
document.querySelectorAll("[data-i18n]").forEach(function (el) {
var key = el.getAttribute("data-i18n");
var val = (DICT[lang] && DICT[lang][key] != null) ? DICT[lang][key] : (DICT.en && DICT.en[key]);
if (val != null) el.textContent = val;
});
document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
var key = el.getAttribute("data-i18n-html");
var val = (DICT[lang] && DICT[lang][key] != null) ? DICT[lang][key] : (DICT.en && DICT.en[key]);
if (val != null) el.innerHTML = val;
});
document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
var key = el.getAttribute("data-i18n-placeholder");
var val = (DICT[lang] && DICT[lang][key] != null) ? DICT[lang][key] : (DICT.en && DICT.en[key]);
if (val != null) el.setAttribute("placeholder", val);
});
document.querySelectorAll("[data-i18n-title]").forEach(function (el) {
var key = el.getAttribute("data-i18n-title");
var val = (DICT[lang] && DICT[lang][key] != null) ? DICT[lang][key] : (DICT.en && DICT.en[key]);
if (val != null) el.setAttribute("title", val);
});
if (DICT[lang] && DICT[lang]["app.title"]) document.title = DICT[lang]["app.title"];
}
window.hzApplyMap = function (root, faToEnMap, lang) {
if (!root || !faToEnMap) return;
lang = normalize(lang || current());
var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
var node;
while ((node = walker.nextNode())) {
var parent = node.parentElement;
if (!parent) continue;
var tag = parent.tagName;
if (tag === "SCRIPT" || tag === "STYLE" || tag === "TEXTAREA" || tag === "CODE" || tag === "PRE") continue;
if (parent.hasAttribute && (parent.hasAttribute("data-hz-keep") || parent.closest("[data-hz-keep]"))) continue;
var raw = node.nodeValue;
if (lang === "fa") {
if (node._hzOrigFa != null) node.nodeValue = node._hzOrigFa;
} else {
if (node._hzOrigFa == null && hasPersian(raw)) node._hzOrigFa = raw;
var src = node._hzOrigFa != null ? node._hzOrigFa : raw;
if (!hasPersian(src)) continue;
var t = src.trim();
if (faToEnMap[t]) {
var lead = src.match(/^\s*/)[0];
var trail = src.match(/\s*$/)[0];
node.nodeValue = lead + faToEnMap[t] + trail;
}
}
}
root.querySelectorAll("[title],[placeholder],[aria-label]").forEach(function (el) {
["title", "placeholder", "aria-label"].forEach(function (attr) {
if (!el.hasAttribute(attr)) return;
var key = "hzOrig_" + attr;
var val = el.getAttribute(attr);
if (lang === "fa") {
if (el.dataset[key] != null) el.setAttribute(attr, el.dataset[key]);
} else {
if (el.dataset[key] == null && hasPersian(val)) el.dataset[key] = val;
var src = el.dataset[key] != null ? el.dataset[key] : val;
if (!hasPersian(src)) return;
var tr = faToEnMap[src.trim()];
if (tr) el.setAttribute(attr, tr);
}
});
});
};
function runCallbacks(lang) {
var cbs = window.HZ_ON_LANG_CHANGE;
if (typeof cbs === "function") {
try { cbs(lang); } catch (e) {}
} else if (Array.isArray(cbs)) {
for (var i = 0; i < cbs.length; i++) {
if (typeof cbs[i] === "function") {
try { cbs[i](lang); } catch (e) {}
}
}
}
}
var HZ_ERR_TEXT = {
en: {
hwid_mismatch: {
level: "error", icon: "\uD83D\uDD12",
title: "This license is locked to another device",
message: "This access token is bound to another device's hardware (HWID). Retrying will not unlock it on this system.",
hint: "Contact support to reset your HWID, enter a different access token, or continue in Free / Guest Mode."
},
account_suspended: {
level: "error", icon: "\u26D4",
title: "Account suspended by admin",
message: "Your account has been suspended by an administrator and cloud services are disabled.",
hint: "Contact support to review your account, enter a different token, or continue in Free / Guest Mode."
},
invalid_token: {
level: "error", icon: "\uD83D\uDD11",
title: "Invalid access token",
message: "The access token is missing, invalid, or expired.",
hint: "Paste a valid access token or continue in Free / Guest Mode."
},
missing_token: {
level: "error", icon: "\uD83D\uDD11",
title: "Access token required",
message: "No access token was provided for this account.",
hint: "Paste your access token to unlock cloud features or continue in Free / Guest Mode."
},
auth_error: {
level: "error", icon: "\uD83D\uDD12",
title: "Access denied",
message: "Your account is not authorized to perform this action.",
hint: "Contact support if you believe this is a mistake."
},
insufficient_balance: {
level: "warn", icon: "\uD83D\uDCB3",
title: "Insufficient credit balance",
message: "You do not have enough credits to start a new cloud render.",
hint: "Top up your credits to continue."
},
concurrency_limit: {
level: "warn", icon: "\u23F3",
title: "Another render is still running",
message: "Only one cloud render can run at a time on your account.",
hint: "Wait for the current render to finish, then try again."
},
unauthorized_workflow: {
level: "error", icon: "\u26D4",
title: "Workflow access denied",
message: "Your account does not have permission to run this workflow.",
hint: "Contact support to enable this workflow for your account."
},
workflow_validation: {
level: "warn", icon: "\uD83E\uDDE9",
title: "Invalid workflow inputs",
message: "Some required inputs are missing or contain invalid values.",
hint: "Review the workflow fields and try again. Technical node details are shown below."
},
is_network_error: {
level: "warn", icon: "\uD83C\uDF10",
title: "Connection problem",
message: "Could not connect to the cloud server or local app service.",
hint: "Check your internet connection or proxy settings, then try again."
},
gateway_server_error: {
level: "warn", icon: "\u2601\uFE0F",
title: "Cloud server temporarily unavailable",
message: "The cloud server is temporarily unavailable. Your request was not processed.",
hint: "Please wait a moment and try again."
},
update_required: {
level: "warn", icon: "\u2B06\uFE0F",
title: "Update required for Cloud Render",
message: "Your app version is outdated. Cloud Render is available on the latest version only; your free offline tabs and account remain accessible.",
hint: "Click Check Update in the topbar (or Update Now below) to install the latest version, then continue rendering."
},
cancelled: {
level: "info", icon: "\u23F9\uFE0F",
title: "Operation cancelled",
message: "The operation was stopped by the user.",
hint: ""
},
unknown: {
level: "error", icon: "\u26A0\uFE0F",
title: "Something went wrong",
message: "An unexpected error occurred. Please try again.",
hint: "If the problem persists, contact support with the technical details below."
}
},
fa: {
hwid_mismatch: {
level: "error", icon: "\uD83D\uDD12",
title: "این لایسنس به دستگاه دیگری متصل است",
message: "این توکن دسترسی به سخت‌افزار (HWID) دستگاه دیگری متصل شده است و با تلاش مجدد روی این سیستم باز نمی‌شود.",
hint: "برای بازنشانی HWID با پشتیبانی تماس بگیرید، توکن دیگری وارد کنید یا در حالت رایگان / مهمان ادامه دهید."
},
account_suspended: {
level: "error", icon: "\u26D4",
title: "حساب کاربری توسط ادمین معلق شده است",
message: "حساب کاربری شما توسط ادمین غیرفعال/معلق شده و سرویس‌های ابری در دسترس نیستند.",
hint: "برای بررسی حساب با پشتیبانی تماس بگیرید، توکن دیگری وارد کنید یا در حالت رایگان / مهمان ادامه دهید."
},
invalid_token: {
level: "error", icon: "\uD83D\uDD11",
title: "توکن دسترسی نامعتبر است",
message: "توکن دسترسی خالی، نامعتبر یا منقضی شده است.",
hint: "توکن معتبر را وارد کنید یا در حالت رایگان / مهمان ادامه دهید."
},
missing_token: {
level: "error", icon: "\uD83D\uDD11",
title: "توکن دسترسی لازم است",
message: "برای این حساب توکن دسترسی ارائه نشده است.",
hint: "برای فعال‌سازی امکانات ابری توکن خود را وارد کنید یا در حالت رایگان / مهمان ادامه دهید."
},
auth_error: {
level: "error", icon: "\uD83D\uDD12",
title: "دسترسی مجاز نیست",
message: "حساب شما مجوز انجام این عملیات را ندارد.",
hint: "اگر فکر می‌کنید اشتباهی رخ داده با پشتیبانی تماس بگیرید."
},
insufficient_balance: {
level: "warn", icon: "\uD83D\uDCB3",
title: "موجودی کردیت کافی نیست",
message: "برای شروع رندر ابری جدید کردیت کافی ندارید.",
hint: "برای ادامه، حساب خود را شارژ کنید."
},
concurrency_limit: {
level: "warn", icon: "\u23F3",
title: "رندر هم‌زمان فعال دارید",
message: "روی حساب شما در هر لحظه فقط یک رندر ابری می‌تواند اجرا شود.",
hint: "تا اتمام رندر فعلی صبر کنید و سپس دوباره تلاش کنید."
},
unauthorized_workflow: {
level: "error", icon: "\u26D4",
title: "دسترسی به این ورک‌فلو مجاز نیست",
message: "حساب شما مجوز اجرای این ورک‌فلو را ندارد.",
hint: "برای فعال‌سازی این ورک‌فلو با پشتیبانی تماس بگیرید."
},
workflow_validation: {
level: "warn", icon: "\uD83E\uDDE9",
title: "ورودی‌های ورک‌فلو نامعتبر است",
message: "برخی ورودی‌های الزامی خالی هستند یا مقدار نامعتبر دارند.",
hint: "فیلدهای ورک‌فلو را بررسی و دوباره تلاش کنید. جزئیات فنی نودها در پایین نمایش داده شده است."
},
is_network_error: {
level: "warn", icon: "\uD83C\uDF10",
title: "مشکل در اتصال",
message: "اتصال به سرور ابری یا سرویس محلی برنامه برقرار نشد.",
hint: "اتصال اینترنت یا تنظیمات پروکسی را بررسی کرده و دوباره تلاش کنید."
},
gateway_server_error: {
level: "warn", icon: "\u2601\uFE0F",
title: "سرور ابری موقتاً در دسترس نیست",
message: "سرور ابری موقتاً پاسخ نمی‌دهد و درخواست شما پردازش نشد.",
hint: "لطفاً چند لحظه صبر کنید و دوباره تلاش کنید."
},
update_required: {
level: "warn", icon: "\u2B06\uFE0F",
title: "آپدیت برای رندر ابری الزامی است",
message: "نسخهٔ نرم‌افزار شما قدیمی است. رندر ابری فقط روی آخرین نسخه در دسترس است؛ تب‌های رایگان آفلاین و حساب شما بدون تغییر قابل استفاده‌اند.",
hint: "برای نصب آخرین نسخه، دکمه «☁️ بررسی آپدیت» در نوار بالا (یا «آپدیت فوری» در پایین) را بزنید و سپس رندر را ادامه دهید."
},
cancelled: {
level: "info", icon: "\u23F9\uFE0F",
title: "عملیات متوقف شد",
message: "عملیات توسط کاربر متوقف شد.",
hint: ""
},
unknown: {
level: "error", icon: "\u26A0\uFE0F",
title: "خطایی رخ داد",
message: "خطای غیرمنتظره‌ای رخ داد. لطفاً دوباره تلاش کنید.",
hint: "اگر مشکل ادامه داشت، با جزئیات فنی زیر با پشتیبانی تماس بگیرید."
}
}
};
function _hzErrLang(lang) { return normalize(lang || current()); }
function _hzStr(v) { return v == null ? "" : String(v); }
function _hzLooksTrace(s) {
return /Traceback \(most recent call last\)|File ".*", line \d+|Error:.*\n\s+at\s+/i.test(String(s || ""));
}
function _hzInferCode(status, msg, raw) {
var low = String(msg || "").toLowerCase();
var rawLow = String(raw || "").toLowerCase();
var hay = low + " " + rawLow;
if (/hardware id mismatch|hwid|سخت‌افزار/.test(hay)) return "hwid_mismatch";
if (/account is suspended|suspended by admin|غیرفعال|معلق/.test(hay)) return "account_suspended";
if (/unauthorized_workflow|ورک‌فلو دسترسی|workflow access denied/.test(hay)) return "unauthorized_workflow";
if (/missing user token|missing token/.test(hay)) return "missing_token";
if (/invalid token|invalid access token/.test(hay)) return "invalid_token";
if (/insufficient_balance|موجودی کردیت|insufficient credit|balance/.test(hay)) return "insufficient_balance";
if (/concurrency_limit|هم‌زمان|concurrent/.test(hay)) return "concurrency_limit";
if (/workflow_validation|validation|اعتبارسنجی/.test(hay)) return "workflow_validation";
if (/cancelled|canceled|abort|متوقف/.test(hay)) return "cancelled";
if (/update_required|نسخه نرم‌افزار شما قدیمی|outdated app version/.test(hay)) return "update_required";
if (status === 426) return "update_required";
if (status === 401) return "invalid_token";
if (status === 403) return "auth_error";
if (status === 429) return "concurrency_limit";
if (status === 433) return "workflow_validation";
if (status >= 500) return "gateway_server_error";
if (/failed to fetch|networkerror|network error|load failed|err_connection|proxy|ssl|timeout|abort/.test(hay)) return "is_network_error";
return "";
}
window.hzFormatError = function (errOrResp, lang) {
var L = _hzErrLang(lang);
var o = {};
if (errOrResp && typeof errOrResp === "object") {
o = errOrResp;
} else {
o = { detail: _hzStr(errOrResp) };
}
var status = Number(o.status || o.status_code || 0) || 0;
var rawCode = _hzStr(o.error_code || o.code || "").trim();
var detail = _hzStr(o.detail || o.message || "");
var tech = _hzStr(o.tech_detail || "");
var isNet = !!o.is_network_error || o.name === "AbortError" || o.name === "NetworkError";
var code = rawCode;
if (!code) code = _hzInferCode(status, detail, tech);
if (!code && (isNet || /failed to fetch|networkerror|load failed/i.test(detail))) code = "is_network_error";
if (o.cancelled || o.name === "AbortError") code = "cancelled";
if (code === "network_error" || code === "ssl_error" || code === "proxy_error" || code === "timeout_error" || code === "connection_error") {
code = "is_network_error";
}
var table = HZ_ERR_TEXT[L] || HZ_ERR_TEXT.en;
var entry = table[code] || table.unknown;
if (!table[code] && detail && !_hzLooksTrace(detail)) {
var hasFa = /[\u0600-\u06FF]/.test(detail);
if (L === "fa" && hasFa) entry = Object.assign({}, entry, { message: detail });
else if (L === "en" && !hasFa) entry = Object.assign({}, entry, { message: detail });
}
var actions = [];
if (code === "hwid_mismatch" || code === "account_suspended" || code === "invalid_token" || code === "missing_token" || code === "auth_error" || code === "unauthorized_workflow") {
actions = ["token", "guest"];
} else if (code === "insufficient_balance") {
actions = ["buy"];
} else if (code === "concurrency_limit") {
actions = ["wait"];
} else if (code === "is_network_error" || code === "gateway_server_error" || code === "workflow_validation" || code === "unknown") {
actions = ["retry"];
}
var techOut = tech || detail || "";
return {
level: entry.level,
icon: entry.icon,
title: entry.title,
message: entry.message,
hint: entry.hint || "",
tech_detail: techOut,
error_code: code || "unknown",
status: status,
is_network_error: code === "is_network_error",
actions: actions
};
};
function _hzEsc(s) {
return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
window.hzNoticeHtml = function (n, lang) {
var L = _hzErrLang(lang);
var level = n.level || "info";
var icon = n.icon || (level === "warn" ? "\u26A0\uFE0F" : level === "info" ? "\u2139\uFE0F" : "\u274C");
var html = '<div class="hz-alert hz-alert-' + _hzEsc(level) + '" role="alert">';
html += '<div class="hz-alert-head"><span class="hz-alert-icon" aria-hidden="true">' + _hzEsc(icon) + '</span>';
if (n.title) html += '<span class="hz-alert-title">' + _hzEsc(n.title) + '</span>';
html += '</div>';
if (n.message) html += '<div class="hz-alert-msg">' + _hzEsc(n.message) + '</div>';
if (n.hint) html += '<div class="hz-alert-hint">' + _hzEsc(n.hint) + '</div>';
if (n.actions && n.actions.indexOf("buy") >= 0) {
html += '<div class="hz-alert-actions"><a class="hz-alert-link" href="https://hiuuu.github.io/pay" target="_blank" rel="noopener noreferrer">' + _hzEsc(L === "fa" ? "خرید کردیت" : "Buy Credits") + '</a></div>';
}
if (n.tech_detail) {
var label = L === "fa" ? "جزئیات فنی (برای پشتیبانی)" : "Technical details (for support)";
html += '<details class="hz-alert-details"><summary>' + label + '</summary><code dir="ltr">' + _hzEsc(n.tech_detail) + '</code></details>';
}
html += '</div>';
return html;
};
function _hzResolveTarget(target) {
if (!target) return null;
if (typeof target === "string") return document.getElementById(target);
return target;
}
window.hzShowNotice = function (target, data, opts) {
var el = _hzResolveTarget(target);
if (!el) return null;
opts = opts || {};
var lang = _hzErrLang(opts.lang || null);
var notice;
if (data && typeof data === "object" && data.level && data.title && data.icon) {
notice = data;
} else if (opts.notice === true) {
notice = {
level: opts.level || "info", icon: opts.icon || "", title: opts.title || "",
message: opts.message || "", hint: opts.hint || "",
tech_detail: opts.tech_detail || "", actions: opts.actions || []
};
} else {
notice = window.hzFormatError(data, lang);
if (opts.title) notice.title = opts.title;
if (opts.hint) notice.hint = opts.hint;
}
el.innerHTML = window.hzNoticeHtml(notice, lang);
el.style.display = "block";
el.hidden = false;
el._hzNoticePayload = { kind: "notice", notice: notice, opts: opts };
el.setAttribute("data-hz-notice", "1");
return notice;
};
window.hzShowSuccess = function (target, title, message, opts) {
opts = opts || {};
return window.hzShowNotice(target, null, Object.assign({
notice: true, level: "success", icon: "\u2705", title: title || "", message: message || "", hint: opts.hint || ""
}, opts));
};
window.hzClearNotice = function (target) {
var el = _hzResolveTarget(target);
if (!el) return;
el.innerHTML = "";
el.style.display = "none";
el.hidden = true;
el._hzNoticePayload = null;
el.removeAttribute("data-hz-notice");
};
window.hzRerenderNotices = function (lang) {
try {
var els = document.querySelectorAll("[data-hz-notice]");
for (var i = 0; i < els.length; i++) {
var el = els[i];
var p = el._hzNoticePayload;
if (!p) continue;
if (p.kind === "error") {
var n = window.hzFormatError(p.err, lang);
el.innerHTML = window.hzNoticeHtml(n, lang);
} else if (p.notice) {
el.innerHTML = window.hzNoticeHtml(p.notice, lang);
}
}
} catch (e) {}
};
window._hzBusyFlows = window._hzBusyFlows || {};
var _hzFlowSeq = 0;
function _hzCollectButtons(buttons) {
var out = [];
function addOne(b) {
if (!b) return;
if (typeof b === "string") {
try {
var list = document.querySelectorAll(b);
for (var i = 0; i < list.length; i++) out.push(list[i]);
} catch (e) {}
} else if (typeof b.length === "number" && !b.tagName && !b.disabled && !b.classList) {
for (var j = 0; j < b.length; j++) addOne(b[j]);
} else if (typeof b === "object") {
out.push(b);
}
}
addOne(buttons);
var uniq = [];
for (var k = 0; k < out.length; k++) if (uniq.indexOf(out[k]) < 0) uniq.push(out[k]);
return uniq;
}
window.hzSetFlowBusy = function (flowKey, busy, buttons, opts) {
opts = opts || {};
flowKey = String(flowKey || "default");
var st = window._hzBusyFlows[flowKey];
if (!st) st = window._hzBusyFlows[flowKey] = { busy: false, buttons: [] };
var incoming = _hzCollectButtons(buttons);
for (var i = 0; i < incoming.length; i++) {
if (st.buttons.indexOf(incoming[i]) < 0) st.buttons.push(incoming[i]);
}
var keep = _hzCollectButtons(opts.keep || []);
if (busy) {
st.busy = true;
for (var j = 0; j < incoming.length; j++) {
var btn = incoming[j];
if (keep.indexOf(btn) >= 0) continue;
if (!btn.dataset.hzPrevDisabled) btn.dataset.hzPrevDisabled = btn.disabled ? "1" : "0";
btn.disabled = true;
btn.classList.add("hz-btn-busy");
btn.setAttribute("aria-busy", "true");
}
} else {
st.busy = false;
var all = st.buttons.slice();
for (var m = 0; m < all.length; m++) {
var el = all[m];
if (!el) continue;
el.classList.remove("hz-btn-busy");
el.removeAttribute("aria-busy");
var cooling = el._hzCooldownUntil && Date.now() < el._hzCooldownUntil;
if (!cooling) el.disabled = false;
delete el.dataset.hzPrevDisabled;
}
if (opts.clear) st.buttons = [];
}
return st.busy;
};
window.hzIsFlowBusy = function (flowKey) {
var st = window._hzBusyFlows[String(flowKey || "default")];
return !!(st && st.busy);
};
window.hzLockAction = function (flowKey, buttons, fn, opts) {
if (typeof flowKey !== "string") {
opts = fn;
fn = buttons;
buttons = flowKey;
flowKey = "hz_flow_" + (++_hzFlowSeq);
}
if (typeof fn !== "function") return Promise.resolve(false);
if (window.hzIsFlowBusy(flowKey)) return Promise.resolve(false);
window.hzSetFlowBusy(flowKey, true, buttons, opts || {});
var result;
try {
result = fn();
} catch (err) {
window.hzSetFlowBusy(flowKey, false, buttons, opts || {});
return Promise.reject(err);
}
return Promise.resolve(result).then(function (val) {
window.hzSetFlowBusy(flowKey, false, buttons, opts || {});
return val;
}, function (err) {
window.hzSetFlowBusy(flowKey, false, buttons, opts || {});
throw err;
});
};
window.applyLang = function (lang, persist) {
lang = normalize(lang);
if (persist) {
try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
}
syncShellDirs(lang);
applyStaticAttrs(lang);
runCallbacks(lang);
try { window.hzRerenderNotices(lang); } catch (e) {}
if (typeof window.renderSessionBadges === "function") {
try { window.renderSessionBadges(); } catch (e) {}
}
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
