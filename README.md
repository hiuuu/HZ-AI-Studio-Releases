<div align="center">

# 🎬 H.Z. AI Studio

**All-in-One AI Video, Image, Audio & Subtitle Production Studio**  
*Cloud Workflows · 6 Free Offline AI Tools · Native 4-Layer Video Editor · 100% Offline Typography*

<p>
  <a href="https://github.com/hiuuu/HZ-AI-Studio-Releases/releases/latest">
    <img src="https://img.shields.io/github/v/release/hiuuu/HZ-AI-Studio-Releases?label=Release&color=0ea5e9&style=for-the-badge" alt="Latest Release" />
  </a>
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/License-Apache_2.0-10b981?style=for-the-badge" alt="Apache 2.0 License" />
  </a>
  <img src="https://img.shields.io/badge/Platform-Windows_%7C_macOS_%7C_Linux-6366f1?style=for-the-badge" alt="Platforms" />
  <img src="https://img.shields.io/badge/UI-EN_%7C_FA_(RTL)-f59e0b?style=for-the-badge" alt="Bilingual UI" />
</p>

<p>
  <a href="https://github.com/hiuuu/HZ-AI-Studio-Releases/releases/latest"><b>⬇️ Download v3.2.5</b></a>
  &nbsp;·&nbsp;
  <a href="https://hiuuu.github.io"><b>🌐 Website</b></a>
  &nbsp;·&nbsp;
  <a href="https://hiuuu.github.io/pay"><b>💳 Buy Cloud Credits (USDT)</b></a>
  &nbsp;·&nbsp;
  <a href="#-معرفی-نرم‌افزار-فارسی"><b>🇮🇷 راهنمای فارسی</b></a>
</p>

</div>

---

## ✨ Why H.Z. AI Studio?

**H.Z. AI Studio** brings your entire AI media production pipeline into one fast, lightweight local desktop web app (`127.0.0.1:8742`)—zero external CDN dependencies, zero bloated Electron overhead, and **free Guest / Offline-First mode** out of the box.

| Workspace | What It Does | Free / Guest |
| :--- | :--- | :---: |
| **⚡ Cloud Render** | Dynamic forms for video & image workflows, built-in **LoRA Library** (trigger auto-inject & `0–2.0` sliders), interactive **Inpaint Brush & Outpaint Canvas**, and real-time credit tracking. | Credits |
| **✨ Prompt Engineering (`PromptForge`)** | Multi-stage AI prompt director for **19 image, video & audio models** with smart clarifying questions, Critic refinement, and **Gemini Free Tier / Ollama / OpenAI** support. | ✅ Free |
| **🔎 Smart Analyzer** | **10 multimodal tools** (Image/Video/Audio analysis, Reverse Prompting, Multilingual OCR, Verbatim Transcription, Translation, Code Assistant) with dual-engine routing. | ✅ Free |
| **🧰 6 Free Offline AI Tools** | **100% local & zero credits:** Upscaling (`Real-ESRGAN` / `Real-CUGAN`), Frame Interpolation & Slow-Mo (`RIFE Vulkan` + `FFmpeg`), Frame/Clip Extractor, Multilingual TTS (`Chatterbox` — Custom Persian + 23 languages), Auto-Subtitles (`Whisper.cpp` + `Silero VAD`), and Metadata/C2PA Cleaner. | ✅ Free |
| **🎬 Native 4-Layer Video Editor** | Timeline editor (`Video/Image`, `Original Audio`, `Dubbing`, `Subtitles`) supporting `16:9`, `9:16`, and `1:1`, **8 CapCut-style subtitle presets**, bilingual subtitles, **Windows/macOS/Linux system fonts**, **BGM Auto-Ducking**, `xfade` transitions, text-marker layout, Safe-Zone overlays, and project Save/Load. | ✅ Free |

### 🎨 Built for Speed, Comfort & Security
- **Bilingual UI (`EN | FA`):** Launches in **English (LTR)** by default; switching to **Persian (RTL)** persists across restarts with live UI and error-card translation.
- **100% Offline Typography:** Bundled local **Inter** (`Inter-Variable.woff2`) and **Vazirmatn** (`Vazirmatn-Variable.woff2`)—no remote font or CDN requests.
- **3 Skins × Dark/Light × 4 Accents:** Switch instantly between **Original**, **S1 Code**, and **S2 Liquid Glass** (`Alt + Shift + S`).
- **One-Click Auto-Updater:** Fetches only changed files directly from this public repository with automatic cache-busting refresh—leaving your `.env`, projects, and local models untouched.

---

## 📦 Downloads & Quick Start

Download the latest release (`v3.2.5`) from the [**Releases Page**](https://github.com/hiuuu/HZ-AI-Studio-Releases/releases/latest):

| Platform | Package | Launcher |
| :--- | :--- | :--- |
| **Windows (64-bit)** | `HZ_AI_Studio_v3.2.5.zip` | `run_studio.bat` |
| **macOS** | `HZ_AI_Studio_v3.2.5_mac_linux.zip` | `run_studio.command` |
| **Linux** | `HZ_AI_Studio_v3.2.5_mac_linux.zip` | `./run_studio.sh` |

<details open>
<summary><b>🪟 Windows Setup</b></summary>

1. Extract `HZ_AI_Studio_v3.2.5.zip` to a clean folder (e.g., `E:\HZ_AI_Studio`).
2. Double-click **`run_studio.bat`** — the studio opens automatically at `http://127.0.0.1:8742`.
3. Start using all 4 free workspaces immediately in **Guest Mode**, or enter your Cloud Render access token from [hiuuu.github.io/pay](https://hiuuu.github.io/pay).

</details>

<details>
<summary><b>🍎 macOS & 🐧 Linux Setup</b></summary>

1. Extract `HZ_AI_Studio_v3.2.5_mac_linux.zip`.
2. Make the launchers executable:
   ```bash
   chmod +x run_studio.sh run_studio.command
   ```
3. Run **`run_studio.command`** (macOS) or **`./run_studio.sh`** (Linux). The launcher automatically sets up a local `.venv` and installs dependencies.
4. *(Recommended)* Install FFmpeg via `brew install ffmpeg` (macOS) or `sudo apt install ffmpeg` (Linux).

</details>

---

## 💛 Support / Donate

If **H.Z. AI Studio** saves you time and you would like to support its continued development, you can contribute via USDT on either network below:

| Network | Wallet Address |
| :--- | :--- |
| **TRON / USDT (TRC-20)** | `TF5KYwqDXHGTa7QKPxAS5xtfVjX3dMwQwz` |
| **ETH / USDT (ERC-20)** | `0x2C88B04f6457B06e01B6Ce8150Ad79b784c9DC08` |

> ⚠️ Please double-check that your transfer network (**TRC-20** or **ERC-20**) matches the selected address before sending.

---

<div dir="rtl">

## 🇮🇷 معرفی نرم‌افزار (فارسی)

**H.Z. AI Studio** یک استودیوی یکپارچه، سریع و سبک برای تولید ویدیو، تصویر، صداگذاری و زیرنویس هوش مصنوعی است که موتور رندر ابری را در کنار **۶ ابزار کاملاً رایگان آفلاین** و یک **ادیتور ویدیوی بومی ۴لایه** در یک محیط واحد ارائه می‌دهد.

### امکانات کلیدی
- **حالت مهمان (Guest / رایگان):** بدون نیاز به توکن یا اشتراک می‌توانید فوراً از ۴ بخش رایگان (مهندسی پرامپت، تحلیل‌گر هوشمند، ۶ ابزار آفلاین و ادیتور ویدیو) استفاده کنید.
- **رابط کاربری دوزبانه (`EN | FA`):** اجرای اول روی **انگلیسی (LTR)** است و با تغییر به **فارسی (RTL)** تنظیمات شما همراه با پیام‌ها و هشدارهای دوزبانه ذخیره می‌ماند.
- **فونت‌های ۱۰۰٪ آفلاین + فونت‌های سیستم:** مجهز به فونت‌های محلی **Inter** و **Vazirmatn** (بدون CDN) به همراه پشتیبانی از تمام فونت‌های نصب‌شده ویندوز، مک و لینوکس در استودیوی زیرنویس.
- **۵ فضای کاری یکپارچه:** موتور رندر ابری (با کتابخانه LoRA و اینپینت)، PromptForge (برای ۱۹ مدل)، تحلیل‌گر هوشمند (۱۰ ابزار)، ۶ ابزار آفلاین رایگان (Real-ESRGAN، Real-CUGAN، RIFE، دوبله فارسی Chatterbox، زیرنویس خودکار Whisper + Silero VAD و پاک‌ساز متادیتا) و ادیتور ویدیوی ۴لایه با ۸ پریست سبک CapCut و داکینگ خودکار موزیک.
- **آپدیتر خودکار با یک کلیک:** دریافت سریع تغییرات مستقیم از همین مخزن با رفرش خودکار ضدکش، بدون دست زدن به پروژه‌ها و تنظیمات شما.
- **حمایت مالی:** در صورت تمایل به حمایت از توسعه پروژه، می‌توانید از طریق آدرس‌های **TRC-20** یا **ERC-20** در جدول بالا اقدام کنید. (لطفاً پیش از ارسال از مطابقت شبکه مطمئن شوید.)

</div>

---

## 📄 License & Contact

- **Author:** Hamed Zandieh
- **Email:** [hamed.zandieh@gmail.com](mailto:hamed.zandieh@gmail.com)
- **Website & Credits:** [hiuuu.github.io](https://hiuuu.github.io) · [hiuuu.github.io/pay](https://hiuuu.github.io/pay)
- **License:** [Apache License 2.0](./LICENSE) — Copyright © 2025–2026 Hamed Zandieh
