# H.Z. AI Studio

**H.Z. AI Studio** is an all-in-one, lightweight AI video, image, audio, and subtitle production studio combining cloud workflows with offline local AI tools and a native 4-layer video editor.

> **Version:** `v3.2.1` · **License:** [Apache License 2.0](./LICENSE) · **Author:** Hamed Zandieh

---

## ✨ Features

* **Bilingual Interface (EN / FA):** Defaults to **English (LTR)** on first launch with an instant `EN | FA` toggle in the topbar. Switching to **Persian (RTL)** persists automatically across restarts.
* **100% Offline Typography:** Bundled local **Inter** (`Inter-Variable.woff2`) and **Vazirmatn** (`Vazirmatn-Variable.woff2`)—no external CDN or remote font dependencies.
* **5 Integrated Workspaces:**
  1. **Cloud Render:** Access video and image workflows with dynamic forms and LoRA management.
  2. **Prompt Engineering (PromptForge):** Multi-stage prompt creation and refinement pipeline.
  3. **Smart Analyzer:** Image/video interpretation, OCR, transcription, and translation tools.
  4. **Offline AI Tools:** Local upscaling (Real-ESRGAN / Real-CUGAN), frame interpolation (RIFE), Whisper auto-subtitles with Silero VAD, and local Persian TTS.
  5. **Native 4-Layer Video Editor:** Multi-aspect editing (`16:9`, `9:16`, `1:1`), CapCut-style subtitle presets, bilingual subtitles, BGM auto-ducking, transitions, and safe-zone guides.
* **Customizable Themes:** 3 distinct skins (`Original`, `S1 Code`, `S2 Liquid Glass`) across **Dark** and **Light** modes with 4 accent colors.
* **Auto-Updater:** Built-in updater fetches directly from this public releases repository.

---

## 📦 Downloads

Download the latest release package from the [Releases](https://github.com/hiuuu/HZ-AI-Studio-Releases/releases) page:

* **`HZ_AI_Studio_v3.2.1.zip`** — **Windows** (optimized, minified release build + desktop shortcut builder)
* **`HZ_AI_Studio_v3.2.1_mac_linux.zip`** — **macOS & Linux** (includes `run_studio.command` and `run_studio.sh` with automatic `.venv` setup)

---

## 🚀 Quick Start

### Windows
1. Extract `HZ_AI_Studio_v3.2.1.zip` to a folder of your choice (e.g., `D:\HZ_AI_Studio`).
2. Run **`run_studio.bat`** to launch the studio on `http://127.0.0.1:8742`.
3. *(Optional)* Run `scripts\build_shortcut.ps1` to create a Desktop shortcut with the studio icon.

### macOS & Linux
1. Extract `HZ_AI_Studio_v3.2.1_mac_linux.zip`.
2. Grant execute permissions:
   ```bash
   chmod +x run_studio.sh run_studio.command
   ```
3. Run **`run_studio.command`** (macOS) or **`./run_studio.sh`** (Linux). The launcher creates a local `.venv` and installs dependencies automatically.
4. *(Recommended)* Install FFmpeg via `brew install ffmpeg` (macOS) or `sudo apt install ffmpeg` (Linux).

---

## 💛 Support / Donate

If you find **H.Z. AI Studio** useful and would like to support its continued development, you can contribute via USDT on either network below:

| Network | Address |
| :--- | :--- |
| **TRON / USDT (TRC-20)** | `TF5KYwqDXHGTa7QKPxAS5xtfVjX3dMwQwz` |
| **ETH / USDT (ERC-20)** | `0x2C88B04f6457B06e01B6Ce8150Ad79b784c9DC08` |

> ⚠️ Please double-check that your transfer network (**TRC-20** or **ERC-20**) matches the selected wallet address before sending.

---

## 🇮🇷 معرفی نرم‌افزار (فارسی)

**H.Z. AI Studio** یک استودیوی یکپارچه و سبک برای تولید ویدیو، تصویر، صداگذاری و زیرنویس هوش مصنوعی است که موتور رندر ابری را در کنار ابزارهای رایگان آفلاین و ادیتور ویدیوی ۴لایه در یک رابط واحد ارائه می‌دهد.

### امکانات کلیدی
* **رابط دوزبانه (EN / FA):** اجرای اول روی **انگلیسی (LTR)** و امکان تغییر به **فارسی (RTL)** از نوار بالا با ذخیره دائمی.
* **فونت‌های کاملاً آفلاین:** مجهز به فونت‌های محلی **Inter** (انگلیسی) و **Vazirmatn** (فارسی) بدون هیچ وابستگی به اینترنت یا CDN.
* **۵ بخش اصلی:** موتور رندر ابری، مهندسی پرامپت هوشمند، تحلیل‌گر هوشمند، ابزارهای آفلاین (Real-ESRGAN، Real-CUGAN، RIFE، Whisper با فیلتر عصبی Silero VAD و دوبله فارسی) و ادیتور ویدیوی بومی ۴لایه.
* **پوسته و ظاهر قابل شخصی‌سازی:** ۳ پوسته مختلف در حالت‌های تاریک و روشن با ۴ رنگ تاکیدی.
* **حمایت مالی:** در صورت تمایل به حمایت از توسعه ادامه پروژه، می‌توانید از طریق آدرس‌های **TRC-20** یا **ERC-20** در جدول بالا اقدام کنید. (لطفاً پیش از ارسال، مطابقت شبکه را دقیقاً بررسی کنید.)

---

## 📄 License & Contact

* **Author:** Hamed Zandieh
* **Email:** [hamed.zandieh@gmail.com](mailto:hamed.zandieh@gmail.com)
* **License:** [Apache License 2.0](./LICENSE) — Copyright © 2025–2026 Hamed Zandieh
