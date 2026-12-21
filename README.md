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
