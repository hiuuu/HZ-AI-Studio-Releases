<div align="center">

# 🎬 H.Z. AI Studio

**All-in-One AI Video, Image, Audio & Subtitle Production Studio**  
*Cloud Workflows · 6 Free Offline AI Tools · Native 4-Layer Video Editor · 100% Offline Typography*

<p>
  <a href="https://github.com/hiuuu/HZ-AI-Studio-Releases/releases">
    <img src="https://img.shields.io/github/v/release/hiuuu/HZ-AI-Studio-Releases?label=Release&color=0ea5e9&style=for-the-badge" alt="Latest Release" />
  </a>
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/License-Apache_2.0-10b981?style=for-the-badge" alt="Apache 2.0 License" />
  </a>
  <img src="https://img.shields.io/badge/Platform-Windows_%7C_macOS_%7C_Linux-6366f1?style=for-the-badge" alt="Platforms" />
  <img src="https://img.shields.io/badge/UI-EN_%7C_FA_(RTL)-f59e0b?style=for-the-badge" alt="Bilingual UI" />
</p>

<p>
  <a href="https://github.com/hiuuu/HZ-AI-Studio-Releases/releases/latest"><b>⬇️ Download Latest</b></a>
  &nbsp;·&nbsp;
  <a href="https://hiuuu.github.io"><b>🌐 Website</b></a>
  &nbsp;·&nbsp;
  <a href="https://hiuuu.github.io/pay"><b>💳 Buy Cloud Credits (USDT)</b></a>
  &nbsp;·&nbsp;
  <a href="#-نسخه-فارسی-persian"><b>🇮🇷 راهنمای فارسی</b></a>
</p>

</div>

---

## ✨ Why H.Z. AI Studio?

**H.Z. AI Studio** brings your entire AI media production pipeline into one fast, lightweight local desktop web app (`127.0.0.1:8742`)—no browser tabs jungle, no remote CDN dependencies, and no bloated Electron runtime.

| Workspace | What It Does |
| :--- | :--- |
| **⚡ Cloud Render** | Dynamic forms for video & image workflows, built-in **LoRA Library** (with trigger auto-inject & `0–2.0` sliders), interactive **Inpaint Brush & Outpaint Canvas**, and real-time credit balance. |
| **✨ Prompt Engineering (`PromptForge`)** | Multi-stage AI prompt director for **19 image, video & audio models** with smart clarifying questions, Critic refinement, and **Gemini Free Tier / Ollama / OpenAI** support. |
| **🔎 Smart Analyzer** | **10 multimodal tools** (Image/Video/Audio analysis, Reverse Prompting, Multilingual OCR, Verbatim Transcription, Translation, Code Assistant) with dual-engine routing. |
| **🧰 6 Free Offline AI Tools** | **100% local & zero credits:** Upscaling (`Real-ESRGAN` / `Real-CUGAN`), Frame Interpolation & Slow-Mo (`RIFE Vulkan` + `FFmpeg`), Frame/Clip Extractor, Multilingual TTS (`Chatterbox` — Custom Persian + 23 languages, CPU-safe), Auto-Subtitles (`Whisper.cpp` + `Silero VAD`), and Metadata/C2PA Cleaner. |
| **🎬 Native 4-Layer Video Editor** | Timeline editor (`Video/Image`, `Original Audio`, `Dubbing`, `Subtitles`) supporting `16:9`, `9:16`, and `1:1`, **8 CapCut-style subtitle presets**, bilingual subtitles, **BGM Auto-Ducking**, `xfade` transitions, text-marker auto-layout, Safe-Zone overlays, and full project Save/Load. |

### 🎨 Built for Comfort & Privacy
- **Bilingual UI (`EN | FA`):** Launches in **English (LTR)** by default; switching to **Persian (RTL)** persists automatically across restarts.
- **100% Offline Fonts:** Bundled local **Inter** (`Inter-Variable.woff2`) and **Vazirmatn** (`Vazirmatn-Variable.woff2`)—zero external font or CDN requests.
- **3 Skins × Dark/Light × 4 Accents:** Switch instantly between **Original**, **S1 Code**, and **S2 Liquid Glass** (`Alt + Shift + S`).
- **One-Click Auto-Updater:** Checks this public releases repository automatically while keeping your projects, models, and settings untouched.

---

## 📦 Downloads & Quick Start

Download the latest archive from the [**Releases Page**](https://github.com/hiuuu/HZ-AI-Studio-Releases/releases/latest):

| Platform | Package | Launcher |
| :--- | :--- | :--- |
| **Windows (64-bit)** | `HZ_AI_Studio_v3.2.1.zip` | `run_studio.bat` |
| **macOS** | `HZ_AI_Studio_v3.2.1_mac_linux.zip` | `run_studio.command` |
| **Linux** | `HZ_AI_Studio_v3.2.1_mac_linux.zip` | `./run_studio.sh` |

<details open>
<summary><b>🪟 Windows Setup</b></summary>

1. Extract `HZ_AI_Studio_v3.2.1.zip` to a clean path (e.g., `D:\HZ_AI_Studio`).
2. Double-click **`run_studio.bat`** — the studio opens automatically at `http://127.0.0.1:8742`.
3. *(Optional)* Run `scripts\build_shortcut.ps1` to create a Desktop shortcut with the studio icon.

</details>

<details>
<summary><b>🍎 macOS & 🐧 Linux Setup</b></summary>

1. Extract `HZ_AI_Studio_v3.2.1_mac_linux.zip`.
2. Make the launchers executable:
   ```bash
   chmod +x run_studio.sh run_studio.command
   ```
3. Run **`run_studio.command`** (macOS) or **`./run_studio.sh`** (Linux). The launcher automatically sets up a local `.venv` and installs dependencies.
4. *(Recommended)* Install FFmpeg via `brew install ffmpeg` (macOS) or `sudo apt install ffmpeg` (Linux).

</details>

---

## 💳 Cloud Render Credits (Instant Crypto Top-Up)

All **Offline AI Tools**, **PromptForge** (with your own Gemini Free Tier / Ollama key), **Smart Analyzer**, and the **4-Layer Video Editor** are **free to use**.  
For GPU-intensive **Cloud Render** workflows, you can top up your account instantly—with **0% gateway fee** and automatic on-chain verification—via the [**H.Z. AI Studio Credit Portal**](https://hiuuu.github.io/pay) (or click **🛒 Buy Credits** right inside the app to auto-fill your User ID):

| Package | Credits | Price (USDT) | Best For |
| :--- | :---: | :---: | :--- |
| **Test** (`pack_1k`) | `1,000` | **5 USDT** | First-time testing |
| **Basic** (`pack_2_5k`) | `2,500` | **10 USDT** | Light creators |
| **⭐ Standard** (`pack_5k`) | `5,000` | **18 USDT** | Regular production *(Most Popular)* |
| **Pro** (`pack_15k`) | `15,000` | **45 USDT** | Heavy & studio workflows |

> [!TIP]
> Supported networks: **USDT (TRC-20)** and **USDT (ERC-20)**. Credits are added automatically to your account balance immediately after blockchain confirmation.

---

## 💛 Support & Donate

If **H.Z. AI Studio** saves you time and helps your creative workflow, you can support ongoing development via USDT:

| Network | Wallet Address |
| :--- | :--- |
| **TRON / USDT (`TRC-20`)** | `TF5KYwqDXHGTa7QKPxAS5xtfVjX3dMwQwz` |
| **ETH / USDT (`ERC-20`)** | `0x2C88B04f6457B06e01B6Ce8150Ad79b784c9DC08` |

> [!IMPORTANT]
> Always double-check that the selected network (**TRC-20** or **ERC-20**) matches the destination wallet address before sending.

---

<div dir="rtl">

## 🇮🇷 نسخه فارسی (Persian)

**H.Z. AI Studio** یک استودیوی یکپارچه، سبک و دوزبانه برای تولید ویدیو، تصویر، صداگذاری و زیرنویس هوش مصنوعی است که موتور رندر ابری را در کنار **۶ ابزار کاملاً رایگان آفلاین** و **ادیتور ویدیوی ۴لایه بومی** در یک محیط واحد و بدون نیاز به نصب‌های پیچیده ارائه می‌دهد.

### ✨ امکانات کلیدی
- **⚡ موتور رندر ابری:** اجرای ورک‌فلوهای ویدیو و تصویر با فرم داینامیک، کتابخانه **LoRA** با تزریق خودکار Trigger Word، بوم تعاملی **اینپینت و اوت‌پینت** و نمایش لحظه‌ای موجودی کردیت.
- **✨ مهندسی پرامپت (PromptForge):** کارگردان هوشمند پرامپت برای **۱۹ مدل تصویر، ویدیو و صدا** با سوالات تکمیلی هوشمند و پشتیبانی از **Gemini Free Tier / Ollama / OpenAI**.
- **🔎 تحلیل‌گر هوشمند:** **۱۰ ابزار چندوجهی** (تفسیر و مهندسی معکوس تصویر/ویدیو/صدا، OCR چندزبانه، تبدیل صدا به متن، ترجمه و دستیار کدنویسی).
- **🧰 ۶ ابزار رایگان آفلاین (بدون مصرف کردیت):** آپ‌اسکیل (`Real-ESRGAN` و `Real-CUGAN`)، افزایش فریم‌ریت و اسلوموشن (`RIFE` + `FFmpeg`)، برش ویدیو و استخراج فریم، استودیو دوبله و صداگذاری (`Chatterbox` — فارسی اختصاصی + ۲۳ زبان روی CPU)، زیرنویس خودکار (`Whisper` + `Silero VAD`) و پاک‌ساز متادیتا/واترمارک.
- **🎬 ادیتور ویدیوی ۴لایه بومی:** خروجی `16:9`، `9:16` و `1:1`، **۸ پریست زیرنویس سبک CapCut**، زیرنویس دوزبانه، **داکینگ خودکار موزیک روی گفتار**، ترنزیشن بین کلیپ‌ها، چیدمان خودکار با مارکر متنی، راهنمای Safe-Zone و ذخیره/بازکردن پروژه.
- **🎨 ظاهر حرفه‌ای و ۱۰۰٪ آفلاین:** سوییچ آنی بین انگلیسی و فارسی (`EN | FA`) با فونت‌های آفلاین **Vazirmatn** و **Inter**، سه پوسته (**اصلی / S1 Code / S2 Liquid Glass**) در حالت روشن و تاریک و آپدیتر خودکار تک‌کلیکی.

### 🚀 شروع سریع (ویندوز)
1. آخرین نسخه را از صفحه [**Releases**](https://github.com/hiuuu/HZ-AI-Studio-Releases/releases/latest) دانلود کنید (`HZ_AI_Studio_v3.2.1.zip`).
2. فایل فشرده را در یک پوشه (مثلاً `D:\HZ_AI_Studio`) استخراج کنید.
3. روی **`run_studio.bat`** دبل‌کلیک کنید تا استودیو روی آدرس `http://127.0.0.1:8742` باز شود.

### 💳 شارژ خودکار کردیت ابری (رمزارز USDT)
تمام ابزارهای آفلاین، مهندسی پرامپت، تحلیل‌گر و ادیتور ویدیو **رایگان** هستند. برای استفاده از موتور رندر ابری می‌توانید هر زمان از طریق دکمه **«🛒 خرید کردیت»** داخل نرم‌افزار یا مستقیماً از صفحه [**شارژ خودکار کردیت**](https://hiuuu.github.io/pay) با **تتر (TRC-20 یا ERC-20)** و بدون کارمزد درگاه، اکانت خود را به‌صورت آنی شارژ کنید:

| پکیج | کردیت | قیمت (تتر) |
| :--- | :---: | :---: |
| **تست (Test)** | `1,000` | **5 USDT** |
| **اقتصادی (Basic)** | `2,500` | **10 USDT** |
| **⭐ استاندارد (محبوب)** | `5,000` | **18 USDT** |
| **حرفه‌ای (Pro)** | `15,000` | **45 USDT** |

### 📬 ارتباط و لایسنس
- **توسعه‌دهنده:** Hamed Zandieh ([hamed.zandieh@gmail.com](mailto:hamed.zandieh@gmail.com))
- **وب‌سایت:** [hiuuu.github.io](https://hiuuu.github.io)
- **لایسنس:** منتشرشده تحت [Apache License 2.0](./LICENSE)

</div>

---

<div align="center">
  <sub>© 2025–2026 Hamed Zandieh · Licensed under <a href="./LICENSE">Apache License 2.0</a></sub>
</div>
