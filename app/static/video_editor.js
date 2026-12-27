(function () {
'use strict';
if (window.__hzvBooted) return;
window.__hzvBooted = true;
var API = '/api/videoedit';
var MIN_V = 0.10;
var MIN_A = 0.08;
var MIN_D = 0.08;
var ENV_HZ = 100;
var HIST_MAX = 60;
function _veLang() {
if (window.hzLang) return window.hzLang();
return document.documentElement.getAttribute('lang') === 'fa' ? 'fa' : 'en';
}
function _veIsFa() { return _veLang() === 'fa'; }
function _veToLatinDigits(s) {
return String(s).replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); });
}
var VE_EXACT = {
'ادیتور ویدیو': 'Video Editor',
'تایم‌لاین چندلایه، برش و چسباندن کلیپ‌ها': 'Multi-track timeline, trim & merge clips',
'نام پروژه…': 'Project name…',
'نام پروژه برای ذخیره یا بازکردن': 'Project name to save or open',
'💾 ذخیره پروژه': '💾 Save Project',
'ذخیره پروژه: کلیپ‌ها، تایم‌لاین، زیرنویس‌ها، موزیک و تنظیمات': 'Save project: clips, timeline, subtitles, music & settings',
'— پروژه‌های ذخیره‌شده —': '— Saved projects —',
'پروژه‌های ذخیره‌شده': 'Saved projects',
'📂 بازکردن': '📂 Open',
'بازکردن پروژه انتخاب‌شده': 'Open selected project',
'حذف پروژه انتخاب‌شده': 'Delete selected project',
'پیش‌نمایش': 'Preview',
'نمایش محدوده امن اینستاگرام/تیک‌تاک/یوتیوب روی پیش‌نمایش': 'Toggle Instagram/TikTok/YouTube Safe-Zone overlay',
'ویدیوها را داخل این تب رها کن': 'Drop videos into this tab',
'یا «انتخاب فایل» را بزن': 'or click "Choose Files"',
'قطعه قبلی': 'Previous clip',
'قطعه بعدی': 'Next clip',
'▶ پخش': '▶ Play',
'⏸ توقف': '⏸ Pause',
'بکشید برای تغییر اندازه (دوبار کلیک = پیش‌فرض)': 'Drag to resize (double-click = reset)',
'بکشید برای تغییر ارتفاع تایم‌لاین (دوبار کلیک = پیش‌فرض)': 'Drag to resize timeline height (double-click = reset)',
'📁 فایل‌ها': '📁 Media',
'⚙️ تنظیمات و موزیک': '⚙️ Settings & BGM',
'💡 راهنما': '💡 Tips',
'رها کردن ویدیو / عکس / صدا': 'Drop video / image / audio',
'ویدیوها و تصاویر به ترتیب روی لاین تصویر می‌نشینند؛ فایل‌های صوتی (MP3/WAV) به لاین «صداگذاری» می‌روند و هوشمند همگام می‌شوند.': 'Videos & images stack on the video lane; audio files (MP3/WAV) go to the dub lane and smart-sync automatically.',
'انتخاب فایل...': 'Choose Files...',
'کتابخانه فایل‌ها': 'Media Bin',
'۰ فایل': '0 files',
'نسبت تصویر': 'Aspect Ratio',
'9:16 — عمودی': '9:16 — Vertical',
'16:9 — افقی': '16:9 — Landscape',
'1:1 — مربعی': '1:1 — Square',
'کادر خروجی': 'Framing',
'پر کردن کادر (کراپ وسط)': 'Cover (center crop)',
'جا دادن کامل (پس‌زمینه مشکی)': 'Contain (black bars)',
'رزولوشن': 'Resolution',
'1080×1920 — Full HD عمودی': '1080×1920 — Full HD Vertical',
'720×1280 — HD عمودی': '720×1280 — HD Vertical',
'1920×1080 — Full HD افقی': '1920×1080 — Full HD Landscape',
'1280×720 — HD افقی': '1280×720 — HD Landscape',
'1080×1080 — Full HD مربعی': '1080×1080 — Full HD Square',
'720×720 — HD مربعی': '720×720 — HD Square',
'نرخ فریم': 'Frame Rate',
'🎵 انتخاب موزیک': '🎵 Pick Music',
'انتخاب موزیک پس‌زمینه (MP3/WAV)': 'Pick background music (MP3/WAV)',
'بدون موزیک': 'No music',
'حذف موزیک پس‌زمینه': 'Remove background music',
'صدای موزیک': 'Music Volume',
'داکینگ خودکار روی گفتار': 'Auto-ducking on speech',
'تکرار خودکار (Loop)': 'Auto-loop',
'✨ ترنزیشن بین کلیپ‌ها': '✨ Clip Transition',
'بدون ترنزیشن': 'No transition',
'Wipe چپ': 'Wipe Left',
'Wipe راست': 'Wipe Right',
'Slide بالا': 'Slide Up',
'مدت (ثانیه)': 'Duration (s)',
'📌 چیدمان خودکار با مارکر': '📌 Auto-layout with markers',
'چیدمان خودکار تصاویر و کلیپ‌ها بر اساس مارکرهای متنی': 'Auto-arrange images & clips from text markers',
'ساخت زیرنویس از متن مارکرها': 'Create subtitle cues from markers',
'✨ چیدمان خودکار روی تایم‌لاین': '✨ Apply Marker Layout',
'پخش تصاویر/کلیپ‌ها به ترتیب روی مدت هر مارکر': 'Distribute images/clips across each marker duration',
'تایم‌لاین': 'Timeline',
'۰ قطعه': '0 clips',
'پاک کردن همه': 'Clear All',
'↶ بازگردانی': '↶ Undo',
'بازگردانی آخرین تغییر (Ctrl+Z)': 'Undo last change (Ctrl+Z)',
'↷ ازنو': '↷ Redo',
'ازنوی تغییرِ بازگردانی‌شده (Ctrl+Y)': 'Redo undone change (Ctrl+Y)',
'✂ برش در خط پخش': '✂ Split at Playhead',
'✂ برش صداگذاری در خط پخش': '✂ Split Dub at Playhead',
'برش قطعه در محل خط پخش (کلید S)': 'Split clip at playhead (key S)',
'برش صداگذاری انتخاب‌شده در محل خط پخش (کلید S) — ویدیو دست نمی‌خورد': 'Split selected dub at playhead (key S) — video untouched',
'🗑 حذف قطعه': '🗑 Delete Clip',
'حذف قطعه انتخاب‌شده (کلید Delete)': 'Delete selected clip (key Delete)',
'🔗 صدا متصل': '🔗 Linked Audio',
'🔗 صدا متصل به ویدیو': '🔗 Audio Linked to Video',
'🔓 صدا جدا از ویدیو': '🔓 Audio Unlinked',
'اتصال یا جدا کردن صدای قطعه از ویدیو': 'Link or unlink clip audio from video',
'🔇 بی‌صدای صدای اصلی': '🔇 Mute Original Audio',
'🔊 صدای اصلی بی‌صدا (بازگرداندن)': '🔊 Unmute Original Audio',
'بی‌صدا کردن صدای اصلی ویدیو — در پیش‌نمایش و خروجی اثری از صدای اصلی نمی‌ماند؛ صداگذاری‌ها دست‌نخورده‌اند': 'Mute original video audio — keeps dub lane intact',
'🔕 حذف صدای اصلی': '🔕 Delete Original Audio',
'حذف صدای اصلی ویدیو برای همیشه — بعد از آن خروجی فقط صداگذاری (یا سکوت) دارد (Ctrl+Z برمی‌گرداند)': 'Delete original audio permanently (undoable via Ctrl+Z)',
'🎙 افزودن صداگذاری': '🎙 Add Dub Audio',
'افزودن فایل صدا (MP3 / WAV / M4A) به لاین صداگذاری': 'Add audio file (MP3 / WAV / M4A) to the dub lane',
'🎯 همگام‌سازی هوشمند': '🎯 Smart Sync',
'همگام‌سازی هوشمند صداگذاری با موج صدای اصلی': 'Smart-sync dub audio against the original waveform',
'📏 هم‌اندازه با صداگذاری': '📏 Fit to Dub',
'ابتدای صداگذاری را به ابتدای ویدیوی زیر آن می‌چسباند و با تنظیم سرعت ویدیو، طول ویدیو را دقیقاً برابر صداگذاری می‌کند (تصویر و صدا هم‌زمان)': 'Align dub start with video and adjust video speed to match dub length',
'🧠 هم‌ترازی هوشمند امواج': '🧠 Wave Align',
'هم‌ترازی هوشمند امواج: فقط از بخش‌های بی‌صدای صداگذاری برش می‌زند تا هر دیالوگ روی موج صدای اصلی ویدیو بنشیند — تصویر و خود صدا دست نمی‌خورند': 'Trim only silent gaps in dub audio to align speech with original waveform',
'زوم': 'Zoom',
'جا شدن': 'Fit',
'جا شدن ✓': 'Fit ✓',
'تنظیم زوم برای دیدن کل تایم‌لاین': 'Fit zoom to show the entire timeline',
'⏩ سرعت': '⏩ Speed',
'⏩ سرعت ویدیو': '⏩ Video Speed',
'🎙 سرعت صداگذاری': '🎙 Dub Speed',
'🎧 سرعت صدای اصلی (جدا از ویدیو)': '🎧 Original Audio Speed (unlinked)',
'کاهش سرعت — ۰٫۰۵ (با Shift: ۰٫۰۱)': 'Decrease speed by 0.05 (Shift: 0.01)',
'افزایش سرعت — ۰٫۰۵ (با Shift: ۰٫۰۱)': 'Increase speed by 0.05 (Shift: 0.01)',
'کشیدن برای تنظیم سرعت': 'Drag to adjust speed',
'مقدار دقیق سرعت (۰٫۱ تا ۸) — مثلاً 1.25': 'Exact speed value (0.1 to 8) — e.g. 1.25',
'زمان': 'Time',
'ویدیو': 'Video',
'صدا': 'Audio',
'صداگذاری': 'Dub',
'زیرنویس': 'Subtitles',
'عکس': 'Image',
'موزیک': 'Music',
'سکوت': 'Silence',
'بدون صدا': 'No Audio',
'جایگزین با صداگذاری': 'Replaced by Dub',
'هنوز قطعه‌ای نیست — ویدیوها را داخل همین تب رها کن یا «انتخاب فایل» را بزن': 'No clips yet — drop videos here or click "Choose Files"',
'هنوز فایلی اضافه نشده — ویدیو، عکس یا صدا را رها کن یا «انتخاب فایل...» را بزن.': 'No media added yet — drop video, image, or audio, or click "Choose Files...".',
'فایل صدای دوم (MP3 / WAV / M4A) را اینجا رها کن یا «افزودن صداگذاری» را بزن — هوشمند روی صدای اصلی همگام می‌شود': 'Drop a dub audio file (MP3/WAV/M4A) here or click "Add Dub Audio" to smart-sync',
'زیرنویسی نیست — «📝 استودیوی زیرنویس» پایین را باز کن یا فایل SRT/VTT را رها کن': 'No subtitles yet — open Subtitle Studio below or drop an SRT/VTT file',
'▾ 📝 استودیوی زیرنویس': '▾ 📝 Subtitle Studio',
'▸ 📝 استودیوی زیرنویس': '▸ 📝 Subtitle Studio',
'باز و بسته کردن استودیوی زیرنویس': 'Expand or collapse Subtitle Studio',
'۰ زیرنویس': '0 cues',
'🤖 زیرنویس خودکار': '🤖 Auto Subtitles',
'ساخت خودکار زیرنویس از صدای تایم‌لاین با Whisper': 'Generate subtitles automatically with Whisper',
'زبان گفتار': 'Speech language',
'تشخیص خودکار': 'Auto detect',
'مدل Whisper': 'Whisper model',
'حداکثر طول هر زیرنویس': 'Max chars per cue',
'۴۲ کاراکتر (استاندارد)': '42 chars (Standard)',
'۲۵ کاراکتر (ریلز)': '25 chars (Reels)',
'۷۵ کاراکتر (بلند)': '75 chars (Long)',
'فیلتر عصبی تشخیص گفتار Silero VAD': 'Silero VAD neural speech filter',
'🎯 فیلتر عصبی گفتار (Silero VAD)': '🎯 Neural VAD (Silero)',
'📂 ایمپورت SRT/VTT': '📂 Import SRT/VTT',
'➕ ردیف جدید': '➕ Add Cue',
'افزودن زیرنویس جدید در محل خط پخش': 'Add new subtitle cue at playhead',
'🛠️ رفع خطاها': '🛠️ Fix Errors',
'اصلاح خودکار هم‌پوشانی، طول، شکست خط و حروف عربی/فارسی': 'Auto-fix overlaps, durations, line breaks & Persian/Arabic glyphs',
'⏱️ شیفت (ثانیه)': '⏱️ Shift (s)',
'مقدار جابه‌جایی زمانی همه زیرنویس‌ها (مثبت یا منفی)': 'Time shift all cues (positive or negative seconds)',
'اعمال': 'Apply',
'💾 ASS': '💾 ASS',
'دانلود فایل ASS با استایل کامل (قابل استفاده در پریمیر/کپ‌کات/FFmpeg)': 'Download styled ASS subtitle file',
'🔍 جستجو/جایگزینی': '🔍 Find / Replace',
'نمایش یا بستن جستجو و جایگزینی': 'Toggle Find & Replace bar',
'🔍 جستجو': '🔍 Find',
'متن مورد جستجو...': 'Text to find...',
'جایگزینی با': 'Replace with',
'متن جایگزین...': 'Replacement text...',
'🔁 جایگزینی همه': '🔁 Replace All',
'جایگزینی همه موارد در تمام زیرنویس‌ها (یک مرحله بازگشت)': 'Replace all matches across all cues (single undo step)',
'🎨 پریست‌های آماده': '🎨 CapCut Presets',
'💾 ذخیره استایل من': '💾 Save My Style',
'ذخیره استایل فعلی به‌عنوان «استایل من»': 'Save current style as "My Style"',
'⭐ استایل من': '⭐ My Style',
'اعمال استایل ذخیره‌شده من': 'Apply saved custom style',
'استایل ذخیره‌شده من': 'My saved style',
'کلاسیک سفید': 'Classic White',
'کپ‌کات زرد پاپ': 'CapCut Pop Yellow',
'نئون فیروزه‌ای': 'Neon Cyan',
'باکس سینمایی': 'Cinema Box',
'وایرال بولد': 'Viral Bold',
'کارائوکه سبز': 'Karaoke Green',
'تیتر خبری': 'News Lower-Third',
'مینیمال تمیز': 'Minimal Clean',
'🎨 استایل و رنگ': '🎨 Style & Color',
'🖼 کادر و موقعیت': '🖼 Box & Position',
'🌐 دوزبانه و ترجمه': '🌐 Bilingual & Translate',
'فونت': 'Font',
'اندازه فونت': 'Font Size',
'ضخیم (B)': 'Bold (B)',
'کج (I)': 'Italic (I)',
'فاصله حروف': 'Letter Spacing',
'جهت متن': 'Text Direction',
'خودکار': 'Auto',
'راست‌به‌چپ (RTL)': 'RTL',
'چپ‌به‌راست (LTR)': 'LTR',
'رنگ اصلی': 'Primary Color',
'رنگ کلمه فعال': 'Active Word Color',
'افکت کلمه‌ای': 'Word Effect',
'عادی (خاموش)': 'Normal (Off)',
'هایلایت کلمه (CapCut)': 'Word Highlight (CapCut)',
'پاپ کلمه (Pop)': 'Word Pop',
'باکس کلمه (Pill)': 'Word Box (Pill)',
'رنگ دورخط': 'Outline Color',
'ضخامت دورخط': 'Outline Width',
'رنگ سایه': 'Shadow Color',
'عمق سایه': 'Shadow Depth',
'شفافیت سایه (٪)': 'Shadow Opacity (%)',
'جعبه پس‌زمینه': 'Background Box',
'رنگ پس‌زمینه': 'Background Color',
'شفافیت پس‌زمینه (٪)': 'Background Opacity (%)',
'پدینگ کادر': 'Box Padding',
'موقعیت عمودی': 'Vertical Position',
'پایین': 'Bottom',
'وسط': 'Middle',
'بالا': 'Top',
'چینش افقی': 'Horizontal Align',
'راست': 'Right',
'چپ': 'Left',
'فاصله از لبه': 'Edge Margin',
'سوزاندن زیرنویس در خروجی MP4': 'Burn subtitles into MP4 export',
'اگر فعال باشد، زیرنویس‌ها هنگام خروجی MP4 روی تصویر سوزانده می‌شوند': 'When enabled, subtitles are burned onto the exported MP4 video',
'نمایش خط دوم (دوزبانه)': 'Show second line (bilingual)',
'نمایش خط دوم ترجمه زیر خط اول': 'Show translated second line below primary line',
'رنگ خط دوم': 'Second Line Color',
'اندازه خط دوم (٪)': 'Second Line Scale (%)',
'زبان مقصد': 'Target Language',
'حالت ترجمه': 'Translation Mode',
'افزودن به‌عنوان خط دوم (دوزبانه)': 'Add as second line (bilingual)',
'جایگزینی متن اصلی': 'Replace primary text',
'🌐 ترجمه خودکار (Gemini رایگان)': '🌐 Auto-Translate (Free Gemini)',
'ترجمه خودکار همه زیرنویس‌ها با Gemini رایگان': 'Auto-translate all cues with free Gemini',
'📂 ایمپورت SRT خط دوم': '📂 Import 2nd-Line SRT',
'جفت‌سازی آفلاین خط دوم از فایل SRT ترجمه‌شده': 'Pair translated second-line SRT offline',
'هنوز زیرنویسی نیست — «زیرنویس خودکار (Whisper)» را بزن، فایل SRT/VTT ایمپورت کن یا «ردیف جدید» بساز.': 'No cues yet — run Auto Subtitles, import SRT/VTT, or click Add Cue.',
'⬇ خروجی صدا MP3': '⬇ Export Audio MP3',
'⏹️ توقف': '⏹️ Stop',
'توقف خروجی‌گرفتن در حال اجرا': 'Cancel running export',
'آماده': 'Ready',
'📂 باز کردن پوشه مقصد': '📂 Open Output Folder',
'+ تایم‌لاین': '+ Timeline',
'افزودن دوباره این فایل به تایم‌لاین': 'Re-add this file to the timeline',
'حذف از کتابخانه': 'Remove from media bin',
'برای حذف قطعی دوباره بزن': 'Click again to confirm deletion',
'تأیید؟': 'Confirm?',
'متن زیرنویس...': 'Subtitle text...',
'خط دوم / ترجمه...': 'Second line / translation...',
'شروع (ثانیه)': 'Start (s)',
'پایان (ثانیه)': 'End (s)',
'تقسیم در محل خط پخش': 'Split at playhead',
'ادغام با زیرنویس بعدی': 'Merge with next cue',
'حذف زیرنویس': 'Delete cue',
'زیرنویس جدید': 'New subtitle',
'کشیدن برای برش ابتدای ویدیو': 'Drag to trim video start',
'کشیدن برای برش انتهای ویدیو': 'Drag to trim video end',
'کشیدن برای برش ابتدای صدا': 'Drag to trim audio start',
'کشیدن برای برش انتهای صدا': 'Drag to trim audio end',
'کشیدن برای برش ابتدای صداگذاری': 'Drag to trim dub start',
'کشیدن برای برش انتهای صداگذاری': 'Drag to trim dub end',
'کشیدن برای تغییر زمان شروع زیرنویس': 'Drag to change cue start',
'کشیدن برای تغییر زمان پایان زیرنویس': 'Drag to change cue end',
'تصویر ثابت — تا ۶۰ ثانیه قابل کشیدن است': 'Still image — draggable up to 60s',
'صدای اصلی این قطعه بی‌صدا شده — در پیش‌نمایش و خروجی پخش نمی‌شود': 'Original audio muted for this clip',
'سرعت پخش ویدیو': 'Video playback speed',
'سرعت پخش صداگذاری': 'Dub playback speed',
'شباهت موج صدا با صدای اصلی': 'Waveform similarity vs original audio',
'برش هوشمند: فقط سکوت‌ها برش خورده — دیالوگ روی موج صدای اصلی': 'Smart trim: only silences cut to match original speech',
'ویدیوها را داخل همین تب رها کن؛ هر کدام روی لایه‌ی «ویدیو» و صدایش روی لایه‌ی «صدا» می‌نشیند.': 'Drop videos here; each clip lands on Video with its waveform on Audio.',
'برش: لبه‌ی چپ یا راست قطعه را بکش؛ یا خط پخش را وسط قطعه بگذار و «برش در خط پخش» (S) را بزن.': 'Trim: drag clip edges, or place the playhead and press Split (S).',
'برای برش جدا از تصویر، اول «صدا جدا» را بزن یا مستقیم لبه‌ی موج صدا را بکش؛ صدا تا انتهای قطعه با سکوت پر می‌شود.': 'Unlink audio or drag the waveform edge to trim sound independently from video.',
'لاین «صداگذاری»: فایل صدای دوم (MP3/WAV) را رها کن؛ موج صدا با صدای اصلی مقایسه و روی همان نقطه همگام می‌شود و جای صدای اصلی را می‌گیرد — بدون هوش مصنوعی.': 'Dub lane: drop MP3/WAV voiceover to smart-sync with the original waveform (no AI required).',
'خروجی ویدیو MP4 با نسبت تصویر انتخابی است: 9:16 عمودی، 16:9 افقی یا 1:1 مربعی (کادر و رزولوشن با هم هماهنگ می‌شوند)؛ خروجی صدا یک MP3 جداگانه دقیقاً مطابق لایه‌ی صدا (با صداگذاری‌ها).': 'Export MP4 in 9:16, 16:9, or 1:1 aspect ratio, or export a standalone MP3 matching the active audio mix.',
'Ctrl+Z بازگردانی و Ctrl+Y ازنو. اگر یک صداگذاری انتخاب باشد، «برش در خط پخش» (S) فقط همان صداگذاری را برش می‌زند و به ویدیو کاری ندارد؛ برای برش ویدیو اول یک قطعه‌ی ویدیو را انتخاب کن.': 'Ctrl+Z Undo / Ctrl+Y Redo. Split (S) cuts only the selected dub if active, or the selected video clip.',
'سرعت: روی هر کلیپ (ویدیو یا صداگذاری) کلیک کن و از نوار «سرعت» مقدار دقیق را بده — ۱ عادی، ۲ دو برابر سریع‌تر، ۰٫۵ دو برابر آهسته‌تر. صدای اول به‌طور پیش‌فرض همراه ویدیو تغییر می‌کند؛ با دوبار کلیک روی موج صدا، سرعت صدای اول را جدا از ویدیو تنظیم کن.': 'Speed: select any clip or dub to adjust speed (0.1x–8x). Double-click an audio waveform to unlink and adjust audio speed separately.',
'دو دکمه‌ی کمکی صداگذاری (اول صداگذاری را انتخاب کن): «📏 هم‌اندازه با صداگذاری» ابتدای صداگذاری را به ابتدای ویدیو می‌چسباند و با افزایش سرعت ویدیو طولش را برابر صداگذاری می‌کند؛ «🧠 هم‌ترازی هوشمند امواج» فقط از بخش‌های بی‌صدای صداگذاری برش می‌زند تا دیالوگ‌ها دقیقاً روی موج صدای اصلی بنشینند — بدون تغییر تصویر. برای بهترین نتیجه اول «هم‌اندازه» و بعد «هم‌ترازی امواج».': 'Dub helpers: "Fit to Dub" adjusts video speed to match dub length; "Wave Align" cuts only silent gaps in dub audio to align dialogue cleanly.',
'صدای اصلی: «🔇 بی‌صدای صدای اصلی» صدای اصلی ویدیو را بی‌صدا می‌کند (در پیش‌نمایش و خروجی MP4/MP3 پخش نمی‌شود، ولی موج و برش‌هایش سر جای خود می‌مانند و با یک کلیک دیگر برمی‌گردد)؛ «🔕 حذف صدای اصلی» صدای اصلی را برای همیشه از تایم‌لاین پاک می‌کند تا خروجی فقط صداگذاری (یا سکوت) داشته باشد — بعد از پایان کار بزن. اگر یک قطعه‌ی ویدیو انتخاب باشد فقط همان، وگرنه همه‌ی ویدیوها.': 'Original audio: Mute hides original sound while preserving cuts/waveforms; Delete removes original audio permanently (undoable via Ctrl+Z).'
};
var VE_PHRASES = [
['خروجی ویدیو MP4', 'Export Video MP4'],
['چیزی برای بازگردانی نیست', 'Nothing to undo'],
['چیزی برای ازنو نیست', 'Nothing to redo'],
['↶ بازگردانی شد', '↶ Undone'],
['مرحله‌ی دیگر هم قابل بازگردانی است', 'more steps available'],
['↷ ازنو شد', '↷ Redone'],
['فایل ویدیویی، تصویری یا صوتی مناسبی پیدا نشد', 'No compatible video, image, or audio file found'],
['در حال افزودن صداگذاری', 'Adding dub audio'],
['در حال افزودن موزیک', 'Adding music'],
['در حال افزودن', 'Adding'],
['به تایم‌لاین اضافه شد', 'added to timeline'],
['دوباره به لاین صداگذاری اضافه شد', 're-added to dub lane'],
['دوباره به تایم‌لاین اضافه شد', 're-added to timeline'],
['خطا در افزودن صداگذاری', 'Error adding dub audio'],
['خطا در افزودن موزیک', 'Error adding music'],
['خطا در افزودن', 'Error adding'],
['خطا در آپلود صداگذاری', 'Error uploading dub audio'],
['خطا در آپلود موزیک', 'Error uploading music'],
['خطا در آپلود', 'Error uploading'],
['ارتباط با سرور برقرار نشد', 'Could not connect to the server'],
['تایم‌لاین پاک شد — با Ctrl+Z می‌توانی بازگردانی کنی', 'Timeline cleared — press Ctrl+Z to undo'],
['تایم‌لاین پاک شد', 'Timeline cleared'],
['تایم‌لاین خالی شد', 'Timeline is empty'],
['تایم‌لاین خالی است', 'Timeline is empty'],
['تایم‌لاین خیلی کوتاه است', 'Timeline is too short'],
['هیچ صداگذاری‌ای در لاین سوم نیست', 'No dub clips on the dub lane'],
['هیچ صداگذاری آماده‌ای در لاین سوم نیست', 'No ready dub clips on the dub lane'],
['اول حداقل یک ویدیو به تایم‌لاین اضافه کن', 'Add at least one video to the timeline first'],
['اول حداقل یک ویدیو اضافه کن', 'Add at least one video first'],
['اول تصویر یا ویدیو اضافه کن', 'Add an image or video first'],
['اول ویدیو اضافه کن', 'Add a video first'],
['اول یک قطعه را در تایم‌لاین انتخاب کن', 'Select a clip on the timeline first'],
['صبر کن تا افزودن کلیپ‌ها تمام شود', 'Wait until clip uploads finish'],
['همگام‌سازی خوب', 'Good sync'],
['همگام‌سازی متوسط', 'Fair sync'],
['هم‌ترازی خوب', 'Good alignment'],
['هم‌ترازی متوسط', 'Fair alignment'],
['شباهت کم — با کشیدن دستی تنظیم کن', 'Low match — drag to fine-tune'],
['شباهت کم — دستی تنظیم کن', 'Low match — adjust manually'],
['صداگذاری روی صدای اصلی همگام شد', 'Dub synced to original audio'],
['همگام‌سازی هوشمند', 'Smart sync'],
['انجام شد', 'completed'],
['انجام نشد', 'failed'],
['دلیل نامشخص', 'Unknown reason'],
['خطای نامشخص', 'Unknown error'],
['در حال ساخت ویدیو', 'Rendering video'],
['در حال ساخت فایل MP3', 'Building MP3 audio'],
['در حال ساخت زیرنویس خودکار', 'Generating auto subtitles'],
['در حال ساخت فایل SRT', 'Generating SRT file'],
['در حال ساخت فایل ASS با استایل کامل', 'Generating styled ASS file'],
['در حال بررسی و اصلاح زیرنویس‌ها', 'Checking & fixing subtitles'],
['در حال ترجمه', 'Translating'],
['در حال ذخیره پروژه', 'Saving project'],
['در حال بازکردن پروژه', 'Opening project'],
['در حال توقف خروجی‌گرفتن', 'Cancelling export'],
['رندر ویدیو', 'Video render'],
['ساخت MP3', 'Audio export'],
['تمام شد ✓', 'Done ✓'],
['خروجی‌گرفتن متوقف شد', 'Export cancelled'],
['خروجی‌گرفتن ناموفق بود', 'Export failed'],
['پریست', 'Preset'],
['اعمال شد', 'applied'],
['استایل من', 'My Style'],
['استایل فعلی به‌عنوان', 'Current style saved as'],
['ذخیره شد', 'saved'],
['فایل زیرنویس', 'subtitle file'],
['ایمپورت شد', 'imported'],
['دانلود شد', 'downloaded'],
['حذف شد', 'deleted'],
['باز شد', 'opened'],
['به‌روز شد', 'updated'],
['شیفت شدند', 'shifted'],
['جایگزین شد', 'replaced'],
['در دسترس نبود', 'unavailable'],
['آخرین ذخیره:', 'Last saved:'],
['هنوز پروژه‌ای ذخیره نشده', 'No saved projects yet'],
['نام پروژه را وارد کن', 'Enter a project name'],
['از فهرست یک پروژه انتخاب کن', 'Select a project from the list'],
['موزیک پس‌زمینه', 'Background music'],
['بدون موزیک', 'No music'],
['موزیک نامشخص', 'Unknown music'],
['آغاز', 'Start'],
['شروع', 'Start'],
['پایان', 'End'],
['طول روی تایم‌لاین', 'Timeline length'],
['طول قطعه', 'Clip length'],
['طول صداگذاری', 'Dub length'],
['طول ویدیو', 'Video length'],
['سرعت ویدیو', 'Video speed'],
['سرعت صداگذاری', 'Dub speed'],
['سرعت صدای اصلی', 'Original audio speed'],
['صدای اصلی', 'Original audio'],
['صداگذاری', 'Dub'],
['زیرنویس‌ها', 'Subtitles'],
['زیرنویس', 'Subtitle'],
['قطعه', 'clip'],
['فایل', 'file'],
['کلیپ', 'clip'],
['ثانیه', 's'],
['پیکسل بر ثانیه', 'px/s'],
['شباهت', 'match'],
['سرعت', 'speed'],
['برش', 'Trim'],
['خطا:', 'Error:'],
['خطا در', 'Error in'],
['خطا', 'Error'],
['پخش به پایان رسید', 'Playback finished'],
['تصویر ثابت', 'Still image'],
['صدا دارد', 'Has audio'],
['بی‌صدا', 'Muted'],
['جدا از ویدیو', 'Unlinked'],
['متصل به ویدیو', 'Linked'],
['همراه ویدیو', 'Linked'],
['بازگرداندن', 'Restore'],
['اندازه پیش‌فرض بازگردانده شد', 'Default panel size restored'],
['ارتفاع پیش‌فرض تایم‌لاین بازگردانده شد', 'Default timeline height restored'],
['ترنزیشن بین کلیپ‌ها خاموش شد', 'Clip transitions turned off'],
['ترنزیشن بین کلیپ‌ها:', 'Clip transition:'],
['راهنمای Safe-Zone روشن شد — نواحی خطر UI را خالی نگه دار', 'Safe-Zone overlay ON — keep UI danger areas clear'],
['راهنمای Safe-Zone خاموش شد', 'Safe-Zone overlay OFF'],
['نمایش خط دوم (دوزبانه) روشن شد', 'Bilingual second line ON'],
['نمایش خط دوم خاموش شد', 'Bilingual second line OFF'],
['مارکری پیدا نشد', 'No valid markers found'],
['مارکر روی تایم‌لاین چیده شد', 'markers arranged on timeline'],
['زیرنویس خودکار آماده شد', 'Auto subtitles ready'],
['زیرنویس خودکار متوقف شد', 'Auto subtitles cancelled'],
['زیرنویس خودکار ناموفق بود', 'Auto subtitles failed'],
['پروژه‌های ذخیره‌شده', 'Saved projects'],
['ویدیویی بارگذاری نشده', 'No video loaded'],
['برای تنظیم جدا سرعت صدا، روی موج صدا دوبار کلیک کن', 'Double-click the audio waveform to adjust audio speed independently'],
['روی یک کلیپ (ویدیو یا صداگذاری) کلیک کن تا سرعتش را تنظیم کنی', 'Click any clip or dub to adjust its speed'],
['قطعه انتخاب شد', 'Clip selected'],
['قطعه انتخاب‌شده:', 'Selected clip:'],
['صداگذاری انتخاب شد:', 'Dub selected:'],
['زیرنویس انتخاب شد:', 'Cue selected:'],
['جابه‌جایی صداگذاری:', 'Moving dub:'],
['جابه‌جایی زیرنویس:', 'Moving cue:'],
['زمان زیرنویس:', 'Cue timing:'],
['پخش شد', 'played'],
['اضافه شد', 'added'],
['برش خورد', 'split'],
['تا', 'to'],
['از', 'from'],
['و', '&'],
['٪', '%'],
['،', ','],
['«', '"'],
['»', '"']
];
function _veTr(s) {
if (s == null) return '';
var raw = String(s);
if (_veIsFa() || !/[\u0600-\u06FF]/.test(raw)) return raw;
var trimmed = raw.trim();
if (VE_EXACT[trimmed]) {
var lead = raw.match(/^\s*/)[0];
var trail = raw.match(/\s*$/)[0];
return lead + VE_EXACT[trimmed] + trail;
}
var out = _veToLatinDigits(raw);
for (var i = 0; i < VE_PHRASES.length; i++) {
var fa = VE_PHRASES[i][0], en = VE_PHRASES[i][1];
if (out.indexOf(fa) !== -1) out = out.split(fa).join(en);
}
out = out.replace(/[\u0600-\u06FF\u200c]+/g, '').replace(/\(\s*\)/g, '').replace(/\s{2,}/g, ' ').trim();
return out || raw;
}
function _veApplyDomLang(lang) {
var root = document.getElementById('tab_videoedit');
if (!root) return;
if (window.hzApplyMap) window.hzApplyMap(root, VE_EXACT, lang);
var subLang = document.getElementById('hzv-sub-lang');
if (subLang) {
Array.prototype.forEach.call(subLang.options, function (opt) {
if (opt.value === 'fa') opt.textContent = lang === 'fa' ? 'فارسی (fa)' : 'Persian (fa)';
else if (opt.value === 'ar') opt.textContent = lang === 'fa' ? 'العربية (ar)' : 'Arabic (ar)';
else if (opt.value === 'auto') opt.textContent = lang === 'fa' ? 'تشخیص خودکار' : 'Auto detect';
});
}
var trLang = document.getElementById('hzv-sub-tr-lang');
if (trLang) {
Array.prototype.forEach.call(trLang.options, function (opt) {
if (opt.value === 'fa') opt.textContent = lang === 'fa' ? 'فارسی' : 'Persian';
else if (opt.value === 'ar') opt.textContent = lang === 'fa' ? 'العربية' : 'Arabic';
});
}
var ar = (ui && ui.aspect && ui.aspect.value) || '9:16';
if (ui && ui.expVideo) ui.expVideo.textContent = lang === 'fa' ? ('⬇ خروجی ویدیو MP4 (' + ar + ')') : ('⬇ Export Video MP4 (' + ar + ')');
var mt = document.getElementById('hzv-marker-text');
if (mt) mt.setAttribute('placeholder', lang === 'fa'
? '00:00 معرفی\n00:05 صحنه اول\n00:12 صحنه دوم\nیا JSON: [{"start":0,"end":5,"text":"معرفی"}]'
: '00:00 Intro\n00:05 Scene 1\n00:12 Scene 2\nOr JSON: [{"start":0,"end":5,"text":"Intro"}]');
try { renderPresets(state.subPresetActive); } catch (e) {}
try { updateToolbar(); } catch (e) {}
try { updateSpeedUI(); } catch (e) {}
try { renderMediaBin(); } catch (e) {}
try { if (ui && ui.status && ui.status.dataset.hzRawStatus) ui.status.textContent = _veTr(ui.status.dataset.hzRawStatus); } catch (e) {}
try { renderTimeline(); } catch (e) {}
try { renderSubRows(); } catch (e) {}
try { renderBgmUI(); } catch (e) {}
try { if (ui && ui.projList && ui.projList.options && ui.projList.options.length) {
var o0 = ui.projList.options[0];
if (o0 && o0.value === '') o0.textContent = _veTr(o0.dataset.hzOrigFa || o0.textContent);
} } catch (e) {}
if (lang === 'en') {
_veSweepEn(root);
}
}
function _veSweepEn(root) {
if (!root || _veIsFa()) return;
var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
var node;
while ((node = walker.nextNode())) {
var p = node.parentElement;
if (!p) continue;
var tag = p.tagName;
if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'CODE' || tag === 'PRE') continue;
if (p.closest && p.closest('#hzv-sub-lang, #hzv-sub-tr-lang')) continue;
var raw = node.nodeValue;
if (/[\u0600-\u06FF]/.test(raw)) {
if (node._hzOrigFa == null) node._hzOrigFa = raw;
node.nodeValue = _veTr(raw);
}
}
root.querySelectorAll('[title],[placeholder],[aria-label]').forEach(function (el) {
['title', 'placeholder', 'aria-label'].forEach(function (attr) {
if (!el.hasAttribute(attr)) return;
var val = el.getAttribute(attr);
if (/[\u0600-\u06FF]/.test(val)) {
var key = 'hzOrig_' + attr;
if (el.dataset[key] == null) el.dataset[key] = val;
el.setAttribute(attr, _veTr(val));
}
});
});
}
window.HZ_ON_LANG_CHANGE = window.HZ_ON_LANG_CHANGE || [];
window.HZ_ON_LANG_CHANGE.push(function (lang) {
_veApplyDomLang(lang);
renderSubFontOptions();
});
var SPEED_MIN = 0.1;
var SPEED_MAX = 8;
var SPEED_PRESETS = [0.5, 0.75, 1, 1.25, 1.5, 2];
var DUB_PRE_PAD = 0.06;
var DUB_POST_PAD = 0.08;
var DUB_GAP_MERGE = 0.12;
var DUB_MAX_PIECES = 80;
var state = {
clips: [],
segs: [],
dubs: [],
subs: [],
selSubUid: '',
subStyle: {
font_name: 'Vazirmatn', font_size: 54, bold: true, italic: false,
letter_spacing: 0, line_spacing: 0,
primary_color: '#ffffff', active_color: '#facc15',
outline_color: '#000000', outline_width: 3,
shadow_color: '#000000', shadow_opacity: 65, shadow: 1.5,
box_bg: false, bg_color: '#000000', bg_opacity: 65, box_padding: 8,
alignment: 2, halign: 'center', margin_v: 90, dir: 'auto',
word_style: 'none', bilingual: false,
secondary_color: '#cbd5e1', secondary_scale: 78
},
safeZone: false,
translating: false,
subPresetActive: '',
burnSubs: true,
subStudioOpen: true,
subJobId: '',
transition: 'none',
transitionDur: 0.4,
bgm: null,
imgT0: null,
imgBase: 0,
hist: [],
future: [],
selUid: '',
selDubUid: '',
selPart: 'v',
activeSegUid: '',
playT: 0,
playing: false,
wantPlay: false,
switching: false,
pps: 90,
autoPps: true,
drag: null,
lastClick: null,
busy: false,
jobId: '',
seq: 0,
health: null,
chain: Promise.resolve(),
uidSeq: 0
};
var pendingSeek = null;
var ui = {};
function $(id) { return document.getElementById(id); }
function esc(s) {
return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
});
}
function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function r2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
function r3(n) { return Math.round((Number(n) || 0) * 1000) / 1000; }
function fmtTime(sec) {
sec = Math.max(0, Math.round(Number(sec) || 0));
var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
function p(n) { return (n < 10 ? '0' : '') + n; }
return h > 0 ? h + ':' + p(m) + ':' + p(s) : p(m) + ':' + p(s);
}
function fmtSec(sec) {
return (Math.round((Number(sec) || 0) * 100) / 100).toFixed(2) + 's';
}
function fmtBytes(n) {
n = Number(n) || 0;
if (n < 1024) return n + ' B';
if (n < 1048576) return Math.round(n / 1024) + ' KB';
if (n < 1073741824) return (n / 1048576).toFixed(1) + ' MB';
return (n / 1073741824).toFixed(2) + ' GB';
}
function closestEl(el, sel) {
while (el && el !== document) {
if (el.nodeType === 1 && el.matches && el.matches(sel)) return el;
el = el.parentNode;
}
return null;
}
function assetByUid(uid) {
for (var i = 0; i < state.clips.length; i++) {
if (state.clips[i].uid === uid) return state.clips[i];
}
return null;
}
function assetOf(seg) {
return seg ? assetByUid(seg.clipUid) : null;
}
function segIndex(uid) {
for (var i = 0; i < state.segs.length; i++) {
if (state.segs[i].uid === uid) return i;
}
return -1;
}
function segByUid(uid) {
var i = segIndex(uid);
return i >= 0 ? state.segs[i] : null;
}
function selectedSeg() { return segByUid(state.selUid); }
function cloneSegs(list) {
return list.map(function (s) {
return { uid: s.uid, clipUid: s.clipUid, vIn: s.vIn, vOut: s.vOut, aIn: s.aIn, aOut: s.aOut, link: !!s.link,
muted: !!s.muted, vSpeed: spOf(s.vSpeed), aSpeed: spOf(s.aSpeed) };
});
}
function cloneDubs(list) {
return list.map(function (d) {
return { uid: d.uid, clipUid: d.clipUid, tStart: d.tStart, dIn: d.dIn, dOut: d.dOut, dSpeed: spOf(d.dSpeed),
score: d.score, manual: !!d.manual, smart: !!d.smart, hold: Math.max(0, Number(d.hold) || 0) };
});
}
function cloneSubs(list) {
return (list || []).map(function (c) {
return {
uid: c.uid, start: Number(c.start) || 0, end: Number(c.end) || 0,
text: String(c.text || ''),
text2: String(c.text2 || ''),
words: Array.isArray(c.words) ? c.words.map(function (w) {
return { word: w.word, start: Number(w.start) || 0, end: Number(w.end) || 0 };
}) : null
};
});
}
function snapshot() {
return {
clips: state.clips.slice(),
segs: cloneSegs(state.segs),
dubs: cloneDubs(state.dubs),
subs: cloneSubs(state.subs),
bgm: state.bgm ? { clipUid: state.bgm.clipUid, volume: state.bgm.volume,
duck: !!state.bgm.duck, loop: !!state.bgm.loop } : null,
selUid: state.selUid,
selDubUid: state.selDubUid,
selSubUid: state.selSubUid,
selPart: state.selPart
};
}
var speedSnap = null;
var speedTimer = null;
function speedBegin() {
if (!speedSnap) speedSnap = snapshot();
if (speedTimer) { clearTimeout(speedTimer); speedTimer = null; }
}
function speedFlush() {
if (speedTimer) { clearTimeout(speedTimer); speedTimer = null; }
if (!speedSnap) return;
var before = speedSnap;
speedSnap = null;
var same = JSON.stringify(cloneSegs(before.segs)) === JSON.stringify(cloneSegs(state.segs)) &&
JSON.stringify(cloneDubs(before.dubs)) === JSON.stringify(cloneDubs(state.dubs)) &&
JSON.stringify(cloneSubs(before.subs)) === JSON.stringify(cloneSubs(state.subs));
if (same) return;
state.hist.push(before);
if (state.hist.length > HIST_MAX) state.hist.shift();
state.future.length = 0;
updateToolButtons(state.pps);
}
function speedTouched() {
if (speedTimer) clearTimeout(speedTimer);
speedTimer = setTimeout(speedFlush, 600);
}
function pushHistory() {
speedFlush();
state.hist.push(snapshot());
if (state.hist.length > HIST_MAX) state.hist.shift();
state.future.length = 0;
updateToolButtons(state.pps);
}
function applySnapshot(s) {
if (state.playing) pausePlayback();
state.clips = s.clips.slice();
state.segs = cloneSegs(s.segs);
state.dubs = cloneDubs(s.dubs);
state.subs = cloneSubs(s.subs || []);
state.bgm = s.bgm ? { clipUid: s.bgm.clipUid, volume: s.bgm.volume,
duck: !!s.bgm.duck, loop: !!s.bgm.loop } : null;
if (typeof renderBgmUI === 'function') renderBgmUI();
var wantSeg = s.selUid || '', wantDub = s.selDubUid || '', wantSub = s.selSubUid || '';
state.selUid = segByUid(wantSeg) ? wantSeg : '';
state.selDubUid = dubByUid(wantDub) ? wantDub : '';
state.selSubUid = subByUid(wantSub) ? wantSub : '';
state.selPart = s.selPart === 'a' ? 'a' : 'v';
state.activeSegUid = '';
state.playT = clamp(state.playT, 0, totalDur());
renderTimeline();
renderSubRows();
updatePreviewForPlayhead();
ensurePlayheadVisible();
}
function undo() {
if (state.busy || state.drag) return;
speedFlush();
if (!state.hist.length) { setStatus('چیزی برای بازگردانی نیست', 'warn'); return; }
state.future.push(snapshot());
applySnapshot(state.hist.pop());
setStatus('↶ بازگردانی شد' + (state.hist.length ? ' — ' + state.hist.length + ' مرحله‌ی دیگر هم قابل بازگردانی است' : ''), '');
}
function redo() {
if (state.busy || state.drag) return;
speedFlush();
if (!state.future.length) { setStatus('چیزی برای ازنو نیست', 'warn'); return; }
state.hist.push(snapshot());
applySnapshot(state.future.pop());
setStatus('↷ ازنو شد', '');
}
function spOf(v) {
v = Number(v);
return (isFinite(v) && v >= SPEED_MIN && v <= SPEED_MAX) ? v : 1;
}
function fmtSp(v) {
var n = Math.round(spOf(v) * 100) / 100;
return String(n);
}
function segDur(s) {
return Math.max(0, ((Number(s.vOut) || 0) - (Number(s.vIn) || 0)) / spOf(s.vSpeed));
}
function segASp(s) {
return s.link ? spOf(s.vSpeed) : spOf(s.aSpeed);
}
function segAudioSrcDur(s) {
return Math.max(0, (Number(s.aOut) || 0) - (Number(s.aIn) || 0));
}
function segAudioTL(s) { return segAudioSrcDur(s) / segASp(s); }
function segAudioPlayed(s) { return Math.min(segAudioTL(s), segDur(s)); }
function dubDur(d) {
return Math.max(0, ((Number(d.dOut) || 0) - (Number(d.dIn) || 0)) / spOf(d.dSpeed));
}
function segStartOf(i) {
var t = 0;
for (var k = 0; k < i && k < state.segs.length; k++) t += segDur(state.segs[k]);
return t;
}
function totalDur() {
var t = 0;
state.segs.forEach(function (s) { t += segDur(s); });
return t;
}
function layout() {
var out = [], t = 0;
state.segs.forEach(function (s) {
var d = segDur(s);
out.push({ seg: s, start: t, dur: d });
t += d;
});
out.total = t;
return out;
}
function segAt(t) {
var lay = layout();
if (!lay.length) return null;
t = clamp(Number(t) || 0, 0, lay.total);
for (var i = 0; i < lay.length; i++) {
var e = lay[i];
if (t < e.start + e.dur - 1e-9 || i === lay.length - 1) {
return { seg: e.seg, index: i, start: e.start, dur: e.dur, off: clamp(t - e.start, 0, e.dur) };
}
}
return null;
}
function activeHit() {
if (!state.activeSegUid) return null;
var lay = layout();
for (var i = 0; i < lay.length; i++) {
if (lay[i].seg.uid === state.activeSegUid) {
return { seg: lay[i].seg, index: i, start: lay[i].start, dur: lay[i].dur, off: 0 };
}
}
return null;
}
function hasAnyAudio() {
for (var i = 0; i < state.segs.length; i++) {
var s = state.segs[i], a = assetOf(s);
if (a && a.has_audio && (s.aOut - s.aIn) > 0.05) return true;
}
return false;
}
function setStatus(text, kind) {
if (!ui.status) return;
ui.status.dataset.hzRawStatus = text || '';
ui.status.textContent = _veTr(text || '');
ui.status.className = 'hzv-status' + (kind ? ' is-' + kind : '');
}
function setProgress(p) {
if (!ui.progFill) return;
p = Math.max(0, Math.min(1, Number(p) || 0));
ui.progFill.style.width = Math.round(p * 1000) / 10 + '%';
}
function showBanner(text) {
if (!ui.banner) return;
if (!text) { ui.banner.hidden = true; ui.banner.textContent = ''; return; }
ui.banner.hidden = false;
ui.banner.textContent = _veTr(text);
}
function focusPanel() {
if (!ui.panel) return;
try { ui.panel.focus({ preventScroll: true }); } catch (e) {
try { ui.panel.focus(); } catch (e2) {  }
}
}
var TEMPLATE = [
'<div class="hzv-shell">',
'  <div class="hzv-head">',
'    <div class="hzv-title"><span class="hzv-dot"></span> ادیتور ویدیو <small>تایم‌لاین چندلایه، برش و چسباندن کلیپ‌ها</small></div>',
'    <div class="hzv-chips">',
'      <span class="hzv-chip">MP4 · 9:16 / 16:9 / 1:1</span>',
'      <span class="hzv-chip">MP3 · audio</span>',
'      <span class="hzv-chip" id="hzv-ff-status">ffmpeg …</span>',
'    </div>',
'  </div>',
'  <div class="hzv-proj-bar">',
'    <input type="text" id="hzv-proj-name" class="hzv-proj-name" placeholder="نام پروژه…" maxlength="60" dir="auto" title="نام پروژه برای ذخیره یا بازکردن">',
'    <button type="button" class="hzv-btn hzv-btn-sm hzv-btn-primary" id="hzv-proj-save" title="ذخیره پروژه: کلیپ‌ها، تایم‌لاین، زیرنویس‌ها، موزیک و تنظیمات">💾 ذخیره پروژه</button>',
'    <select id="hzv-proj-list" class="hzv-proj-list" title="پروژه‌های ذخیره‌شده"><option value="">— پروژه‌های ذخیره‌شده —</option></select>',
'    <button type="button" class="hzv-btn hzv-btn-sm" id="hzv-proj-open" title="بازکردن پروژه انتخاب‌شده">📂 بازکردن</button>',
'    <button type="button" class="hzv-btn hzv-btn-sm hzv-btn-ghost" id="hzv-proj-del" title="حذف پروژه انتخاب‌شده">🗑</button>',
'    <span class="hzv-muted" id="hzv-proj-info"></span>',
'  </div>',
'  <div class="hzv-banner" id="hzv-banner" hidden></div>',
'  <div class="hzv-grid">',
'    <section class="hzv-panel hzv-stage-panel">',
'      <div class="hzv-panel-head"><span>پیش‌نمایش</span><span class="hzv-prev-head-right"><button type="button" class="hzv-btn hzv-btn-sm hzv-btn-ghost" id="hzv-safezone-btn" title="نمایش محدوده امن اینستاگرام/تیک‌تاک/یوتیوب روی پیش‌نمایش">📐 Safe-Zone</button><span class="hzv-muted" id="hzv-prev-info"></span></span></div>',
'      <div class="hzv-stage-box">',
'        <div class="hzv-phone fit-cover" id="hzv-phone" data-ar="9:16">',
'          <video id="hzv-video" playsinline preload="metadata"></video>',
'          <img id="hzv-img" class="hzv-preview-img" alt="" hidden>',
'          <audio id="hzv-dub-audio" preload="auto"></audio>',
'          <audio id="hzv-orig-audio" preload="auto"></audio>',
'          <div class="hzv-sub-overlay" id="hzv-sub-overlay" hidden></div>',
'          <div class="hzv-safezone" id="hzv-safezone" hidden><span class="hzv-sz-tag">Safe-Zone</span><div class="hzv-sz-right"></div><div class="hzv-sz-bottom"></div></div>',
'          <div class="hzv-stage-empty" id="hzv-stage-empty"><b>▣</b><span>ویدیوها را داخل این تب رها کن<br>یا «انتخاب فایل» را بزن</span></div>',
'        </div>',
'      </div>',
'      <div class="hzv-transport">',
'        <button type="button" class="hzv-btn hzv-btn-icon" id="hzv-prev" title="قطعه قبلی">⏮</button>',
'        <button type="button" class="hzv-btn hzv-btn-primary" id="hzv-play">▶ پخش</button>',
'        <button type="button" class="hzv-btn hzv-btn-icon" id="hzv-next" title="قطعه بعدی">⏭</button>',
'        <span class="hzv-time" id="hzv-time" dir="ltr">00:00 / 00:00</span>',
'        <span class="hzv-clipidx" id="hzv-clipidx">—</span>',
'      </div>',
'    </section>',
'    <div id="hzv-split-top" class="hzv-splitter" title="بکشید برای تغییر اندازه (دوبار کلیک = پیش‌فرض)"></div>',
'    <section class="hzv-panel hzv-side-panel">',
'      <div class="hzv-side-tabs" id="hzv-side-tabs" role="tablist">',
'        <button type="button" class="hzv-side-tab is-on" data-stab="media" id="hzv-stab-media" role="tab">📁 فایل‌ها</button>',
'        <button type="button" class="hzv-side-tab" data-stab="settings" id="hzv-stab-settings" role="tab">⚙️ تنظیمات و موزیک</button>',
'        <button type="button" class="hzv-side-tab" data-stab="help" id="hzv-stab-help" role="tab">💡 راهنما</button>',
'      </div>',
'      <div class="hzv-side-pane is-on" data-spane="media" id="hzv-spane-media">',
'        <div class="hzv-drop" id="hzv-drop">',
'          <div class="hzv-drop-ico">⇩</div>',
'          <div class="hzv-drop-t">رها کردن ویدیو / عکس / صدا</div>',
'          <div class="hzv-drop-s">ویدیوها و تصاویر به ترتیب روی لاین تصویر می‌نشینند؛ فایل‌های صوتی (MP3/WAV) به لاین «صداگذاری» می‌روند و هوشمند همگام می‌شوند.</div>',
'          <button type="button" class="hzv-btn hzv-btn-sm" id="hzv-pick">انتخاب فایل...</button>',
'          <input type="file" id="hzv-file" accept="video/*,image/*,.mp4,.mov,.mkv,.webm,.avi,.m4v,.ts,.mts,.m2ts,.flv,.wmv,.mpg,.mpeg,.3gp,.jpg,.jpeg,.png,.webp,.bmp" multiple hidden>',
'        </div>',
'        <div class="hzv-mb-head"><span>کتابخانه فایل‌ها</span><span class="hzv-muted" id="hzv-mb-count">۰ فایل</span></div>',
'        <div class="hzv-media-bin" id="hzv-media-bin"></div>',
'      </div>',
'      <div class="hzv-side-pane" data-spane="settings" id="hzv-spane-settings">',
'      <div class="hzv-settings">',
'        <label class="hzv-field">نسبت تصویر',
'          <select id="hzv-aspect">',
'            <option value="9:16">9:16 — عمودی</option>',
'            <option value="16:9">16:9 — افقی</option>',
'            <option value="1:1">1:1 — مربعی</option>',
'          </select>',
'        </label>',
'        <label class="hzv-field">کادر خروجی',
'          <select id="hzv-fit">',
'            <option value="cover">پر کردن کادر (کراپ وسط)</option>',
'            <option value="contain">جا دادن کامل (پس‌زمینه مشکی)</option>',
'          </select>',
'        </label>',
'        <label class="hzv-field">رزولوشن',
'          <select id="hzv-res">',
'            <option value="1080x1920" data-ar="9:16">1080×1920 — Full HD عمودی</option>',
'            <option value="720x1280" data-ar="9:16">720×1280 — HD عمودی</option>',
'            <option value="1920x1080" data-ar="16:9">1920×1080 — Full HD افقی</option>',
'            <option value="1280x720" data-ar="16:9">1280×720 — HD افقی</option>',
'            <option value="1080x1080" data-ar="1:1">1080×1080 — Full HD مربعی</option>',
'            <option value="720x720" data-ar="1:1">720×720 — HD مربعی</option>',
'          </select>',
'        </label>',
'        <label class="hzv-field">نرخ فریم',
'          <select id="hzv-fps">',
'            <option value="30">30 fps</option>',
'            <option value="24">24 fps</option>',
'            <option value="25">25 fps</option>',
'            <option value="60">60 fps</option>',
'          </select>',
'        </label>',
'      </div>',
'      <div class="hzv-extra">',
'        <div class="hzv-bgm-row">',
'          <button type="button" class="hzv-btn hzv-btn-sm" id="hzv-bgm-pick" title="انتخاب موزیک پس‌زمینه (MP3/WAV)">🎵 انتخاب موزیک</button>',
'          <input type="file" id="hzv-bgm-file" accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.oga,.opus,.flac,.wma,.aif,.aiff,.amr,.caf" hidden>',
'          <span class="hzv-bgm-name" id="hzv-bgm-name">بدون موزیک</span>',
'          <button type="button" class="hzv-btn hzv-btn-sm hzv-btn-ghost" id="hzv-bgm-clear" hidden title="حذف موزیک پس‌زمینه">✕</button>',
'        </div>',
'        <div class="hzv-bgm-opts">',
'          <label class="hzv-field">صدای موزیک <input type="range" id="hzv-bgm-vol" min="0" max="100" step="1" value="22"><span class="hzv-muted" id="hzv-bgm-vol-val">22٪</span></label>',
'          <label class="hzv-field hzv-field-check"><input type="checkbox" id="hzv-bgm-duck" checked> داکینگ خودکار روی گفتار</label>',
'          <label class="hzv-field hzv-field-check"><input type="checkbox" id="hzv-bgm-loop" checked> تکرار خودکار (Loop)</label>',
'        </div>',
'        <div class="hzv-trans-row">',
'          <label class="hzv-field">✨ ترنزیشن بین کلیپ‌ها',
'            <select id="hzv-trans">',
'              <option value="none">بدون ترنزیشن</option>',
'              <option value="fade">Fade</option>',
'              <option value="dissolve">Dissolve</option>',
'              <option value="wipeleft">Wipe چپ</option>',
'              <option value="wiperight">Wipe راست</option>',
'              <option value="slideup">Slide بالا</option>',
'            </select>',
'          </label>',
'          <label class="hzv-field">مدت (ثانیه) <input type="number" id="hzv-trans-dur" min="0.1" max="1.5" step="0.05" value="0.4" dir="ltr"></label>',
'        </div>',
'      </div>',
'      <div class="hzv-marker-box">',
'        <button type="button" class="hzv-btn hzv-btn-sm hzv-btn-ghost" id="hzv-marker-toggle" title="چیدمان خودکار تصاویر و کلیپ‌ها بر اساس مارکرهای متنی">📌 چیدمان خودکار با مارکر</button>',
'        <div class="hzv-marker-body" id="hzv-marker-body" hidden>',
'          <textarea id="hzv-marker-text" rows="5" dir="auto" placeholder="00:00 معرفی&#10;00:05 صحنه اول&#10;00:12 صحنه دوم&#10;یا JSON: [{&quot;start&quot;:0,&quot;end&quot;:5,&quot;text&quot;:&quot;معرفی&quot;}]"></textarea>',
'          <label class="hzv-field hzv-field-check"><input type="checkbox" id="hzv-marker-subs"> ساخت زیرنویس از متن مارکرها</label>',
'          <div class="hzv-marker-actions">',
'            <button type="button" class="hzv-btn hzv-btn-sm hzv-btn-accent" id="hzv-marker-apply" title="پخش تصاویر/کلیپ‌ها به ترتیب روی مدت هر مارکر">✨ چیدمان خودکار روی تایم‌لاین</button>',
'            <span class="hzv-muted" id="hzv-marker-info"></span>',
'          </div>',
'        </div>',
'      </div>',
'      </div>',
'      <div class="hzv-side-pane" data-spane="help" id="hzv-spane-help">',
'      <div class="hzv-hints">',
'        <div class="hzv-hint"><b>۱</b><span>ویدیوها را داخل همین تب رها کن؛ هر کدام روی لایه‌ی «ویدیو» و صدایش روی لایه‌ی «صدا» می‌نشیند.</span></div>',
'        <div class="hzv-hint"><b>۲</b><span>برش: لبه‌ی چپ یا راست قطعه را بکش؛ یا خط پخش را وسط قطعه بگذار و «برش در خط پخش» (S) را بزن.</span></div>',
'        <div class="hzv-hint"><b>۳</b><span>برای برش جدا از تصویر، اول «صدا جدا» را بزن یا مستقیم لبه‌ی موج صدا را بکش؛ صدا تا انتهای قطعه با سکوت پر می‌شود.</span></div>',
'        <div class="hzv-hint"><b>۴</b><span>لاین «صداگذاری»: فایل صدای دوم (MP3/WAV) را رها کن؛ موج صدا با صدای اصلی مقایسه و روی همان نقطه همگام می‌شود و جای صدای اصلی را می‌گیرد — بدون هوش مصنوعی.</span></div>',
'        <div class="hzv-hint"><b>۵</b><span>خروجی ویدیو MP4 با نسبت تصویر انتخابی است: 9:16 عمودی، 16:9 افقی یا 1:1 مربعی (کادر و رزولوشن با هم هماهنگ می‌شوند)؛ خروجی صدا یک MP3 جداگانه دقیقاً مطابق لایه‌ی صدا (با صداگذاری‌ها).</span></div>',
'        <div class="hzv-hint"><b>۶</b><span>Ctrl+Z بازگردانی و Ctrl+Y ازنو. اگر یک صداگذاری انتخاب باشد، «برش در خط پخش» (S) فقط همان صداگذاری را برش می‌زند و به ویدیو کاری ندارد؛ برای برش ویدیو اول یک قطعه‌ی ویدیو را انتخاب کن.</span></div>',
'        <div class="hzv-hint"><b>۷</b><span>سرعت: روی هر کلیپ (ویدیو یا صداگذاری) کلیک کن و از نوار «سرعت» مقدار دقیق را بده — ۱ عادی، ۲ دو برابر سریع‌تر، ۰٫۵ دو برابر آهسته‌تر. صدای اول به‌طور پیش‌فرض همراه ویدیو تغییر می‌کند؛ با دوبار کلیک روی موج صدا، سرعت صدای اول را جدا از ویدیو تنظیم کن.</span></div>',
'        <div class="hzv-hint"><b>۸</b><span>دو دکمه‌ی کمکی صداگذاری (اول صداگذاری را انتخاب کن): «📏 هم‌اندازه با صداگذاری» ابتدای صداگذاری را به ابتدای ویدیو می‌چسباند و با افزایش سرعت ویدیو طولش را برابر صداگذاری می‌کند؛ «🧠 هم‌ترازی هوشمند امواج» فقط از بخش‌های بی‌صدای صداگذاری برش می‌زند تا دیالوگ‌ها دقیقاً روی موج صدای اصلی بنشینند — بدون تغییر تصویر. برای بهترین نتیجه اول «هم‌اندازه» و بعد «هم‌ترازی امواج».</span></div>',
'        <div class="hzv-hint"><b>۹</b><span>صدای اصلی: «🔇 بی‌صدای صدای اصلی» صدای اصلی ویدیو را بی‌صدا می‌کند (در پیش‌نمایش و خروجی MP4/MP3 پخش نمی‌شود، ولی موج و برش‌هایش سر جای خود می‌مانند و با یک کلیک دیگر برمی‌گردد)؛ «🔕 حذف صدای اصلی» صدای اصلی را برای همیشه از تایم‌لاین پاک می‌کند تا خروجی فقط صداگذاری (یا سکوت) داشته باشد — بعد از پایان کار بزن. اگر یک قطعه‌ی ویدیو انتخاب باشد فقط همان، وگرنه همه‌ی ویدیوها.</span></div>',
'      </div>',
'      </div>',
'    </section>',
'  </div>',
'  <section class="hzv-panel hzv-tl-panel">',
'    <div class="hzv-panel-head">',
'      <span>تایم‌لاین <span class="hzv-muted" id="hzv-tl-sum">۰ قطعه</span></span>',
'      <button type="button" class="hzv-btn hzv-btn-ghost" id="hzv-clear">پاک کردن همه</button>',
'    </div>',
'    <div class="hzv-tl-tools">',
'      <button type="button" class="hzv-btn hzv-btn-sm" id="hzv-undo" title="بازگردانی آخرین تغییر (Ctrl+Z)">↶ بازگردانی</button>',
'      <button type="button" class="hzv-btn hzv-btn-sm" id="hzv-redo" title="ازنوی تغییرِ بازگردانی‌شده (Ctrl+Y)">↷ ازنو</button>',
'      <button type="button" class="hzv-btn hzv-btn-sm" id="hzv-split" title="برش قطعه در محل خط پخش (کلید S)">✂ برش در خط پخش</button>',
'      <button type="button" class="hzv-btn hzv-btn-sm" id="hzv-del" title="حذف قطعه انتخاب‌شده (کلید Delete)">🗑 حذف قطعه</button>',
'      <button type="button" class="hzv-btn hzv-btn-sm" id="hzv-link" title="اتصال یا جدا کردن صدای قطعه از ویدیو">🔗 صدا متصل</button>',
'      <button type="button" class="hzv-btn hzv-btn-sm" id="hzv-mute-orig" title="بی‌صدا کردن صدای اصلی ویدیو — در پیش‌نمایش و خروجی اثری از صدای اصلی نمی‌ماند؛ صداگذاری‌ها دست‌نخورده‌اند">🔇 بی‌صدای صدای اصلی</button>',
'      <button type="button" class="hzv-btn hzv-btn-sm" id="hzv-del-orig" title="حذف صدای اصلی ویدیو برای همیشه — بعد از آن خروجی فقط صداگذاری (یا سکوت) دارد (Ctrl+Z برمی‌گرداند)">🔕 حذف صدای اصلی</button>',
'      <button type="button" class="hzv-btn hzv-btn-sm hzv-btn-dub" id="hzv-add-dub" title="افزودن فایل صدا (MP3 / WAV / M4A) به لاین صداگذاری">🎙 افزودن صداگذاری</button>',
'      <button type="button" class="hzv-btn hzv-btn-sm" id="hzv-realign" title="همگام‌سازی هوشمند صداگذاری با موج صدای اصلی">🎯 همگام‌سازی هوشمند</button>',
'      <button type="button" class="hzv-btn hzv-btn-sm hzv-btn-dub" id="hzv-fit-dub" title="ابتدای صداگذاری را به ابتدای ویدیوی زیر آن می‌چسباند و با تنظیم سرعت ویدیو، طول ویدیو را دقیقاً برابر صداگذاری می‌کند (تصویر و صدا هم‌زمان)">📏 هم‌اندازه با صداگذاری</button>',
'      <button type="button" class="hzv-btn hzv-btn-sm hzv-btn-dub" id="hzv-wave-align" title="هم‌ترازی هوشمند امواج: فقط از بخش‌های بی‌صدای صداگذاری برش می‌زند تا هر دیالوگ روی موج صدای اصلی ویدیو بنشیند — تصویر و خود صدا دست نمی‌خورند">🧠 هم‌ترازی هوشمند امواج</button>',
'      <input type="file" id="hzv-dub-file" accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.oga,.opus,.flac,.wma,.aif,.aiff,.amr,.caf" multiple hidden>',
'      <span class="hzv-tl-spacer"></span>',
'      <label class="hzv-zoom">زوم',
'        <input type="range" id="hzv-zoom" min="20" max="400" step="1" value="90">',
'      </label>',
'      <button type="button" class="hzv-btn hzv-btn-ghost" id="hzv-zoom-fit" title="تنظیم زوم برای دیدن کل تایم‌لاین">جا شدن</button>',
'    </div>',
'    <div class="hzv-speed-row is-idle" id="hzv-speed-row">',
'      <span class="hzv-speed-title" id="hzv-speed-label">⏩ سرعت</span>',
'      <button type="button" class="hzv-btn hzv-sp-btn" id="hzv-speed-dec" title="کاهش سرعت — ۰٫۰۵ (با Shift: ۰٫۰۱)">−</button>',
'      <input type="range" id="hzv-speed-range" class="hzv-speed-range" min="0.1" max="8" step="0.01" value="1" title="کشیدن برای تنظیم سرعت">',
'      <button type="button" class="hzv-btn hzv-sp-btn" id="hzv-speed-inc" title="افزایش سرعت — ۰٫۰۵ (با Shift: ۰٫۰۱)">+</button>',
'      <span class="hzv-speed-val"><input type="number" id="hzv-speed-num" min="0.1" max="8" step="0.01" value="1" inputmode="decimal" title="مقدار دقیق سرعت (۰٫۱ تا ۸) — مثلاً 1.25"><span>×</span></span>',
'      <span class="hzv-speed-presets" id="hzv-speed-presets">',
'        <button type="button" class="hzv-sp-preset" data-sp="0.5">0.5×</button>',
'        <button type="button" class="hzv-sp-preset" data-sp="0.75">0.75×</button>',
'        <button type="button" class="hzv-sp-preset" data-sp="1">1×</button>',
'        <button type="button" class="hzv-sp-preset" data-sp="1.25">1.25×</button>',
'        <button type="button" class="hzv-sp-preset" data-sp="1.5">1.5×</button>',
'        <button type="button" class="hzv-sp-preset" data-sp="2">2×</button>',
'      </span>',
'      <span class="hzv-speed-info" id="hzv-speed-info"></span>',
'    </div>',
'    <div class="hzv-pending" id="hzv-pending" hidden></div>',
'    <div class="hzv-tl-body" id="hzv-tl-body" hidden>',
'      <div class="hzv-tl-labels">',
'        <div class="hzv-tl-label-pad">زمان</div>',
'        <div class="hzv-lane-label hzv-ll-v"><b>ویدیو</b><span id="hzv-vcount">0</span></div>',
'        <div class="hzv-lane-label hzv-ll-a"><b>صدا</b><span id="hzv-acount">0</span></div>',
'        <div class="hzv-lane-label hzv-ll-d"><b>صداگذاری</b><span id="hzv-dcount">0</span></div>',
'        <div class="hzv-lane-label hzv-ll-s"><b>زیرنویس</b><span id="hzv-scount">0</span></div>',
'      </div>',
'      <div class="hzv-tl-scroll" id="hzv-tl-scroll">',
'        <div class="hzv-tl-content" id="hzv-tl-content">',
'          <div class="hzv-ruler" id="hzv-ruler"></div>',
'          <div class="hzv-lane hzv-lane-v" id="hzv-lane-v"></div>',
'          <div class="hzv-lane hzv-lane-a" id="hzv-lane-a"></div>',
'          <div class="hzv-lane hzv-lane-d" id="hzv-lane-d"></div>',
'          <div class="hzv-lane hzv-lane-s" id="hzv-lane-s"></div>',
'          <div class="hzv-playhead" id="hzv-playhead"><i></i></div>',
'          <div class="hzv-dropline" id="hzv-dropline" hidden></div>',
'        </div>',
'      </div>',
'    </div>',
'    <div class="hzv-tl-empty" id="hzv-tl-empty">هنوز قطعه‌ای نیست — ویدیوها را داخل همین تب رها کن یا «انتخاب فایل» را بزن</div>',
'    <div class="hzv-splitter-h" id="hzv-split-tl" title="بکشید برای تغییر ارتفاع تایم‌لاین (دوبار کلیک = پیش‌فرض)"></div>',
'  </section>',
'  <section class="hzv-panel hzv-sub-studio" id="hzv-sub-studio">',
'    <div class="hzv-panel-head hzv-sub-head">',
'      <button type="button" class="hzv-btn hzv-btn-sm hzv-btn-ghost" id="hzv-sub-toggle" title="باز و بسته کردن استودیوی زیرنویس">▾ 📝 استودیوی زیرنویس</button>',
'      <span class="hzv-muted" id="hzv-sub-count-info">۰ زیرنویس</span>',
'    </div>',
'    <div class="hzv-sub-body" id="hzv-sub-body">',
'      <div class="hzv-sub-toolbar">',
'        <button type="button" class="hzv-btn hzv-btn-sm hzv-btn-accent" id="hzv-sub-auto" title="ساخت خودکار زیرنویس از صدای تایم‌لاین با Whisper">🤖 زیرنویس خودکار</button>',
'        <select id="hzv-sub-lang" title="زبان گفتار">',
'          <option value="fa">فارسی (fa)</option>',
'          <option value="en">English (en)</option>',
'          <option value="ar">العربية (ar)</option>',
'          <option value="tr">Türkçe (tr)</option>',
'          <option value="de">Deutsch (de)</option>',
'          <option value="fr">Français (fr)</option>',
'          <option value="es">Español (es)</option>',
'          <option value="ru">Русский (ru)</option>',
'          <option value="zh">中文 (zh)</option>',
'          <option value="ja">日本語 (ja)</option>',
'          <option value="ko">한국어 (ko)</option>',
'          <option value="auto">تشخیص خودکار</option>',
'        </select>',
'        <select id="hzv-sub-model" title="مدل Whisper">',
'          <option value="ggml-base.bin">ggml-base.bin</option>',
'          <option value="ggml-small.bin">ggml-small.bin</option>',
'          <option value="ggml-medium.bin">ggml-medium.bin</option>',
'        </select>',
'        <select id="hzv-sub-maxchars" title="حداکثر طول هر زیرنویس">',
'          <option value="42" selected>۴۲ کاراکتر (استاندارد)</option>',
'          <option value="25">۲۵ کاراکتر (ریلز)</option>',
'          <option value="75">۷۵ کاراکتر (بلند)</option>',
'        </select>',
'        <label class="hzv-muted" style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;" title="فیلتر عصبی تشخیص گفتار Silero VAD">',
'          <input type="checkbox" id="hzv-sub-vad" checked style="width:auto;"> 🎯 فیلتر عصبی گفتار (Silero VAD)',
'        </label>',
'        <span class="hzv-tb-sep"></span>',
'        <button type="button" class="hzv-btn hzv-btn-sm" id="hzv-sub-import">📂 ایمپورت SRT/VTT</button>',
'        <input type="file" id="hzv-sub-file" accept=".srt,.vtt,text/plain" hidden>',
'        <button type="button" class="hzv-btn hzv-btn-sm" id="hzv-sub-add" title="افزودن زیرنویس جدید در محل خط پخش">➕ ردیف جدید</button>',
'        <button type="button" class="hzv-btn hzv-btn-sm" id="hzv-sub-fix" title="اصلاح خودکار هم‌پوشانی، طول، شکست خط و حروف عربی/فارسی">🛠️ رفع خطاها</button>',
'        <span class="hzv-sub-shift">',
'          <span class="hzv-muted">⏱️ شیفت (ثانیه)</span>',
'          <input type="number" id="hzv-sub-shift" step="0.1" value="0" dir="ltr" title="مقدار جابه‌جایی زمانی همه زیرنویس‌ها (مثبت یا منفی)">',
'          <button type="button" class="hzv-btn hzv-btn-sm" id="hzv-sub-shift-apply">اعمال</button>',
'        </span>',
'        <button type="button" class="hzv-btn hzv-btn-sm" id="hzv-sub-srt">💾 SRT</button>',
'        <button type="button" class="hzv-btn hzv-btn-sm" id="hzv-sub-ass" title="دانلود فایل ASS با استایل کامل (قابل استفاده در پریمیر/کپ‌کات/FFmpeg)">💾 ASS</button>',
'        <span class="hzv-tb-sep"></span>',
'        <button type="button" class="hzv-btn hzv-btn-sm hzv-btn-ghost" id="hzv-find-toggle" title="نمایش یا بستن جستجو و جایگزینی">🔍 جستجو/جایگزینی</button>',
'      </div>',
'      <div class="hzv-sub-findbar" id="hzv-sub-findbar" hidden>',
'        <span class="hzv-muted">🔍 جستجو</span>',
'        <input type="text" id="hzv-sub-find" placeholder="متن مورد جستجو..." dir="auto">',
'        <span class="hzv-muted">جایگزینی با</span>',
'        <input type="text" id="hzv-sub-replace" placeholder="متن جایگزین..." dir="auto">',
'        <button type="button" class="hzv-btn hzv-btn-sm" id="hzv-sub-replace-all" title="جایگزینی همه موارد در تمام زیرنویس‌ها (یک مرحله بازگشت)">🔁 جایگزینی همه</button>',
'      </div>',
'      <div class="hzv-sub-split">',
'        <div id="hzv-split-sub" class="hzv-splitter" title="بکشید برای تغییر اندازه (دوبار کلیک = پیش‌فرض)"></div>',
'        <div class="hzv-sub-inspector">',
'      <div class="hzv-sub-presets-wrap">',
'        <div class="hzv-sub-presets-head">',
'          <span class="hzv-muted">🎨 پریست‌های آماده</span>',
'          <span class="hzv-sub-presets-btns">',
'            <button type="button" class="hzv-btn hzv-btn-sm" id="hzv-sub-preset-save" title="ذخیره استایل فعلی به‌عنوان «استایل من»">💾 ذخیره استایل من</button>',
'            <button type="button" class="hzv-btn hzv-btn-sm" id="hzv-sub-preset-custom" title="اعمال استایل ذخیره‌شده من">⭐ استایل من</button>',
'          </span>',
'        </div>',
'        <div class="hzv-sub-presets" id="hzv-sub-presets"></div>',
'      </div>',
'      <div class="hzv-sub-tabs" id="hzv-sub-tabs">',
'        <button type="button" class="hzv-sub-tab is-on" data-pane="style">🎨 استایل و رنگ</button>',
'        <button type="button" class="hzv-sub-tab" data-pane="box">🖼 کادر و موقعیت</button>',
'        <button type="button" class="hzv-sub-tab" data-pane="bi">🌐 دوزبانه و ترجمه</button>',
'      </div>',
'      <div class="hzv-sub-pane is-on" data-pane="style">',
'        <div class="hzv-sub-style">',
'          <label class="hzv-field">فونت <select id="hzv-sub-font"><option value="Vazirmatn">Vazirmatn</option></select></label>',
'          <label class="hzv-field">اندازه فونت <input type="number" id="hzv-sub-size" min="16" max="140" step="1" value="54" dir="ltr"></label>',
'          <label class="hzv-field hzv-field-check"><input type="checkbox" id="hzv-sub-bold" checked> ضخیم (B)</label>',
'          <label class="hzv-field hzv-field-check"><input type="checkbox" id="hzv-sub-italic"> کج (I)</label>',
'          <label class="hzv-field">فاصله حروف <input type="number" id="hzv-sub-letter-spacing" min="-5" max="20" step="0.5" value="0" dir="ltr"></label>',
'          <label class="hzv-field">جهت متن',
'            <select id="hzv-sub-dir">',
'              <option value="auto">خودکار</option>',
'              <option value="rtl">راست‌به‌چپ (RTL)</option>',
'              <option value="ltr">چپ‌به‌راست (LTR)</option>',
'            </select>',
'          </label>',
'          <label class="hzv-field">رنگ اصلی <input type="color" id="hzv-sub-color" value="#ffffff"></label>',
'          <label class="hzv-field">رنگ کلمه فعال <input type="color" id="hzv-sub-active-color" value="#facc15"></label>',
'          <label class="hzv-field">افکت کلمه‌ای',
'            <select id="hzv-sub-wordstyle">',
'              <option value="none">عادی (خاموش)</option>',
'              <option value="highlight">هایلایت کلمه (CapCut)</option>',
'              <option value="pop">پاپ کلمه (Pop)</option>',
'              <option value="box">باکس کلمه (Pill)</option>',
'            </select>',
'          </label>',
'          <label class="hzv-field">رنگ دورخط <input type="color" id="hzv-sub-outline-color" value="#000000"></label>',
'          <label class="hzv-field">ضخامت دورخط <input type="range" id="hzv-sub-outline-width" min="0" max="8" step="0.5" value="3"></label>',
'          <label class="hzv-field">رنگ سایه <input type="color" id="hzv-sub-shadow-color" value="#000000"></label>',
'          <label class="hzv-field">عمق سایه <input type="range" id="hzv-sub-shadow-depth" min="0" max="6" step="0.5" value="1.5"></label>',
'          <label class="hzv-field">شفافیت سایه (٪) <input type="range" id="hzv-sub-shadow-opacity" min="0" max="100" step="5" value="65"></label>',
'        </div>',
'      </div>',
'      <div class="hzv-sub-pane" data-pane="box">',
'        <div class="hzv-sub-style">',
'          <label class="hzv-field hzv-field-check"><input type="checkbox" id="hzv-sub-box"> جعبه پس‌زمینه</label>',
'          <label class="hzv-field">رنگ پس‌زمینه <input type="color" id="hzv-sub-bg-color" value="#000000"></label>',
'          <label class="hzv-field">شفافیت پس‌زمینه (٪) <input type="range" id="hzv-sub-bg-opacity" min="0" max="100" step="5" value="65"></label>',
'          <label class="hzv-field">پدینگ کادر <input type="number" id="hzv-sub-box-padding" min="0" max="40" step="1" value="8" dir="ltr"></label>',
'          <label class="hzv-field">موقعیت عمودی',
'            <select id="hzv-sub-pos">',
'              <option value="2">پایین</option>',
'              <option value="5">وسط</option>',
'              <option value="8">بالا</option>',
'            </select>',
'          </label>',
'          <label class="hzv-field">چینش افقی',
'            <select id="hzv-sub-halign">',
'              <option value="right">راست</option>',
'              <option value="center">وسط</option>',
'              <option value="left">چپ</option>',
'            </select>',
'          </label>',
'          <label class="hzv-field">فاصله از لبه <input type="range" id="hzv-sub-margin" min="0" max="600" step="5" value="90"></label>',
'          <label class="hzv-field hzv-field-check" title="اگر فعال باشد، زیرنویس‌ها هنگام خروجی MP4 روی تصویر سوزانده می‌شوند">',
'            <input type="checkbox" id="hzv-sub-burn" checked> سوزاندن زیرنویس در خروجی MP4',
'          </label>',
'        </div>',
'      </div>',
'      <div class="hzv-sub-pane" data-pane="bi">',
'        <div class="hzv-sub-style">',
'          <label class="hzv-field hzv-field-check" title="نمایش خط دوم ترجمه زیر خط اول"><input type="checkbox" id="hzv-sub-bilingual"> نمایش خط دوم (دوزبانه)</label>',
'          <label class="hzv-field">رنگ خط دوم <input type="color" id="hzv-sub-sec-color" value="#cbd5e1"></label>',
'          <label class="hzv-field">اندازه خط دوم (٪) <input type="number" id="hzv-sub-sec-scale" min="40" max="130" step="1" value="78" dir="ltr"></label>',
'          <label class="hzv-field">زبان مقصد',
'            <select id="hzv-sub-tr-lang">',
'              <option value="en">English</option>',
'              <option value="fa">فارسی</option>',
'              <option value="ar">العربية</option>',
'              <option value="tr">Türkçe</option>',
'              <option value="de">Deutsch</option>',
'              <option value="fr">Français</option>',
'              <option value="es">Español</option>',
'              <option value="ru">Русский</option>',
'            </select>',
'          </label>',
'          <label class="hzv-field">حالت ترجمه',
'            <select id="hzv-sub-tr-mode">',
'              <option value="second">افزودن به‌عنوان خط دوم (دوزبانه)</option>',
'              <option value="replace">جایگزینی متن اصلی</option>',
'            </select>',
'          </label>',
'          <span class="hzv-sub-tr-btns">',
'            <button type="button" class="hzv-btn hzv-btn-sm hzv-btn-accent" id="hzv-sub-translate" title="ترجمه خودکار همه زیرنویس‌ها با Gemini رایگان">🌐 ترجمه خودکار (Gemini رایگان)</button>',
'            <button type="button" class="hzv-btn hzv-btn-sm" id="hzv-sub-import2" title="جفت‌سازی آفلاین خط دوم از فایل SRT ترجمه‌شده">📂 ایمپورت SRT خط دوم</button>',
'            <input type="file" id="hzv-sub-file2" accept=".srt,.vtt,text/plain" hidden>',
'          </span>',
'          <span class="hzv-muted hzv-sub-tr-info" id="hzv-sub-tr-info"></span>',
'        </div>',
'      </div>',
'        </div>',
'        <div class="hzv-sub-table-wrap" id="hzv-sub-table-wrap">',
'      <div class="hzv-sub-rows" id="hzv-sub-rows"></div>',
'      <div class="hzv-sub-empty" id="hzv-sub-empty">هنوز زیرنویسی نیست — «زیرنویس خودکار (Whisper)» را بزن، فایل SRT/VTT ایمپورت کن یا «ردیف جدید» بساز.</div>',
'        </div>',
'      </div>',
'    </div>',
'  </section>',
'  <section class="hzv-panel">',
'    <div class="hzv-export-row">',
'      <button type="button" class="hzv-btn hzv-btn-primary" id="hzv-exp-video">⬇ خروجی ویدیو MP4 (9:16)</button>',
'      <button type="button" class="hzv-btn hzv-btn-accent" id="hzv-exp-audio">⬇ خروجی صدا MP3</button>',
'      <div class="hzv-prog" aria-hidden="true"><div class="hzv-prog-fill" id="hzv-prog-fill"></div></div>',
'      <button type="button" class="hzv-btn hzv-btn-ghost" id="hzv-cancel" hidden disabled title="توقف خروجی‌گرفتن در حال اجرا">⏹️ توقف</button>',
'      <span class="hzv-status" id="hzv-status">آماده</span>',
'    </div>',
'    <div class="hzv-result" id="hzv-result" hidden></div>',
'  </section>',
'</div>'
].join('\n');
function buildUI() {
var panel = document.getElementById('tab_videoedit');
if (!panel) return false;
if (panel.getAttribute('data-hzv-mounted') === '1') return true;
panel.setAttribute('data-hzv-mounted', '1');
panel.innerHTML = TEMPLATE;
cacheUi(panel);
bindAll(panel);
loadSubFonts();
subStyleToInputs();
renderPresets('');
renderSubRows();
if (ui.safezone) ui.safezone.hidden = !state.safeZone;
applyAspect();
if (panel.classList.contains('active')) refreshHealth();
renderTimeline();
updateSubOverlay();
renderBgmUI();
refreshProjectList('');
_veApplyDomLang(_veLang());
if (typeof MutationObserver === 'function' && !panel._hzVeMo) {
var _veRaf = 0;
panel._hzVeMo = new MutationObserver(function () {
if (_veIsFa() || _veRaf) return;
_veRaf = requestAnimationFrame(function () {
_veRaf = 0;
_veSweepEn(panel);
});
});
panel._hzVeMo.observe(panel, { childList: true, subtree: true });
}
return true;
}
function cacheUi(panel) {
[
'hzv-banner', 'hzv-ff-status', 'hzv-phone', 'hzv-video', 'hzv-prev-info',
'hzv-prev', 'hzv-play', 'hzv-next', 'hzv-time', 'hzv-clipidx',
'hzv-drop', 'hzv-pick', 'hzv-file', 'hzv-fit', 'hzv-res', 'hzv-aspect', 'hzv-fps',
'hzv-tl-sum', 'hzv-clear', 'hzv-exp-video', 'hzv-exp-audio',
'hzv-side-tabs', 'hzv-stab-media', 'hzv-stab-settings', 'hzv-stab-help',
'hzv-spane-media', 'hzv-spane-settings', 'hzv-spane-help', 'hzv-media-bin', 'hzv-mb-count',
'hzv-find-toggle', 'hzv-sub-findbar', 'hzv-sub-table-wrap',
'hzv-split-top', 'hzv-split-sub', 'hzv-split-tl',
'hzv-prog-fill', 'hzv-cancel', 'hzv-status', 'hzv-result',
'hzv-split', 'hzv-del', 'hzv-link', 'hzv-mute-orig', 'hzv-del-orig', 'hzv-zoom', 'hzv-zoom-fit', 'hzv-pending', 'hzv-undo', 'hzv-redo',
'hzv-tl-body', 'hzv-tl-scroll', 'hzv-tl-content', 'hzv-ruler',
'hzv-lane-v', 'hzv-lane-a', 'hzv-lane-d', 'hzv-playhead', 'hzv-dropline', 'hzv-tl-empty',
'hzv-vcount', 'hzv-acount', 'hzv-dcount', 'hzv-dub-audio', 'hzv-orig-audio', 'hzv-add-dub', 'hzv-realign',
'hzv-fit-dub', 'hzv-wave-align',
'hzv-dub-file', 'hzv-speed-row', 'hzv-speed-label', 'hzv-speed-dec', 'hzv-speed-range', 'hzv-speed-inc',
'hzv-speed-num', 'hzv-speed-presets', 'hzv-speed-info',
'hzv-lane-s', 'hzv-scount', 'hzv-sub-overlay', 'hzv-sub-studio', 'hzv-sub-toggle', 'hzv-sub-body',
'hzv-sub-count-info', 'hzv-sub-auto', 'hzv-sub-lang', 'hzv-sub-model', 'hzv-sub-maxchars', 'hzv-sub-vad', 'hzv-sub-import', 'hzv-sub-file',
'hzv-sub-add', 'hzv-sub-fix', 'hzv-sub-shift', 'hzv-sub-shift-apply', 'hzv-sub-srt', 'hzv-sub-font',
'hzv-sub-size', 'hzv-sub-color', 'hzv-sub-active-color', 'hzv-sub-outline-color', 'hzv-sub-outline-width',
'hzv-sub-box', 'hzv-sub-pos', 'hzv-sub-margin', 'hzv-sub-wordstyle', 'hzv-sub-burn', 'hzv-sub-rows',
'hzv-sub-empty', 'hzv-safezone', 'hzv-safezone-btn', 'hzv-sub-presets', 'hzv-sub-preset-save',
'hzv-sub-preset-custom', 'hzv-sub-tabs', 'hzv-sub-find', 'hzv-sub-replace', 'hzv-sub-replace-all',
'hzv-sub-ass', 'hzv-sub-bold', 'hzv-sub-italic', 'hzv-sub-letter-spacing', 'hzv-sub-dir',
'hzv-sub-shadow-color', 'hzv-sub-shadow-depth', 'hzv-sub-shadow-opacity', 'hzv-sub-bg-color',
'hzv-sub-bg-opacity', 'hzv-sub-box-padding', 'hzv-sub-halign', 'hzv-sub-bilingual',
'hzv-sub-sec-color', 'hzv-sub-sec-scale', 'hzv-sub-tr-lang', 'hzv-sub-tr-mode',
'hzv-sub-translate', 'hzv-sub-import2', 'hzv-sub-file2', 'hzv-sub-tr-info',
'hzv-img', 'hzv-proj-name', 'hzv-proj-save', 'hzv-proj-list', 'hzv-proj-open',
'hzv-proj-del', 'hzv-proj-info', 'hzv-marker-toggle', 'hzv-marker-body',
'hzv-marker-text', 'hzv-marker-subs', 'hzv-marker-apply', 'hzv-marker-info',
'hzv-bgm-pick', 'hzv-bgm-file', 'hzv-bgm-name', 'hzv-bgm-clear', 'hzv-bgm-vol',
'hzv-bgm-vol-val', 'hzv-bgm-duck', 'hzv-bgm-loop', 'hzv-trans', 'hzv-trans-dur'
].forEach(function (id) {
ui[id.replace('hzv-', '').replace(/-([a-z])/g, function (m, c) { return c.toUpperCase(); })] = $(id);
});
ui.panel = panel;
}
function hasFiles(e) {
var dt = e.dataTransfer;
if (!dt) return false;
var types = dt.types || [];
for (var i = 0; i < types.length; i++) {
if (types[i] === 'Files') return true;
}
return false;
}
function bindFileDrop(panel) {
var depth = 0;
panel.addEventListener('dragenter', function (e) {
if (!hasFiles(e)) return;
e.preventDefault();
depth++;
panel.classList.add('is-file-over');
});
panel.addEventListener('dragover', function (e) {
if (!hasFiles(e)) return;
e.preventDefault();
try { e.dataTransfer.dropEffect = 'copy'; } catch (err) {  }
panel.classList.add('is-file-over');
});
panel.addEventListener('dragleave', function (e) {
if (!hasFiles(e)) return;
depth = Math.max(0, depth - 1);
if (!depth || e.relatedTarget === null) {
depth = 0;
panel.classList.remove('is-file-over');
}
});
panel.addEventListener('drop', function (e) {
if (!hasFiles(e)) return;
e.preventDefault();
e.stopPropagation();
depth = 0;
panel.classList.remove('is-file-over');
var files = [].slice.call(e.dataTransfer.files || []);
if (files.length) addFiles(files);
});
}
var VIDEO_RE = /\.(mp4|mov|mkv|webm|avi|m4v|ts|mts|m2ts|flv|wmv|mpg|mpeg|3gp)$/i;
var AUDIO_RE = /\.(mp3|wav|m4a|aac|ogg|oga|opus|flac|wma|aif|aiff|amr|caf)$/i;
var IMAGE_RE = /\.(jpg|jpeg|png|webp|bmp)$/i;
function addFiles(files) {
var vids = [], auds = [];
files.forEach(function (f) {
var name = f.name || '';
if (/^image\//.test(f.type || '') || IMAGE_RE.test(name)) vids.push(f);
else if (/^video\//.test(f.type || '') || VIDEO_RE.test(name)) vids.push(f);
else if (/^audio\//.test(f.type || '') || AUDIO_RE.test(name)) auds.push(f);
});
if (!vids.length && !auds.length) {
setStatus('فایل ویدیویی، تصویری یا صوتی مناسبی پیدا نشد', 'warn');
return;
}
vids.forEach(function (f) { addOne(f); });
auds.forEach(function (f) { addDubFile(f); });
}
function addOne(file) {
var uid = 'u' + (++state.uidSeq);
var url = '';
try { url = URL.createObjectURL(file); } catch (e) { url = ''; }
var asset = {
uid: uid,
kind: 'video',
name: file.name || 'clip',
url: url,
thumb: '',
id: '',
duration: 0,
width: 0,
height: 0,
fps: 0,
has_audio: false,
wave: [],
size: file.size || 0,
status: 'uploading',
progress: 0,
error: ''
};
state.clips.push(asset);
renderTimeline();
setStatus('در حال افزودن «' + asset.name + '»…', 'run');
state.chain = state.chain.then(function () { return uploadClip(asset, file); });
return asset;
}
function uploadClip(asset, file) {
return new Promise(function (resolve) {
var xhr = new XMLHttpRequest();
xhr.open('POST', API + '/upload?name=' + encodeURIComponent(asset.name), true);
xhr.responseType = 'text';
xhr.upload.onprogress = function (e) {
if (!e.lengthComputable) return;
asset.progress = Math.min(99, Math.round((e.loaded / e.total) * 100));
updatePending();
};
xhr.onload = function () {
var data = null;
try { data = JSON.parse(xhr.responseText || '{}'); } catch (e) { data = null; }
if (xhr.status === 200 && data && data.ok && data.clip) {
var c = data.clip;
asset.id = c.id;
asset.kind = c.kind || 'video';
asset.thumb = c.thumb || '';
asset.duration = Number(c.duration) || 0;
asset.width = Number(c.width) || 0;
asset.height = Number(c.height) || 0;
asset.fps = Number(c.fps) || 0;
asset.has_audio = !!c.has_audio;
asset.wave = Array.isArray(c.wave) ? c.wave : [];
asset.env = Array.isArray(c.env) ? c.env : [];
asset.size = Number(c.size) || asset.size;
asset.status = 'ready';
asset.error = '';
pushHistory();
var seg = {
uid: 's' + (++state.uidSeq),
clipUid: asset.uid,
vIn: 0,
vOut: r2(asset.duration),
aIn: 0,
aOut: asset.has_audio ? r2(asset.duration) : 0,
link: true,
muted: false,
vSpeed: 1,
aSpeed: 1
};
state.segs.push(seg);
if (!state.selUid) state.selUid = seg.uid;
setStatus('«' + asset.name + '» به تایم‌لاین اضافه شد — ' + fmtSec(asset.duration), 'ok');
if (!state.playing && state.segs.length === 1) {
state.playT = 0;
loadPreviewAt(0, false);
}
} else {
asset.status = 'error';
asset.error = (data && data.error) || ('HTTP ' + xhr.status);
setStatus('خطا در افزودن «' + asset.name + '»: ' + asset.error, 'err');
}
renderTimeline();
resolve();
};
xhr.onerror = function () {
asset.status = 'error';
asset.error = 'ارتباط با سرور برقرار نشد';
setStatus('خطا در آپلود «' + asset.name + '»', 'err');
renderTimeline();
resolve();
};
xhr.send(file);
});
}
function addDubFile(file) {
var uid = 'u' + (++state.uidSeq);
var url = '';
try { url = URL.createObjectURL(file); } catch (e) { url = ''; }
var asset = {
uid: uid,
kind: 'audio',
name: file.name || 'voice',
url: url,
thumb: '',
id: '',
duration: 0,
width: 0,
height: 0,
fps: 0,
has_audio: true,
wave: [],
env: [],
size: file.size || 0,
status: 'uploading',
progress: 0,
error: ''
};
state.clips.push(asset);
updatePending();
setStatus('در حال افزودن صداگذاری «' + asset.name + '»…', 'run');
state.chain = state.chain.then(function () { return uploadDubClip(asset, file); });
return asset;
}
function uploadDubClip(asset, file) {
return new Promise(function (resolve) {
var xhr = new XMLHttpRequest();
xhr.open('POST', API + '/upload?name=' + encodeURIComponent(asset.name), true);
xhr.responseType = 'text';
xhr.upload.onprogress = function (e) {
if (!e.lengthComputable) return;
asset.progress = Math.min(99, Math.round((e.loaded / e.total) * 100));
updatePending();
};
xhr.onload = function () {
var data = null;
try { data = JSON.parse(xhr.responseText || '{}'); } catch (e) { data = null; }
if (xhr.status === 200 && data && data.ok && data.clip && data.clip.has_audio) {
var c = data.clip;
asset.id = c.id;
asset.kind = c.kind || 'audio';
asset.duration = Number(c.duration) || 0;
asset.has_audio = true;
asset.wave = Array.isArray(c.wave) ? c.wave : [];
asset.env = Array.isArray(c.env) ? c.env : [];
asset.size = Number(c.size) || asset.size;
asset.status = 'ready';
asset.error = '';
var dub = {
uid: 'd' + (++state.uidSeq),
clipUid: asset.uid,
tStart: 0,
dIn: 0,
dOut: r2(asset.duration),
dSpeed: 1,
score: null,
manual: false
};
pushHistory();
state.dubs.push(dub);
state.selDubUid = dub.uid;
state.selUid = '';
autoAlignDub(dub, false);
renderTimeline();
updatePreviewForPlayhead();
} else {
asset.status = 'error';
asset.error = (data && data.error) || ('HTTP ' + xhr.status) || 'فایل صدا ندارد';
setStatus('خطا در افزودن صداگذاری «' + asset.name + '»: ' + asset.error, 'err');
renderTimeline();
}
resolve();
};
xhr.onerror = function () {
asset.status = 'error';
asset.error = 'ارتباط با سرور برقرار نشد';
setStatus('خطا در آپلود صداگذاری «' + asset.name + '»', 'err');
renderTimeline();
resolve();
};
xhr.send(file);
});
}
function clearAll() {
if (state.busy) return;
if (!state.segs.length && !state.clips.length && !state.dubs.length && !state.subs.length) return;
pushHistory();
pausePlayback();
state.clips = [];
state.segs = [];
state.dubs = [];
state.subs = [];
state.bgm = null;
state.selUid = '';
state.selDubUid = '';
state.selSubUid = '';
state.activeSegUid = '';
state.playT = 0;
state.autoPps = true;
clearPreview();
renderTimeline();
renderSubRows();
renderBgmUI();
setProgress(0);
setStatus('تایم‌لاین پاک شد — با Ctrl+Z می‌توانی بازگردانی کنی', '');
if (ui.result) { ui.result.hidden = true; ui.result.innerHTML = ''; }
}
function envAt(env, t0, durSec) {
var n = Math.max(0, Math.round(durSec * ENV_HZ));
var a = Math.max(0, Math.round(t0 * ENV_HZ));
var out = new Array(n);
for (var i = 0; i < n; i++) {
out[i] = (env && a + i < env.length) ? env[a + i] : 0;
}
return out;
}
function envResample(env, t0, outN, speed) {
var out = new Array(outN), base = t0 * ENV_HZ;
for (var i = 0; i < outN; i++) {
var p = base + i * speed;
var i0 = Math.floor(p), fr = p - i0;
var a = (env && i0 >= 0 && i0 < env.length) ? env[i0] : 0;
var b = (env && i0 + 1 >= 0 && i0 + 1 < env.length) ? env[i0 + 1] : a;
out[i] = a + (b - a) * fr;
}
return out;
}
function timelineEnv() {
var out = [];
state.segs.forEach(function (s) {
var slotN = Math.round(segDur(s) * ENV_HZ);
if (slotN <= 0) return;
var a = assetOf(s);
var env = (a && a.env) ? a.env : [];
var played = segAudioPlayed(s);
var n = Math.min(slotN, Math.round(played * ENV_HZ));
if (n > 0 && env.length && segAudioSrcDur(s) > 0.02) {
var part = envResample(env, s.aIn, n, segASp(s));
for (var k = 0; k < part.length; k++) out.push(part[k]);
for (var z = part.length; z < slotN; z++) out.push(0);
} else {
for (var z2 = 0; z2 < slotN; z2++) out.push(0);
}
});
return out;
}
function down5(arr) {
var out = [];
for (var i = 0; i < arr.length; i += 5) {
var sum = 0, c = 0;
for (var k = i; k < i + 5 && k < arr.length; k++) { sum += arr[k]; c++; }
out.push(sum / c);
}
return out;
}
function prefixSums(arr) {
var s1 = [0], s2 = [0];
for (var i = 0; i < arr.length; i++) {
s1.push(s1[i] + arr[i]);
s2.push(s2[i] + arr[i] * arr[i]);
}
return { s1: s1, s2: s2 };
}
function nccAt(tl, dub, lag, pre) {
var M = dub.length;
var lo = Math.max(0, lag), hi = Math.min(tl.length, lag + M);
var n = hi - lo;
if (n < 8) return { score: 0, n: 0 };
var sumO = pre.s1[hi] - pre.s1[lo];
var sumO2 = pre.s2[hi] - pre.s2[lo];
var dlo = lo - lag;
var sumD = 0, sumD2 = 0, dot = 0;
for (var i = 0; i < n; i++) {
var d = dub[dlo + i], o = tl[lo + i];
sumD += d;
sumD2 += d * d;
dot += d * o;
}
var meanO = sumO / n, meanD = sumD / n;
var varO = sumO2 - n * meanO * meanO;
var varD = sumD2 - n * meanD * meanD;
if (varO <= 1e-6 || varD <= 1e-6) return { score: 0, n: n };
var cov = dot - n * meanO * meanD;
return { score: cov / Math.sqrt(varO * varD), n: n };
}
function alignDub(dub) {
var asset = assetOf(dub);
var total = totalDur();
if (!state.segs.length || total <= 0 || !asset || !asset.env || !asset.env.length) {
return { ok: false, tStart: 0, score: 0 };
}
var durD = dubDur(dub);
if (durD < 0.15) return { ok: false, tStart: dub.tStart, score: 0 };
var tl = timelineEnv();
var dubEnv = envResample(asset.env, dub.dIn, Math.round(durD * ENV_HZ), spOf(dub.dSpeed));
if (tl.length < 10 || dubEnv.length < 10) return { ok: false, tStart: 0, score: 0 };
var tl5 = down5(tl), dub5 = down5(dubEnv);
var N = tl5.length, M = dub5.length;
var pre5 = prefixSums(tl5);
var minOverlap = Math.max(20, Math.round(M * 0.35));
var best = { lag: 0, score: -2 };
for (var lag = 0; lag < N; lag++) {
var overlap = Math.min(N - lag, M);
if (overlap < minOverlap) break;
var r = nccAt(tl5, dub5, lag, pre5);
if (r.score > best.score + 1e-9) best = { lag: lag, score: r.score };
}
var preT = prefixSums(tl);
var center = best.lag * 5;
var loLag = Math.max(0, center - 40);
var hiLag = Math.min(tl.length - 1, center + 40);
var minN = Math.max(8, Math.round(dubEnv.length * 0.35));
var fine = { lag: center, score: -2 };
for (var L = loLag; L <= hiLag; L++) {
var rr = nccAt(tl, dubEnv, L, preT);
if (rr.n < minN) continue;
if (rr.score > fine.score) fine = { lag: L, score: rr.score };
}
var tStart = fine.lag / ENV_HZ;
if (tStart + durD > total) tStart = Math.max(0, total - durD);
tStart = clamp(tStart, 0, Math.max(0, total - durD));
return { ok: true, tStart: r2(tStart), score: clamp(fine.score, 0, 1) };
}
function autoAlignDub(dub, quiet) {
var a = assetOf(dub);
if (!a || a.status !== 'ready') return;
var res = alignDub(dub);
if (!res.ok) {
dub.tStart = 0;
dub.score = null;
if (!quiet) {
setStatus('صداگذاری اضافه شد — برای همگام‌سازی هوشمند اول باید ویدیوی دارای صدا در تایم‌لاین باشد', 'warn');
}
return;
}
var total = totalDur();
var sp = spOf(dub.dSpeed);
var dur = dubDur(dub);
if (total > 0 && dur > total) {
dub.dOut = r2(dub.dIn + Math.max(MIN_A, total) * sp);
dur = dubDur(dub);
}
dub.tStart = clamp(res.tStart, 0, Math.max(0, total - dur));
dub.score = res.score;
dub.manual = false;
if (!quiet) {
var pct = Math.round(res.score * 100);
var q = res.score >= 0.6 ? 'همگام‌سازی خوب' : (res.score >= 0.35 ? 'همگام‌سازی متوسط' : 'شباهت کم — با کشیدن دستی تنظیم کن');
setStatus('🎯 صداگذاری روی صدای اصلی همگام شد: شروع ' + fmtSec(dub.tStart) + ' · شباهت ' + pct + '٪ (' + q + ')',
res.score >= 0.35 ? 'ok' : 'warn');
}
}
function realignDubs() {
if (state.busy) return;
if (!state.dubs.length) { setStatus('هیچ صداگذاری‌ای در لاین سوم نیست', 'warn'); return; }
if (!state.segs.length) { setStatus('اول ویدیو اضافه کن', 'warn'); return; }
var groups = dubGroups();
if (!groups.length) { setStatus('هیچ صداگذاری آماده‌ای در لاین سوم نیست', 'warn'); return; }
if (state.selDubUid) {
var sd = dubByUid(state.selDubUid);
var only = sd ? groups.filter(function (g) { return g.clipUid === sd.clipUid; }) : [];
if (only.length) groups = only;
}
pushHistory();
var last = null;
groups.forEach(function (g) {
var d = collapseGroup(g);
if (g.pieces.length > 1) {
state.dubs = state.dubs.filter(function (x) { return x.clipUid !== g.clipUid; });
state.dubs.push(d);
if (state.selDubUid && g.pieces.some(function (x) { return x.uid === state.selDubUid; })) state.selDubUid = d.uid;
}
autoAlignDub(d, true);
last = d;
});
renderTimeline();
updatePreviewForPlayhead();
if (last) {
var sc = (typeof last.score === 'number') ? Math.round(last.score * 100) : 0;
var q = sc >= 60 ? 'همگام‌سازی خوب' : (sc >= 35 ? 'همگام‌سازی متوسط' : 'شباهت کم — دستی تنظیم کن');
setStatus('🎯 همگام‌سازی هوشمند ' + groups.length + ' صداگذاری انجام شد — شروع ' + fmtSec(last.tStart) +
' · شباهت ' + sc + '٪ (' + q + ')', sc >= 35 ? 'ok' : 'warn');
}
}
function dubGroups() {
var by = {}, order = [];
state.dubs.forEach(function (d) {
var a = assetOf(d);
if (!a || a.status !== 'ready') return;
if (!by[d.clipUid]) { by[d.clipUid] = []; order.push(d.clipUid); }
by[d.clipUid].push(d);
});
return order.map(function (uid) { return groupInfo(by[uid]); });
}
function groupInfo(pieces) {
var sorted = pieces.slice().sort(function (a, b) { return a.dIn - b.dIn || a.tStart - b.tStart; });
var first = sorted[0];
var sp = spOf(first.dSpeed);
var dOut0 = first.dOut, end = first.tStart + dubDur(first);
sorted.forEach(function (d) {
if (d.dOut > dOut0) dOut0 = d.dOut;
var e = d.tStart + dubDur(d);
if (e > end) end = e;
});
return {
clipUid: first.clipUid,
asset: assetOf(first),
pieces: sorted,
sp: sp,
dIn0: first.dIn,
dOut0: dOut0,
tStart0: first.tStart,
end: end,
dur: Math.max(0, end - first.tStart)
};
}
function groupSpan(g) {
var s = Infinity, e = -Infinity;
g.pieces.forEach(function (d) {
if (d.tStart < s) s = d.tStart;
var x = d.tStart + dubDur(d);
if (x > e) e = x;
});
if (!isFinite(s)) { s = 0; e = 0; }
return { start: s, end: e };
}
function naturalPosOf(g, s) {
var ps = g.pieces, i;
for (i = 0; i < ps.length; i++) {
var p = ps[i];
if (s >= p.dIn - 1e-6 && s <= p.dOut + 1e-6) return p.tStart + clamp(s - p.dIn, 0, p.dOut - p.dIn) / g.sp;
}
for (i = 0; i < ps.length; i++) {
if (s < ps[i].dIn) {
if (i === 0) return ps[0].tStart - (ps[0].dIn - s) / g.sp;
var q = ps[i - 1];
return q.tStart + (q.dOut - q.dIn) / g.sp + (s - q.dOut) / g.sp;
}
}
var l = ps[ps.length - 1];
return l.tStart + (l.dOut - l.dIn) / g.sp + (s - l.dOut) / g.sp;
}
function collapseGroup(g) {
var d = g.pieces[0];
if (g.pieces.length === 1 && Math.abs(d.dIn - g.dIn0) < 1e-6 && Math.abs(d.dOut - g.dOut0) < 1e-6) return d;
return { uid: d.uid, clipUid: g.clipUid, tStart: g.tStart0, dIn: g.dIn0, dOut: g.dOut0,
dSpeed: g.sp, score: null, manual: false };
}
function groupScore(g) {
var asset = g.asset;
if (!asset || !asset.env || !asset.env.length || !state.segs.length) return null;
var tl = timelineEnv();
var span = groupSpan(g);
var n = Math.round((span.end - span.start) * ENV_HZ);
if (n < 10 || tl.length < 10) return null;
var placed = new Array(n), i;
for (i = 0; i < n; i++) placed[i] = 0;
g.pieces.forEach(function (p) {
var pn = Math.round(dubDur(p) * ENV_HZ);
if (pn < 1) return;
var part = envResample(asset.env, p.dIn, pn, spOf(p.dSpeed));
var off = Math.round((p.tStart - span.start) * ENV_HZ);
for (var k = 0; k < pn; k++) {
var j = off + k;
if (j >= 0 && j < n && part[k] > placed[j]) placed[j] = part[k];
}
});
var r = nccAt(tl, placed, Math.round(span.start * ENV_HZ), prefixSums(tl));
return clamp(r.score, 0, 1);
}
function detectIslands(env, t0, durTL, speed) {
var n = Math.round(durTL * ENV_HZ);
if (!env || !env.length || n < 3) return [];
var arr = envResample(env, t0, n, speed);
var sm = new Array(n), i, k;
for (i = 0; i < n; i++) {
var sum = 0, c = 0;
for (k = i - 2; k <= i + 2; k++) {
if (k >= 0 && k < n) { sum += arr[k]; c++; }
}
sm[i] = sum / c;
}
var peak = 0;
for (i = 0; i < n; i++) if (sm[i] > peak) peak = sm[i];
if (peak < 8) return [];
var sorted = sm.slice().sort(function (a, b) { return a - b; });
var floor = sorted[Math.floor(n * 0.1)] || 0;
var thr = Math.max(peak * 0.08, floor * 2.5, 2.5);
if (thr > peak * 0.6) thr = peak * 0.6;
var raw = [];
i = 0;
while (i < n) {
if (sm[i] >= thr) {
var s = i;
while (i < n && sm[i] >= thr) i++;
raw.push([s, i]);
} else {
i++;
}
}
var gapF = Math.round(DUB_GAP_MERGE * ENV_HZ);
var minF = Math.round(0.06 * ENV_HZ);
var merged = [];
raw.forEach(function (r) {
if (merged.length && r[0] - merged[merged.length - 1][1] < gapF) {
merged[merged.length - 1][1] = r[1];
} else {
merged.push([r[0], r[1]]);
}
});
var out = [];
merged.forEach(function (r) {
if (r[1] - r[0] < minF) return;
out.push({ s: r[0] / ENV_HZ, e: r[1] / ENV_HZ });
});
return out;
}
function matchIslands(dubIsl, origIsl, natFn) {
var m = dubIsl.length, n = origIsl.length, i, j;
var SKIP = 0.75, MAXD = 2.0;
var dp = [], back = [];
for (i = 0; i <= m; i++) { dp.push(new Float64Array(n + 1)); back.push(new Int8Array(n + 1)); }
dp[0][0] = 0;
for (i = 1; i <= m; i++) { dp[i][0] = dp[i - 1][0] + SKIP; back[i][0] = 1; }
for (j = 1; j <= n; j++) { dp[0][j] = dp[0][j - 1] + SKIP; back[0][j] = 2; }
for (i = 1; i <= m; i++) {
var d = dubIsl[i - 1], dPos = natFn(i - 1), dd = d.e - d.s;
for (j = 1; j <= n; j++) {
var o = origIsl[j - 1];
var diff = Math.abs(dPos - o.s);
var mc = diff <= MAXD ? diff + 0.35 * Math.abs(dd - (o.e - o.s)) : Infinity;
var best = dp[i - 1][j - 1] + mc, b = 0;
var v1 = dp[i - 1][j] + SKIP;
if (v1 < best) { best = v1; b = 1; }
var v2 = dp[i][j - 1] + SKIP;
if (v2 < best) { best = v2; b = 2; }
dp[i][j] = best; back[i][j] = b;
}
}
var match = new Array(m);
for (i = 0; i < m; i++) match[i] = -1;
i = m; j = n;
while (i > 0 && j > 0) {
var bb = back[i][j];
if (bb === 0) { match[i - 1] = j - 1; i--; j--; }
else if (bb === 1) i--;
else j--;
}
return match;
}
function planSmartPieces(g, dubIsl, origIsl, match, total) {
var sp = g.sp, m = dubIsl.length, i;
var gapBefore = [], gapAfter = [];
for (i = 0; i < m; i++) {
var prevEnd = i === 0 ? g.dIn0 : dubIsl[i - 1].e;
var nextStart = i === m - 1 ? g.dOut0 : dubIsl[i + 1].s;
gapBefore.push(Math.max(0, (dubIsl[i].s - prevEnd) / sp));
gapAfter.push(Math.max(0, (nextStart - dubIsl[i].e) / sp));
}
var raw = [], prev = null;
for (i = 0; i < m; i++) {
var D = dubIsl[i], oi = match[i];
var speechTL = (D.e - D.s) / sp;
var preTL = Math.min(gapBefore[i], DUB_PRE_PAD);
var wantOnset = oi >= 0 ? origIsl[oi].s : naturalPosOf(g, D.s);
var minOnset = prev ? prev.speechEnd + 0.004 : 0;
var onset = Math.max(wantOnset, minOnset);
if (onset - preTL < 0) preTL = Math.max(0, onset);
var s = onset - preTL;
if (prev) {
var availTL = Math.max(0, s - prev.speechEnd);
var srcAvail = Math.max(0, gapAfter[prev.i] - preTL);
prev.postTL = Math.min(prev.wantPost, availTL, srcAvail);
prev.end = prev.speechEnd + prev.postTL;
prev.b = prev.D.e + prev.postTL * sp;
if (s < prev.end) s = prev.end;
}
var wantPost = Math.min(gapAfter[i], DUB_POST_PAD);
if (oi >= 0) {
var need = Math.max(0, origIsl[oi].e - (onset + speechTL));
if (need > wantPost) wantPost = Math.min(gapAfter[i], need);
}
var piece = {
i: i, D: D, oi: oi, a: Math.max(g.dIn0, D.s - preTL * sp), b: D.e, tStart: s,
speechEnd: onset + speechTL, wantPost: wantPost, postTL: 0, end: onset + speechTL
};
raw.push(piece);
prev = piece;
}
if (prev) {
var availLast = Math.max(0, total - prev.speechEnd);
prev.postTL = Math.min(prev.wantPost, availLast, gapAfter[prev.i]);
prev.b = prev.D.e + prev.postTL * sp;
prev.end = prev.speechEnd + prev.postTL;
}
var out = [];
raw.forEach(function (p) {
var a = r3(p.a), b = Math.min(g.dOut0, r3(p.b));
if (b - a < 0.05) return;
var tStart = Math.max(0, r3(p.tStart));
var endTL = tStart + (b - a) / sp;
var hold = 0;
if (p.oi >= 0) {
var need = origIsl[p.oi].e - endTL;
if (need > -0.02) hold = Math.max(0, need + 0.012);
}
out.push({ a: a, b: b, tStart: tStart, hold: hold });
});
while (out.length > DUB_MAX_PIECES) {
var bestK = 0, bestGap = Infinity;
for (var k = 0; k + 1 < out.length; k++) {
var gp = out[k + 1].tStart - (out[k].tStart + (out[k].b - out[k].a) / sp);
if (gp < bestGap) { bestGap = gp; bestK = k; }
}
out[bestK].b = out[bestK + 1].b;
out[bestK].hold = out[bestK + 1].hold;
out.splice(bestK + 1, 1);
}
var fixed = [];
out.forEach(function (p) {
var t = p.tStart;
if (fixed.length) {
var pe = fixed[fixed.length - 1];
var prevEndTL = pe.tStart + (pe.b - pe.a) / sp;
if (t < prevEndTL - 1e-9) t = Math.ceil(prevEndTL * 1000 - 1e-6) / 1000;
}
var dur = (p.b - p.a) / sp;
if (t + dur > total) {
var room = total - t;
if (room < 0.05) return;
p.b = r3(p.a + room * sp);
dur = (p.b - p.a) / sp;
}
if (dur < 0.05) return;
fixed.push({ a: p.a, b: p.b, tStart: t, hold: p.hold });
});
fixed.forEach(function (p, k) {
var endTL = p.tStart + (p.b - p.a) / sp;
var nextStart = k + 1 < fixed.length ? fixed[k + 1].tStart : total;
var h = Math.max(0, Number(p.hold) || 0);
h = Math.min(h, Math.max(0, nextStart - endTL), Math.max(0, total - endTL));
p.hold = r3(h);
});
return fixed;
}
function fitDubsToVideo() {
if (state.busy) return;
if (!state.dubs.length) { setStatus('هیچ صداگذاری‌ای در لاین سوم نیست', 'warn'); return; }
if (!state.segs.length) { setStatus('اول ویدیو اضافه کن', 'warn'); return; }
var groups = dubGroups();
if (!groups.length) { setStatus('هیچ صداگذاری آماده‌ای در لاین سوم نیست', 'warn'); return; }
if (state.playing) pausePlayback();
var total0 = totalDur();
var targets = [];
if (state.selDubUid) {
var sd = dubByUid(state.selDubUid);
var gsel = null;
if (sd) groups.forEach(function (g) { if (g.clipUid === sd.clipUid) gsel = g; });
if (gsel) {
var h0 = segAt(clamp(groupSpan(gsel).start, 0, Math.max(0, total0 - 1e-4)));
if (h0) targets.push({ segUid: h0.seg.uid, groups: [gsel] });
}
} else {
var bySeg = {}, order = [];
groups.forEach(function (g) {
var h = segAt(clamp(groupSpan(g).start, 0, Math.max(0, total0 - 1e-4)));
if (!h) return;
if (!bySeg[h.seg.uid]) { bySeg[h.seg.uid] = { segUid: h.seg.uid, groups: [] }; order.push(h.seg.uid); }
bySeg[h.seg.uid].groups.push(g);
});
order.forEach(function (k) { targets.push(bySeg[k]); });
}
if (!targets.length) { setStatus('صداگذاری روی هیچ ویدیویی قرار ندارد', 'warn'); return; }
targets.sort(function (a, b) {
return Math.min.apply(null, a.groups.map(function (g) { return groupSpan(g).start; })) -
Math.min.apply(null, b.groups.map(function (g) { return groupSpan(g).start; }));
});
var pushed = false, done = 0, lastMsg = '', clamped = false, failed = '';
targets.forEach(function (t) {
var seg = segByUid(t.segUid);
var asset = seg && assetOf(seg);
if (!seg || !asset || asset.status !== 'ready') return;
var segStart = segStartOf(segIndex(seg.uid));
var oldDur = segDur(seg);
var spanStart = Infinity, spanEnd = -Infinity;
t.groups.forEach(function (g) {
var gs = groupSpan(g);
if (gs.start < spanStart) spanStart = gs.start;
if (gs.end > spanEnd) spanEnd = gs.end;
});
var span = spanEnd - spanStart;
if (!(span >= 0.08)) return;
var srcV = seg.vOut - seg.vIn;
var raw = srcV / span;
if (raw < SPEED_MIN - 1e-9) {
failed = 'صداگذاری از ویدیو خیلی طولانی‌تر است — ویدیو نمی‌تواند بیش از ' + fmtSp(SPEED_MIN) + '× آهسته شود';
}
var speed = Math.floor(raw * 100 + 1e-9) / 100;
if (speed < SPEED_MIN) speed = SPEED_MIN;
if (speed > SPEED_MAX) speed = SPEED_MAX;
var newOut = seg.vIn + span * speed;
if (newOut > asset.duration + 1e-6) newOut = asset.duration;
newOut = r2(clamp(newOut, seg.vIn + 0.05, asset.duration));
if (newOut - seg.vIn < 0.05) { failed = 'طول ویدیو برای این صداگذاری کافی نیست'; return; }
if (!pushed) { pushHistory(); pushed = true; }
seg.vSpeed = speed;
seg.vOut = newOut;
if (seg.link) { seg.aSpeed = speed; seg.aIn = seg.vIn; seg.aOut = seg.vOut; }
var newDur = segDur(seg);
if (newDur < span - 0.02) clamped = true;
var shift = segStart - spanStart;
t.groups.forEach(function (g) {
g.pieces.forEach(function (d) { d.tStart = Math.max(0, r3(d.tStart + shift)); d.manual = false; });
});
var segEndOld = segStart + oldDur;
var k = oldDur > 0 ? newDur / oldDur : 1;
var isTarget = {};
t.groups.forEach(function (g) { g.pieces.forEach(function (d) { isTarget[d.uid] = true; }); });
state.dubs.forEach(function (d) {
if (isTarget[d.uid]) return;
if (d.tStart >= segEndOld - 1e-6) d.tStart = Math.max(0, r3(d.tStart + (newDur - oldDur)));
else if (d.tStart >= segStart - 1e-6) d.tStart = r3(segStart + (d.tStart - segStart) * k);
});
var segEnd = segStart + newDur;
var trimmed = false, drop = [];
t.groups.forEach(function (g) {
g.pieces.forEach(function (d) {
var allowed = segEnd - d.tStart;
if (allowed < 0.06) { drop.push(d); return; }
if (dubDur(d) > allowed + 1e-6) {
if (dubDur(d) > allowed + 0.01) trimmed = true;
d.dOut = r3(d.dIn + allowed * spOf(d.dSpeed));
}
});
});
drop.forEach(function (d) { var ix = state.dubs.indexOf(d); if (ix >= 0) state.dubs.splice(ix, 1); });
if (trimmed) clamped = true;
var firstScore = null;
t.groups.forEach(function (g) {
var ng = null;
dubGroups().forEach(function (x) { if (x.clipUid === g.clipUid) ng = x; });
if (!ng) return;
var sc = groupScore(ng);
if (sc !== null) {
ng.pieces.forEach(function (d) { d.score = sc; });
if (firstScore === null) firstScore = sc;
}
});
done++;
lastMsg = '📏 ویدیو با صداگذاری هم‌اندازه شد: سرعت ویدیو ' + fmtSp(speed) + '× · طول ویدیو ' + fmtSec(newDur) +
' · شروع صداگذاری ' + fmtSec(segStart) + ' · طول صداگذاری ' + fmtSec(span) +
(firstScore !== null ? ' · شباهت ' + Math.round(firstScore * 100) + '٪' : '');
});
if (!done) {
setStatus('📏 هم‌اندازه‌سازی انجام نشد: ' + (failed || 'دلیل نامشخص'), 'warn');
return;
}
if (state.selDubUid && !dubByUid(state.selDubUid)) state.selDubUid = '';
state.playT = clamp(state.playT, 0, totalDur());
renderTimeline();
updatePreviewForPlayhead();
var tail = clamped ? ' — به بیشترین/کمترین سرعت مجاز رسید؛ ادامه‌ی صداگذاری تا انتهای ویدیو بریده شد' : '';
if (done > 1) lastMsg = '📏 ' + done + ' ویدیو با صداگذاری‌هایشان هم‌اندازه شدند — آخرین مورد: ' +
lastMsg.replace('📏 ویدیو با صداگذاری هم‌اندازه شد: ', '');
setStatus(lastMsg + tail, clamped ? 'warn' : 'ok');
}
function smartAlignDubs() {
if (state.busy) return;
if (!state.dubs.length) { setStatus('هیچ صداگذاری‌ای در لاین سوم نیست', 'warn'); return; }
if (!state.segs.length) { setStatus('اول ویدیو اضافه کن', 'warn'); return; }
var groups = dubGroups();
if (!groups.length) { setStatus('هیچ صداگذاری آماده‌ای در لاین سوم نیست', 'warn'); return; }
if (state.selDubUid) {
var sd = dubByUid(state.selDubUid);
var only = sd ? groups.filter(function (g) { return g.clipUid === sd.clipUid; }) : [];
if (only.length) groups = only;
}
var total = totalDur();
if (total <= 0.1) { setStatus('تایم‌لاین خیلی کوتاه است', 'warn'); return; }
var tl = timelineEnv();
var plans = [], warn = '', failed = 0;
groups.forEach(function (g) {
var asset = g.asset;
if (!asset || !asset.env || !asset.env.length) { warn = 'موج صدای صداگذاری در دسترس نیست'; failed++; return; }
var dRel = detectIslands(asset.env, g.dIn0, g.dOut0 - g.dIn0, g.sp);
var dubIsl = dRel.map(function (o) { return { s: g.dIn0 + o.s * g.sp, e: g.dIn0 + o.e * g.sp }; });
if (!dubIsl.length) { warn = 'در صداگذاری هیچ بخش گفتاری (موج صدا) پیدا نشد — شاید کل فایل سکوت است'; failed++; return; }
var winStart = Math.max(0, g.tStart0 - 0.75);
var winEnd = Math.min(total, g.end + 0.75);
var origIsl = detectIslands(tl, winStart, winEnd - winStart, 1).map(function (o) {
return { s: o.s + winStart, e: o.e + winStart };
});
if (!origIsl.length) { warn = 'در صدای اصلی ویدیو بخش گفتاری پیدا نشد — هم‌ترازی امواج ممکن نیست'; failed++; return; }
var match = matchIslands(dubIsl, origIsl, function (i) { return naturalPosOf(g, dubIsl[i].s); });
var matched = 0;
match.forEach(function (x) { if (x >= 0) matched++; });
if (!matched) { warn = 'هیچ بخش گفتاری صداگذاری با صدای اصلی تطابق پیدا نکرد — شاید صداگذاری مربوط به این ویدیو نیست'; failed++; return; }
var pieces = planSmartPieces(g, dubIsl, origIsl, match, total);
if (!pieces.length) { warn = 'برنامه‌ی برش خالی درآمد'; failed++; return; }
plans.push({ g: g, pieces: pieces, matched: matched, islands: dubIsl.length });
});
if (!plans.length) {
setStatus('🧠 هم‌ترازی امواج انجام نشد: ' + (warn || 'دلیل نامشخص'), 'warn');
return;
}
var changed = false;
plans.forEach(function (pl) {
var g = pl.g;
if (g.pieces.length === 1 && pl.pieces.length === 1) {
var p = pl.pieces[0], q = g.pieces[0];
if (Math.abs(p.a - q.dIn) < 0.004 && Math.abs(p.b - q.dOut) < 0.004 && Math.abs(p.tStart - q.tStart) < 0.004 &&
Math.abs((p.hold || 0) - (Number(q.hold) || 0)) < 0.004) return;
}
changed = true;
});
if (!changed) {
setStatus('🧠 هم‌ترازی امواج: صداگذاری همین حالا روی موج صدای اصلی منطبق است — تغییری لازم نبود', 'ok');
return;
}
if (state.playing) pausePlayback();
pushHistory();
var firstSel = '';
plans.forEach(function (pl) {
var g = pl.g;
state.dubs = state.dubs.filter(function (d) { return d.clipUid !== g.clipUid; });
pl.pieces.forEach(function (p) {
var nd = {
uid: 'd' + (++state.uidSeq), clipUid: g.clipUid, tStart: r3(p.tStart),
dIn: p.a, dOut: p.b, dSpeed: g.sp, score: null, manual: false, smart: true,
hold: Math.max(0, r3(p.hold || 0))
};
state.dubs.push(nd);
if (!firstSel) firstSel = nd.uid;
});
});
var lastScore = null, nPieces = 0, nIslands = 0, nMatched = 0;
var newGroups = dubGroups();
plans.forEach(function (pl) {
var ng = null;
newGroups.forEach(function (x) { if (x.clipUid === pl.g.clipUid) ng = x; });
if (!ng) return;
var sc = groupScore(ng);
if (sc !== null) ng.pieces.forEach(function (d) { d.score = sc; });
lastScore = sc;
nPieces += ng.pieces.length; nIslands += pl.islands; nMatched += pl.matched;
});
state.selDubUid = firstSel;
state.selUid = '';
state.selSubUid = '';
state.selPart = 'v';
renderTimeline();
updatePreviewForPlayhead();
var scPct = lastScore === null ? 0 : Math.round(lastScore * 100);
var q = scPct >= 60 ? 'هم‌ترازی خوب' : (scPct >= 35 ? 'هم‌ترازی متوسط' : 'شباهت کم — با 📏 یا کشیدن دستی تنظیم کن');
setStatus('🧠 هم‌ترازی هوشمند امواج: ' + nIslands + ' بخش گفتاری (تطابق ' + nMatched + ') → ' + nPieces +
' قطعه با برش در سکوت‌ها · شباهت ' + scPct + '٪ (' + q + ') · تصویر و سرعت ویدیو دست‌نخورده' +
(failed ? ' · ' + failed + ' مورد انجام نشد: ' + warn : ''), scPct >= 35 ? 'ok' : 'warn');
}
function mergedDubSpans() {
var total = totalDur();
var spans = state.dubs.map(function (d) {
return [Math.max(0, d.tStart), Math.min(total, d.tStart + dubDur(d) + Math.max(0, Number(d.hold) || 0))];
}).filter(function (sp) { return sp[1] - sp[0] > 0.01; });
spans.sort(function (a, b) { return a[0] - b[0]; });
var out = [];
spans.forEach(function (sp) {
if (out.length && sp[0] <= out[out.length - 1][1] + 0.001) {
out[out.length - 1][1] = Math.max(out[out.length - 1][1], sp[1]);
} else {
out.push([sp[0], sp[1]]);
}
});
return out;
}
function dubAt(t) {
for (var i = 0; i < state.dubs.length; i++) {
var d = state.dubs[i];
var dur = dubDur(d);
if (t >= d.tStart - 1e-6 && t < d.tStart + dur - 1e-6) {
var asset = assetOf(d);
if (asset && asset.status === 'ready') {
return { d: d, asset: asset, off: clamp(t - d.tStart, 0, dur) };
}
}
}
return null;
}
function dubMuteAt(t) {
for (var i = 0; i < state.dubs.length; i++) {
var d = state.dubs[i];
var dur = dubDur(d) + Math.max(0, Number(d.hold) || 0);
if (t >= d.tStart - 1e-6 && t < d.tStart + dur - 1e-6) return d;
}
return null;
}
function hasExportableAudio() {
for (var i = 0; i < state.segs.length; i++) {
var s = state.segs[i], a = assetOf(s);
if (!s.muted && a && a.has_audio && (s.aOut - s.aIn) > 0.05) return true;
}
for (var j = 0; j < state.dubs.length; j++) {
var da = assetOf(state.dubs[j]);
if (da && da.has_audio) return true;
}
return false;
}
function fitPps() {
var w = ui.tlScroll ? ui.tlScroll.clientWidth : 800;
if (!w) w = 800;
var total = totalDur();
if (total <= 0) return 90;
return clamp((w - 26) / total, 24, 260);
}
function currentPps() {
if (!state.autoPps) return state.pps;
if (state.drag) return state.pps;
return fitPps();
}
function fmtTick(t, step) {
if (step >= 1) {
t = Math.round(t);
if (t >= 60) {
var m = Math.floor(t / 60), s = t % 60;
return m + ':' + (s < 10 ? '0' : '') + s;
}
return t + 's';
}
return t.toFixed(1) + 's';
}
function renderRuler(pps, total, contentW) {
if (!ui.ruler) return;
var steps = [0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600];
var step = steps[steps.length - 1];
for (var i = 0; i < steps.length; i++) {
if (steps[i] * pps >= 62) { step = steps[i]; break; }
}
var minor = step / 5;
var showMinor = minor * pps >= 7;
var maxT = Math.max(total, (contentW - 12) / pps);
var n = Math.ceil(maxT / step) + 1;
var html = '';
for (var k = 0; k <= n; k++) {
var t = k * step;
var x = t * pps;
if (x > contentW) break;
html += '<div class="hzv-tick' + (k === 0 ? ' is-zero' : '') + '" style="left:' + x.toFixed(1) + 'px"><b>' +
fmtTick(t, step) + '</b></div>';
if (showMinor) {
for (var m = 1; m < 5; m++) {
var xm = (t + m * minor) * pps;
if (xm < contentW) html += '<i class="hzv-tick-minor" style="left:' + xm.toFixed(1) + 'px"></i>';
}
}
}
html += '<div class="hzv-tick-end" style="left:' + (total * pps).toFixed(1) + 'px"></div>';
ui.ruler.innerHTML = html;
}
function drawWave(canvas, seg, asset) {
drawWaveRange(canvas, asset, Number(seg.aIn) || 0, Number(seg.aOut) || 0);
}
function drawWaveRange(canvas, asset, aIn, aOut) {
var w = Math.max(2, Math.round(canvas.clientWidth || canvas.width || 40));
var h = Math.max(16, Math.round(canvas.clientHeight || 44));
canvas.width = w;
canvas.height = h;
var ctx = canvas.getContext('2d');
if (!ctx) return;
ctx.clearRect(0, 0, w, h);
var peaks = asset.wave || [];
aIn = Number(aIn) || 0;
aOut = Number(aOut) || 0;
var dur = Number(asset.duration) || 0;
var mid = h / 2;
if (!peaks.length || dur <= 0 || aOut <= aIn) {
ctx.fillStyle = 'rgba(52, 211, 153, 0.35)';
ctx.fillRect(0, mid, w, 1);
return;
}
var grad = ctx.createLinearGradient(0, 0, 0, h);
grad.addColorStop(0, 'rgba(52, 211, 153, 0.95)');
grad.addColorStop(1, 'rgba(34, 211, 238, 0.85)');
ctx.fillStyle = grad;
var n = peaks.length;
var span = aOut - aIn;
var s0 = Math.max(0, Math.floor(aIn / dur * n));
var s1 = Math.min(n, Math.ceil(aOut / dur * n));
var pMax = 0;
for (var q = s0; q < s1; q++) {
if (peaks[q] > pMax) pMax = peaks[q];
}
if (pMax < 1) pMax = 1;
for (var x = 0; x < w; x++) {
var t0 = aIn + (x / w) * span;
var t1 = aIn + ((x + 1) / w) * span;
var i0 = Math.floor(t0 / dur * n);
var i1 = Math.max(i0 + 1, Math.floor(t1 / dur * n));
if (i0 < 0) i0 = 0;
if (i1 > n) i1 = n;
var mx = 0;
for (var k = i0; k < i1; k++) {
if (peaks[k] > mx) mx = peaks[k];
}
var amp = Math.max(1, Math.round((mx / pMax) * (h - 10) * 0.94));
ctx.fillRect(x, mid - amp / 2, 1, amp);
}
}
function newSubUid() { return 't' + (++state.uidSeq); }
function normSubCues(list) {
return (Array.isArray(list) ? list : []).map(function (c) {
var st = Number(c && c.start), en = Number(c && c.end);
return {
uid: (c && c.uid) ? String(c.uid) : newSubUid(),
start: isFinite(st) ? Math.max(0, st) : 0,
end: isFinite(en) ? Math.max(0, en) : 0,
text: String((c && c.text) || '').replace(/\r\n/g, '\n'),
text2: String((c && c.text2) || '').replace(/\r\n/g, '\n'),
words: Array.isArray(c && c.words) ? c.words : null
};
}).filter(function (c) { return c.end > c.start && c.text.trim(); })
.sort(function (a, b) { return a.start - b.start || a.end - b.end; });
}
function subCueAt(t) {
var best = null;
for (var i = 0; i < state.subs.length; i++) {
var c = state.subs[i];
if (t >= c.start - 1e-6 && t <= c.end + 1e-6) {
if (!best || c.start >= best.start) best = c;
}
}
return best;
}
function subByUid(uid) {
for (var i = 0; i < state.subs.length; i++) {
if (state.subs[i].uid === uid) return state.subs[i];
}
return null;
}
function subVertOf(al) {
al = parseInt(al, 10) || 2;
return al <= 3 ? 2 : (al <= 6 ? 5 : 8);
}
function subHalignOf(al) {
al = parseInt(al, 10) || 2;
var c = (al - 1) % 3;
return c === 0 ? 'left' : (c === 1 ? 'center' : 'right');
}
function subAlignmentOf(vert, halign) {
var row = vert === 8 ? 7 : (vert === 5 ? 4 : 1);
var col = halign === 'left' ? 0 : (halign === 'right' ? 2 : 1);
return row + col;
}
function subStylePayload() { return subStyleOut(); }
function subStyleOut() {
var st = state.subStyle;
var al = parseInt(st.alignment, 10) || 2;
if (al < 1 || al > 9) al = 2;
return {
font_name: st.font_name || 'Vazirmatn',
font_size: clamp(Number(st.font_size) || 54, 10, 200),
bold: !!st.bold,
italic: !!st.italic,
letter_spacing: clamp(Number(st.letter_spacing) || 0, -10, 30),
line_spacing: clamp(Number(st.line_spacing) || 0, -20, 60),
primary_color: st.primary_color || '#ffffff',
active_color: st.active_color || '#facc15',
outline_color: st.outline_color || '#000000',
outline_width: clamp(Number(st.outline_width) || 0, 0, 8),
shadow_color: st.shadow_color || '#000000',
shadow_opacity: clamp(Number(st.shadow_opacity) || 0, 0, 100),
shadow: clamp(Number(st.shadow) || 0, 0, 8),
box_bg: !!st.box_bg,
bg_color: st.bg_color || '#000000',
bg_opacity: clamp(Number(st.bg_opacity) || 0, 0, 100),
box_padding: clamp(Number(st.box_padding) || 0, 0, 40),
margin_v: clamp(Number(st.margin_v) || 0, 0, 800),
alignment: al,
dir: (st.dir === 'rtl' || st.dir === 'ltr') ? st.dir : 'auto',
word_style: st.word_style || 'none',
bilingual: !!st.bilingual,
secondary_color: st.secondary_color || '#cbd5e1',
secondary_scale: clamp(Number(st.secondary_scale) || 78, 40, 130)
};
}
function subStyleToInputs() {
var st = state.subStyle;
if (!st.halign) st.halign = subHalignOf(st.alignment);
if (ui.subFont) ui.subFont.value = st.font_name;
if (ui.subSize) ui.subSize.value = st.font_size;
if (ui.subBold) ui.subBold.checked = !!st.bold;
if (ui.subItalic) ui.subItalic.checked = !!st.italic;
if (ui.subLetterSpacing) ui.subLetterSpacing.value = st.letter_spacing;
if (ui.subDir) ui.subDir.value = st.dir || 'auto';
if (ui.subColor) ui.subColor.value = st.primary_color;
if (ui.subActiveColor) ui.subActiveColor.value = st.active_color;
if (ui.subOutlineColor) ui.subOutlineColor.value = st.outline_color;
if (ui.subOutlineWidth) ui.subOutlineWidth.value = st.outline_width;
if (ui.subShadowColor) ui.subShadowColor.value = st.shadow_color || '#000000';
if (ui.subShadowDepth) ui.subShadowDepth.value = (st.shadow == null ? 1.5 : st.shadow);
if (ui.subShadowOpacity) ui.subShadowOpacity.value = (st.shadow_opacity == null ? 65 : st.shadow_opacity);
if (ui.subBox) ui.subBox.checked = !!st.box_bg;
if (ui.subBgColor) ui.subBgColor.value = st.bg_color || '#000000';
if (ui.subBgOpacity) ui.subBgOpacity.value = (st.bg_opacity == null ? 65 : st.bg_opacity);
if (ui.subBoxPadding) ui.subBoxPadding.value = (st.box_padding == null ? 8 : st.box_padding);
if (ui.subPos) ui.subPos.value = String(subVertOf(st.alignment));
if (ui.subHalign) ui.subHalign.value = st.halign;
if (ui.subMargin) ui.subMargin.value = st.margin_v;
if (ui.subWordstyle) ui.subWordstyle.value = st.word_style;
if (ui.subBilingual) ui.subBilingual.checked = !!st.bilingual;
if (ui.subSecColor) ui.subSecColor.value = st.secondary_color || '#cbd5e1';
if (ui.subSecScale) ui.subSecScale.value = (st.secondary_scale == null ? 78 : st.secondary_scale);
if (ui.subBurn) ui.subBurn.checked = !!state.burnSubs;
}
function subStyleFromInputs() {
var st = state.subStyle;
if (ui.subFont) st.font_name = ui.subFont.value || 'Vazirmatn';
if (ui.subSize) st.font_size = clamp(Number(ui.subSize.value) || 54, 10, 200);
if (ui.subBold) st.bold = !!ui.subBold.checked;
if (ui.subItalic) st.italic = !!ui.subItalic.checked;
if (ui.subLetterSpacing) st.letter_spacing = clamp(Number(ui.subLetterSpacing.value) || 0, -10, 30);
if (ui.subDir) st.dir = ui.subDir.value || 'auto';
if (ui.subColor) st.primary_color = ui.subColor.value || '#ffffff';
if (ui.subActiveColor) st.active_color = ui.subActiveColor.value || '#facc15';
if (ui.subOutlineColor) st.outline_color = ui.subOutlineColor.value || '#000000';
if (ui.subOutlineWidth) st.outline_width = clamp(Number(ui.subOutlineWidth.value) || 0, 0, 8);
if (ui.subShadowColor) st.shadow_color = ui.subShadowColor.value || '#000000';
if (ui.subShadowDepth) st.shadow = clamp(Number(ui.subShadowDepth.value) || 0, 0, 8);
if (ui.subShadowOpacity) st.shadow_opacity = clamp(Number(ui.subShadowOpacity.value) || 0, 0, 100);
if (ui.subBox) st.box_bg = !!ui.subBox.checked;
if (ui.subBgColor) st.bg_color = ui.subBgColor.value || '#000000';
if (ui.subBgOpacity) st.bg_opacity = clamp(Number(ui.subBgOpacity.value) || 0, 0, 100);
if (ui.subBoxPadding) st.box_padding = clamp(Number(ui.subBoxPadding.value) || 0, 0, 40);
var vert = ui.subPos ? (parseInt(ui.subPos.value, 10) || 2) : subVertOf(st.alignment);
var halign = ui.subHalign ? ui.subHalign.value : (st.halign || subHalignOf(st.alignment));
st.halign = halign;
st.alignment = subAlignmentOf(vert, halign);
if (ui.subMargin) st.margin_v = clamp(Number(ui.subMargin.value) || 0, 0, 800);
if (ui.subWordstyle) st.word_style = ui.subWordstyle.value || 'none';
if (ui.subBilingual) st.bilingual = !!ui.subBilingual.checked;
if (ui.subSecColor) st.secondary_color = ui.subSecColor.value || '#cbd5e1';
if (ui.subSecScale) st.secondary_scale = clamp(Number(ui.subSecScale.value) || 78, 40, 130);
if (ui.subBurn) state.burnSubs = !!ui.subBurn.checked;
state.subPresetActive = '';
renderPresets('');
updateSubOverlay();
}
var SUB_PRESET_KEY = 'hzv_sub_custom_style';
var SUB_PRESETS = [
{ id: 'classic', name: 'کلاسیک سفید', icon: '⚪', style: { font_size: 54, bold: true, italic: false, letter_spacing: 0, primary_color: '#ffffff', active_color: '#facc15', outline_color: '#000000', outline_width: 3, shadow_color: '#000000', shadow_opacity: 65, shadow: 1.5, box_bg: false, dir: 'auto', word_style: 'none', margin_v: 90, alignment: 2 } },
{ id: 'capcut-pop', name: 'کپ‌کات زرد پاپ', icon: '🟡', style: { font_size: 60, bold: true, italic: false, primary_color: '#ffffff', active_color: '#facc15', outline_color: '#000000', outline_width: 4, shadow_color: '#000000', shadow_opacity: 80, shadow: 2, box_bg: false, word_style: 'pop', margin_v: 110, alignment: 2 } },
{ id: 'neon-cyan', name: 'نئون فیروزه‌ای', icon: '💠', style: { font_size: 56, bold: true, italic: false, primary_color: '#ffffff', active_color: '#22d3ee', outline_color: '#083344', outline_width: 3, shadow_color: '#000000', shadow_opacity: 85, shadow: 2.5, box_bg: false, word_style: 'highlight', margin_v: 100, alignment: 2 } },
{ id: 'cinema-box', name: 'باکس سینمایی', icon: '🎬', style: { font_size: 52, bold: false, italic: false, primary_color: '#ffffff', active_color: '#fde68a', outline_color: '#000000', outline_width: 0, shadow_color: '#000000', shadow_opacity: 0, shadow: 0, box_bg: true, bg_color: '#000000', bg_opacity: 72, box_padding: 10, word_style: 'none', margin_v: 84, alignment: 2 } },
{ id: 'viral-bold', name: 'وایرال بولد', icon: '🔥', style: { font_size: 68, bold: true, italic: false, primary_color: '#ffffff', active_color: '#facc15', outline_color: '#000000', outline_width: 5, shadow_color: '#000000', shadow_opacity: 90, shadow: 3, box_bg: false, word_style: 'pop', margin_v: 120, alignment: 2 } },
{ id: 'karaoke-green', name: 'کارائوکه سبز', icon: '🟢', style: { font_size: 58, bold: true, italic: false, primary_color: '#ffffff', active_color: '#34d399', outline_color: '#052e16', outline_width: 2.5, shadow_color: '#000000', shadow_opacity: 60, shadow: 1.5, box_bg: true, bg_color: '#052e16', bg_opacity: 55, box_padding: 8, word_style: 'box', margin_v: 96, alignment: 2 } },
{ id: 'news-title', name: 'تیتر خبری', icon: '📰', style: { font_size: 50, bold: true, italic: false, primary_color: '#ffffff', active_color: '#f87171', outline_color: '#0f172a', outline_width: 0, shadow_color: '#000000', shadow_opacity: 0, shadow: 0, box_bg: true, bg_color: '#0b1f3a', bg_opacity: 86, box_padding: 12, word_style: 'none', margin_v: 60, alignment: 3, halign: 'right', dir: 'rtl' } },
{ id: 'minimal-clean', name: 'مینیمال تمیز', icon: '✨', style: { font_size: 46, bold: false, italic: false, primary_color: '#f8fafc', active_color: '#fde68a', outline_color: '#0f172a', outline_width: 1, shadow_color: '#000000', shadow_opacity: 40, shadow: 1, box_bg: false, word_style: 'highlight', margin_v: 80, alignment: 2 } }
];
function subDefaultStyle() {
return {
font_name: (state.subStyle && state.subStyle.font_name) || 'Vazirmatn',
font_size: 54, bold: true, italic: false, letter_spacing: 0, line_spacing: 0,
primary_color: '#ffffff', active_color: '#facc15',
outline_color: '#000000', outline_width: 3,
shadow_color: '#000000', shadow_opacity: 65, shadow: 1.5,
box_bg: false, bg_color: '#000000', bg_opacity: 65, box_padding: 8,
alignment: 2, halign: 'center', margin_v: 90, dir: 'auto',
word_style: 'none', bilingual: !!(state.subStyle && state.subStyle.bilingual),
secondary_color: '#cbd5e1', secondary_scale: 78
};
}
function renderPresets(activeId) {
if (!ui.subPresets) return;
if (activeId === undefined) activeId = state.subPresetActive || '';
var html = '';
SUB_PRESETS.forEach(function (p) {
var label = _veTr(p.name);
html += '<button type="button" class="hzv-sub-preset' + (p.id === activeId ? ' is-on' : '') +
'" data-pid="' + p.id + '" title="' + esc(label) + '">' + p.icon + ' ' + esc(label) + '</button>';
});
if (localStorageHasCustom()) {
html += '<button type="button" class="hzv-sub-preset' + (activeId === 'custom' ? ' is-on' : '') +
'" data-pid="custom" title="' + esc(_veTr('My saved style')) + '">⭐ ' + esc(_veTr('My Style')) + '</button>';
}
ui.subPresets.innerHTML = html;
}
function localStorageHasCustom() {
try { return !!localStorage.getItem(SUB_PRESET_KEY); } catch (e) { return false; }
}
function applySubStyle(style, opts) {
opts = opts || {};
var base = subDefaultStyle();
var src = style || {};
for (var k in base) {
if (Object.prototype.hasOwnProperty.call(base, k) && Object.prototype.hasOwnProperty.call(src, k) &&
src[k] !== undefined && src[k] !== null) {
base[k] = src[k];
}
}
base.halign = src.halign || subHalignOf(base.alignment);
base.alignment = subAlignmentOf(subVertOf(base.alignment), base.halign);
state.subStyle = base;
state.subPresetActive = opts.activeId || '';
subStyleToInputs();
renderPresets(state.subPresetActive);
renderSubRows();
updateSubOverlay();
if (opts.silent !== true) setStatus('🎨 پریست «' + (opts.label || 'استایل') + '» اعمال شد', 'ok');
}
function applyPresetById(pid) {
if (pid === 'custom') {
var raw = '';
try { raw = localStorage.getItem(SUB_PRESET_KEY) || ''; } catch (e) { raw = ''; }
if (!raw) { setStatus('هنوز استایل شخصی ذخیره نشده — اول «💾 ذخیره استایل من» را بزن', 'warn'); return; }
var parsed = null;
try { parsed = JSON.parse(raw); } catch (e) { parsed = null; }
if (!parsed || typeof parsed !== 'object') { setStatus('استایل ذخیره‌شده معتبر نیست', 'err'); return; }
applySubStyle(parsed, { label: 'استایل من', activeId: 'custom' });
return;
}
var found = null;
for (var i = 0; i < SUB_PRESETS.length; i++) {
if (SUB_PRESETS[i].id === pid) { found = SUB_PRESETS[i]; break; }
}
if (!found) return;
applySubStyle(found.style, { label: found.name, activeId: found.id });
}
function saveCustomStyle() {
try {
localStorage.setItem(SUB_PRESET_KEY, JSON.stringify(subStyleOut()));
state.subPresetActive = 'custom';
renderPresets('custom');
setStatus('💾 استایل فعلی به‌عنوان «استایل من» ذخیره شد', 'ok');
} catch (e) {
setStatus('ذخیره استایل در مرورگر ممکن نشد: ' + (e && e.message ? e.message : e), 'err');
}
}
var subFontData = { bundled: ['Vazirmatn', 'Inter'], system: [] };
function renderSubFontOptions() {
if (!ui.subFont) return;
var cur = ui.subFont.value || (state.subStyle && state.subStyle.font_name) || 'Vazirmatn';
var isFa = (typeof window.hzLang === 'function' && window.hzLang() === 'fa');
var grpStudio = isFa ? 'فونت‌های استودیو' : 'Studio Fonts';
var grpSystem = isFa ? 'فونت‌های سیستم' : 'System Fonts';
var bundled = Array.isArray(subFontData.bundled) ? subFontData.bundled.slice() : ['Vazirmatn'];
var system = Array.isArray(subFontData.system) ? subFontData.system.slice() : [];
var hasCur = bundled.indexOf(cur) >= 0 || system.indexOf(cur) >= 0;
if (!hasCur && cur) bundled.unshift(cur);
var html = '<optgroup label="' + esc(grpStudio) + '">' +
bundled.map(function (n) { return '<option value="' + esc(n) + '">' + esc(n) + '</option>'; }).join('') +
'</optgroup>';
if (system.length) {
html += '<optgroup label="' + esc(grpSystem) + '">' +
system.map(function (n) { return '<option value="' + esc(n) + '">' + esc(n) + '</option>'; }).join('') +
'</optgroup>';
}
ui.subFont.innerHTML = html;
ui.subFont.value = cur;
}
function loadSubFonts() {
if (!ui.subFont) return;
fetch(API + '/fonts').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
if (!d || !d.ok) return;
if (Array.isArray(d.bundled) || Array.isArray(d.system)) {
subFontData = {
bundled: Array.isArray(d.bundled) ? d.bundled : ['Vazirmatn'],
system: Array.isArray(d.system) ? d.system : []
};
} else if (Array.isArray(d.fonts)) {
subFontData = {
bundled: d.fonts.filter(function (n) { return n === 'Vazirmatn' || n === 'Inter'; }),
system: d.fonts.filter(function (n) { return n !== 'Vazirmatn' && n !== 'Inter'; })
};
}
renderSubFontOptions();
}).catch(function () { renderSubFontOptions(); });
}
function subEstimateWords(cue) {
var words = String(cue.text || '').replace(/\n/g, ' ').trim().split(/\s+/).filter(Boolean);
if (!words.length) return [];
var start = cue.start, end = Math.max(start + 0.05, cue.end);
var prov = Array.isArray(cue.words) ? cue.words : null;
var out = [];
if (prov && prov.length === words.length) {
var prev = start;
for (var i = 0; i < words.length; i++) {
var ws = Math.max(prev, Number(prov[i].start) || start);
var we = Math.max(ws + 0.04, Math.min(end, Number(prov[i].end) || end));
out.push({ word: words[i], start: ws, end: we });
prev = we;
}
return out;
}
var weights = words.map(function (w) { return Math.max(1, w.replace(/\s/g, '').length); });
var totalW = weights.reduce(function (a, b) { return a + b; }, 0) || 1;
var span = end - start, cur = start;
for (var k = 0; k < words.length; k++) {
var d = span * (weights[k] / totalW);
out.push({ word: words[k], start: cur, end: cur + d });
cur += d;
}
if (out.length) out[out.length - 1].end = end;
return out;
}
function _hexToRgba(hex, opacityPct, fallback) {
var h = String(hex || fallback || '#000000').trim();
if (h.charAt(0) !== '#') h = '#' + h;
if (h.length === 4) h = '#' + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2) + h.charAt(3) + h.charAt(3);
if (!/^#[0-9a-fA-F]{6}$/.test(h)) h = fallback || '#000000';
var r = parseInt(h.substr(1, 2), 16), g = parseInt(h.substr(3, 2), 16), b = parseInt(h.substr(5, 2), 16);
var a = Number(opacityPct);
if (!isFinite(a)) a = 100;
a = Math.max(0, Math.min(100, a)) / 100;
return 'rgba(' + r + ',' + g + ',' + b + ',' + a.toFixed(3) + ')';
}
function updateSubOverlay() {
var ov = ui.subOverlay;
if (!ov) return;
var cue = subCueAt(state.playT);
if (!cue || !state.subs.length || !state.segs.length) {
ov.hidden = true;
if (ov.innerHTML) ov.innerHTML = '';
return;
}
var st = state.subStyle;
var res = (ui.res && ui.res.value ? ui.res.value : '1080x1920').split('x');
var outW = parseInt(res[0], 10) || 1080;
var outH = parseInt(res[1], 10) || 1920;
var pw = (ui.phone && ui.phone.clientWidth) || 200;
var ph = (ui.phone && ui.phone.clientHeight) || 356;
var sc = Math.max(0.5, Math.min(2.0, Math.min(outW, outH) / 1080));
var pxRatio = pw / outW;
var fontPx = Math.max(8, (Number(st.font_size) || 54) * sc * pxRatio);
var outlinePx = Math.max(0, (Number(st.outline_width) || 0) * sc * pxRatio * 0.9);
var marginPx = Math.max(0, (Number(st.margin_v) || 0) * (ph / outH));
var alignV = subVertOf(st.alignment);
var halign = st.halign || subHalignOf(st.alignment);
var dirMode = st.dir || 'auto';
var primary = st.primary_color || '#ffffff';
var active = st.active_color || '#facc15';
var outline = st.outline_color || '#000000';
var persian = /[\u0600-\u06FF]/.test(cue.text || '');
var rtl = dirMode === 'rtl' || (dirMode === 'auto' && persian);
var shadowRgba = _hexToRgba(st.shadow_color, st.shadow_opacity == null ? 65 : st.shadow_opacity, '#000000');
var shadowPx = Math.max(0, (Number(st.shadow) || 0) * sc * pxRatio * 0.8);
ov.hidden = false;
ov.setAttribute('dir', rtl ? 'rtl' : 'ltr');
ov.style.alignItems = 'stretch';
ov.style.justifyContent = alignV === 8 ? 'flex-start' : (alignV === 5 ? 'center' : 'flex-end');
ov.style.paddingBottom = alignV === 2 ? marginPx.toFixed(1) + 'px' : '0px';
ov.style.paddingTop = alignV === 8 ? marginPx.toFixed(1) + 'px' : '0px';
var box = document.createElement('div');
box.className = 'hzv-sub-line';
box.style.fontFamily = '"' + String(st.font_name || 'Vazirmatn').replace(/"/g, '') + '", "Vazirmatn", sans-serif';
box.style.fontSize = fontPx.toFixed(2) + 'px';
box.style.fontWeight = st.bold ? '800' : '500';
box.style.fontStyle = st.italic ? 'italic' : 'normal';
box.style.letterSpacing = ((Number(st.letter_spacing) || 0) * sc * pxRatio).toFixed(2) + 'px';
box.style.color = primary;
box.style.textAlign = halign;
box.style.direction = rtl ? 'rtl' : 'ltr';
if (outlinePx > 0) {
box.style.webkitTextStroke = outlinePx.toFixed(2) + 'px ' + outline;
var sh = [];
if (shadowPx > 0) sh.push(shadowPx.toFixed(2) + 'px ' + shadowPx.toFixed(2) + 'px 0 ' + shadowRgba);
sh.push('0 1px ' + (outlinePx * 1.2).toFixed(2) + 'px ' + outline);
box.style.textShadow = sh.join(', ');
} else if (shadowPx > 0) {
box.style.textShadow = shadowPx.toFixed(2) + 'px ' + shadowPx.toFixed(2) + 'px 0 ' + shadowRgba;
} else {
box.style.textShadow = 'none';
}
if (st.box_bg) {
box.style.background = _hexToRgba(st.bg_color, st.bg_opacity == null ? 65 : st.bg_opacity, '#000000');
box.style.borderRadius = '6px';
var padPx = Math.max(0, (Number(st.box_padding) || 0) * sc * pxRatio);
box.style.padding = Math.max(1, padPx).toFixed(2) + 'px ' + Math.max(2, padPx * 1.4).toFixed(2) + 'px';
box.style.display = 'block';
} else {
box.style.background = 'transparent';
box.style.padding = '0';
box.style.display = 'block';
}
var ws = st.word_style || 'none';
if (ws === 'none') {
box.innerHTML = esc(cue.text || '').replace(/\n/g, '<br>');
} else {
var words = String(cue.text || '').replace(/\n/g, ' ').trim().split(/\s+/).filter(Boolean);
var timings = subEstimateWords(cue);
var activeIdx = -1;
for (var i = 0; i < timings.length; i++) {
if (state.playT >= timings[i].start - 1e-4 && state.playT <= timings[i].end + 1e-4) {
activeIdx = i;
break;
}
}
if (activeIdx < 0) {
for (var j = 0; j < timings.length; j++) {
if (timings[j].start <= state.playT) activeIdx = j;
}
}
box.innerHTML = words.map(function (w, idx) {
if (idx !== activeIdx) return '<span>' + esc(w) + '</span>';
var extra = '';
if (ws === 'pop') extra = 'transform:scale(1.16);';
else if (ws === 'box') extra = 'background:rgba(0,0,0,0.72);border:1px solid ' + active + ';border-radius:0.35em;padding:0 0.22em;';
return '<span class="hzv-sw-active" style="color:' + active + ';display:inline-block;' + extra + '">' + esc(w) + '</span>';
}).join(' ');
}
var t2 = String(cue.text2 || '').trim();
if (st.bilingual && t2) {
var sec = document.createElement('div');
sec.className = 'hzv-sub-line2';
sec.style.fontSize = (fontPx * (Number(st.secondary_scale) || 78) / 100).toFixed(2) + 'px';
sec.style.color = st.secondary_color || '#cbd5e1';
sec.style.fontWeight = st.bold ? '700' : '500';
sec.style.fontStyle = st.italic ? 'italic' : 'normal';
sec.style.letterSpacing = box.style.letterSpacing;
sec.style.direction = /[\u0600-\u06FF]/.test(t2) ? 'rtl' : 'ltr';
sec.style.marginTop = '0.12em';
sec.style.textAlign = halign;
sec.textContent = t2.replace(/\n/g, ' ');
box.appendChild(sec);
}
ov.innerHTML = '';
ov.appendChild(box);
}
function subCpsInfo(cue, nextCue) {
var dur = Math.max(0.01, cue.end - cue.start);
var chars = String(cue.text || '').replace(/\s+/g, '').length;
var cps = chars / dur;
var overlap = !!(nextCue && cue.end > nextCue.start + 0.001);
var cls = overlap ? 'is-err' : (cps > 22 ? (cps > 30 ? 'is-err' : 'is-warn') : '');
return { dur: dur, cps: cps, overlap: overlap, cls: cls };
}
function renderSubRows() {
if (ui.subCountInfo) {
ui.subCountInfo.textContent = state.subs.length ? (state.subs.length + ' زیرنویس') : '۰ زیرنویس';
}
if (!ui.subRows) return;
if (!state.subs.length) {
ui.subRows.innerHTML = '';
if (ui.subEmpty) ui.subEmpty.hidden = false;
return;
}
if (ui.subEmpty) ui.subEmpty.hidden = true;
var sorted = state.subs.slice().sort(function (a, b) { return a.start - b.start || a.end - b.end; });
var showBi = !!state.subStyle.bilingual;
var html = '';
sorted.forEach(function (c, i) {
var next = sorted[i + 1] || null;
var info = subCpsInfo(c, next);
var sel = c.uid === state.selSubUid;
html += '<div class="hzv-sub-row' + (sel ? ' is-sel' : '') + (info.overlap ? ' is-overlap' : '') + '" data-uid="' + c.uid + '">' +
'<span class="hzv-sub-num">' + (i + 1) + '</span>' +
'<input type="number" class="hzv-sub-t" data-k="start" step="0.01" min="0" dir="ltr" value="' + c.start.toFixed(2) + '" title="شروع (ثانیه)">' +
'<span class="hzv-sub-dash">–</span>' +
'<input type="number" class="hzv-sub-t" data-k="end" step="0.01" min="0" dir="ltr" value="' + c.end.toFixed(2) + '" title="پایان (ثانیه)">' +
'<span class="hzv-sub-badge ' + info.cls + '" title="مدت ' + info.dur.toFixed(2) + 's · ' + info.cps.toFixed(1) + ' کاراکتر بر ثانیه' + (info.overlap ? ' · هم‌پوشانی با ردیف بعد' : '') + '">' +
info.dur.toFixed(2) + 's · ' + info.cps.toFixed(1) + ' CPS</span>' +
'<input type="text" class="hzv-sub-text" data-k="text" dir="auto" value="' + esc(c.text.replace(/\n/g, ' ')) + '" placeholder="متن زیرنویس...">' +
(showBi ? '<input type="text" class="hzv-sub-text hzv-sub-text2" data-k="text2" dir="auto" value="' + esc(String(c.text2 || '').replace(/\n/g, ' ')) + '" placeholder="خط دوم / ترجمه...">' : '') +
'<span class="hzv-sub-row-btns">' +
'<button type="button" class="hzv-btn hzv-btn-sm" data-act="split" title="تقسیم در محل خط پخش">✂</button>' +
'<button type="button" class="hzv-btn hzv-btn-sm" data-act="merge" title="ادغام با زیرنویس بعدی"' + (next ? '' : ' disabled') + '>🔗</button>' +
'<button type="button" class="hzv-btn hzv-btn-sm" data-act="del" title="حذف زیرنویس">🗑</button>' +
'</span>' +
'</div>';
});
ui.subRows.innerHTML = html;
}
function subRenderAll() {
renderTimeline();
renderSubRows();
updateSubOverlay();
updateToolButtons(state.pps);
}
function subAddAtPlayhead() {
if (state.busy) return;
pushHistory();
var start = r2(Math.max(0, state.playT));
var end = r2(start + 2.0);
var total = totalDur();
if (total > 0 && start >= total - 0.1) { start = Math.max(0, r2(total - 2.0)); end = r2(total); }
var cue = { uid: newSubUid(), start: start, end: Math.max(start + 0.2, end), text: 'زیرنویس جدید', words: null };
state.subs.push(cue);
state.selSubUid = cue.uid;
state.selUid = '';
state.selDubUid = '';
subRenderAll();
setStatus('➕ زیرنویس جدید در ' + fmtSec(cue.start) + ' تا ' + fmtSec(cue.end) + ' اضافه شد', 'ok');
}
function subDelete(uid) {
if (state.busy) return;
var idx = -1;
for (var i = 0; i < state.subs.length; i++) { if (state.subs[i].uid === uid) { idx = i; break; } }
if (idx < 0) return;
pushHistory();
state.subs.splice(idx, 1);
if (state.selSubUid === uid) state.selSubUid = '';
subRenderAll();
setStatus('🗑 زیرنویس حذف شد', '');
}
function subSplit(uid) {
if (state.busy) return;
var c = subByUid(uid);
if (!c) return;
var t = state.playT;
if (t <= c.start + 0.15 || t >= c.end - 0.15) {
setStatus('خط پخش باید داخل محدوده زیرنویس باشد (نه روی لبه‌ها)', 'warn');
return;
}
var parts = String(c.text || '').split(/\s+/).filter(Boolean);
if (parts.length < 2) { setStatus('برای تقسیم، متن زیرنویس باید حداقل دو کلمه باشد', 'warn'); return; }
var ratio = (t - c.start) / Math.max(0.01, c.end - c.start);
var cut = Math.max(1, Math.min(parts.length - 1, Math.round(parts.length * ratio)));
var origEnd = c.end;
pushHistory();
var leftText = parts.slice(0, cut).join(' ');
var rightText = parts.slice(cut).join(' ');
c.text = leftText;
c.words = null;
c.end = r2(t);
var right = { uid: newSubUid(), start: r2(t), end: r2(Math.max(t + 0.1, origEnd)), text: rightText, words: null };
state.subs.push(right);
state.subs.sort(function (a, b) { return a.start - b.start; });
state.selSubUid = right.uid;
subRenderAll();
setStatus('✂ زیرنویس تقسیم شد: ' + fmtSec(c.start) + '–' + fmtSec(c.end) + ' | ' + fmtSec(right.start) + '–' + fmtSec(right.end), 'ok');
}
function subMerge(uid) {
if (state.busy) return;
var sorted = state.subs.slice().sort(function (a, b) { return a.start - b.start || a.end - b.end; });
var idx = -1;
for (var i = 0; i < sorted.length; i++) { if (sorted[i].uid === uid) { idx = i; break; } }
if (idx < 0 || idx >= sorted.length - 1) { setStatus('زیرنویس بعدی برای ادغام وجود ندارد', 'warn'); return; }
var a = sorted[idx], b = sorted[idx + 1];
pushHistory();
a.text = (a.text + ' ' + b.text).replace(/\s+/g, ' ').trim();
a.end = Math.max(a.end, b.end);
a.words = null;
state.subs = state.subs.filter(function (x) { return x.uid !== b.uid; });
state.selSubUid = a.uid;
subRenderAll();
setStatus('🔗 دو زیرنویس ادغام شدند', 'ok');
}
function subApplyShift() {
if (state.busy) return;
if (!state.subs.length) { setStatus('زیرنویسی برای شیفت زمانی وجود ندارد', 'warn'); return; }
var delta = Number(ui.subShift ? ui.subShift.value : 0) || 0;
if (!delta) { setStatus('مقدار شیفت را وارد کن (مثلاً 0.5 یا -1.2)', 'warn'); return; }
pushHistory();
state.subs.forEach(function (c) {
c.start = r2(Math.max(0, c.start + delta));
c.end = r2(Math.max(c.start + 0.05, c.end + delta));
});
state.subs.sort(function (a, b) { return a.start - b.start; });
subRenderAll();
setStatus('⏱️ همه زیرنویس‌ها ' + (delta > 0 ? '+' : '') + delta + ' ثانیه شیفت شدند', 'ok');
}
function subFixErrors() {
if (state.busy) return;
if (!state.subs.length) { setStatus('زیرنویسی برای اصلاح وجود ندارد', 'warn'); return; }
setStatus('🔧 در حال بررسی و اصلاح زیرنویس‌ها...', 'run');
var payload = { cues: state.subs.map(function (c) { return { start: c.start, end: c.end, text: c.text, text2: c.text2 || '', words: c.words || null }; }), fix_persian: true };
fetch(API + '/subtitles/fix', {
method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
}).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
.then(function (res) {
if (!res.ok || !res.d.ok) throw new Error((res.d && (res.d.detail || res.d.error)) || 'fix failed');
pushHistory();
state.subs = normSubCues(res.d.cues || []);
state.selSubUid = '';
subRenderAll();
var rp = res.d.report || {};
setStatus('🔧 اصلاح شد — هم‌پوشانی: ' + (rp.overlaps_fixed || 0) +
' · شکست خط: ' + (rp.wrapped || 0) + ' · مدت: ' + (rp.duration_fixed || 0) +
' · فارسی: ' + (rp.persian_fixed || 0) + ' · حذف خالی: ' + (rp.removed_empty || 0), 'ok');
}).catch(function (err) {
setStatus('خطا در اصلاح زیرنویس: ' + (err && err.message ? err.message : err), 'err');
});
}
function subImportFile(file) {
if (!file) return;
setStatus('📂 در حال خواندن فایل زیرنویس «' + (file.name || '') + '»...', 'run');
file.text().then(function (text) {
return fetch(API + '/subtitles/parse', {
method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: text })
}).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); });
}).then(function (res) {
if (!res.ok || !res.d.ok) throw new Error((res.d && (res.d.detail || res.d.error)) || 'parse failed');
pushHistory();
state.subs = normSubCues(res.d.cues || []);
state.selSubUid = '';
subRenderAll();
setStatus('📂 ' + state.subs.length + ' زیرنویس از «' + file.name + '» ایمپورت شد', 'ok');
}).catch(function (err) {
setStatus('خطا در ایمپورت زیرنویس: ' + (err && err.message ? err.message : err), 'err');
});
}
function subDownloadSrt() {
if (!state.subs.length) { setStatus('زیرنویسی برای دانلود وجود ندارد', 'warn'); return; }
setStatus('💾 در حال ساخت فایل SRT...', 'run');
fetch(API + '/subtitles/export-srt', {
method: 'POST', headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ cues: state.subs.map(function (c) { return { start: c.start, end: c.end, text: c.text, text2: c.text2 || '' }; }) })
}).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
.then(function (res) {
if (!res.ok || !res.d.ok) throw new Error((res.d && (res.d.detail || res.d.error)) || 'export failed');
var blob = new Blob([res.d.srt || ''], { type: 'text/plain;charset=utf-8' });
var url = URL.createObjectURL(blob);
var a = document.createElement('a');
a.href = url;
a.download = res.d.filename || 'HZ_AI_Studio_Subtitles.srt';
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
setStatus('💾 فایل SRT دانلود شد — ' + (res.d.filename || ''), 'ok');
}).catch(function (err) {
setStatus('خطا در خروجی SRT: ' + (err && err.message ? err.message : err), 'err');
});
}
function subDownloadAss() {
if (!state.subs.length) { setStatus('زیرنویسی برای دانلود وجود ندارد', 'warn'); return; }
var res = (ui.res && ui.res.value ? ui.res.value : '1080x1920').split('x');
setStatus('💾 در حال ساخت فایل ASS با استایل کامل...', 'run');
var payload = {
cues: state.subs.map(function (c) {
return { start: c.start, end: c.end, text: c.text, text2: c.text2 || '', words: c.words || null };
}),
style: subStyleOut(),
width: parseInt(res[0], 10) || 1080,
height: parseInt(res[1], 10) || 1920
};
fetch(API + '/subtitles/export-ass', {
method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
}).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
.then(function (res2) {
if (!res2.ok || !res2.d.ok) throw new Error((res2.d && (res2.d.detail || res2.d.error)) || 'export failed');
var blob = new Blob([res2.d.ass || ''], { type: 'text/plain;charset=utf-8' });
var url = URL.createObjectURL(blob);
var a = document.createElement('a');
a.href = url;
a.download = res2.d.filename || 'HZ_AI_Studio_Subtitles.ass';
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
setStatus('💾 فایل ASS دانلود شد — ' + (res2.d.filename || ''), 'ok');
}).catch(function (err) {
setStatus('خطا در خروجی ASS: ' + (err && err.message ? err.message : err), 'err');
});
}
function subFindReplaceAll() {
if (state.busy) return;
if (!state.subs.length) { setStatus('زیرنویسی برای جایگزینی وجود ندارد', 'warn'); return; }
var find = ui.subFind ? ui.subFind.value : '';
if (!find) { setStatus('متن مورد جستجو را وارد کن', 'warn'); return; }
var rep = ui.subReplace ? ui.subReplace.value : '';
var count = 0;
state.subs.forEach(function (c) {
if (c.text && c.text.indexOf(find) >= 0) count += c.text.split(find).length - 1;
if (c.text2 && c.text2.indexOf(find) >= 0) count += c.text2.split(find).length - 1;
});
if (!count) { setStatus('🔍 «' + find + '» در زیرنویس‌ها پیدا نشد', 'warn'); return; }
pushHistory();
state.subs.forEach(function (c) {
if (c.text && c.text.indexOf(find) >= 0) {
c.text = c.text.split(find).join(rep);
c.words = null;
}
if (c.text2 && c.text2.indexOf(find) >= 0) {
c.text2 = c.text2.split(find).join(rep);
}
});
subRenderAll();
setStatus('🔁 ' + count + ' مورد جایگزین شد: «' + find + '» ← «' + rep + '»', 'ok');
}
function toggleSafeZone(force) {
var on = typeof force === 'boolean' ? force : !state.safeZone;
state.safeZone = on;
if (ui.safezone) ui.safezone.hidden = !on;
if (ui.safezoneBtn) {
ui.safezoneBtn.classList.toggle('is-on', on);
ui.safezoneBtn.textContent = on ? '📐 Safe-Zone ✓' : '📐 Safe-Zone';
}
setStatus(on ? '📐 راهنمای Safe-Zone روشن شد — نواحی خطر UI را خالی نگه دار' : '📐 راهنمای Safe-Zone خاموش شد', '');
}
function subImportSecondFile(file) {
if (!file) return;
if (!state.subs.length) { setStatus('اول زیرنویس اصلی را بساز یا ایمپورت کن', 'warn'); return; }
setStatus('📂 در حال خواندن فایل SRT خط دوم «' + (file.name || '') + '»...', 'run');
file.text().then(function (text) {
return fetch(API + '/subtitles/parse', {
method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: text })
}).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); });
}).then(function (res) {
if (!res.ok || !res.d.ok) throw new Error((res.d && (res.d.detail || res.d.error)) || 'parse failed');
var cues2 = normSubCues(res.d.cues || []);
if (!cues2.length) throw new Error('هیچ زیرنویس معتبری در فایل پیدا نشد');
var sorted = state.subs.slice().sort(function (a, b) { return a.start - b.start || a.end - b.end; });
pushHistory();
var paired = 0;
sorted.forEach(function (c, idx) {
if (idx < cues2.length) {
c.text2 = cues2[idx].text.replace(/\n/g, ' ');
paired++;
}
});
state.subStyle.bilingual = true;
subStyleToInputs();
subRenderAll();
setStatus('📂 ' + paired + ' خط دوم از «' + file.name + '» جفت شد — نمایش دوزبانه فعال است', 'ok');
}).catch(function (err) {
setStatus('خطا در ایمپورت خط دوم: ' + (err && err.message ? err.message : err), 'err');
});
}
var SUB_GEMINI_CHAIN = ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
var SUB_TR_LANG_LABEL = { en: 'English', fa: 'Persian (Farsi)', ar: 'Arabic', tr: 'Turkish', de: 'German', fr: 'French', es: 'Spanish', ru: 'Russian' };
function subTrInfo(msg) {
if (ui.subTrInfo) ui.subTrInfo.textContent = msg || '';
}
function subExtractJson(text) {
var t = String(text || '').trim();
t = t.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
try { return JSON.parse(t); } catch (e) {  }
var s1 = t.indexOf('['), e1 = t.lastIndexOf(']');
if (s1 >= 0 && e1 > s1) { try { return JSON.parse(t.slice(s1, e1 + 1)); } catch (e2) {  } }
var s2 = t.indexOf('{'), e2 = t.lastIndexOf('}');
if (s2 >= 0 && e2 > s2) { try { return JSON.parse(t.slice(s2, e2 + 1)); } catch (e3) {  } }
return null;
}
function subGeminiCall(model, prompt) {
return fetch('/api/gemini/proxy/' + encodeURIComponent(model), {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({
contents: [{ role: 'user', parts: [{ text: prompt }] }],
generationConfig: { temperature: 0.15, responseMimeType: 'application/json' }
})
}).then(function (r) {
return r.text().then(function (txt) {
var data = null;
try { data = JSON.parse(txt); } catch (e) { data = null; }
if (!r.ok) {
var msg = '';
if (data) {
if (typeof data.detail === 'string') msg = data.detail;
else if (data.detail && typeof data.detail === 'object') msg = data.detail.message || data.detail.error || '';
if (!msg) msg = data.error || data.message || '';
}
var err = new Error(msg || ('HTTP ' + r.status));
err.status = r.status;
err.auth = (r.status === 400 && /GEMINI_API_KEY|API key|کلید/i.test(msg)) || r.status === 401 || r.status === 403;
throw err;
}
return data || {};
});
});
}
function subTranslate() {
if (state.busy || state.translating) return;
if (!state.subs.length) { setStatus('اول زیرنویس بساز یا ایمپورت کن', 'warn'); return; }
var lang = ui.subTrLang ? ui.subTrLang.value : 'en';
var mode = ui.subTrMode ? ui.subTrMode.value : 'second';
var langLabel = SUB_TR_LANG_LABEL[lang] || lang;
var sorted = state.subs.slice().sort(function (a, b) { return a.start - b.start || a.end - b.end; });
var BATCH = 20;
var batches = [];
for (var i = 0; i < sorted.length; i += BATCH) batches.push(sorted.slice(i, i + BATCH));
state.translating = true;
if (ui.subTranslate) ui.subTranslate.disabled = true;
if (state.playing) pausePlayback();
var results = [];
var done = 0;
setStatus('⏳ در حال ترجمه... 0/' + sorted.length, 'run');
subTrInfo('⏳ در حال ترجمه... 0/' + sorted.length);
function fail(msg) {
state.translating = false;
if (ui.subTranslate) ui.subTranslate.disabled = false;
subTrInfo('⚠️ ' + msg);
setStatus('ترجمه ناموفق: ' + msg, 'err');
}
function translateBatch(bi, attempt) {
if (bi >= batches.length) return Promise.resolve();
var batch = batches[bi];
var lines = batch.map(function (c, idx) {
return (idx + 1) + '. ' + String(c.text || '').replace(/\s+/g, ' ').trim();
}).join('\n');
var prompt = 'Translate each numbered subtitle line below into ' + langLabel +
'. Keep the same order and the same number of lines. Return ONLY a JSON array of strings with exactly ' +
batch.length + ' translated lines, no numbering, no commentary.\n\n' + lines;
var model = SUB_GEMINI_CHAIN[Math.min(attempt, SUB_GEMINI_CHAIN.length - 1)];
return subGeminiCall(model, prompt).then(function (data) {
var txt = '';
try {
var parts = (((data.candidates || [])[0] || {}).content || {}).parts || [];
txt = parts.map(function (p) { return p && p.text ? p.text : ''; }).join('');
} catch (e) { txt = ''; }
var parsed = subExtractJson(txt);
var arr = Array.isArray(parsed) ? parsed
: (parsed && Array.isArray(parsed.translations) ? parsed.translations
: (parsed && Array.isArray(parsed.lines) ? parsed.lines : null));
if (!arr || arr.length < batch.length) throw new Error('پاسخ مدل ' + model + ' قابل خواندن نبود');
for (var j = 0; j < batch.length; j++) results.push(String(arr[j] == null ? '' : arr[j]).trim());
done += batch.length;
setStatus('⏳ در حال ترجمه... ' + done + '/' + sorted.length, 'run');
subTrInfo('⏳ در حال ترجمه... ' + done + '/' + sorted.length);
return translateBatch(bi + 1, 0);
}).catch(function (err) {
if (err && err.auth) throw err;
var st = err && err.status;
if (attempt + 1 < SUB_GEMINI_CHAIN.length && (!st || st === 429 || st >= 500)) {
subTrInfo('⏭️ مدل ' + model + ' پاسخ نداد — تلاش با ' + SUB_GEMINI_CHAIN[attempt + 1] + '...');
return translateBatch(bi, attempt + 1);
}
throw err;
});
}
translateBatch(0, 0).then(function () {
state.translating = false;
if (ui.subTranslate) ui.subTranslate.disabled = false;
if (results.length < sorted.length) throw new Error('تعداد خطوط ترجمه‌شده کامل نبود');
pushHistory();
sorted.forEach(function (c, idx) {
var tr = results[idx];
if (mode === 'replace') {
if (tr) c.text = tr;
c.words = null;
} else if (tr) {
c.text2 = tr;
}
});
if (mode !== 'replace') {
state.subStyle.bilingual = true;
subStyleToInputs();
}
subRenderAll();
var msg = '✅ ترجمه به ' + langLabel + ' کامل شد — ' + results.length + ' خط' +
(mode === 'replace' ? ' (جایگزین متن اصلی)' : ' (خط دوم دوزبانه)');
subTrInfo(msg);
setStatus(msg, 'ok');
}).catch(function (err) {
var msg = (err && err.message) ? err.message : String(err || 'خطای نامشخص');
if (err && err.auth) {
msg = 'کلید GEMINI_API_KEY در فایل .env تنظیم نشده یا معتبر نیست — از «📂 ایمپورت SRT خط دوم» برای دوزبانه‌سازی آفلاین استفاده کن. (' + msg + ')';
}
fail(msg);
});
}
function pollSubJob(jobId, mySeq) {
fetch(API + '/job/' + encodeURIComponent(jobId))
.then(function (r) { return r.json(); })
.then(function (j) {
if (mySeq !== state.seq) return;
if (!j || !j.ok) throw new Error((j && (j.error || j.detail)) || 'job error');
if (j.state === 'running') {
setProgress(j.progress || 0);
var ptxt = j.progress_text || ('در حال ساخت زیرنویس خودکار — ' + Math.round((j.progress || 0) * 100) + '٪');
setStatus('🎙️ ' + ptxt, 'run');
setTimeout(function () { pollSubJob(jobId, mySeq); }, 700);
return;
}
if (j.state === 'done') {
state.subJobId = '';
state.jobId = '';
setProgress(1);
setBusy(false);
pushHistory();
state.subs = normSubCues(j.cues || []);
state.selSubUid = '';
subRenderAll();
setStatus('✅ زیرنویس خودکار آماده شد — ' + state.subs.length + ' قطعه', 'ok');
return;
}
if (j.state === 'cancelled') {
state.subJobId = '';
state.jobId = '';
setProgress(0);
setBusy(false);
setStatus('⏹️ زیرنویس خودکار متوقف شد', 'warn');
return;
}
state.subJobId = '';
state.jobId = '';
setBusy(false);
setStatus('زیرنویس خودکار ناموفق بود: ' + (j.error || 'خطای نامشخص'), 'err');
}).catch(function (err) {
if (mySeq !== state.seq) return;
state.subJobId = '';
state.jobId = '';
setBusy(false);
setStatus('خطا در پیگیری زیرنویس خودکار: ' + (err && err.message ? err.message : err), 'err');
});
}
function subAutoWhisper() {
if (state.busy) return;
if (!state.segs.length) { setStatus('اول حداقل یک ویدیو به تایم‌لاین اضافه کن', 'warn'); return; }
if (state.clips.some(function (c) { return c.status === 'uploading'; })) {
setStatus('صبر کن تا افزودن کلیپ‌ها تمام شود', 'warn');
return;
}
if (state.playing) pausePlayback();
var lang = ui.subLang ? ui.subLang.value : 'fa';
var model = ui.subModel ? ui.subModel.value : 'ggml-base.bin';
var maxChars = ui.subMaxchars ? (parseInt(ui.subMaxchars.value, 10) || 42) : 42;
var vadAlign = ui.subVad ? !!ui.subVad.checked : true;
var body = {
segments: buildSegmentsPayload(),
dubs: buildDubsPayload(),
language: lang,
model: model,
vad_align: vadAlign,
max_line_chars: maxChars,
clean_audio: true
};
state.seq++;
var mySeq = state.seq;
setBusy(true);
setProgress(0);
setStatus('🎙️ ارسال درخواست زیرنویس خودکار (Whisper ' + model + '، زبان ' + lang + ')...', 'run');
fetch(API + '/subtitles/auto', {
method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
}).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, status: r.status, data: j }; }); })
.then(function (res) {
if (mySeq !== state.seq) return;
var j = res.data || {};
if (!res.ok || !j.ok) throw new Error(j.error || (typeof j.detail === 'string' ? j.detail : '') || ('HTTP ' + res.status));
state.subJobId = j.job;
state.jobId = j.job;
pollSubJob(j.job, mySeq);
}).catch(function (err) {
if (mySeq !== state.seq) return;
state.jobId = '';
setBusy(false);
setStatus('خطای زیرنویس خودکار: ' + (err && err.message ? err.message : err), 'err');
});
}
function renderTimeline() {
if (!ui.panel) return;
var total = totalDur();
var has = state.segs.length > 0;
if (ui.tlEmpty) ui.tlEmpty.hidden = has;
if (ui.tlBody) ui.tlBody.hidden = !has;
var pps = currentPps();
state.pps = pps;
updatePending();
updateToolButtons(pps);
updateSummary();
if (!has) {
if (ui.laneV) ui.laneV.innerHTML = '';
if (ui.laneA) ui.laneA.innerHTML = '';
if (ui.laneD) ui.laneD.innerHTML = '';
if (ui.laneS) ui.laneS.innerHTML = '';
if (ui.vcount) ui.vcount.textContent = '0';
if (ui.acount) ui.acount.textContent = '0';
if (ui.dcount) ui.dcount.textContent = '0';
if (ui.scount) ui.scount.textContent = state.subs.length;
updatePlayheadUI();
updateTransport();
updateExportButtons();
return;
}
var scrollW = ui.tlScroll.clientWidth || 800;
var contentW = Math.max(scrollW - 2, Math.ceil(total * pps) + 40);
ui.tlContent.style.width = contentW + 'px';
renderRuler(pps, total, contentW);
var vHtml = '', aHtml = '', t = 0, audioCount = 0;
state.segs.forEach(function (s, i) {
var a = assetOf(s);
if (!a) { return; }
var dur = segDur(s);
var x = t * pps;
var w = Math.max(22, dur * pps);
var sel = s.uid === state.selUid;
var selCls = sel ? ' is-sel' : '';
var hasA = a.has_audio && (s.aOut - s.aIn) > 0.05;
if (hasA) audioCount++;
var isImg = (a.kind || 'video') === 'image';
var bg = a.thumb ? ' style="background-image:url(\'' + esc(a.thumb) + '\')"' : '';
var spV = spOf(s.vSpeed), spA = segASp(s);
var spVOn = Math.abs(spV - 1) > 1e-6;
vHtml += '<div class="hzv-seg' + selCls + (isImg ? ' is-image' : '') + (w < 66 ? ' is-narrow' : '') + (hasA ? '' : ' is-silent') +
(hasA && s.muted ? ' is-muted' : '') +
'" data-uid="' + s.uid + '" style="left:' + x.toFixed(1) + 'px;width:' + w.toFixed(1) + 'px" title="' +
esc(a.name) + (isImg ? ' — تصویر ثابت ' : ' — برش ') + fmtSec(s.vIn) + ' تا ' + fmtSec(s.vOut) +
(spVOn ? ' · سرعت ' + fmtSp(spV) + '×' : '') + (hasA && s.muted ? ' · صدای اصلی بی‌صدا' : '') + '">' +
'<div class="hzv-seg-bg"' + bg + '></div>' +
'<span class="hzv-seg-ord">' + (i + 1) + '</span>' +
(isImg ? '<span class="hzv-seg-img" title="تصویر ثابت — تا ۶۰ ثانیه قابل کشیدن است">🖼️</span>' : '') +
(hasA && s.muted ? '<span class="hzv-seg-mute" title="صدای اصلی این قطعه بی‌صدا شده — در پیش‌نمایش و خروجی پخش نمی‌شود">🔇</span>' : '') +
(spVOn ? '<span class="hzv-sp-tag" title="سرعت پخش ویدیو">' + fmtSp(spV) + '×</span>' : '') +
'<span class="hzv-seg-name">' + esc(a.name) + '</span>' +
'<span class="hzv-seg-meta">' + fmtSec(dur) + ' · ' + fmtSec(s.vIn) + '→' + fmtSec(s.vOut) +
(spVOn ? ' · ' + fmtSp(spV) + '×' : '') + '</span>' +
'<span class="hzv-trim hzv-trim-l" data-edge="v-l" title="کشیدن برای برش ابتدای ویدیو"></span>' +
'<span class="hzv-trim hzv-trim-r" data-edge="v-r" title="کشیدن برای برش انتهای ویدیو"></span>' +
'</div>';
if (hasA) {
var played = segAudioPlayed(s);
var aw = Math.max(16, played * pps);
var sw = Math.max(0, w - aw);
var spAOn = Math.abs(spA - 1) > 1e-6;
aHtml += '<div class="hzv-seg-a' + selCls + '" data-uid="' + s.uid + '" style="left:' + x.toFixed(1) +
'px;width:' + w.toFixed(1) + 'px">' +
'<div class="hzv-audio' + (s.link ? ' is-linked' : ' is-free') + (s.muted ? ' is-muted' : '') + (spAOn ? ' has-sp' : '') +
(sel && state.selPart === 'a' ? ' is-sp-sel' : '') + '" data-uid="' + s.uid +
'" style="width:' + aw.toFixed(1) + 'px" title="صدا ' + fmtSec(s.aIn) + ' تا ' + fmtSec(s.aOut) +
(spAOn ? ' · سرعت ' + fmtSp(spA) + '×' : '') +
(s.link ? ' — متصل به ویدیو' : ' — جدا از ویدیو') +
(s.muted ? ' · بی‌صدا شده (در پیش‌نمایش و خروجی پخش نمی‌شود)' : '') +
' (دوبار کلیک: تنظیم سرعت صدای اصلی)">' +
'<canvas class="hzv-wave"></canvas>' +
'<span class="hzv-a-tag">' + (s.muted ? '🔇 ' : (s.link ? '🔗 ' : '🔓 ')) + fmtSec(s.aIn) + '–' + fmtSec(s.aOut) + '</span>' +
(spAOn ? '<span class="hzv-sp-tag is-a" title="سرعت پخش صدای اصلی' + (s.link ? '' : ' (جدا از ویدیو)') +
'">' + fmtSp(spA) + '×</span>' : '') +
'<span class="hzv-trim hzv-trim-l" data-edge="a-l" title="کشیدن برای برش ابتدای صدا"></span>' +
'<span class="hzv-trim hzv-trim-r" data-edge="a-r" title="کشیدن برای برش انتهای صدا"></span>' +
'</div>' +
(sw > 2 ? '<div class="hzv-silence" style="left:' + aw.toFixed(1) + 'px;width:' + sw.toFixed(1) +
'px"><span>سکوت</span></div>' : '') +
'</div>';
} else {
aHtml += '<div class="hzv-seg-a is-empty' + selCls + '" data-uid="' + s.uid + '" style="left:' + x.toFixed(1) +
'px;width:' + w.toFixed(1) + 'px"><span class="hzv-noaudio">بدون صدا</span></div>';
}
t += dur;
});
var dHtml = '';
state.dubs.forEach(function (d) {
var a = assetOf(d);
if (!a || a.status !== 'ready') return;
var dur = dubDur(d);
var x = d.tStart * pps;
var w = Math.max(22, dur * pps);
var sel = d.uid === state.selDubUid;
var sc = (typeof d.score === 'number') ? Math.round(d.score * 100) : null;
var scls = sc === null ? '' : (d.score >= 0.6 ? ' is-good' : (d.score >= 0.35 ? ' is-mid' : ' is-low'));
var spD = spOf(d.dSpeed);
var spDOn = Math.abs(spD - 1) > 1e-6;
dHtml += '<div class="hzv-dub' + (sel ? ' is-sel' : '') + (w < 66 ? ' is-narrow' : '') + (d.manual ? ' is-manual' : '') +
(d.smart ? ' is-smart' : '') +
'" data-uid="' + d.uid + '" style="left:' + x.toFixed(1) + 'px;width:' + w.toFixed(1) + 'px" title="' +
esc(a.name) + ' — صداگذاری ' + fmtSec(d.tStart) + ' تا ' + fmtSec(d.tStart + dur) +
(spDOn ? ' · سرعت ' + fmtSp(spD) + '×' : '') + (d.smart ? ' · برش هوشمند (فقط سکوت‌ها برش خورده)' : '') + '">' +
'<canvas class="hzv-wave hzv-dwave"></canvas>' +
'<span class="hzv-dub-tag">🎙 ' + esc(a.name) + '</span>' +
(d.smart
? '<span class="hzv-dub-smart" title="برش هوشمند: فقط سکوت‌ها برش خورده — دیالوگ روی موج صدای اصلی">🧠</span>'
: (sc !== null ? '<span class="hzv-dub-score' + scls + '" title="شباهت موج صدا با صدای اصلی">' +
(d.score >= 0.35 ? '🎯 ' : '⚠ ') + sc + '٪</span>' : '')) +
(spDOn ? '<span class="hzv-sp-tag is-d" title="سرعت پخش صداگذاری">' + fmtSp(spD) + '×</span>' : '') +
'<span class="hzv-dub-meta">' + fmtSec(d.tStart) + '→' + fmtSec(d.tStart + dur) + ' · صدا ' +
fmtSec(d.dIn) + '–' + fmtSec(d.dOut) + (spDOn ? ' · ' + fmtSp(spD) + '×' : '') + '</span>' +
'<span class="hzv-trim hzv-trim-l" data-edge="d-l" title="کشیدن برای برش ابتدای صداگذاری"></span>' +
'<span class="hzv-trim hzv-trim-r" data-edge="d-r" title="کشیدن برای برش انتهای صداگذاری"></span>' +
'</div>';
});
if (!dHtml) {
dHtml = '<div class="hzv-lane-hint">فایل صدای دوم (MP3 / WAV / M4A) را اینجا رها کن یا «افزودن صداگذاری» را بزن — هوشمند روی صدای اصلی همگام می‌شود</div>';
}
var repHtml = '';
if (audioCount > 0) {
mergedDubSpans().forEach(function (sp) {
var x = sp[0] * pps, w = Math.max(2, (sp[1] - sp[0]) * pps);
repHtml += '<div class="hzv-replaced" style="left:' + x.toFixed(1) + 'px;width:' + w.toFixed(1) + 'px"><span>جایگزین با صداگذاری</span></div>';
});
}
var sHtml = '';
state.subs.forEach(function (c) {
var x = c.start * pps;
var w = Math.max(18, (c.end - c.start) * pps);
var sel = c.uid === state.selSubUid;
sHtml += '<div class="hzv-sub-cue' + (sel ? ' is-sel' : '') + (w < 60 ? ' is-narrow' : '') +
'" data-uid="' + esc(c.uid) + '" style="left:' + x.toFixed(1) + 'px;width:' + w.toFixed(1) + 'px" title="' +
esc(c.text) + ' — ' + fmtSec(c.start) + ' تا ' + fmtSec(c.end) + '">' +
'<span class="hzv-sub-txt">' + esc(String(c.text || '').replace(/\n/g, ' ')) + '</span>' +
'<span class="hzv-sub-time">' + fmtSec(c.start) + '–' + fmtSec(c.end) + '</span>' +
'<span class="hzv-trim hzv-trim-l" data-edge="s-l" title="کشیدن برای تغییر زمان شروع زیرنویس"></span>' +
'<span class="hzv-trim hzv-trim-r" data-edge="s-r" title="کشیدن برای تغییر زمان پایان زیرنویس"></span>' +
'</div>';
});
if (!sHtml) {
sHtml = '<div class="hzv-lane-hint">زیرنویسی نیست — «📝 استودیوی زیرنویس» پایین را باز کن یا فایل SRT/VTT را رها کن</div>';
}
ui.laneV.innerHTML = vHtml;
ui.laneA.innerHTML = aHtml + repHtml;
if (ui.laneD) ui.laneD.innerHTML = dHtml;
if (ui.laneS) ui.laneS.innerHTML = sHtml;
if (ui.vcount) ui.vcount.textContent = state.segs.length;
if (ui.acount) ui.acount.textContent = audioCount;
if (ui.dcount) ui.dcount.textContent = state.dubs.length;
if (ui.scount) ui.scount.textContent = state.subs.length;
var canvases = ui.laneA.querySelectorAll('canvas.hzv-wave');
for (var c = 0; c < canvases.length; c++) {
var holder = closestEl(canvases[c], '.hzv-audio');
var segUid = holder && holder.getAttribute('data-uid');
var seg = segByUid(segUid);
var asset = seg && assetOf(seg);
if (seg && asset) drawWave(canvases[c], seg, asset);
}
if (ui.laneD) {
var dcanv = ui.laneD.querySelectorAll('canvas.hzv-dwave');
for (var dc = 0; dc < dcanv.length; dc++) {
var dholder = closestEl(dcanv[dc], '.hzv-dub');
var dubUid = dholder && dholder.getAttribute('data-uid');
var dub = null;
for (var di = 0; di < state.dubs.length; di++) {
if (state.dubs[di].uid === dubUid) { dub = state.dubs[di]; break; }
}
var dasset = dub && assetOf(dub);
if (dub && dasset) drawWaveRange(dcanv[dc], dasset, dub.dIn, dub.dOut);
}
}
updatePlayheadUI();
updateTransport();
updateExportButtons();
}
function updatePending() {
if (!ui.pending) return;
var html = '';
state.clips.forEach(function (a) {
if (a.status === 'uploading') {
html += '<span class="hzv-pchip is-run">در حال افزودن «' + esc(a.name) + '» ' + (a.progress || 0) + '٪</span>';
} else if (a.status === 'error') {
html += '<span class="hzv-pchip is-err">«' + esc(a.name) + '» افزوده نشد: ' + esc(a.error || 'خطا') + '</span>';
}
});
ui.pending.innerHTML = html;
ui.pending.hidden = !html;
renderMediaBin();
}
var binDelArm = '';
var binDelTimer = null;
function clipKindLabel(a) {
if (a.role === 'bgm') return 'موزیک';
var k = a.kind || 'video';
return k === 'audio' ? 'صدا' : (k === 'image' ? 'عکس' : 'ویدیو');
}
function renderMediaBin() {
if (!ui.mediaBin) return;
if (ui.mbCount) ui.mbCount.textContent = state.clips.length ? (state.clips.length + ' فایل') : '۰ فایل';
if (!state.clips.length) {
ui.mediaBin.innerHTML = '<div class="hzv-mb-empty">هنوز فایلی اضافه نشده — ویدیو، عکس یا صدا را رها کن یا «انتخاب فایل...» را بزن.</div>';
return;
}
var html = '';
state.clips.forEach(function (a) {
var kind = a.kind || 'video';
var label = clipKindLabel(a);
var thumb = '';
if (a.thumb) thumb = '<span class="hzv-mb-thumb" style="background-image:url(\'' + esc(a.thumb) + '\')"></span>';
else if (kind === 'image' && a.url) thumb = '<span class="hzv-mb-thumb" style="background-image:url(\'' + esc(a.url) + '\')"></span>';
else thumb = '<span class="hzv-mb-thumb is-ico">' + (kind === 'audio' ? '🎵' : '🎬') + '</span>';
var meta = a.status === 'uploading' ? ('در حال افزودن ' + (a.progress || 0) + '٪')
: (a.status === 'error' ? ('خطا: ' + (a.error || '')) : fmtSec(a.duration || 0));
var armed = binDelArm === a.uid;
html += '<div class="hzv-mb-card' + (a.status === 'error' ? ' is-err' : '') + (armed ? ' is-arm' : '') + '" data-uid="' + esc(a.uid) + '">' +
thumb +
'<span class="hzv-mb-info">' +
'<span class="hzv-mb-name" title="' + esc(a.name) + '">' + esc(a.name) + '</span>' +
'<span class="hzv-mb-meta"><span class="hzv-mb-type is-' + kind + '">' + label + '</span> ' + esc(meta) + '</span>' +
'</span>' +
'<span class="hzv-mb-btns">' +
'<button type="button" class="hzv-btn hzv-btn-sm hzv-mb-add" data-mb-act="add" title="افزودن دوباره این فایل به تایم‌لاین"' + (a.status !== 'ready' ? ' disabled' : '') + '>+ تایم‌لاین</button>' +
'<button type="button" class="hzv-btn hzv-btn-sm hzv-btn-ghost hzv-mb-del" data-mb-act="del" title="' + (armed ? 'برای حذف قطعی دوباره بزن' : 'حذف از کتابخانه') + '">' + (armed ? 'تأیید؟' : '✕') + '</button>' +
'</span>' +
'</div>';
});
ui.mediaBin.innerHTML = html;
}
function assetInUse(uid) {
if (state.bgm && state.bgm.clipUid === uid) return true;
if (state.segs.some(function (s) { return s.clipUid === uid; })) return true;
if (state.dubs.some(function (d) { return d.clipUid === uid; })) return true;
return false;
}
function removeAssetFromModel(uid) {
state.clips = state.clips.filter(function (a) { return a.uid !== uid; });
state.segs = state.segs.filter(function (s) { return s.clipUid !== uid; });
state.dubs = state.dubs.filter(function (d) { return d.clipUid !== uid; });
if (state.bgm && state.bgm.clipUid === uid) state.bgm = null;
if (state.selUid && !segByUid(state.selUid)) state.selUid = '';
if (state.selDubUid && !dubByUid(state.selDubUid)) state.selDubUid = '';
state.activeSegUid = '';
state.playT = clamp(state.playT, 0, totalDur());
}
function addAssetToTimeline(uid) {
var a = assetByUid(uid);
if (!a || a.status !== 'ready' || state.busy) return;
if (a.role === 'bgm' || a.kind === 'audio') {
var total = totalDur();
var dur = Math.max(MIN_D, Number(a.duration) || 0);
var dub = {
uid: 'd' + (++state.uidSeq),
clipUid: a.uid,
tStart: clamp(state.playT, 0, Math.max(0, total - dur)),
dIn: 0,
dOut: r2(dur),
dSpeed: 1,
score: null,
manual: false
};
pushHistory();
state.dubs.push(dub);
state.selDubUid = dub.uid;
state.selUid = '';
state.selSubUid = '';
renderTimeline();
updatePreviewForPlayhead();
setStatus('🎙 «' + a.name + '» دوباره به لاین صداگذاری اضافه شد', 'ok');
return;
}
var isImg = (a.kind || 'video') === 'image';
var maxD = isImg ? 60 : Math.max(MIN_V, Number(a.duration) || 0);
var d = clamp(Number(a.duration) || (isImg ? 4 : MIN_V), MIN_V, maxD);
pushHistory();
var seg = {
uid: 's' + (++state.uidSeq),
clipUid: a.uid,
vIn: 0,
vOut: r2(d),
aIn: 0,
aOut: a.has_audio ? r2(d) : 0,
link: true,
muted: false,
vSpeed: 1,
aSpeed: 1
};
state.segs.push(seg);
state.selUid = seg.uid;
state.selDubUid = '';
state.selSubUid = '';
state.autoPps = true;
renderTimeline();
setStatus('«' + a.name + '» دوباره به تایم‌لاین اضافه شد — ' + fmtSec(d), 'ok');
}
function handleMediaBinClick(e) {
var btn = closestEl(e.target, 'button[data-mb-act]');
var card = closestEl(e.target, '.hzv-mb-card');
if (!btn || !card) return;
var uid = card.getAttribute('data-uid') || '';
var a = assetByUid(uid);
if (!a) return;
var act = btn.getAttribute('data-mb-act');
if (act === 'add') { addAssetToTimeline(uid); return; }
if (act === 'del') {
if (binDelArm === uid) {
binDelArm = '';
if (binDelTimer) { clearTimeout(binDelTimer); binDelTimer = null; }
pushHistory();
removeAssetFromModel(uid);
renderTimeline();
renderBgmUI();
renderSubRows();
updatePreviewForPlayhead();
setStatus('🗑 «' + a.name + '» از کتابخانه و تایم‌لاین حذف شد — با Ctrl+Z برمی‌گردد', '');
return;
}
if (assetInUse(uid)) {
binDelArm = uid;
if (binDelTimer) clearTimeout(binDelTimer);
binDelTimer = setTimeout(function () { binDelArm = ''; renderMediaBin(); }, 3500);
renderMediaBin();
setStatus('«' + a.name + '» در تایم‌لاین استفاده شده — برای حذف قطعی دوباره «تأیید؟» را بزن', 'warn');
return;
}
pushHistory();
removeAssetFromModel(uid);
renderTimeline();
setStatus('🗑 «' + a.name + '» از کتابخانه حذف شد', '');
}
}
function bindSideTabs(panel) {
if (!ui.sideTabs) return;
ui.sideTabs.addEventListener('click', function (e) {
var tb = closestEl(e.target, '.hzv-side-tab');
if (!tb) return;
var key = tb.getAttribute('data-stab') || 'media';
var tabs = ui.sideTabs.querySelectorAll('.hzv-side-tab');
for (var i = 0; i < tabs.length; i++) {
var on = tabs[i] === tb;
tabs[i].classList.toggle('is-on', on);
tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
}
var panes = panel.querySelectorAll('.hzv-side-pane');
for (var j = 0; j < panes.length; j++) {
panes[j].classList.toggle('is-on', panes[j].getAttribute('data-spane') === key);
}
});
}
function updateSummary() {
if (ui.tlSum) {
var n = state.segs.length;
ui.tlSum.textContent = n ? (n + ' قطعه · ' + fmtSec(totalDur())) : '۰ قطعه';
}
}
function updateToolButtons(pps) {
var busy = state.busy;
var hit = segAt(state.playT);
var canSplit = false;
var dubSel = state.selDubUid ? dubByUid(state.selDubUid) : null;
if (dubSel && !busy) {
var doff = state.playT - dubSel.tStart;
var ddur = dubDur(dubSel);
canSplit = doff >= MIN_D - 0.001 && (ddur - doff) >= MIN_D - 0.001;
} else if (hit && !busy) {
var d = segDur(hit.seg);
canSplit = hit.off >= MIN_V - 0.001 && (d - hit.off) >= MIN_V - 0.001;
}
if (ui.split) {
ui.split.disabled = !canSplit;
ui.split.textContent = dubSel ? '✂ برش صداگذاری در خط پخش' : '✂ برش در خط پخش';
ui.split.title = dubSel
? 'برش صداگذاری انتخاب‌شده در محل خط پخش (کلید S) — ویدیو دست نمی‌خورد'
: 'برش قطعه در محل خط پخش (کلید S)';
}
if (ui.undo) ui.undo.disabled = busy || !state.hist.length;
if (ui.redo) ui.redo.disabled = busy || !state.future.length;
if (ui.del) ui.del.disabled = busy || (!state.selUid && !state.selDubUid && !state.selSubUid);
if (ui.subAuto) ui.subAuto.disabled = busy || !state.segs.length;
if (ui.subImport) ui.subImport.disabled = busy;
if (ui.subAdd) ui.subAdd.disabled = busy || !state.segs.length;
if (ui.subFix) ui.subFix.disabled = busy || !state.subs.length;
if (ui.subShiftApply) ui.subShiftApply.disabled = busy || !state.subs.length;
if (ui.subSrt) ui.subSrt.disabled = busy || !state.subs.length;
if (ui.subAss) ui.subAss.disabled = busy || !state.subs.length;
if (ui.subReplaceAll) ui.subReplaceAll.disabled = busy || !state.subs.length;
if (ui.subTranslate) ui.subTranslate.disabled = busy || state.translating || !state.subs.length;
if (ui.subImport2) ui.subImport2.disabled = busy || !state.subs.length;
if (ui.clear) ui.clear.disabled = busy || (!state.segs.length && !state.clips.length && !state.dubs.length && !state.subs.length);
if (ui.realign) ui.realign.disabled = busy || !state.dubs.length;
var readyDub = false;
for (var rd = 0; rd < state.dubs.length; rd++) {
var rda = assetOf(state.dubs[rd]);
if (rda && rda.status === 'ready') { readyDub = true; break; }
}
if (ui.fitDub) ui.fitDub.disabled = busy || !readyDub || !state.segs.length;
if (ui.waveAlign) ui.waveAlign.disabled = busy || !readyDub || !state.segs.length;
if (ui.link) {
var seg = selectedSeg();
var a = seg && assetOf(seg);
var usable = !!(seg && a && a.has_audio && (seg.aOut - seg.aIn) > 0.05);
ui.link.disabled = busy || !usable;
if (seg && usable) {
ui.link.textContent = seg.link ? '🔗 صدا متصل به ویدیو' : '🔓 صدا جدا از ویدیو';
ui.link.classList.toggle('is-on', !!seg.link);
ui.link.classList.toggle('is-off', !seg.link);
} else {
ui.link.textContent = '🔗 صدا متصل';
ui.link.classList.remove('is-on', 'is-off');
}
}
var origT = origTargets();
var origSel = !!selectedSeg();
if (ui.muteOrig) {
ui.muteOrig.disabled = busy || !origT.length;
var allM = origT.length > 0 && origT.every(function (x) { return !!x.muted; });
ui.muteOrig.textContent = allM ? '🔊 صدای اصلی بی‌صدا (بازگرداندن)' : '🔇 بی‌صدای صدای اصلی';
ui.muteOrig.classList.toggle('is-on', allM);
ui.muteOrig.title = (origSel ? 'صدای اصلی همین قطعه' : 'صدای اصلی همه‌ی ویدیوها') +
' را بی‌صدا/روشن می‌کند — در پیش‌نمایش و خروجی MP4/MP3 اثری از صدای اصلی نمی‌ماند؛ صداگذاری‌ها دست‌نخورده‌اند (قابل بازگشت با Ctrl+Z)';
}
if (ui.delOrig) {
ui.delOrig.disabled = busy || !origT.length;
ui.delOrig.title = 'صدای اصلی ' + (origSel ? 'قطعه‌ی انتخاب‌شده' : 'همه‌ی ویدیوها') +
' را برای همیشه از پروژه حذف می‌کند — لاین صدا «بدون صدا» می‌شود و خروجی فقط صداگذاری (یا سکوت) دارد (Ctrl+Z برمی‌گرداند)';
}
if (ui.zoom) ui.zoom.value = Math.round(clamp(pps, 20, 400));
if (ui.zoomFit) {
ui.zoomFit.classList.toggle('is-on', !!state.autoPps);
ui.zoomFit.textContent = state.autoPps ? 'جا شدن ✓' : 'جا شدن';
}
updateSpeedRow();
}
function speedTarget() {
if (state.selDubUid) {
var d = dubByUid(state.selDubUid);
if (d) return { kind: 'dub', dub: d, value: spOf(d.dSpeed) };
}
var seg = selectedSeg();
if (seg) {
var a = assetOf(seg);
if (state.selPart === 'a' && a && a.has_audio && segAudioSrcDur(seg) > 0.05) {
return { kind: 'orig', seg: seg, value: segASp(seg) };
}
return { kind: 'video', seg: seg, value: spOf(seg.vSpeed) };
}
return null;
}
function updateSpeedRow() {
if (!ui.speedRow) return;
var tg = speedTarget();
var idle = !tg || state.busy;
ui.speedRow.classList.toggle('is-idle', !tg);
if (ui.speedLabel) {
ui.speedLabel.textContent = !tg ? '⏩ سرعت'
: tg.kind === 'dub' ? '🎙 سرعت صداگذاری'
: tg.kind === 'orig' ? '🎧 سرعت صدای اصلی (جدا از ویدیو)'
: '⏩ سرعت ویدیو';
}
var val = tg ? spOf(tg.value) : 1;
if (ui.speedRange) {
ui.speedRange.disabled = idle;
if (Math.abs(Number(ui.speedRange.value) - val) > 1e-9) ui.speedRange.value = String(val);
}
if (ui.speedNum) {
ui.speedNum.disabled = idle;
if (document.activeElement !== ui.speedNum) ui.speedNum.value = fmtSp(val);
}
if (ui.speedDec) ui.speedDec.disabled = idle || val <= SPEED_MIN + 1e-9;
if (ui.speedInc) ui.speedInc.disabled = idle || val >= SPEED_MAX - 1e-9;
if (ui.speedPresets) {
var btns = ui.speedPresets.querySelectorAll('.hzv-sp-preset');
for (var i = 0; i < btns.length; i++) {
var pv = Number(btns[i].getAttribute('data-sp'));
btns[i].classList.toggle('is-on', !!tg && Math.abs(pv - val) < 1e-6);
btns[i].disabled = idle;
}
}
if (ui.speedInfo) {
var info;
if (!tg) {
info = 'روی یک کلیپ (ویدیو یا صداگذاری) کلیک کن تا سرعتش را تنظیم کنی';
} else if (tg.kind === 'dub') {
var dsrc = Math.max(0, tg.dub.dOut - tg.dub.dIn);
info = 'طول روی تایم‌لاین: ' + fmtSec(dsrc) + ' → ' + fmtSec(dubDur(tg.dub)) + ' · صداگذاری';
} else {
var sd = tg.seg, srcV = Math.max(0, sd.vOut - sd.vIn);
info = 'طول روی تایم‌لاین: ' + fmtSec(srcV) + ' → ' + fmtSec(segDur(sd));
if (tg.kind === 'orig') {
info += ' · صدا جدا از ویدیو (دوبار کلیک روی ویدیو: برگشت به سرعت ویدیو)';
} else {
var a = assetOf(sd);
if (a && a.has_audio && segAudioSrcDur(sd) > 0.05) {
info += sd.link ? ' · صدا همراه ویدیو' : ' · صدا با سرعت ' + fmtSp(segASp(sd)) + '× (جدا)';
}
}
}
ui.speedInfo.textContent = info;
}
}
function setSpeedValue(v, opts) {
opts = opts || {};
var tg = speedTarget();
if (!tg || state.busy) return;
v = Number(v);
if (!isFinite(v)) return;
v = Math.round(clamp(v, SPEED_MIN, SPEED_MAX) * 100) / 100;
if (Math.abs(v - spOf(tg.value)) < 1e-9 && !opts.force) { updateSpeedRow(); return; }
speedBegin();
var msg;
if (tg.kind === 'dub') {
tg.dub.dSpeed = v;
clampDubToTimeline(tg.dub);
msg = '🎙 سرعت صداگذاری: ' + fmtSp(v) + '× — طول روی تایم‌لاین ' + fmtSec(dubDur(tg.dub));
} else if (tg.kind === 'orig') {
var wasLinked = !!tg.seg.link;
tg.seg.aSpeed = v;
if (tg.seg.link) tg.seg.link = false;
msg = '🎧 سرعت صدای اصلی: ' + fmtSp(v) + '×' + (wasLinked ? ' — صدا از ویدیو جدا شد' : '') +
' · طول صدا روی تایم‌لاین ' + fmtSec(segAudioPlayed(tg.seg));
} else {
tg.seg.vSpeed = v;
if (tg.seg.link) tg.seg.aSpeed = v;
msg = '⏩ سرعت ویدیو: ' + fmtSp(v) + '× — طول قطعه ' + fmtSec(segDur(tg.seg)) +
(tg.seg.link ? ' · صدا همراه ویدیو' : '');
}
if (state.playing) pausePlayback();
state.playT = clamp(state.playT, 0, totalDur());
if (opts.render !== false) {
renderTimeline();
if (state.segs.length) loadPreviewAt(state.playT, false);
}
speedTouched();
if (!opts.quiet) setStatus(msg, '');
}
function bindSpeed() {
if (!ui.speedRow) return;
function stepBy(d) {
var tg = speedTarget();
if (!tg) return;
setSpeedValue(Math.round((spOf(tg.value) + d) * 100) / 100);
updateSpeedRow();
}
if (ui.speedDec) ui.speedDec.addEventListener('click', function (e) { stepBy(e.shiftKey ? -0.01 : -0.05); });
if (ui.speedInc) ui.speedInc.addEventListener('click', function (e) { stepBy(e.shiftKey ? 0.01 : 0.05); });
if (ui.speedRange) {
ui.speedRange.addEventListener('input', function () { setSpeedValue(Number(ui.speedRange.value)); });
ui.speedRange.addEventListener('change', function () { speedFlush(); updateSpeedRow(); });
}
if (ui.speedNum) {
ui.speedNum.addEventListener('change', function () {
var raw = Number(ui.speedNum.value);
if (!isFinite(raw) || !speedTarget()) { updateSpeedRow(); return; }
setSpeedValue(raw, { force: true });
speedFlush();
updateSpeedRow();
ui.speedNum.value = fmtSp(speedTarget() ? speedTarget().value : 1);
});
ui.speedNum.addEventListener('keydown', function (e) {
if (e.key === 'Enter') { e.preventDefault(); ui.speedNum.blur(); }
});
}
if (ui.speedPresets) {
ui.speedPresets.addEventListener('click', function (e) {
var b = closestEl(e.target, '.hzv-sp-preset');
if (!b) return;
setSpeedValue(Number(b.getAttribute('data-sp')), { force: true });
speedFlush();
updateSpeedRow();
});
}
}
function updateExportButtons() {
var ff = !state.health || state.health.ffmpeg !== false;
var any = state.segs.length > 0;
if (ui.expVideo) ui.expVideo.disabled = state.busy || !any || !ff;
if (ui.expAudio) ui.expAudio.disabled = state.busy || !any || !ff;
if (ui.projSave) ui.projSave.disabled = state.busy;
if (ui.projOpen) ui.projOpen.disabled = state.busy;
if (ui.projDel) ui.projDel.disabled = state.busy;
if (ui.projList) ui.projList.disabled = state.busy;
if (ui.projName) ui.projName.disabled = state.busy;
if (ui.markerApply) ui.markerApply.disabled = state.busy;
if (ui.markerToggle) ui.markerToggle.disabled = state.busy;
if (ui.bgmPick) ui.bgmPick.disabled = state.busy;
if (ui.bgmFile) ui.bgmFile.disabled = state.busy;
if (ui.bgmClear) ui.bgmClear.disabled = state.busy;
if (ui.bgmVol) ui.bgmVol.disabled = state.busy;
if (ui.bgmDuck) ui.bgmDuck.disabled = state.busy;
if (ui.bgmLoop) ui.bgmLoop.disabled = state.busy;
if (ui.trans) ui.trans.disabled = state.busy;
if (ui.transDur) ui.transDur.disabled = state.busy;
if (ui.pick) ui.pick.disabled = state.busy;
if (ui.fit) ui.fit.disabled = state.busy;
if (ui.res) ui.res.disabled = state.busy;
if (ui.aspect) ui.aspect.disabled = state.busy;
if (ui.fps) ui.fps.disabled = state.busy;
if (ui.zoom) ui.zoom.disabled = state.busy;
if (ui.zoomFit) ui.zoomFit.disabled = state.busy;
if (ui.addDub) ui.addDub.disabled = state.busy;
if (ui.dubFile) ui.dubFile.disabled = state.busy;
}
function updatePlayheadUI() {
var total = totalDur();
var t = clamp(state.playT, 0, total);
if (ui.playhead) ui.playhead.style.left = (t * state.pps).toFixed(1) + 'px';
if (ui.time) ui.time.textContent = fmtTime(t) + ' / ' + fmtTime(total);
updateSubOverlay();
}
function ensurePlayheadVisible() {
if (!ui.tlScroll) return;
var x = state.playT * state.pps;
var sl = ui.tlScroll.scrollLeft;
var w = ui.tlScroll.clientWidth;
if (x < sl + 8) ui.tlScroll.scrollLeft = Math.max(0, x - 24);
else if (x > sl + w - 12) ui.tlScroll.scrollLeft = x - w * 0.35;
}
function updateTransport() {
var total = totalDur();
if (ui.time) ui.time.textContent = fmtTime(state.playT) + ' / ' + fmtTime(total);
var hit = segAt(state.playT);
if (ui.clipidx) {
ui.clipidx.textContent = hit ? ('قطعه ' + (hit.index + 1) + ' از ' + state.segs.length) : '—';
}
if (ui.prevInfo) {
if (hit) {
var a = assetOf(hit.seg);
var spv = spOf(hit.seg.vSpeed), spa = segASp(hit.seg);
ui.prevInfo.textContent = a
? (a.width + '×' + a.height + ' · ' + fmtSec(a.duration) + ' · ' +
((a.kind || 'video') === 'image' ? 'تصویر ثابت' : (a.has_audio ? 'صدا دارد' : 'بی‌صدا')) +
' · برش ' + fmtSec(hit.seg.vIn) + '–' + fmtSec(hit.seg.vOut) +
(Math.abs(spv - 1) > 1e-6 ? ' · سرعت ' + fmtSp(spv) + '×' : '') +
(Math.abs(spa - 1) > 1e-6 && Math.abs(spa - spv) > 1e-6 ? ' · صدا ' + fmtSp(spa) + '×' : ''))
: '';
} else {
ui.prevInfo.textContent = '';
}
}
}
function nowMs() {
return (window.performance && performance.now) ? performance.now() : Date.now();
}
function tryPlay(v) {
try {
var p = v.play();
if (p && p.catch) p.catch(function () {  });
} catch (e) {  }
}
function clearPreview() {
var v = ui.video;
state.activeSegUid = '';
state.imgT0 = null;
pendingSeek = null;
if (ui.img) { ui.img.hidden = true; ui.img.removeAttribute('src'); ui.img.removeAttribute('data-uid'); }
if (ui.subOverlay) { ui.subOverlay.hidden = true; }
if (ui.dubAudio) {
try { ui.dubAudio.pause(); } catch (e) {  }
ui.dubAudio.removeAttribute('src');
ui.dubAudio.removeAttribute('data-uid');
try { ui.dubAudio.load(); } catch (e) {  }
}
if (ui.origAudio) {
try { ui.origAudio.pause(); } catch (e) {  }
ui.origAudio.removeAttribute('src');
ui.origAudio.removeAttribute('data-uid');
try { ui.origAudio.load(); } catch (e) {  }
}
if (!v) return;
v.hidden = false;
try { v.pause(); } catch (e) {  }
v.removeAttribute('src');
v.removeAttribute('data-uid');
try { v.load(); } catch (e) {  }
if (ui.phone) ui.phone.classList.remove('has-src');
}
function segNeedsOrigAudio(seg) {
var a = assetOf(seg);
if (!a || !a.has_audio || seg.muted) return false;
if (segAudioSrcDur(seg) <= 0.05) return false;
return Math.abs(segASp(seg) - spOf(seg.vSpeed)) > 1e-6;
}
function applyMute(seg, offTL, t) {
var v = ui.video, a = assetOf(seg);
if (!v || !a) return;
var underDub = typeof t === 'number' && !!dubMuteAt(t);
var audible = false;
if (!seg.muted && a.has_audio && segAudioSrcDur(seg) > 0.05) {
audible = offTL < segAudioPlayed(seg) - 1e-6;
}
var separate = segNeedsOrigAudio(seg);
v.muted = underDub || !audible || separate;
if (ui.origAudio) ui.origAudio.muted = underDub || !audible || !separate;
}
function syncOrigAudio(seg, t, playing, offTL) {
var a = ui.origAudio;
if (!a) return;
if (!playing || !seg || !segNeedsOrigAudio(seg) || offTL >= segAudioPlayed(seg) - 1e-6) {
if (!a.paused) { try { a.pause(); } catch (e) {  } }
return;
}
var asset = assetOf(seg);
if (!asset || asset.status !== 'ready') return;
var sp = segASp(seg);
var target = seg.aIn + offTL * sp;
if (a.getAttribute('data-uid') !== asset.uid) {
a.setAttribute('data-uid', asset.uid);
a._pending = { time: target, play: true, rate: sp };
a.defaultPlaybackRate = sp;
a.src = asset.url;
try { a.load(); } catch (e) {  }
return;
}
if (Math.abs((a.playbackRate || 1) - sp) > 1e-4) {
try { a.defaultPlaybackRate = sp; a.playbackRate = sp; } catch (e) {  }
}
if (a.readyState >= 1) {
if (Math.abs((a.currentTime || 0) - target) > 0.22 * sp) {
try { a.currentTime = target; } catch (e) {  }
}
if (a.paused) {
try {
var p = a.play();
if (p && p.catch) p.catch(function () {  });
} catch (e) {  }
}
}
}
function syncDubAudio(t, playing) {
var a = ui.dubAudio;
if (!a) return;
var hit = playing ? dubAt(t) : null;
if (!hit) {
if (!a.paused) { try { a.pause(); } catch (e) {  } }
return;
}
var asset = hit.asset;
var sp = spOf(hit.d.dSpeed);
var target = hit.d.dIn + hit.off * sp;
if (a.getAttribute('data-uid') !== asset.uid) {
a.setAttribute('data-uid', asset.uid);
a._pending = { time: target, play: true, rate: sp };
a.defaultPlaybackRate = sp;
a.src = asset.url;
try { a.load(); } catch (e) {  }
return;
}
if (Math.abs((a.playbackRate || 1) - sp) > 1e-4) {
try { a.defaultPlaybackRate = sp; a.playbackRate = sp; } catch (e) {  }
}
if (a.readyState >= 1) {
if (Math.abs((a.currentTime || 0) - target) > 0.22 * sp) {
try { a.currentTime = target; } catch (e) {  }
}
if (a.paused) {
try {
var p = a.play();
if (p && p.catch) p.catch(function () {  });
} catch (e) {  }
}
}
}
function loadPreviewAt(t, autoplay) {
var v = ui.video;
if (!v) return;
var hit = segAt(t);
if (!hit) { clearPreview(); return; }
var asset = assetOf(hit.seg);
if (!asset || asset.status !== 'ready') { clearPreview(); return; }
state.activeSegUid = hit.seg.uid;
var vs = spOf(hit.seg.vSpeed);
var target = hit.seg.vIn + hit.off * vs;
if (ui.phone) ui.phone.classList.add('has-src');
if ((asset.kind || 'video') === 'image') {
state.imgT0 = autoplay ? nowMs() : null;
state.imgBase = hit.start + hit.off;
if (ui.img) {
if (ui.img.getAttribute('data-uid') !== asset.uid) {
ui.img.setAttribute('data-uid', asset.uid);
ui.img.src = asset.url;
}
ui.img.hidden = false;
}
try { v.pause(); } catch (e) {  }
v.hidden = true;
syncOrigAudio(null, hit.start + hit.off, false, 0);
syncDubAudio(hit.start + hit.off, !!autoplay && state.playing);
updateTransport();
return;
}
if (ui.img) ui.img.hidden = true;
v.hidden = false;
if (v.getAttribute('data-uid') !== asset.uid) {
v.setAttribute('data-uid', asset.uid);
pendingSeek = { time: target, play: !!autoplay, rate: vs };
v.defaultPlaybackRate = vs;
v.src = asset.url;
try { v.load(); } catch (e) {  }
} else {
pendingSeek = null;
v.defaultPlaybackRate = vs;
if (Math.abs((v.playbackRate || 1) - vs) > 1e-4) {
try { v.playbackRate = vs; } catch (e) {  }
}
if (Math.abs((v.currentTime || 0) - target) > 0.03 * vs) {
try { v.currentTime = target; } catch (e) {  }
}
if (autoplay) tryPlay(v);
}
applyMute(hit.seg, hit.off, hit.start + hit.off);
syncOrigAudio(hit.seg, hit.start + hit.off, !!autoplay && state.playing, hit.off);
syncDubAudio(hit.start + hit.off, !!autoplay && state.playing);
updateTransport();
}
function togglePlay() {
if (!state.segs.length) { setStatus('اول ویدیو اضافه کن', 'warn'); return; }
if (state.busy) return;
if (state.playing) { pausePlayback(); return; }
var total = totalDur();
if (state.playT >= total - 0.03) state.playT = 0;
state.playing = true;
state.wantPlay = true;
state.switching = false;
loadPreviewAt(state.playT, true);
syncPlayBtn();
requestAnimationFrame(tick);
}
function pausePlayback() {
state.playing = false;
state.wantPlay = false;
state.switching = false;
state.imgT0 = null;
if (ui.video) { try { ui.video.pause(); } catch (e) {  } }
syncOrigAudio(null, state.playT, false, 0);
syncDubAudio(state.playT, false);
syncPlayBtn();
updatePlayheadUI();
}
function syncPlayBtn() {
if (!ui.play) return;
ui.play.textContent = state.playing ? '⏸ توقف' : '▶ پخش';
}
function seekTo(t, opts) {
opts = opts || {};
var total = totalDur();
if (!state.segs.length) return;
t = clamp(Number(t) || 0, 0, total);
state.playT = t;
state.switching = false;
if (state.playing && !opts.keepPaused) {
loadPreviewAt(t, true);
} else {
loadPreviewAt(t, false);
syncDubAudio(t, false);
}
updatePlayheadUI();
updateTransport();
updateToolButtons(state.pps);
if (opts.follow !== false) ensurePlayheadVisible();
}
function finishPlayback() {
var total = totalDur();
state.playing = false;
state.wantPlay = false;
state.switching = false;
state.imgT0 = null;
state.playT = total;
if (ui.video) { try { ui.video.pause(); } catch (e) {  } }
syncOrigAudio(null, total, false, 0);
syncDubAudio(total, false);
syncPlayBtn();
updatePlayheadUI();
updateTransport();
setStatus('پخش به پایان رسید', '');
}
function advanceFrom(hit) {
var lay = layout();
var next = lay[hit.index + 1];
if (!next) { finishPlayback(); return; }
state.playT = next.start;
state.switching = true;
loadPreviewAt(next.start, true);
updatePlayheadUI();
updateTransport();
ensurePlayheadVisible();
}
function tick() {
if (!state.playing) return;
var v = ui.video;
var hit = activeHit();
if (!hit || !v) { finishPlayback(); return; }
var seg = hit.seg;
var vs = spOf(seg.vSpeed);
var vDur = segDur(seg);
var asset = assetOf(seg);
if (asset && (asset.kind || 'video') === 'image') {
if (state.switching || state.imgT0 == null) {
state.switching = false;
state.imgT0 = nowMs();
state.imgBase = hit.start;
}
var offI = clamp((state.imgBase - hit.start) + (nowMs() - state.imgT0) / 1000, 0, vDur);
state.playT = hit.start + offI;
syncOrigAudio(null, hit.start + offI, false, 0);
syncDubAudio(hit.start + offI, true);
updatePlayheadUI();
if (offI > 0.05) updateTransport();
if (offI >= vDur - 0.02) { advanceFrom(hit); return; }
requestAnimationFrame(tick);
return;
}
var ct = v.currentTime || 0;
if (state.switching) {
if (asset && v.getAttribute('data-uid') === asset.uid && !v.seeking &&
ct >= seg.vIn - 0.08 * vs && ct < seg.vOut + 0.06 * vs) {
state.switching = false;
}
} else if (v.ended || ct >= seg.vOut - 0.035 * vs) {
advanceFrom(hit);
} else {
if (Math.abs((v.playbackRate || 1) - vs) > 1e-4) {
try { v.playbackRate = vs; } catch (e) {  }
}
var off = clamp((ct - seg.vIn) / vs, 0, vDur);
state.playT = hit.start + off;
applyMute(seg, off, hit.start + off);
syncOrigAudio(seg, hit.start + off, true, off);
syncDubAudio(hit.start + off, true);
updatePlayheadUI();
if (off > 0.05) updateTransport();
}
requestAnimationFrame(tick);
}
function onTimeUpdate() {
if (!state.playing || state.switching) return;
var v = ui.video, hit = activeHit();
if (!v || !hit) return;
var vs = spOf(hit.seg.vSpeed);
var off = clamp(((v.currentTime || 0) - hit.seg.vIn) / vs, 0, segDur(hit.seg));
state.playT = hit.start + off;
updatePlayheadUI();
}
function selectSeg(uid, opts) {
opts = opts || {};
var i = segIndex(uid);
if (i < 0) return;
state.selUid = uid;
state.selDubUid = '';
state.selSubUid = '';
if (opts.seek !== false) {
var start = segStartOf(i);
if (state.playing) pausePlayback();
state.playT = start;
loadPreviewAt(start, false);
ensurePlayheadVisible();
}
renderTimeline();
}
function computeSlot(clientX, excludeUid) {
var rem = state.segs.filter(function (s) { return s.uid !== excludeUid; });
var rect = ui.tlContent.getBoundingClientRect();
var t = clamp((clientX - rect.left) / state.pps, 0, 1e9);
var acc = 0, slot = 0;
for (var i = 0; i < rem.length; i++) {
var d = segDur(rem[i]);
if (t >= acc + d / 2) slot = i + 1;
acc += d;
}
return slot;
}
function slotX(slot, excludeUid) {
var rem = state.segs.filter(function (s) { return s.uid !== excludeUid; });
var acc = 0;
for (var i = 0; i < slot && i < rem.length; i++) acc += segDur(rem[i]);
return acc * state.pps;
}
function showDropMarker(slot, excludeUid) {
if (!ui.dropline) return;
ui.dropline.hidden = false;
ui.dropline.style.left = slotX(slot, excludeUid).toFixed(1) + 'px';
}
function clearDropMarker() {
if (ui.dropline) ui.dropline.hidden = true;
}
function moveSegTo(uid, slot) {
var from = segIndex(uid);
if (from < 0) return;
slot = clamp(slot, 0, state.segs.length - 1);
if (slot === from) {
renderTimeline();
return;
}
pushHistory();
var seg = state.segs.splice(from, 1)[0];
slot = clamp(slot, 0, state.segs.length);
state.segs.splice(slot, 0, seg);
state.selUid = uid;
state.selDubUid = '';
if (state.playing) pausePlayback();
var start = segStartOf(slot);
state.playT = start;
loadPreviewAt(start, false);
renderTimeline();
setStatus('قطعه به جای ' + (slot + 1) + ' از ' + state.segs.length + ' منتقل شد', '');
}
function startTrim(e, handle) {
e.preventDefault();
e.stopPropagation();
var segEl = closestEl(handle, '.hzv-seg, .hzv-seg-a');
var uid = segEl && segEl.getAttribute('data-uid');
var seg = segByUid(uid);
var asset = seg && assetOf(seg);
if (!seg || !asset) return;
if (state.playing) pausePlayback();
focusPanel();
var edge = handle.getAttribute('data-edge') || '';
var startX = e.clientX;
var o = { vIn: seg.vIn, vOut: seg.vOut, aIn: seg.aIn, aOut: seg.aOut, link: !!seg.link,
vSpeed: spOf(seg.vSpeed), aSpeed: segASp(seg) };
var dur = (asset.kind || 'video') === 'image' ? 60 : (Number(asset.duration) || 0);
var hasA = !!asset.has_audio;
var pps = state.pps;
state.selUid = uid;
state.selDubUid = '';
state.selSubUid = '';
state.selPart = 'v';
state.drag = { kind: 'trim', edge: edge, uid: uid };
ui.panel.classList.add('is-trimming');
var pushed = false;
function move(ev) {
if (!pushed) { pushed = true; pushHistory(); }
var dx = (ev.clientX - startX) / pps;
var vs = o.vSpeed;
var vDurTL = (o.vOut - o.vIn) / vs;
if (edge === 'v-l') {
seg.vIn = r2(clamp(o.vIn + dx * vs, 0, o.vOut - MIN_V * vs));
if (seg.link && hasA) { seg.aIn = seg.vIn; seg.aOut = seg.vOut; }
setStatus('برش ابتدای ویدیو: ' + fmtSec(seg.vIn) + ' → ' + fmtSec(seg.vOut) + '  (' + fmtSec(segDur(seg)) + ')', '');
} else if (edge === 'v-r') {
seg.vOut = r2(clamp(o.vOut + dx * vs, o.vIn + MIN_V * vs, dur));
if (seg.link && hasA) { seg.aIn = seg.vIn; seg.aOut = seg.vOut; }
setStatus('برش انتهای ویدیو: ' + fmtSec(seg.vIn) + ' → ' + fmtSec(seg.vOut) + '  (' + fmtSec(segDur(seg)) + ')', '');
} else if (edge === 'a-l') {
var aspL = o.aSpeed;
var naIn = clamp(o.aIn + dx * aspL, Math.max(0, o.aOut - vDurTL * aspL), o.aOut - MIN_A * aspL);
seg.aIn = r2(naIn);
if (seg.link) { seg.link = false; setStatus('صدا از ویدیو جدا شد — برش ابتدای صدا: ' + fmtSec(seg.aIn) + ' → ' + fmtSec(seg.aOut), ''); }
else setStatus('برش ابتدای صدا: ' + fmtSec(seg.aIn) + ' → ' + fmtSec(seg.aOut), '');
} else if (edge === 'a-r') {
var aspR = o.aSpeed;
var naOut = clamp(o.aOut + dx * aspR, o.aIn + MIN_A * aspR, Math.min(dur, o.aIn + vDurTL * aspR));
seg.aOut = r2(naOut);
if (seg.link) { seg.link = false; setStatus('صدا از ویدیو جدا شد — برش انتهای صدا: ' + fmtSec(seg.aIn) + ' → ' + fmtSec(seg.aOut), ''); }
else setStatus('برش انتهای صدا: ' + fmtSec(seg.aIn) + ' → ' + fmtSec(seg.aOut), '');
}
state.playT = clamp(state.playT, 0, totalDur());
renderTimeline();
if (!state.playing) loadPreviewAt(state.playT, false);
}
function up() {
window.removeEventListener('pointermove', move);
window.removeEventListener('pointerup', up);
window.removeEventListener('pointercancel', up);
state.drag = null;
ui.panel.classList.remove('is-trimming');
state.playT = clamp(state.playT, 0, totalDur());
renderTimeline();
if (!state.playing) loadPreviewAt(state.playT, false);
}
window.addEventListener('pointermove', move);
window.addEventListener('pointerup', up);
window.addEventListener('pointercancel', up);
}
function startMoveOrSelect(e, blk) {
var uid = blk.getAttribute('data-uid');
var seg = segByUid(uid);
if (!seg) return;
if (e.button !== undefined && e.button !== 0) return;
e.preventDefault();
focusPanel();
var startX = e.clientX, startY = e.clientY;
var moved = false;
var onAudio = !!closestEl(e.target, '.hzv-audio');
var wasSel = state.selUid === uid;
state.selUid = uid;
state.selDubUid = '';
state.selSubUid = '';
state.selPart = 'v';
renderTimeline();
function move(ev) {
var dx = ev.clientX - startX, dy = ev.clientY - startY;
if (!moved && Math.sqrt(dx * dx + dy * dy) > 5) {
moved = true;
if (state.playing) pausePlayback();
state.drag = { kind: 'move', uid: uid };
ui.panel.classList.add('is-moving');
}
if (moved) {
showDropMarker(computeSlot(ev.clientX, uid), uid);
}
}
function up(ev) {
window.removeEventListener('pointermove', move);
window.removeEventListener('pointerup', up);
window.removeEventListener('pointercancel', up);
if (moved) {
var slot = computeSlot(ev.clientX, uid);
clearDropMarker();
state.drag = null;
ui.panel.classList.remove('is-moving');
moveSegTo(uid, slot);
} else {
var now = Date.now();
var dbl = !!(state.lastClick && state.lastClick.uid === uid && (now - state.lastClick.t) < 450);
state.lastClick = dbl ? null : { uid: uid, t: now };
if (dbl) {
if (state.playing) pausePlayback();
state.selPart = onAudio ? 'a' : 'v';
renderTimeline();
focusPanel();
if (onAudio) {
if (ui.speedNum && !ui.speedNum.disabled) {
try { ui.speedNum.focus(); ui.speedNum.select(); } catch (err) {  }
}
setStatus('🎧 سرعت صدای اصلی این قطعه (جدا از ویدیو) — مقدار را عوض کن؛ تا حالا صدا همراه ویدیو بود', '');
} else {
setStatus('⏩ سرعت ویدیو — برای تنظیم جدا سرعت صدا، روی موج صدا دوبار کلیک کن', '');
}
return;
}
var i = segIndex(uid);
if (i >= 0) {
if (state.playing) pausePlayback();
state.playT = segStartOf(i);
loadPreviewAt(state.playT, false);
ensurePlayheadVisible();
}
renderTimeline();
if (wasSel) setStatus('قطعه انتخاب‌شده: ' + fmtSec(segDur(seg)), '');
else setStatus('قطعه انتخاب شد', '');
}
}
window.addEventListener('pointermove', move);
window.addEventListener('pointerup', up);
window.addEventListener('pointercancel', up);
}
function dubByUid(uid) {
for (var i = 0; i < state.dubs.length; i++) {
if (state.dubs[i].uid === uid) return state.dubs[i];
}
return null;
}
function clampDubToTimeline(dub) {
var total = totalDur();
var sp = spOf(dub.dSpeed);
if (total <= 0) { dub.tStart = 0; return; }
var dur = Math.max(MIN_A, (dub.dOut - dub.dIn) / sp);
if (dur > total) {
dur = total;
dub.dOut = r3(dub.dIn + total * sp);
}
dub.tStart = r3(clamp(dub.tStart, 0, Math.max(0, total - dur)));
}
function deleteDub(uid) {
var i = -1;
for (var k = 0; k < state.dubs.length; k++) {
if (state.dubs[k].uid === uid) { i = k; break; }
}
if (i < 0) return;
if (state.playing) pausePlayback();
pushHistory();
state.dubs.splice(i, 1);
if (state.selDubUid === uid) state.selDubUid = '';
renderTimeline();
updatePreviewForPlayhead();
setStatus('صداگذاری حذف شد — صدای اصلی دوباره در آن بازه پخش می‌شود', '');
}
function startDubDrag(e, dubEl) {
if (e.button !== undefined && e.button !== 0) return;
e.preventDefault();
focusPanel();
var uid = dubEl.getAttribute('data-uid');
var dub = dubByUid(uid);
if (!dub) return;
var startX = e.clientX, startY = e.clientY;
var moved = false;
var oT = dub.tStart;
var pushed = false;
state.selDubUid = uid;
state.selUid = '';
state.selSubUid = '';
renderTimeline();
function move(ev) {
var dx = ev.clientX - startX, dy = ev.clientY - startY;
if (!moved && Math.sqrt(dx * dx + dy * dy) > 5) {
moved = true;
if (state.playing) pausePlayback();
ui.panel.classList.add('is-moving');
}
if (moved) {
if (!pushed) { pushed = true; pushHistory(); }
var total = totalDur();
var dur = dubDur(dub);
var nt = clamp(oT + dx / state.pps, 0, Math.max(0, total - dur));
dub.tStart = r2(nt);
dub.manual = true;
setStatus('جابه‌جایی صداگذاری: شروع ' + fmtSec(dub.tStart) + ' (' + (dub.tStart - oT >= 0 ? '+' : '') + fmtSec(dub.tStart - oT) + ')', '');
renderTimeline();
}
}
function up() {
window.removeEventListener('pointermove', move);
window.removeEventListener('pointerup', up);
window.removeEventListener('pointercancel', up);
if (moved) {
ui.panel.classList.remove('is-moving');
clampDubToTimeline(dub);
renderTimeline();
updatePreviewForPlayhead();
setStatus('صداگذاری دستی جابه‌جا شد: شروع ' + fmtSec(dub.tStart) + ' — برای همگام‌سازی خودکار «همگام‌سازی هوشمند» را بزن', '');
} else {
if (state.playing) pausePlayback();
state.playT = clamp(dub.tStart, 0, totalDur());
loadPreviewAt(state.playT, false);
ensurePlayheadVisible();
renderTimeline();
var a = assetOf(dub);
var sc = (typeof dub.score === 'number') ? (' · شباهت ' + Math.round(dub.score * 100) + '٪') : '';
setStatus('صداگذاری انتخاب شد: «' + (a ? a.name : '') + '» از ' + fmtSec(dub.tStart) + ' تا ' +
fmtSec(dub.tStart + dubDur(dub)) + sc, '');
}
}
window.addEventListener('pointermove', move);
window.addEventListener('pointerup', up);
window.addEventListener('pointercancel', up);
}
function startDubTrim(e, handle, dubEl) {
e.preventDefault();
e.stopPropagation();
var uid = dubEl.getAttribute('data-uid');
var dub = dubByUid(uid);
var asset = dub && assetOf(dub);
if (!dub || !asset) return;
if (state.playing) pausePlayback();
focusPanel();
var edge = handle.getAttribute('data-edge') || '';
var startX = e.clientX;
var o = { tStart: dub.tStart, dIn: dub.dIn, dOut: dub.dOut };
var pps = state.pps;
var total = totalDur();
var durA = Number(asset.duration) || 0;
state.selDubUid = uid;
state.selUid = '';
state.selSubUid = '';
state.drag = { kind: 'dubtrim', edge: edge, uid: uid };
ui.panel.classList.add('is-trimming');
var pushed = false;
function move(ev) {
if (!pushed) { pushed = true; pushHistory(); }
var dx = (ev.clientX - startX) / pps;
var sp = spOf(dub.dSpeed);
if (edge === 'd-l') {
var minDx = Math.max(-o.tStart, -o.dIn / sp);
var maxDx = (o.dOut - o.dIn) / sp - MIN_A;
var d = clamp(dx, minDx, maxDx);
dub.dIn = r2(o.dIn + d * sp);
dub.tStart = r2(o.tStart + d);
setStatus('برش ابتدای صداگذاری: شروع ' + fmtSec(dub.tStart) + ' · صدا از ' + fmtSec(dub.dIn) + ' تا ' + fmtSec(dub.dOut), '');
} else if (edge === 'd-r') {
var maxOut = Math.min(durA, o.dIn + Math.max(MIN_A, total - o.tStart) * sp);
dub.dOut = r2(clamp(o.dOut + dx * sp, o.dIn + MIN_A * sp, Math.max(o.dIn + MIN_A * sp, maxOut)));
setStatus('برش انتهای صداگذاری: ' + fmtSec(dub.tStart) + ' تا ' + fmtSec(dub.tStart + dubDur(dub)) +
' · صدا از ' + fmtSec(dub.dIn) + ' تا ' + fmtSec(dub.dOut), '');
}
dub.manual = true;
state.playT = clamp(state.playT, 0, totalDur());
renderTimeline();
if (!state.playing) loadPreviewAt(state.playT, false);
}
function up() {
window.removeEventListener('pointermove', move);
window.removeEventListener('pointerup', up);
window.removeEventListener('pointercancel', up);
state.drag = null;
ui.panel.classList.remove('is-trimming');
clampDubToTimeline(dub);
renderTimeline();
if (!state.playing) loadPreviewAt(state.playT, false);
}
window.addEventListener('pointermove', move);
window.addEventListener('pointerup', up);
window.addEventListener('pointercancel', up);
}
function startSubDrag(e, el) {
if (e.button !== undefined && e.button !== 0) return;
e.preventDefault();
focusPanel();
var uid = el.getAttribute('data-uid');
var cue = subByUid(uid);
if (!cue) return;
var startX = e.clientX, startY = e.clientY;
var moved = false, pushed = false;
var oS = cue.start, oE = cue.end, dur = Math.max(0.1, oE - oS);
state.selSubUid = uid;
state.selUid = '';
state.selDubUid = '';
renderTimeline();
updateSubOverlay();
function move(ev) {
var dx = ev.clientX - startX, dy = ev.clientY - startY;
if (!moved && Math.sqrt(dx * dx + dy * dy) > 5) {
moved = true;
if (state.playing) pausePlayback();
ui.panel.classList.add('is-moving');
}
if (!moved) return;
if (!pushed) { pushed = true; pushHistory(); }
var total = totalDur();
var maxS = Math.max(0, total - dur);
var ns = clamp(oS + dx / state.pps, 0, total > 0 ? maxS : 1e6);
cue.start = r2(ns);
cue.end = r2(ns + dur);
setStatus('جابه‌جایی زیرنویس: ' + fmtSec(cue.start) + ' → ' + fmtSec(cue.end), '');
renderTimeline();
updateSubOverlay();
}
function up() {
window.removeEventListener('pointermove', move);
window.removeEventListener('pointerup', up);
window.removeEventListener('pointercancel', up);
if (moved) {
ui.panel.classList.remove('is-moving');
state.subs.sort(function (a, b) { return a.start - b.start || a.end - b.end; });
subRenderAll();
setStatus('زیرنویس جابه‌جا شد: ' + fmtSec(cue.start) + ' تا ' + fmtSec(cue.end), '');
} else {
if (state.playing) pausePlayback();
state.playT = clamp(cue.start, 0, totalDur());
seekTo(state.playT);
renderSubRows();
setStatus('زیرنویس انتخاب شد: ' + fmtSec(cue.start) + ' تا ' + fmtSec(cue.end), '');
}
}
window.addEventListener('pointermove', move);
window.addEventListener('pointerup', up);
window.addEventListener('pointercancel', up);
}
function startSubTrim(e, handle, el) {
e.preventDefault();
e.stopPropagation();
var uid = el.getAttribute('data-uid');
var cue = subByUid(uid);
if (!cue) return;
if (state.playing) pausePlayback();
focusPanel();
var edge = handle.getAttribute('data-edge') || '';
var startX = e.clientX;
var oS = cue.start, oE = cue.end;
var pps = state.pps;
var total = totalDur();
var MIN_S = 0.1;
state.selSubUid = uid;
state.selUid = '';
state.selDubUid = '';
state.drag = { kind: 'subtrim', edge: edge, uid: uid };
ui.panel.classList.add('is-trimming');
var pushed = false;
function move(ev) {
if (!pushed) { pushed = true; pushHistory(); }
var dx = (ev.clientX - startX) / pps;
if (edge === 's-l') {
cue.start = r2(clamp(oS + dx, 0, oE - MIN_S));
} else {
var hi = Math.max(oE, total > 0 ? total : oE + 60);
cue.end = r2(clamp(oE + dx, oS + MIN_S, hi));
}
setStatus('زمان زیرنویس: ' + fmtSec(cue.start) + ' → ' + fmtSec(cue.end), '');
renderTimeline();
updateSubOverlay();
}
function up() {
window.removeEventListener('pointermove', move);
window.removeEventListener('pointerup', up);
window.removeEventListener('pointercancel', up);
state.drag = null;
ui.panel.classList.remove('is-trimming');
state.subs.sort(function (a, b) { return a.start - b.start || a.end - b.end; });
subRenderAll();
}
window.addEventListener('pointermove', move);
window.addEventListener('pointerup', up);
window.addEventListener('pointercancel', up);
}
function laneDown(e) {
if (e.button !== undefined && e.button !== 0) return;
var subEl = closestEl(e.target, '.hzv-sub-cue');
if (subEl) {
var strim = closestEl(e.target, '.hzv-trim');
if (strim) { startSubTrim(e, strim, subEl); return; }
startSubDrag(e, subEl);
return;
}
var dubEl = closestEl(e.target, '.hzv-dub');
if (dubEl) {
var dtrim = closestEl(e.target, '.hzv-trim');
if (dtrim) { startDubTrim(e, dtrim, dubEl); return; }
startDubDrag(e, dubEl);
return;
}
var trim = closestEl(e.target, '.hzv-trim');
if (trim) { startTrim(e, trim); return; }
var blk = closestEl(e.target, '.hzv-seg, .hzv-seg-a');
if (blk) { startMoveOrSelect(e, blk); return; }
if (!state.segs.length) return;
var rect = ui.tlContent.getBoundingClientRect();
seekTo((e.clientX - rect.left) / state.pps);
}
function splitDubAtPlayhead(dub) {
var sp = spOf(dub.dSpeed);
var dur = dubDur(dub);
var off = state.playT - dub.tStart;
if (off < MIN_D - 0.001 || dur - off < MIN_D - 0.001) {
setStatus('خط پخش باید داخل صداگذاری انتخاب‌شده باشد (نه روی لبه‌ها) — محدوده‌ی آن ' +
fmtSec(dub.tStart) + ' تا ' + fmtSec(dub.tStart + dur) + ' است', 'warn');
return false;
}
if (state.playing) pausePlayback();
pushHistory();
var cut = r2(dub.dIn + off * sp);
var right = {
uid: 'd' + (++state.uidSeq),
clipUid: dub.clipUid,
tStart: r2(dub.tStart + off),
dIn: cut,
dOut: dub.dOut,
dSpeed: sp,
score: dub.score,
manual: !!dub.manual,
smart: !!dub.smart,
hold: Math.max(0, Number(dub.hold) || 0)
};
dub.dOut = cut;
dub.hold = 0;
var idx = -1;
for (var k = 0; k < state.dubs.length; k++) {
if (state.dubs[k].uid === dub.uid) { idx = k; break; }
}
if (idx < 0) return false;
state.dubs.splice(idx + 1, 0, right);
state.selDubUid = right.uid;
state.selUid = '';
renderTimeline();
updatePreviewForPlayhead();
var a = assetOf(dub);
setStatus('✂ صداگذاری «' + (a ? a.name : '') + '» در ' + fmtSec(right.tStart) + ' برش خورد: ' +
fmtSec(off) + ' + ' + fmtSec(dur - off) + ' (ویدیو دست‌نخورده)', 'ok');
return true;
}
function splitAtPlayhead() {
if (state.busy) return;
if (state.selDubUid) {
var selDub = dubByUid(state.selDubUid);
if (selDub) { splitDubAtPlayhead(selDub); return; }
}
var hit = segAt(state.playT);
if (!hit) { setStatus('تایم‌لاین خالی است', 'warn'); return; }
var seg = hit.seg;
var asset = assetOf(seg);
if (!asset) return;
var off = hit.off;
var vDur = segDur(seg);
if (off < MIN_V - 0.001 || vDur - off < MIN_V - 0.001) {
setStatus('خط پخش باید داخل یک قطعه باشد (نه روی لبه‌ها یا بین قطعه‌ها)', 'warn');
return;
}
if (state.playing) pausePlayback();
var vs = spOf(seg.vSpeed), asp = segASp(seg);
var cut = r2(seg.vIn + off * vs);
var right = {
uid: 's' + (++state.uidSeq),
clipUid: seg.clipUid,
vIn: cut,
vOut: seg.vOut,
aIn: 0,
aOut: 0,
link: !!seg.link,
muted: !!seg.muted,
vSpeed: vs,
aSpeed: spOf(seg.aSpeed)
};
pushHistory();
if (asset.has_audio) {
var aStart = Number(seg.aIn) || 0;
var aEnd = Number(seg.aOut) || 0;
var aDur = Math.max(0, aEnd - aStart);
var playedA = Math.min(aDur / asp, vDur);
var leftKeep = Math.min(off, playedA);
var rightKeep = Math.max(0, playedA - off);
if (leftKeep >= 0.05) { seg.aIn = r2(aStart); seg.aOut = r2(aStart + leftKeep * asp); }
else { seg.aIn = 0; seg.aOut = 0; }
if (rightKeep >= 0.05) { right.aIn = r2(aStart + off * asp); right.aOut = r2(aStart + playedA * asp); }
else { right.aIn = 0; right.aOut = 0; }
}
seg.vOut = cut;
var idx = segIndex(seg.uid);
state.segs.splice(idx + 1, 0, right);
state.selUid = right.uid;
renderTimeline();
updatePreviewForPlayhead();
setStatus('برش در ' + fmtTime(state.playT) + ' انجام شد — ' + fmtSec(segDur(seg)) + ' + ' + fmtSec(segDur(right)), 'ok');
}
function deleteSelected() {
if (state.busy) return;
if (state.selSubUid) { subDelete(state.selSubUid); return; }
if (state.selDubUid) { deleteDub(state.selDubUid); return; }
var i = segIndex(state.selUid);
if (i < 0) { setStatus('اول یک قطعه را در تایم‌لاین انتخاب کن', 'warn'); return; }
if (state.playing) pausePlayback();
pushHistory();
state.segs.splice(i, 1);
var next = state.segs[Math.min(i, state.segs.length - 1)];
state.selUid = next ? next.uid : '';
var total = totalDur();
if (state.playT > total) state.playT = total;
renderTimeline();
updatePreviewForPlayhead();
setStatus(state.segs.length ? 'قطعه حذف شد' : 'تایم‌لاین خالی شد', '');
}
function toggleLink() {
if (state.busy) return;
var seg = selectedSeg();
var a = seg && assetOf(seg);
if (!seg || !a || !a.has_audio || (seg.aOut - seg.aIn) <= 0.05) {
setStatus('قطعه انتخاب‌شده صدایی برای جدا کردن ندارد', 'warn');
return;
}
pushHistory();
seg.link = !seg.link;
if (seg.link) {
seg.aIn = seg.vIn;
seg.aOut = seg.vOut;
seg.aSpeed = spOf(seg.vSpeed);
state.selPart = 'v';
setStatus('صدای قطعه دوباره به ویدیو متصل شد (هم‌زمان با برش ویدیو برش می‌خورد و سرعتش با ویدیو تغییر می‌کند)', 'ok');
} else {
setStatus('صدای قطعه از ویدیو جدا شد — حالا می‌توانی لبه‌های موج صدا را جدا برش بدهی', 'ok');
}
renderTimeline();
updatePreviewForPlayhead();
}
function segHasOrigAudio(s) {
var a = s && assetOf(s);
return !!(a && a.has_audio && (s.aOut - s.aIn) > 0.05);
}
function origTargets() {
var sel = selectedSeg();
var list = sel ? [sel] : state.segs.slice();
return list.filter(segHasOrigAudio);
}
function toggleMuteOrig() {
if (state.busy) return;
var list = origTargets();
if (!list.length) {
setStatus('صدای اصلی برای بی‌صدا کردن وجود ندارد (یا حذف شده یا ویدیو صدایی ندارد)', 'warn');
return;
}
var allMuted = list.every(function (s) { return !!s.muted; });
var onlySel = !!selectedSeg();
pushHistory();
list.forEach(function (s) { s.muted = !allMuted; });
renderTimeline();
updatePreviewForPlayhead();
var scope = onlySel ? 'این قطعه' : (list.length > 1 ? list.length + ' قطعه' : 'قطعه');
setStatus(allMuted
? '🔊 صدای اصلی ' + scope + ' دوباره روشن شد — صداگذاری‌ها دست‌نخورده‌اند'
: '🔇 صدای اصلی ' + scope + ' بی‌صدا شد — در پیش‌نمایش و خروجی MP4/MP3 هیچ صدایی از صدای اصلی پخش نمی‌شود؛ صداگذاری‌ها دست‌نخورده‌اند', 'ok');
}
function deleteOrigAudio() {
if (state.busy) return;
var list = origTargets();
if (!list.length) {
setStatus('صدای اصلی برای حذف وجود ندارد (یا قبلاً حذف شده یا ویدیو صدایی ندارد)', 'warn');
return;
}
if (state.playing) pausePlayback();
pushHistory();
list.forEach(function (s) { s.aIn = 0; s.aOut = 0; s.muted = false; });
if (state.selPart === 'a') state.selPart = 'v';
var hasDub = false;
for (var i = 0; i < state.dubs.length; i++) {
var da = assetOf(state.dubs[i]);
if (da && da.has_audio) { hasDub = true; break; }
}
renderTimeline();
updatePreviewForPlayhead();
setStatus('🔕 صدای اصلی ' + (list.length > 1 ? list.length + ' قطعه ' : 'قطعه ') + 'برای همیشه حذف شد — ' +
(hasDub ? 'از این به بعد در خروجی فقط صداگذاری پخش می‌شود' : 'حالا خروجی صدایی ندارد؛ اگر لازم است صداگذاری اضافه کن') +
' (Ctrl+Z برمی‌گرداند)', hasDub ? 'ok' : 'warn');
}
function updatePreviewForPlayhead() {
if (state.playing) return;
if (!state.segs.length) { clearPreview(); return; }
loadPreviewAt(clamp(state.playT, 0, totalDur()), false);
}
function bindTimeline() {
if (ui.ruler) {
ui.ruler.addEventListener('pointerdown', function (e) {
if (!state.segs.length) return;
if (e.button !== undefined && e.button !== 0) return;
e.preventDefault();
focusPanel();
var rect = ui.tlContent.getBoundingClientRect();
var move = function (ev) {
seekTo((ev.clientX - rect.left) / state.pps, { follow: false });
};
var up = function () {
window.removeEventListener('pointermove', move);
window.removeEventListener('pointerup', up);
window.removeEventListener('pointercancel', up);
};
window.addEventListener('pointermove', move);
window.addEventListener('pointerup', up);
window.addEventListener('pointercancel', up);
move(e);
});
}
if (ui.laneV) ui.laneV.addEventListener('pointerdown', laneDown);
if (ui.laneA) ui.laneA.addEventListener('pointerdown', laneDown);
if (ui.laneD) ui.laneD.addEventListener('pointerdown', laneDown);
if (ui.laneS) ui.laneS.addEventListener('pointerdown', laneDown);
if (ui.addDub && ui.dubFile) {
ui.addDub.addEventListener('click', function () { ui.dubFile.click(); });
ui.dubFile.addEventListener('change', function () {
var files = [].slice.call(ui.dubFile.files || []);
ui.dubFile.value = '';
if (files.length) files.forEach(function (f) { addDubFile(f); });
});
}
if (ui.realign) ui.realign.addEventListener('click', function () { realignDubs(); });
if (ui.fitDub) ui.fitDub.addEventListener('click', function () { fitDubsToVideo(); });
if (ui.waveAlign) ui.waveAlign.addEventListener('click', function () { smartAlignDubs(); });
if (ui.split) ui.split.addEventListener('click', function () { splitAtPlayhead(); });
if (ui.del) ui.del.addEventListener('click', function () { deleteSelected(); });
if (ui.link) ui.link.addEventListener('click', function () { toggleLink(); });
if (ui.muteOrig) ui.muteOrig.addEventListener('click', function () { toggleMuteOrig(); });
if (ui.delOrig) ui.delOrig.addEventListener('click', function () { deleteOrigAudio(); });
if (ui.undo) ui.undo.addEventListener('click', function () { undo(); });
if (ui.redo) ui.redo.addEventListener('click', function () { redo(); });
if (ui.clear) ui.clear.addEventListener('click', clearAll);
if (ui.zoom) {
ui.zoom.addEventListener('input', function () {
state.autoPps = false;
state.pps = clamp(Number(ui.zoom.value) || 90, 20, 400);
renderTimeline();
setStatus('زوم دستی: ' + Math.round(state.pps) + ' پیکسل بر ثانیه', '');
});
}
if (ui.zoomFit) {
ui.zoomFit.addEventListener('click', function () {
state.autoPps = true;
renderTimeline();
ensurePlayheadVisible();
setStatus('زوم روی «جا شدن» (دیدن کل تایم‌لاین) تنظیم شد', '');
});
}
if (ui.tlScroll) {
ui.tlScroll.addEventListener('wheel', function (e) {
if (!e.ctrlKey || !state.segs.length) return;
e.preventDefault();
state.autoPps = false;
state.pps = clamp(state.pps * (e.deltaY < 0 ? 1.15 : 0.87), 20, 400);
renderTimeline();
}, { passive: false });
}
window.addEventListener('resize', function () {
if (state.autoPps && state.segs.length) renderTimeline();
});
if (ui.panel) {
ui.panel.addEventListener('keydown', function (e) {
var tag = (e.target && e.target.tagName || '').toLowerCase();
if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
if (e.ctrlKey || e.metaKey || e.altKey) {
if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
e.preventDefault();
splitAtPlayhead();
}
return;
}
if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); togglePlay(); }
else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSelected(); }
else if (e.key === 's' || e.key === 'S') { e.preventDefault(); splitAtPlayhead(); }
else if (e.key === 'g' || e.key === 'G') { e.preventDefault(); realignDubs(); }
else if (e.key === 'ArrowLeft') { e.preventDefault(); seekTo(state.playT - 0.1); }
else if (e.key === 'ArrowRight') { e.preventDefault(); seekTo(state.playT + 0.1); }
});
}
window.addEventListener('keydown', function (e) {
if (!ui.panel) return;
if (!ui.panel.classList.contains('active') && ui.panel.offsetParent === null) return;
if (e.altKey) return;
if (!(e.ctrlKey || e.metaKey)) return;
var t = e.target || {};
var tag = (t.tagName || '').toLowerCase();
if (tag === 'textarea' || tag === 'select') return;
if (tag === 'input' && !/^(range|file|checkbox|radio|button)$/i.test(t.type || '')) return;
var k = (e.key || '').toLowerCase();
if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); redo(); }
});
}
function bindPreview() {
var v = ui.video;
if (!v) return;
v.addEventListener('loadedmetadata', function () {
if (pendingSeek) {
var ps = pendingSeek;
pendingSeek = null;
if (ps.rate) {
try { v.defaultPlaybackRate = ps.rate; v.playbackRate = ps.rate; } catch (e) {  }
}
try { v.currentTime = ps.time; } catch (e) {  }
if (ps.play) tryPlay(v);
}
updateTransport();
});
v.addEventListener('seeked', function () {
if (state.playing && state.wantPlay && v.paused && !state.switching) tryPlay(v);
});
function onAuxLoaded(a) {
if (!a || !a._pending) return;
var ps = a._pending;
a._pending = null;
if (ps.rate) {
try { a.defaultPlaybackRate = ps.rate; a.playbackRate = ps.rate; } catch (e) {  }
}
try { a.currentTime = ps.time; } catch (e) {  }
if (ps.play && state.playing) {
try {
var p = a.play();
if (p && p.catch) p.catch(function () {  });
} catch (e) {  }
}
}
if (ui.dubAudio) {
ui.dubAudio.addEventListener('loadedmetadata', function () { onAuxLoaded(ui.dubAudio); });
}
if (ui.origAudio) {
ui.origAudio.addEventListener('loadedmetadata', function () { onAuxLoaded(ui.origAudio); });
}
v.addEventListener('timeupdate', onTimeUpdate);
v.addEventListener('ended', function () {
if (!state.playing) return;
var hit = activeHit();
if (hit) advanceFrom(hit);
});
v.addEventListener('error', function () {
var hit = activeHit();
var a = hit && assetOf(hit.seg);
if (a && a.status === 'ready' && v.getAttribute('src')) {
setStatus('این فایل در مرورگر پیش‌نمایش داده نمی‌شود (کدک پشتیبانی نمی‌شود) — خروجی‌گرفتن همچنان کار می‌کند', 'warn');
}
});
if (ui.play) ui.play.addEventListener('click', function () { togglePlay(); });
function step(delta) {
if (!state.segs.length) return;
var lay = layout();
var cur = segAt(state.playT);
var idx = cur ? cur.index : 0;
if (delta > 0 && cur && cur.off > 0.05) {
}
var nextIdx = clamp(idx + delta, 0, lay.length - 1);
var target = lay[nextIdx];
if (!target) return;
var wasPlaying = state.playing;
if (wasPlaying) pausePlayback();
state.playT = target.start;
loadPreviewAt(target.start, false);
renderTimeline();
ensurePlayheadVisible();
}
if (ui.prev) ui.prev.addEventListener('click', function () { step(-1); });
if (ui.next) ui.next.addEventListener('click', function () { step(1); });
}
function setBusy(busy) {
state.busy = busy;
try { if (window.hzSetFlowBusy) window.hzSetFlowBusy("videoedit", !!busy, [ui.expVideo, ui.expAudio, ui.projSave, ui.projOpen, ui.projDel], { keep: [ui.cancel] }); } catch (e) {}
if (ui.cancel) {
ui.cancel.hidden = !busy;
ui.cancel.disabled = !busy;
}
updateExportButtons();
updateToolButtons(state.pps);
}
function currentAspect() {
return (ui.aspect && ui.aspect.value) || '9:16';
}
function applyAspect() {
var ar = currentAspect();
if (ui.phone) {
ui.phone.setAttribute('data-ar', ar);
ui.phone.style.aspectRatio = ar.replace(':', ' / ');
ui.phone.classList.remove('ar-9x16', 'ar-16x9', 'ar-1x1');
ui.phone.classList.add('ar-' + ar.replace(':', 'x'));
}
if (ui.expVideo) ui.expVideo.textContent = _veIsFa() ? ('⬇ خروجی ویدیو MP4 (' + ar + ')') : ('⬇ Export Video MP4 (' + ar + ')');
if (ui.aspect && ui.res) {
var opts = ui.res.querySelectorAll('option');
var firstMatch = null;
for (var i = 0; i < opts.length; i++) {
var match = opts[i].getAttribute('data-ar') === ar;
opts[i].hidden = !match;
opts[i].disabled = !match;
if (match && !firstMatch) firstMatch = opts[i];
}
var cur = ui.res.options[ui.res.selectedIndex];
if (!cur || cur.getAttribute('data-ar') !== ar) {
if (firstMatch) ui.res.value = firstMatch.value;
}
}
updateExportButtons();
updateSubOverlay();
}
function syncAspectFromRes() {
if (!ui.res || !ui.aspect) return;
var opt = ui.res.options[ui.res.selectedIndex];
var ar = opt ? opt.getAttribute('data-ar') : '';
if (ar && ui.aspect.value !== ar) {
ui.aspect.value = ar;
applyAspect();
}
}
function buildSegmentsPayload() {
return state.segs.map(function (s) {
var a = assetOf(s);
return {
clip: a ? a.id : '',
vIn: r2(s.vIn),
vOut: r2(s.vOut),
vSpeed: spOf(s.vSpeed),
aSpeed: segASp(s),
aIn: r2(s.aIn),
aOut: r2(s.aOut),
mute: !!s.muted
};
});
}
function buildDubsPayload() {
return state.dubs.map(function (d) {
var a = assetOf(d);
return { clip: a ? a.id : '', tStart: r2(d.tStart), dIn: r2(d.dIn), dOut: r2(d.dOut),
speed: spOf(d.dSpeed), hold: r3(Math.max(0, Number(d.hold) || 0)) };
});
}
function buildAudioItems() {
var items = [];
state.segs.forEach(function (s) {
var a = assetOf(s);
var dur = segDur(s);
var asp = segASp(s);
var aDur = 0;
if (a && a.has_audio && !s.muted && (s.aOut - s.aIn) > 0.05) aDur = segAudioPlayed(s);
if (aDur > 0.05) {
items.push({ clip: a.id, aIn: r2(s.aIn), aOut: Math.min(r2(s.aOut), r2(s.aIn + aDur * asp)), speed: asp });
if (dur - aDur > 0.05) items.push({ gap: r2(dur - aDur) });
} else {
items.push({ gap: r2(dur) });
}
});
return items;
}
function startExport(mode) {
if (state.busy) return;
if (window.hzIsFlowBusy && window.hzIsFlowBusy("videoedit")) return;
if (!state.segs.length) { setStatus('اول حداقل یک ویدیو اضافه کن', 'warn'); return; }
if (state.clips.some(function (c) { return c.status === 'uploading'; })) {
setStatus('صبر کن تا افزودن کلیپ‌ها تمام شود', 'warn');
return;
}
if (state.health && state.health.ffmpeg === false) {
setStatus('ffmpeg در دسترس نیست', 'err');
return;
}
if (mode === 'audio' && !hasExportableAudio()) {
setStatus(hasAnyAudio()
? 'همه‌ی صداهای اصلی بی‌صدا شده‌اند و صداگذاری‌ای هم نیست؛ برای خروجی MP3 یا صدای اصلی را روشن کن یا صداگذاری اضافه کن'
: 'در تایم‌لاین هیچ صدایی نیست؛ برای خروجی MP3 اول صدای قطعه‌ها را جدا نکن', 'warn');
return;
}
if (state.playing) pausePlayback();
var size = (ui.res && ui.res.value ? ui.res.value : '1080x1920').split('x');
var ar = currentAspect();
var dubsPayload = buildDubsPayload();
var body;
if (mode === 'video') {
body = {
mode: 'video',
segments: buildSegmentsPayload(),
dubs: dubsPayload,
width: parseInt(size[0], 10) || 1080,
height: parseInt(size[1], 10) || 1920,
fps: parseInt(ui.fps ? ui.fps.value : 30, 10) || 30,
fit: ui.fit ? ui.fit.value : 'cover',
subtitles: (state.burnSubs && state.subs.length)
? state.subs.map(function (c) { return { start: c.start, end: c.end, text: c.text, text2: c.text2 || '', words: c.words || null }; })
: [],
sub_style: subStyleOut(),
transition: state.transition || 'none',
transition_dur: Number(state.transitionDur) || 0.4,
bgm: bgmPayload()
};
} else {
body = { mode: 'audio', items: buildAudioItems(), dubs: dubsPayload };
}
state.seq++;
var mySeq = state.seq;
setBusy(true);
setProgress(0);
if (ui.result) { ui.result.hidden = true; ui.result.innerHTML = ''; }
setStatus(mode === 'video' ? 'در حال ساخت ویدیو ' + ar + '…' : 'در حال ساخت فایل MP3…', 'run');
fetch(API + '/export', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify(body)
}).then(function (r) {
return r.json().then(function (j) { return { ok: r.ok, status: r.status, data: j }; });
}).then(function (res) {
if (mySeq !== state.seq) return;
var j = res.data || {};
if (!res.ok || !j.ok) throw new Error(j.error || (typeof j.detail === 'string' ? j.detail : '') || ('HTTP ' + res.status));
state.jobId = j.job;
pollJob(j.job, mode, mySeq);
}).catch(function (err) {
if (mySeq !== state.seq) return;
state.jobId = '';
setBusy(false);
setStatus('خطا: ' + (err && err.message ? err.message : err), 'err');
});
}
function cancelExport() {
if (!state.busy || !state.jobId) return;
var jid = state.jobId;
setStatus('⏹️ در حال توقف خروجی‌گرفتن…', 'run');
if (ui.cancel) ui.cancel.disabled = true;
fetch(API + '/job/' + encodeURIComponent(jid) + '/cancel', { method: 'POST' })
.then(function (r) { return r.json().catch(function () { return {}; }); })
.then(function (j) {
if (!j || !j.ok) throw new Error((j && (j.error || j.detail)) || 'cancel failed');
})
.catch(function (err) {
if (ui.cancel) ui.cancel.disabled = false;
setStatus('خطا در توقف: ' + (err && err.message ? err.message : err), 'err');
});
}
function pollJob(jobId, mode, mySeq) {
fetch(API + '/job/' + encodeURIComponent(jobId))
.then(function (r) { return r.json(); })
.then(function (j) {
if (mySeq !== state.seq) return;
if (!j || !j.ok) throw new Error((j && (j.error || j.detail)) || 'job error');
if (j.state === 'running') {
setProgress(j.progress || 0);
setStatus((mode === 'video' ? 'رندر ویدیو' : 'ساخت MP3') + ' — ' +
Math.round((j.progress || 0) * 100) + '٪', 'run');
setTimeout(function () { pollJob(jobId, mode, mySeq); }, 450);
return;
}
if (j.state === 'done') {
setProgress(1);
state.jobId = '';
setBusy(false);
setStatus('تمام شد ✓ ' + j.filename + ' (' + fmtBytes(j.size) + ')', 'ok');
showResult(j, mode);
return;
}
if (j.state === 'cancelled') {
state.jobId = '';
setProgress(0);
setBusy(false);
setStatus('⏹️ خروجی‌گرفتن متوقف شد', 'warn');
return;
}
state.jobId = '';
setBusy(false);
setStatus('خروجی‌گرفتن ناموفق بود: ' + (j.error || 'خطای نامشخص'), 'err');
})
.catch(function (err) {
if (mySeq !== state.seq) return;
state.jobId = '';
setBusy(false);
setStatus('خطا در پیگیری وضعیت: ' + (err && err.message ? err.message : err), 'err');
});
}
function openResultFolder(j) {
var target = 'videoedit';
var dir = j.output_dir || j.saved_path || '';
if (typeof window.openFolder === 'function') {
window.openFolder(target, dir);
return;
}
var fd = new FormData();
fd.append('target', target);
if (dir) fd.append('output_path', dir);
fetch('/api/open-folder', { method: 'POST', body: fd })
.then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
.then(function (res) {
if (!res.ok) throw new Error((res.d && res.d.detail) || 'open failed');
})
.catch(function (err) {
setStatus('خطا در باز کردن پوشه: ' + (err && err.message ? err.message : err), 'err');
});
}
function showResult(j, mode) {
if (!ui.result) return;
ui.result.hidden = false;
ui.result.innerHTML = '';
var a = document.createElement('a');
a.className = 'hzv-btn hzv-btn-primary';
a.href = j.download;
a.setAttribute('download', j.filename);
a.textContent = '⬇ دانلود ' + j.filename + ' (' + fmtBytes(j.size) + ')';
ui.result.appendChild(a);
if (j.output_dir || j.saved_path) {
var fb = document.createElement('button');
fb.type = 'button';
fb.className = 'hzv-btn hzv-btn-ghost';
fb.textContent = '📂 باز کردن پوشه مقصد';
fb.addEventListener('click', function () { openResultFolder(j); });
ui.result.appendChild(fb);
}
var note = document.createElement('span');
note.className = 'hzv-muted';
note.textContent = mode === 'video'
? 'MP4 · H.264 · ' + (j.aspect || currentAspect()) + ' · AAC 192k'
: 'MP3 · 192 kbps · 44.1 kHz';
ui.result.appendChild(note);
try {
var tmp = document.createElement('a');
tmp.href = j.download;
tmp.setAttribute('download', j.filename);
tmp.style.display = 'none';
document.body.appendChild(tmp);
tmp.click();
document.body.removeChild(tmp);
} catch (e) {  }
}
function refreshHealth() {
if (!ui.ffStatus) return;
fetch(API + '/health').then(function (r) {
if (!r.ok) {
var err = new Error('HTTP ' + r.status);
err.status = r.status;
throw err;
}
return r.json();
}).then(function (h) {
state.health = h;
if (h && h.ffmpeg && h.ffprobe) {
ui.ffStatus.textContent = 'ffmpeg ✓';
ui.ffStatus.className = 'hzv-chip hzv-chip-ok';
showBanner('');
} else {
ui.ffStatus.textContent = 'ffmpeg ✕';
ui.ffStatus.className = 'hzv-chip hzv-chip-bad';
showBanner('ffmpeg یا ffprobe پیدا نشد. ابزار اصلی هم برای خروجی‌گرفتن به ffmpeg نیاز دارد — آن را در پوشه‌ی ffmpeg یا در PATH قرار بده.');
}
updateExportButtons();
}).catch(function (e) {
state.health = { ffmpeg: false, ffprobe: false };
ui.ffStatus.textContent = 'offline';
ui.ffStatus.className = 'hzv-chip hzv-chip-bad';
showBanner(e && e.status === 403
? 'دسترسی تب «ادیتور ویدیو» برای این حساب فعال نیست.'
: 'ارتباط با سرور استودیو برقرار نشد. صفحه را دوباره باز کن.');
updateExportButtons();
});
}
function bindSub(panel) {
if (ui.safezoneBtn) ui.safezoneBtn.addEventListener('click', function () { toggleSafeZone(); });
if (ui.subTabs && ui.subStudio) {
ui.subTabs.addEventListener('click', function (e) {
var tb = closestEl(e.target, '.hzv-sub-tab');
if (!tb) return;
var pane = tb.getAttribute('data-pane') || 'style';
var tabs = ui.subTabs.querySelectorAll('.hzv-sub-tab');
for (var i = 0; i < tabs.length; i++) tabs[i].classList.toggle('is-on', tabs[i] === tb);
var panes = ui.subStudio.querySelectorAll('.hzv-sub-pane');
for (var j = 0; j < panes.length; j++) panes[j].classList.toggle('is-on', panes[j].getAttribute('data-pane') === pane);
});
}
if (ui.subPresets) {
ui.subPresets.addEventListener('click', function (e) {
var pb = closestEl(e.target, '.hzv-sub-preset');
if (!pb) return;
applyPresetById(pb.getAttribute('data-pid') || '');
});
}
if (ui.subPresetSave) ui.subPresetSave.addEventListener('click', saveCustomStyle);
if (ui.subPresetCustom) ui.subPresetCustom.addEventListener('click', function () { applyPresetById('custom'); });
if (ui.subReplaceAll) ui.subReplaceAll.addEventListener('click', subFindReplaceAll);
if (ui.findToggle && ui.subFindbar) {
ui.findToggle.addEventListener('click', function () {
var show = ui.subFindbar.hidden;
ui.subFindbar.hidden = !show;
ui.findToggle.classList.toggle('is-on', show);
if (show && ui.subFind) { try { ui.subFind.focus(); } catch (e) {  } }
});
}
if (ui.subFind) ui.subFind.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); subFindReplaceAll(); } });
if (ui.subReplace) ui.subReplace.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); subFindReplaceAll(); } });
if (ui.subAss) ui.subAss.addEventListener('click', subDownloadAss);
if (ui.subTranslate) ui.subTranslate.addEventListener('click', subTranslate);
if (ui.subImport2 && ui.subFile2) {
ui.subImport2.addEventListener('click', function () { ui.subFile2.click(); });
ui.subFile2.addEventListener('change', function () {
var f2 = (ui.subFile2.files || [])[0] || null;
ui.subFile2.value = '';
if (f2) subImportSecondFile(f2);
});
}
if (ui.subBilingual) {
ui.subBilingual.addEventListener('change', function () {
state.subStyle.bilingual = !!ui.subBilingual.checked;
renderSubRows();
updateSubOverlay();
setStatus(state.subStyle.bilingual ? '🌐 نمایش خط دوم (دوزبانه) روشن شد' : '🌐 نمایش خط دوم خاموش شد', '');
});
}
if (ui.subToggle && ui.subStudio) {
ui.subToggle.addEventListener('click', function () {
var closed = ui.subStudio.classList.toggle('is-closed');
ui.subToggle.textContent = (closed ? '▸' : '▾') + ' 📝 استودیوی زیرنویس';
});
}
if (ui.subAuto) ui.subAuto.addEventListener('click', function () { subAutoWhisper(); });
if (ui.subImport && ui.subFile) {
ui.subImport.addEventListener('click', function () { ui.subFile.click(); });
ui.subFile.addEventListener('change', function () {
var f = (ui.subFile.files || [])[0] || null;
ui.subFile.value = '';
if (f) subImportFile(f);
});
}
if (ui.subAdd) ui.subAdd.addEventListener('click', function () { subAddAtPlayhead(); });
if (ui.subFix) ui.subFix.addEventListener('click', function () { subFixErrors(); });
if (ui.subShiftApply) ui.subShiftApply.addEventListener('click', function () { subApplyShift(); });
if (ui.subSrt) ui.subSrt.addEventListener('click', function () { subDownloadSrt(); });
['subFont', 'subSize', 'subBold', 'subItalic', 'subLetterSpacing', 'subDir',
'subColor', 'subActiveColor', 'subOutlineColor', 'subOutlineWidth',
'subShadowColor', 'subShadowDepth', 'subShadowOpacity',
'subBox', 'subBgColor', 'subBgOpacity', 'subBoxPadding', 'subPos', 'subHalign', 'subMargin',
'subWordstyle', 'subSecColor', 'subSecScale', 'subBurn'].forEach(function (k) {
var el = ui[k];
if (!el) return;
el.addEventListener('input', subStyleFromInputs);
el.addEventListener('change', subStyleFromInputs);
});
if (ui.subRows) {
ui.subRows.addEventListener('focusin', function (e) {
var inp = closestEl(e.target, 'input');
if (inp) inp._hzvHist = false;
});
ui.subRows.addEventListener('input', function (e) {
var inp = closestEl(e.target, 'input');
if (!inp) return;
var row = closestEl(inp, '.hzv-sub-row');
if (!row) return;
var cue = subByUid(row.getAttribute('data-uid'));
if (!cue) return;
var k = inp.getAttribute('data-k');
if (k === 'text') {
if (!inp._hzvHist) { pushHistory(); inp._hzvHist = true; }
cue.text = inp.value;
cue.words = null;
renderTimeline();
updateSubOverlay();
} else if (k === 'text2') {
if (!inp._hzvHist) { pushHistory(); inp._hzvHist = true; }
cue.text2 = inp.value;
updateSubOverlay();
}
});
ui.subRows.addEventListener('change', function (e) {
var inp = closestEl(e.target, 'input');
if (!inp) return;
var row = closestEl(inp, '.hzv-sub-row');
if (!row) return;
var cue = subByUid(row.getAttribute('data-uid'));
if (!cue) return;
var k = inp.getAttribute('data-k');
if (k !== 'start' && k !== 'end') return;
var v = Number(inp.value);
if (!isFinite(v) || v < 0) { renderSubRows(); return; }
pushHistory();
if (k === 'start') cue.start = r2(Math.min(v, Math.max(0, cue.end - 0.1)));
else cue.end = r2(Math.max(v, cue.start + 0.1));
state.subs.sort(function (a, b) { return a.start - b.start || a.end - b.end; });
subRenderAll();
setStatus('⏱ زمان زیرنویس به‌روز شد: ' + fmtSec(cue.start) + ' → ' + fmtSec(cue.end), 'ok');
});
ui.subRows.addEventListener('click', function (e) {
var btn = closestEl(e.target, 'button[data-act]');
var row = closestEl(e.target, '.hzv-sub-row');
if (!row) return;
var uid = row.getAttribute('data-uid');
if (btn) {
var act = btn.getAttribute('data-act');
if (act === 'split') subSplit(uid);
else if (act === 'merge') subMerge(uid);
else if (act === 'del') subDelete(uid);
return;
}
if (closestEl(e.target, 'input')) return;
var cue = subByUid(uid);
if (!cue) return;
state.selSubUid = uid;
state.selUid = '';
state.selDubUid = '';
if (state.playing) pausePlayback();
seekTo(cue.start);
subRenderAll();
setStatus('زیرنویس انتخاب شد: ' + fmtSec(cue.start) + ' تا ' + fmtSec(cue.end), '');
});
}
}
function bgmAsset() {
if (!state.bgm) return null;
return assetByUid(state.bgm.clipUid);
}
function bgmPayload() {
if (!state.bgm) return null;
var a = bgmAsset();
if (!a || a.status !== 'ready' || !a.id) return null;
return {
clip: a.id,
volume: clamp(Number(state.bgm.volume), 0, 2),
duck: !!state.bgm.duck,
loop: !!state.bgm.loop
};
}
function renderBgmUI() {
var a = bgmAsset();
var ready = !!(a && a.status === 'ready');
if (ui.bgmName) {
ui.bgmName.textContent = !state.bgm ? 'بدون موزیک'
: (!a ? 'موزیک نامشخص'
: (a.name + (a.status === 'uploading' ? ' — در حال افزودن…'
: (a.status === 'error' ? ' — خطا' : ' · ' + fmtSec(a.duration)))));
ui.bgmName.classList.toggle('is-on', ready);
}
if (ui.bgmClear) ui.bgmClear.hidden = !state.bgm;
if (ui.bgmVol) {
var pct = state.bgm ? Math.round(clamp(Number(state.bgm.volume), 0, 1) * 100) : 22;
ui.bgmVol.value = String(pct);
if (ui.bgmVolVal) ui.bgmVolVal.textContent = pct + '٪';
}
if (ui.bgmDuck) ui.bgmDuck.checked = state.bgm ? !!state.bgm.duck : true;
if (ui.bgmLoop) ui.bgmLoop.checked = state.bgm ? !!state.bgm.loop : true;
if (ui.trans) ui.trans.value = state.transition || 'none';
if (ui.transDur) ui.transDur.value = String(Number(state.transitionDur) || 0.4);
}
function addBgmFile(file) {
if (state.busy) return;
var uid = 'u' + (++state.uidSeq);
var url = '';
try { url = URL.createObjectURL(file); } catch (e) { url = ''; }
var asset = {
uid: uid, kind: 'audio', role: 'bgm', name: file.name || 'music', url: url,
thumb: '', id: '', duration: 0, width: 0, height: 0, fps: 0, has_audio: true,
wave: [], env: [], size: file.size || 0, status: 'uploading', progress: 0, error: ''
};
state.clips.push(asset);
state.bgm = {
clipUid: uid,
volume: clamp((Number(ui.bgmVol && ui.bgmVol.value) || 22) / 100, 0, 1),
duck: ui.bgmDuck ? !!ui.bgmDuck.checked : true,
loop: ui.bgmLoop ? !!ui.bgmLoop.checked : true
};
renderBgmUI();
setStatus('در حال افزودن موزیک «' + asset.name + '»…', 'run');
state.chain = state.chain.then(function () { return uploadBgmClip(asset, file); });
return asset;
}
function uploadBgmClip(asset, file) {
return new Promise(function (resolve) {
var xhr = new XMLHttpRequest();
xhr.open('POST', API + '/upload?name=' + encodeURIComponent(asset.name), true);
xhr.responseType = 'text';
xhr.upload.onprogress = function (e) {
if (!e.lengthComputable) return;
asset.progress = Math.min(99, Math.round((e.loaded / e.total) * 100));
};
xhr.onload = function () {
var data = null;
try { data = JSON.parse(xhr.responseText || '{}'); } catch (e) { data = null; }
if (xhr.status === 200 && data && data.ok && data.clip && data.clip.has_audio) {
var c = data.clip;
asset.id = c.id;
asset.kind = c.kind || 'audio';
asset.duration = Number(c.duration) || 0;
asset.has_audio = true;
asset.wave = Array.isArray(c.wave) ? c.wave : [];
asset.env = Array.isArray(c.env) ? c.env : [];
asset.size = Number(c.size) || asset.size;
asset.status = 'ready';
asset.error = '';
if (state.bgm && state.bgm.clipUid === asset.uid) {
state.bgm.volume = clamp((Number(ui.bgmVol && ui.bgmVol.value) || 22) / 100, 0, 1);
state.bgm.duck = ui.bgmDuck ? !!ui.bgmDuck.checked : true;
state.bgm.loop = ui.bgmLoop ? !!ui.bgmLoop.checked : true;
}
renderBgmUI();
setStatus('🎵 موزیک پس‌زمینه «' + asset.name + '» اضافه شد — در خروجی MP4 میکس می‌شود' +
(state.bgm && state.bgm.duck ? ' (داکینگ خودکار روی گفتار فعال)' : ''), 'ok');
} else {
asset.status = 'error';
asset.error = (data && data.error) || ('HTTP ' + xhr.status) || 'فایل موزیک صدایی ندارد';
if (state.bgm && state.bgm.clipUid === asset.uid) state.bgm = null;
renderBgmUI();
setStatus('خطا در افزودن موزیک «' + asset.name + '»: ' + asset.error, 'err');
}
resolve();
};
xhr.onerror = function () {
asset.status = 'error';
asset.error = 'ارتباط با سرور برقرار نشد';
if (state.bgm && state.bgm.clipUid === asset.uid) state.bgm = null;
renderBgmUI();
setStatus('خطا در آپلود موزیک «' + asset.name + '»', 'err');
resolve();
};
xhr.send(file);
});
}
function clearBgm() {
if (state.busy || !state.bgm) return;
state.bgm = null;
renderBgmUI();
setStatus('موزیک پس‌زمینه حذف شد', '');
}
function parseMarkerTime(v) {
if (typeof v === 'number') return v;
var s = String(v == null ? '' : v).trim().replace(',', '.');
if (!s) return NaN;
if (/^\d+(\.\d+)?$/.test(s)) return Number(s);
var parts = s.split(':');
if (parts.length < 2 || parts.length > 3) return NaN;
var sec = 0;
for (var i = 0; i < parts.length; i++) {
var n = Number(parts[i]);
if (!isFinite(n) || n < 0) return NaN;
sec = sec * 60 + n;
}
return sec;
}
function parseMarkers(text) {
var raw = String(text || '').trim();
if (!raw) return [];
if (raw.charAt(0) === '[') {
try {
var arr = JSON.parse(raw);
if (Array.isArray(arr)) {
var outJ = [];
arr.forEach(function (m) {
if (!m || typeof m !== 'object') return;
var st = parseMarkerTime(m.start);
var en = parseMarkerTime(m.end);
if (!isFinite(st) || st < 0) return;
outJ.push({ start: st, end: (isFinite(en) && en > st) ? en : NaN, text: String(m.text || '').trim() });
});
return outJ;
}
} catch (e) {  }
}
var out = [];
raw.split(/\r?\n/).forEach(function (ln) {
ln = ln.trim();
if (!ln) return;
var m = ln.match(/^(\d{1,3}:\d{2}(?::\d{2})?(?:[.,]\d{1,3})?)(?:\s*[-–—>]+\s*(\d{1,3}:\d{2}(?::\d{2})?(?:[.,]\d{1,3})?))?\s*[-–—:|]?\s*(.*)$/);
if (!m) return;
var st = parseMarkerTime(m[1]);
var en = m[2] ? parseMarkerTime(m[2]) : NaN;
if (!isFinite(st) || st < 0) return;
out.push({ start: st, end: (isFinite(en) && en > st) ? en : NaN, text: String(m[3] || '').trim() });
});
return out;
}
function applyMarkerLayout() {
if (state.busy) return;
var markers = parseMarkers(ui.markerText ? ui.markerText.value : '');
if (!markers.length) {
if (ui.markerInfo) ui.markerInfo.textContent = 'مارکری پیدا نشد — هر خط مثل «00:05 متن» یا آرایه JSON بنویس';
setStatus('هیچ مارکر معتبری پیدا نشد — نمونه: 00:00 معرفی', 'warn');
return;
}
markers.sort(function (a, b) { return a.start - b.start; });
markers.forEach(function (mk, i) {
var d = NaN;
if (isFinite(mk.end) && mk.end > mk.start) d = mk.end - mk.start;
else if (i < markers.length - 1 && markers[i + 1].start > mk.start) d = markers[i + 1].start - mk.start;
mk.dur = (isFinite(d) && d > 0.05) ? d : 4.0;
});
var pool = state.clips.filter(function (a) {
return a && a.status === 'ready' && a.role !== 'bgm' &&
((a.kind || 'video') === 'image' || (a.kind || 'video') === 'video');
});
if (!pool.length) {
if (ui.markerInfo) ui.markerInfo.textContent = 'اول تصویر یا ویدیو اضافه کن';
setStatus('برای چیدمان خودکار اول تصویر یا ویدیو اضافه کن', 'warn');
return;
}
if (state.playing) pausePlayback();
pushHistory();
var segs = [], subs = [], t = 0;
markers.forEach(function (mk, i) {
var a = pool[i % pool.length];
var maxD = (a.kind || 'video') === 'image' ? 60 : Math.max(MIN_V, Number(a.duration) || 0);
var d = clamp(mk.dur, MIN_V, maxD);
segs.push({
uid: 's' + (++state.uidSeq),
clipUid: a.uid,
vIn: 0,
vOut: r2(d),
aIn: 0,
aOut: a.has_audio ? r2(d) : 0,
link: true,
muted: false,
vSpeed: 1,
aSpeed: 1
});
if (ui.markerSubs && ui.markerSubs.checked && mk.text) {
subs.push({ uid: newSubUid(), start: r3(t), end: r3(t + d), text: mk.text, text2: '', words: null });
}
t += d;
});
state.segs = segs;
state.selUid = segs[0] ? segs[0].uid : '';
state.selDubUid = '';
state.dubs.forEach(clampDubToTimeline);
if (ui.markerSubs && ui.markerSubs.checked && subs.length) {
state.subs = normSubCues(subs);
state.selSubUid = '';
}
state.activeSegUid = '';
state.playT = 0;
state.autoPps = true;
renderTimeline();
renderSubRows();
updateSubOverlay();
loadPreviewAt(0, false);
var msg = '📌 ' + markers.length + ' مارکر روی تایم‌لاین چیده شد (' + pool.length + ' تصویر/کلیپ' +
(subs.length ? ' · ' + subs.length + ' زیرنویس' : '') + ')';
if (ui.markerInfo) ui.markerInfo.textContent = msg;
setStatus(msg, 'ok');
}
function buildProjectPayload() {
var segs = [];
state.segs.forEach(function (s) {
var a = assetOf(s);
if (!a || !a.id) return;
segs.push({
clip: a.id, vIn: r2(s.vIn), vOut: r2(s.vOut), vSpeed: spOf(s.vSpeed), aSpeed: segASp(s),
aIn: r2(s.aIn), aOut: r2(s.aOut), link: !!s.link, muted: !!s.muted
});
});
var dubs = [];
state.dubs.forEach(function (d) {
var a = assetOf(d);
if (!a || !a.id) return;
dubs.push({
clip: a.id, tStart: r2(d.tStart), dIn: r2(d.dIn), dOut: r2(d.dOut), speed: spOf(d.dSpeed),
score: (typeof d.score === 'number') ? d.score : null, manual: !!d.manual, smart: !!d.smart,
hold: r3(Math.max(0, Number(d.hold) || 0))
});
});
var bgm = null;
if (state.bgm) {
var ba = bgmAsset();
if (ba && ba.status === 'ready' && ba.id) {
bgm = { clip: ba.id, volume: clamp(Number(state.bgm.volume), 0, 2), duck: !!state.bgm.duck, loop: !!state.bgm.loop };
}
}
var size = (ui.res && ui.res.value ? ui.res.value : '1080x1920').split('x');
return {
segments: segs,
dubs: dubs,
bgm: bgm || {},
subs: cloneSubs(state.subs),
sub_style: subStyleOut(),
settings: {
aspect: currentAspect(),
width: parseInt(size[0], 10) || 1080,
height: parseInt(size[1], 10) || 1920,
fps: parseInt(ui.fps ? ui.fps.value : 30, 10) || 30,
fit: ui.fit ? ui.fit.value : 'cover',
transition: state.transition || 'none',
transition_dur: Number(state.transitionDur) || 0.4,
burnSubs: !!state.burnSubs
}
};
}
function refreshProjectList(selectName) {
return fetch(API + '/projects').then(function (r) { return r.json(); }).then(function (j) {
if (!j || !j.ok) return;
var list = Array.isArray(j.projects) ? j.projects : [];
if (ui.projList) {
var cur = selectName != null ? selectName : ui.projList.value;
var html = '<option value="">— پروژه‌های ذخیره‌شده (' + list.length + ') —</option>';
list.forEach(function (p) {
html += '<option value="' + esc(p.name) + '">' + esc(p.name) + ' · ' + (p.seg_count || 0) +
' قطعه · ' + (p.sub_count || 0) + ' زیرنویس</option>';
});
ui.projList.innerHTML = html;
if (cur) {
var found = false;
for (var i = 0; i < ui.projList.options.length; i++) {
if (ui.projList.options[i].value === cur) { found = true; break; }
}
ui.projList.value = found ? cur : '';
}
}
if (ui.projInfo && !list.length) ui.projInfo.textContent = 'هنوز پروژه‌ای ذخیره نشده';
}).catch(function () {  });
}
function saveProject() {
if (state.busy) return;
var name = ui.projName ? String(ui.projName.value || '').trim() : '';
if (!name) {
setStatus('نام پروژه را وارد کن (مثلاً «تیزر محصول»)', 'warn');
if (ui.projName) { try { ui.projName.focus(); } catch (e) {  } }
return;
}
if (state.clips.some(function (c) { return c.status === 'uploading'; })) {
setStatus('صبر کن تا افزودن کلیپ‌ها تمام شود', 'warn');
return;
}
setStatus('در حال ذخیره پروژه «' + name + '»…', 'run');
fetch(API + '/projects/save', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ name: name, project: buildProjectPayload() })
}).then(function (r) {
return r.json().then(function (j) { return { ok: r.ok, status: r.status, data: j }; });
}).then(function (res) {
var j = res.data || {};
if (!res.ok || !j.ok) throw new Error(j.error || (typeof j.detail === 'string' ? j.detail : '') || ('HTTP ' + res.status));
if (ui.projName) ui.projName.value = j.name || name;
if (ui.projInfo) ui.projInfo.textContent = 'آخرین ذخیره: ' + (j.updated_at_str || '');
setStatus('💾 پروژه «' + (j.name || name) + '» ذخیره شد — ' + (j.clips || 0) + ' کلیپ' +
((j.missing && j.missing.length) ? ' · ' + j.missing.length + ' کلیپ در دسترس نبود' : ''), 'ok');
refreshProjectList(j.name || name);
}).catch(function (err) {
setStatus('خطا در ذخیره پروژه: ' + (err && err.message ? err.message : err), 'err');
});
}
function openProject() {
if (state.busy) return;
var name = (ui.projList && ui.projList.value)
? ui.projList.value
: (ui.projName ? String(ui.projName.value || '').trim() : '');
if (!name) {
setStatus('از فهرست یک پروژه انتخاب کن یا نام پروژه را بنویس', 'warn');
return;
}
setStatus('در حال بازکردن پروژه «' + name + '»…', 'run');
fetch(API + '/projects/' + encodeURIComponent(name))
.then(function (r) { return r.json().then(function (j) { return { ok: r.ok, status: r.status, data: j }; }); })
.then(function (res) {
var j = res.data || {};
if (!res.ok || !j.ok) throw new Error(j.error || (typeof j.detail === 'string' ? j.detail : '') || ('HTTP ' + res.status));
applyProject(j);
}).catch(function (err) {
setStatus('خطا در بازکردن پروژه: ' + (err && err.message ? err.message : err), 'err');
});
}
function applyProject(data) {
if (state.busy) return;
if (state.playing) pausePlayback();
clearPreview();
pushHistory();
state.clips = [];
state.segs = [];
state.dubs = [];
state.subs = [];
state.bgm = null;
state.selUid = '';
state.selDubUid = '';
state.selSubUid = '';
state.selPart = 'v';
state.activeSegUid = '';
var byId = {};
(Array.isArray(data.clips) ? data.clips : []).forEach(function (c) {
if (!c || !c.id) return;
var uid = 'u' + (++state.uidSeq);
var asset = {
uid: uid,
kind: c.kind || 'video',
role: '',
name: c.name || c.id,
url: API + '/media/' + encodeURIComponent(c.id),
thumb: c.thumb || '',
id: c.id,
duration: Number(c.duration) || 0,
width: Number(c.width) || 0,
height: Number(c.height) || 0,
fps: Number(c.fps) || 0,
has_audio: !!c.has_audio,
wave: Array.isArray(c.wave) ? c.wave : [],
env: Array.isArray(c.env) ? c.env : [],
size: Number(c.size) || 0,
status: 'ready',
progress: 100,
error: ''
};
byId[c.id] = asset;
state.clips.push(asset);
});
(Array.isArray(data.segments) ? data.segments : []).forEach(function (s) {
if (!s || !byId[s.clip]) return;
var a = byId[s.clip];
var vIn = Math.max(0, Number(s.vIn) || 0);
var vOut = Math.max(vIn + MIN_V, Number(s.vOut) || (Number(a.duration) || 4));
if ((a.kind || 'video') !== 'image' && Number(a.duration) > 0) vOut = Math.min(vOut, Number(a.duration));
state.segs.push({
uid: 's' + (++state.uidSeq),
clipUid: a.uid,
vIn: r2(vIn),
vOut: r2(vOut),
aIn: Math.max(0, Number(s.aIn) || 0),
aOut: Math.max(0, Number(s.aOut) || 0),
link: s.link !== false,
muted: !!s.muted,
vSpeed: spOf(s.vSpeed),
aSpeed: spOf(s.aSpeed)
});
});
(Array.isArray(data.dubs) ? data.dubs : []).forEach(function (d) {
if (!d || !byId[d.clip]) return;
var a = byId[d.clip];
state.dubs.push({
uid: 'd' + (++state.uidSeq),
clipUid: a.uid,
tStart: Math.max(0, Number(d.tStart) || 0),
dIn: Math.max(0, Number(d.dIn) || 0),
dOut: Math.max(Number(d.dIn) || 0, Number(d.dOut) || (Number(a.duration) || 0)),
dSpeed: spOf(d.speed),
score: (typeof d.score === 'number') ? d.score : null,
manual: !!d.manual,
smart: !!d.smart,
hold: Math.max(0, Number(d.hold) || 0)
});
});
state.subs = normSubCues(Array.isArray(data.subs) ? data.subs : []);
if (data.sub_style && typeof data.sub_style === 'object') {
var st = data.sub_style;
Object.keys(st).forEach(function (k) {
if (st[k] !== undefined && st[k] !== null) state.subStyle[k] = st[k];
});
state.subStyle.alignment = parseInt(state.subStyle.alignment, 10) || 2;
state.subStyle.halign = subHalignOf(state.subStyle.alignment);
renderPresets('');
}
var bgm = data.bgm && typeof data.bgm === 'object' ? data.bgm : null;
if (bgm && bgm.clip && byId[bgm.clip]) {
var ba = byId[bgm.clip];
ba.role = 'bgm';
state.bgm = {
clipUid: ba.uid,
volume: clamp(bgm.volume == null ? 0.22 : Number(bgm.volume), 0, 1),
duck: bgm.duck !== false,
loop: bgm.loop !== false
};
}
var cfg = data.settings && typeof data.settings === 'object' ? data.settings : {};
if (ui.aspect && cfg.aspect) ui.aspect.value = cfg.aspect;
if (ui.res && cfg.width && cfg.height) {
var rv = (parseInt(cfg.width, 10) || 0) + 'x' + (parseInt(cfg.height, 10) || 0);
for (var oi = 0; oi < ui.res.options.length; oi++) {
if (ui.res.options[oi].value === rv) { ui.res.value = rv; break; }
}
}
applyAspect();
if (ui.fps && cfg.fps) {
var fv = String(parseInt(cfg.fps, 10) || 30);
for (var fi = 0; fi < ui.fps.options.length; fi++) {
if (ui.fps.options[fi].value === fv) { ui.fps.value = fv; break; }
}
}
if (ui.fit) {
ui.fit.value = cfg.fit === 'contain' ? 'contain' : 'cover';
if (ui.phone) {
ui.phone.classList.toggle('fit-contain', ui.fit.value === 'contain');
ui.phone.classList.toggle('fit-cover', ui.fit.value !== 'contain');
}
}
state.transition = (cfg.transition && cfg.transition !== 'none') ? String(cfg.transition) : 'none';
var td = Number(cfg.transition_dur);
state.transitionDur = (isFinite(td) && td > 0) ? clamp(td, 0.1, 1.5) : 0.4;
if (typeof cfg.burnSubs === 'boolean') state.burnSubs = cfg.burnSubs;
state.selUid = state.segs[0] ? state.segs[0].uid : '';
state.playT = 0;
state.autoPps = true;
subStyleToInputs();
renderBgmUI();
renderTimeline();
renderSubRows();
updateSubOverlay();
if (state.segs.length) loadPreviewAt(0, false); else clearPreview();
if (ui.projName) ui.projName.value = data.name || '';
var missing = Array.isArray(data.missing) ? data.missing.length : 0;
var msg = '📂 پروژه «' + (data.name || '') + '» باز شد — ' + state.segs.length + ' قطعه · ' +
state.dubs.length + ' صداگذاری · ' + state.subs.length + ' زیرنویس' +
(state.bgm ? ' · موزیک پس‌زمینه' : '') +
(missing ? ' · ' + missing + ' کلیپ در دسترس نبود' : '');
if (ui.projInfo) ui.projInfo.textContent = data.updated_at_str ? ('آخرین ذخیره: ' + data.updated_at_str) : '';
setStatus(msg, missing ? 'warn' : 'ok');
}
function deleteProject() {
if (state.busy) return;
var name = (ui.projList && ui.projList.value) ? ui.projList.value : '';
if (!name) {
setStatus('برای حذف، اول یک پروژه را از فهرست انتخاب کن', 'warn');
return;
}
fetch(API + '/projects/' + encodeURIComponent(name), { method: 'DELETE' })
.then(function (r) { return r.json().then(function (j) { return { ok: r.ok, data: j }; }); })
.then(function (res) {
var j = res.data || {};
if (!res.ok || !j.ok) throw new Error(j.error || (typeof j.detail === 'string' ? j.detail : '') || 'delete failed');
setStatus('🗑 پروژه «' + name + '» حذف شد', 'ok');
refreshProjectList('');
}).catch(function (err) {
setStatus('خطا در حذف پروژه: ' + (err && err.message ? err.message : err), 'err');
});
}
function bindExtras() {
if (ui.projSave) ui.projSave.addEventListener('click', saveProject);
if (ui.projOpen) ui.projOpen.addEventListener('click', openProject);
if (ui.projDel) ui.projDel.addEventListener('click', deleteProject);
if (ui.projList) ui.projList.addEventListener('change', function () {
if (ui.projList.value && ui.projName) ui.projName.value = ui.projList.value;
});
if (ui.markerToggle && ui.markerBody) {
ui.markerToggle.addEventListener('click', function () {
ui.markerBody.hidden = !ui.markerBody.hidden;
ui.markerToggle.classList.toggle('is-on', !ui.markerBody.hidden);
});
}
if (ui.markerApply) ui.markerApply.addEventListener('click', applyMarkerLayout);
if (ui.bgmPick && ui.bgmFile) {
ui.bgmPick.addEventListener('click', function () { ui.bgmFile.click(); });
ui.bgmFile.addEventListener('change', function () {
var files = [].slice.call(ui.bgmFile.files || []);
ui.bgmFile.value = '';
if (files.length) addBgmFile(files[0]);
});
}
if (ui.bgmClear) ui.bgmClear.addEventListener('click', clearBgm);
if (ui.bgmVol) {
ui.bgmVol.addEventListener('input', function () {
var pct = clamp(Math.round(Number(ui.bgmVol.value) || 0), 0, 100);
if (ui.bgmVolVal) ui.bgmVolVal.textContent = pct + '٪';
if (state.bgm) state.bgm.volume = pct / 100;
});
}
if (ui.bgmDuck) ui.bgmDuck.addEventListener('change', function () {
if (state.bgm) state.bgm.duck = !!ui.bgmDuck.checked;
});
if (ui.bgmLoop) ui.bgmLoop.addEventListener('change', function () {
if (state.bgm) state.bgm.loop = !!ui.bgmLoop.checked;
});
if (ui.trans) ui.trans.addEventListener('change', function () {
state.transition = ui.trans.value || 'none';
var opt = ui.trans.options[ui.trans.selectedIndex];
setStatus(state.transition === 'none'
? 'ترنزیشن بین کلیپ‌ها خاموش شد'
: '✨ ترنزیشن بین کلیپ‌ها: ' + (opt ? opt.text : state.transition), '');
});
if (ui.transDur) {
ui.transDur.addEventListener('change', function () {
var v = Number(ui.transDur.value);
if (!isFinite(v)) v = 0.4;
v = clamp(v, 0.1, 1.5);
state.transitionDur = v;
ui.transDur.value = String(Math.round(v * 100) / 100);
});
}
}
function pauseAllMedia() {
if (state.playing) { pausePlayback(); return; }
var changed = false;
try {
if (ui.video && !ui.video.paused) { ui.video.pause(); changed = true; }
} catch (e) {  }
try {
if (ui.dubAudio && !ui.dubAudio.paused) { ui.dubAudio.pause(); changed = true; }
} catch (e) {  }
try {
if (ui.origAudio && !ui.origAudio.paused) { ui.origAudio.pause(); changed = true; }
} catch (e) {  }
if (changed) {
syncPlayBtn();
updatePlayheadUI();
}
}
function bindTabVisibility() {
if (!ui.panel) return;
function onInactive() {
if (!ui.panel.classList.contains('active')) pauseAllMedia();
}
if (typeof MutationObserver !== 'undefined') {
var obs = new MutationObserver(onInactive);
obs.observe(ui.panel, { attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
}
document.addEventListener('visibilitychange', function () {
if (document.hidden) pauseAllMedia();
});
onInactive();
}
function bindSplitters() {
function loadNum(key) {
try { var v = parseFloat(localStorage.getItem(key)); return isFinite(v) ? v : null; } catch (e) { return null; }
}
function saveNum(key, v) { try { localStorage.setItem(key, String(Math.round(v * 10) / 10)); } catch (e) {  } }
function dropKey(key) { try { localStorage.removeItem(key); } catch (e) {  } }
function wireCol(el, host, cssVar, key, min, max) {
if (!el || !host) return;
var saved = loadNum(key);
if (saved != null) host.style.setProperty(cssVar, clamp(saved, min, max).toFixed(1) + '%');
var dragging = false;
el.addEventListener('pointerdown', function (e) {
if (window.innerWidth < 1024) return;
e.preventDefault();
dragging = true;
try { el.setPointerCapture(e.pointerId); } catch (err) {  }
el.classList.add('is-dragging');
document.body.classList.add('hzv-col-resizing');
});
el.addEventListener('pointermove', function (e) {
if (!dragging) return;
var rect = host.getBoundingClientRect();
if (!rect.width) return;
var isRtl = document.documentElement.dir === 'rtl';
var rawPct = isRtl
? ((rect.right - e.clientX) / rect.width) * 100
: ((e.clientX - rect.left) / rect.width) * 100;
var pct = clamp(rawPct, min, max);
host.style.setProperty(cssVar, pct.toFixed(1) + '%');
saveNum(key, pct);
});
function end(e) {
if (!dragging) return;
dragging = false;
try { el.releasePointerCapture(e.pointerId); } catch (err) {  }
el.classList.remove('is-dragging');
document.body.classList.remove('hzv-col-resizing');
}
el.addEventListener('pointerup', end);
el.addEventListener('pointercancel', end);
el.addEventListener('dblclick', function () {
host.style.removeProperty(cssVar);
dropKey(key);
setStatus('اندازه پیش‌فرض بازگردانده شد', '');
});
}
if (ui.splitTop && ui.panel) {
wireCol(ui.splitTop, ui.panel.querySelector('.hzv-grid'), '--hzv-top-c1', 'hzv_split_top', 35, 80);
}
if (ui.splitSub && ui.splitSub.parentElement) {
wireCol(ui.splitSub, ui.splitSub.parentElement, '--hzv-sub-c1', 'hzv_split_sub', 30, 74);
}
if (ui.splitTl && ui.splitTl.parentElement) {
var tlPanel = ui.splitTl.parentElement;
var tlBody = ui.tlBody;
var savedH = loadNum('hzv_tl_h');
if (savedH != null) tlPanel.style.setProperty('--hzv-tl-h', clamp(savedH, 350, 800).toFixed(0) + 'px');
var draggingH = false, startY = 0, startH = 350;
ui.splitTl.addEventListener('pointerdown', function (e) {
if (window.innerWidth < 1024) return;
e.preventDefault();
draggingH = true;
startY = e.clientY;
startH = tlBody ? tlBody.getBoundingClientRect().height : 350;
try { ui.splitTl.setPointerCapture(e.pointerId); } catch (err) {  }
ui.splitTl.classList.add('is-dragging');
document.body.classList.add('hzv-row-resizing');
});
ui.splitTl.addEventListener('pointermove', function (e) {
if (!draggingH) return;
var h = clamp(startH + (startY - e.clientY), 350, 800);
tlPanel.style.setProperty('--hzv-tl-h', h.toFixed(0) + 'px');
try { localStorage.setItem('hzv_tl_h', String(Math.round(h))); } catch (err2) {  }
});
function endH(e) {
if (!draggingH) return;
draggingH = false;
try { ui.splitTl.releasePointerCapture(e.pointerId); } catch (err) {  }
ui.splitTl.classList.remove('is-dragging');
document.body.classList.remove('hzv-row-resizing');
}
ui.splitTl.addEventListener('pointerup', endH);
ui.splitTl.addEventListener('pointercancel', endH);
ui.splitTl.addEventListener('dblclick', function () {
tlPanel.style.removeProperty('--hzv-tl-h');
try { localStorage.removeItem('hzv_tl_h'); } catch (e2) {  }
setStatus('ارتفاع پیش‌فرض تایم‌لاین بازگردانده شد', '');
});
}
}
function bindAll(panel) {
bindFileDrop(panel);
bindTimeline();
bindPreview();
bindSpeed();
bindSub(panel);
bindExtras();
bindTabVisibility();
bindSideTabs(panel);
bindSplitters();
if (ui.mediaBin) ui.mediaBin.addEventListener('click', handleMediaBinClick);
if (ui.pick && ui.file) {
ui.pick.addEventListener('click', function () { ui.file.click(); });
ui.file.addEventListener('change', function () {
var files = [].slice.call(ui.file.files || []);
ui.file.value = '';
if (files.length) addFiles(files);
});
}
if (ui.expVideo) ui.expVideo.addEventListener('click', function () { startExport('video'); });
if (ui.expAudio) ui.expAudio.addEventListener('click', function () { startExport('audio'); });
if (ui.cancel) ui.cancel.addEventListener('click', cancelExport);
if (ui.aspect) ui.aspect.addEventListener('change', applyAspect);
if (ui.res) ui.res.addEventListener('change', syncAspectFromRes);
if (ui.fit) {
ui.fit.addEventListener('change', function () {
if (!ui.phone) return;
ui.phone.classList.toggle('fit-contain', ui.fit.value === 'contain');
ui.phone.classList.toggle('fit-cover', ui.fit.value !== 'contain');
});
}
setStatus('آماده', '');
}
function boot() {
if (buildUI()) {
var tabBtn = document.getElementById('hzvideo-tab-btn');
if (tabBtn) {
tabBtn.addEventListener('click', function () {
refreshHealth();
refreshProjectList(null);
if (state.segs.length) renderTimeline();
});
}
return;
}
var tries = 0;
var timer = setInterval(function () {
tries++;
if (buildUI() || tries > 40) {
clearInterval(timer);
if (tries <= 40) {
var btn = document.getElementById('hzvideo-tab-btn');
if (btn) {
btn.addEventListener('click', function () {
refreshHealth();
refreshProjectList(null);
if (state.segs.length) renderTimeline();
});
}
}
}
}, 250);
}
if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', boot);
} else {
boot();
}
})();
