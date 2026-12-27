(function () {
"use strict";
var SPECS_URL = "/api/analyzer/specs";
var GOOGLE = "google";
var CLOUD = "cloud";
var MAX_GOOGLE_MB = 18;
var state = {
specs: null,
tools: [],
groups: {},
tool: null,
engine: GOOGLE,
search: false,
thinking: false,
media: {},
previewUrls: {},
busy: false,
lastText: "",
lastSources: [],
abort: null,
built: false,
loadError: "",
elapsedTimer: null,
runStartedAt: 0,
stopRequested: false,
pollTimer: null
};
var els = {};
function $(id) { return document.getElementById(id); }
function esc(s) {
return String(s == null ? "" : s)
.replace(/&/g, "&amp;")
.replace(/</g, "&lt;")
.replace(/>/g, "&gt;")
.replace(/"/g, "&quot;")
.replace(/'/g, "&#39;");
}
function fmtBytes(n) {
if (!n && n !== 0) return "";
if (n < 1024) return n + " B";
if (n < 1024 * 1024) return (n / 1024).toFixed(0) + " KB";
return (n / (1024 * 1024)).toFixed(1) + " MB";
}
function _L(en, fa) { return (window.L ? window.L(en, fa) : en); }
function _TS(s) { return (window.tSpecText ? window.tSpecText(s) : s); }
function _azTitle(obj, fb) {
return _L(
(obj && obj.title_en) || _TS((obj && (obj.title || obj.title_fa)) || fb || ""),
(obj && (obj.title_fa || obj.title)) || fb || ""
);
}
function _azSummary(obj) {
if (!obj) return "";
return _L(obj.summary_en || "", obj.summary_fa || obj.summary_en || "");
}
function _azPh(obj) {
return _L(
(obj && obj.placeholder_en) || _TS((obj && obj.placeholder_fa) || ""),
(obj && obj.placeholder_fa) || ""
);
}
function mediaKindLabel(kind) {
if (kind === "image") return _L("Image", "تصویر");
if (kind === "video") return _L("Video", "ویدیو");
if (kind === "audio") return _L("Audio", "صدا");
return kind;
}
function inputPillLabel(kind) {
if (kind === "image") return "IMG";
if (kind === "video") return "VID";
if (kind === "audio") return "AUD";
if (kind === "text") return "TXT";
return String(kind || "").toUpperCase();
}
function mimeOf(kind, file) {
if (file && file.type) return file.type;
if (kind === "image") return "image/png";
if (kind === "video") return "video/mp4";
return "audio/mpeg";
}
function revokePreview(kind) {
if (state.previewUrls[kind]) {
try { URL.revokeObjectURL(state.previewUrls[kind]); } catch (e) {  }
delete state.previewUrls[kind];
}
}
function revokeAllPreviews() {
Object.keys(state.previewUrls).forEach(revokePreview);
}
function ensureStyles() {
if ($("az_style")) return;
var css = [
"#tab_analyzer { direction: inherit; }",
".az-shell { display: grid; grid-template-columns: 268px minmax(0, 1fr); gap: 14px; align-items: start; }",
".az-sidebar { background: var(--hz-card); border: 1px solid var(--hz-border); border-radius: 12px; padding: 12px; position: sticky; top: 68px; max-height: calc(100vh - 130px); display: flex; flex-direction: column; box-shadow: var(--hz-shadow); }",
".az-side-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12.5px; font-weight: 700; color: var(--hz-text); padding-bottom: 10px; border-bottom: 1px solid var(--hz-border); }",
".az-count { background: var(--hz-card-3); border: 1px solid var(--hz-border); border-radius: 999px; padding: 1px 9px; font-size: 11px; color: var(--hz-muted); font-variant-numeric: tabular-nums; }",
".az-list { overflow-y: auto; min-height: 0; padding-top: 8px; display: flex; flex-direction: column; gap: 4px; }",
".az-group { margin-bottom: 10px; }",
".az-group-title { display: flex; align-items: center; gap: 6px; font-size: 10.5px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: var(--hz-muted); margin: 8px 4px 6px; }",
".az-group-dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; flex: 0 0 auto; }",
".az-tool { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; text-align: start; background: var(--hz-card-2); border: 1px solid var(--hz-border); border-inline-start: 3px solid var(--az-color, var(--hz-accent)); border-radius: 9px; padding: 8px 10px; margin-bottom: 5px; cursor: pointer; font-family: inherit; font-size: 12px; color: var(--hz-text); transition: background-color .15s ease, border-color .15s ease, transform .12s ease, box-shadow .15s ease; }",
".az-tool:hover { background: var(--hz-card-3); border-color: var(--hz-accent-border, var(--hz-border)); border-inline-start-color: var(--az-color, var(--hz-accent)); transform: translateY(-1px); }",
".az-tool.active { background: var(--hz-accent-soft); border-color: var(--az-color, var(--hz-accent)); border-inline-start: 3px solid var(--az-color, var(--hz-accent)); font-weight: 700; box-shadow: 0 4px 14px -10px var(--az-color, var(--hz-accent)); }",
".az-tool-lbl { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1 1 auto; }",
".az-tool-pills { display: inline-flex; gap: 3px; flex: 0 0 auto; direction: ltr; }",
".az-pill { font-family: var(--hz-font-mono); font-size: 9px; font-weight: 700; letter-spacing: .04em; padding: 1px 5px; border-radius: 4px; border: 1px solid var(--hz-border); color: var(--hz-muted); background: var(--hz-card-3); line-height: 1.4; }",
".az-pill.p-image { color: #10b981; border-color: rgba(16,185,129,.4); background: rgba(16,185,129,.10); }",
".az-pill.p-video { color: #a78bfa; border-color: rgba(139,92,246,.42); background: rgba(139,92,246,.12); }",
".az-pill.p-audio { color: #f59e0b; border-color: rgba(245,158,11,.42); background: rgba(245,158,11,.12); }",
".az-pill.p-text { color: #38bdf8; border-color: rgba(56,189,248,.4); background: rgba(56,189,248,.10); }",
"html[data-hz-mode=\"light\"] .az-pill.p-image { color: #047857; }",
"html[data-hz-mode=\"light\"] .az-pill.p-video { color: #6d28d9; }",
"html[data-hz-mode=\"light\"] .az-pill.p-audio { color: #b45309; }",
"html[data-hz-mode=\"light\"] .az-pill.p-text { color: #0369a1; }",
".az-main { background: var(--hz-card); border: 1px solid var(--hz-border); border-top: 3px solid var(--hz-accent); border-radius: 12px; padding: 16px; min-width: 0; display: flex; flex-direction: column; gap: 14px; box-shadow: var(--hz-shadow); }",
".az-card { background: var(--hz-card-2); border: 1px solid var(--hz-border); border-radius: 11px; padding: 12px; }",
".az-ws-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; flex-wrap: wrap; padding-bottom: 12px; border-bottom: 1px solid var(--hz-border); }",
".az-ws-meta { min-width: 0; flex: 1 1 260px; display: flex; flex-direction: column; gap: 4px; }",
".az-tool-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }",
".az-tool-title { font-size: 16px; font-weight: 800; color: var(--hz-text); letter-spacing: -0.01em; }",
".az-tool-summary { font-size: 12px; color: var(--hz-muted); line-height: 1.6; }",
".az-badge { font-family: var(--hz-font-mono); font-size: 10px; color: var(--hz-muted); border: 1px solid var(--hz-border); background: var(--hz-card-3); border-radius: 999px; padding: 2px 9px; direction: ltr; }",
".az-engine { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }",
".az-eng-seg { display: inline-flex; align-items: center; gap: 3px; padding: 3px; border-radius: 10px; background: var(--hz-card-3); border: 1px solid var(--hz-border); }",
".az-eng-btn { display: inline-flex; align-items: center; gap: 6px; background: transparent; border: 1px solid transparent; border-radius: 7px; padding: 6px 12px; cursor: pointer; font-family: inherit; font-size: 11.5px; font-weight: 600; color: var(--hz-muted); transition: all .15s ease; white-space: nowrap; }",
".az-eng-btn:hover { color: var(--hz-text); }",
".az-eng-btn.active { color: var(--hz-accent); background: var(--hz-accent-soft); border-color: var(--hz-accent-border, var(--hz-accent)); }",
".az-toggle { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--hz-text); background: var(--hz-card-2); border: 1px solid var(--hz-border); border-radius: 999px; padding: 5px 11px; white-space: nowrap; cursor: pointer; }",
".az-toggle input { width: auto; margin: 0; accent-color: var(--hz-accent); }",
".az-toggle small { color: var(--hz-muted); font-size: 10px; }",
".az-inputs { display: flex; flex-direction: column; gap: 10px; }",
".az-media { position: relative; border: 1.5px dashed var(--hz-border); border-radius: 11px; padding: 12px; background: var(--hz-card-2); transition: border-color .15s ease, background-color .15s ease, box-shadow .15s ease; }",
".az-media:hover { border-color: var(--hz-accent-border, var(--hz-accent)); }",
".az-media.dragover { border-color: var(--hz-accent); background: var(--hz-accent-soft); box-shadow: 0 0 0 3px var(--hz-accent-soft); }",
".az-media-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; font-weight: 600; color: var(--hz-text); margin-bottom: 8px; }",
".az-drop-hint { font-size: 11.5px; color: var(--hz-muted); margin-bottom: 8px; }",
".az-media input[type=file] { width: 100%; font-size: 11.5px; color: var(--hz-muted); }",
".az-prev { margin-top: 10px; display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }",
".az-prev img, .az-prev video { max-width: 240px; max-height: 150px; border-radius: 8px; border: 1px solid var(--hz-border); background: #000; object-fit: cover; }",
".az-prev audio { width: 100%; max-width: 340px; }",
".az-filemeta { font-size: 11px; color: var(--hz-muted); direction: ltr; text-align: start; line-height: 1.65; font-family: var(--hz-font-mono); }",
".az-size-badge { display: inline-block; padding: 1px 8px; border-radius: 999px; font-size: 10px; border: 1px solid var(--hz-border); background: var(--hz-card-3); color: var(--hz-text); direction: ltr; font-family: var(--hz-font-mono); }",
".az-warn { font-size: 11.5px; color: var(--hz-warn-text, #d97706); background: var(--hz-warn-bg, rgba(245,158,11,.10)); border: 1px solid var(--hz-warn-border, rgba(245,158,11,.38)); border-radius: 8px; padding: 7px 10px; margin-top: 8px; line-height: 1.65; }",
".az-label { font-size: 11.5px; font-weight: 600; color: var(--hz-muted); margin-bottom: 6px; display: block; }",
"#az_prompt { width: 100%; min-height: 68px; resize: vertical; background: var(--hz-input-bg); color: var(--hz-input-text, var(--hz-text)); border: 1px solid var(--hz-input-border, var(--hz-border)); border-radius: 10px; padding: 10px 12px; font-family: inherit; font-size: 12.5px; line-height: 1.75; box-sizing: border-box; }",
"#az_prompt:focus { outline: none; border-color: var(--hz-accent); box-shadow: 0 0 0 3px var(--hz-accent-soft); }",
".az-advanced { background: var(--hz-card-2); border: 1px solid var(--hz-border); border-radius: 10px; overflow: hidden; }",
".az-advanced > summary { list-style: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 12px; font-size: 12px; font-weight: 600; color: var(--hz-muted); cursor: pointer; user-select: none; transition: color .15s ease, background-color .15s ease; }",
".az-advanced > summary::-webkit-details-marker { display: none; }",
".az-advanced > summary:hover { color: var(--hz-text); background: var(--hz-card-3); }",
".az-advanced[open] > summary { color: var(--hz-accent); border-bottom: 1px solid var(--hz-border); background: var(--hz-card-3); }",
".az-adv-chev { font-size: 11px; transition: transform .15s ease; }",
".az-advanced[open] .az-adv-chev { transform: rotate(90deg); }",
".az-adv-body { padding: 12px; display: flex; flex-direction: column; gap: 10px; }",
".az-adv-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }",
".az-adv-note { font-size: 11px; color: var(--hz-muted); }",
"#az_default_prompt, #az_system_prompt { width: 100%; resize: vertical; background: var(--hz-input-bg); color: var(--hz-input-text, var(--hz-text)); border: 1px solid var(--hz-input-border, var(--hz-border)); border-radius: 8px; padding: 8px 10px; font-family: var(--hz-font-mono); font-size: 11.5px; line-height: 1.6; direction: ltr; text-align: left; box-sizing: border-box; }",
"#az_default_prompt { min-height: 66px; }",
"#az_system_prompt { min-height: 110px; }",
".az-actions { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; }",
".az-run { display: inline-flex; align-items: center; gap: 7px; background: linear-gradient(135deg, var(--hz-accent), var(--hz-accent-2)); color: var(--hz-accent-ink, #04121d); border: 0; border-radius: 10px; padding: 10px 22px; font-family: inherit; font-size: 13px; font-weight: 700; cursor: pointer; box-shadow: 0 8px 20px -12px var(--hz-accent); transition: filter .15s ease, transform .1s ease; }",
".az-run:hover:not(:disabled) { filter: brightness(1.07); }",
".az-run:active:not(:disabled) { transform: translateY(1px); }",
".az-run:disabled { opacity: .48; cursor: not-allowed; }",
".az-stop { display: inline-flex; align-items: center; gap: 6px; background: var(--hz-err-bg); color: var(--hz-err-text); border: 1px solid var(--hz-err-border); border-radius: 10px; padding: 10px 16px; font-family: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer; }",
".az-stop:not(:disabled) { background: #dc2626; border-color: #ef4444; color: #ffffff; }",
".az-stop:disabled { opacity: .38; cursor: not-allowed; }",
".az-timer { font-family: var(--hz-font-mono); font-size: 11px; color: var(--hz-muted); margin-inline-start: auto; font-variant-numeric: tabular-nums; }",
".az-progress { display: none; flex-direction: column; gap: 6px; background: var(--hz-card-2); border: 1px solid var(--hz-border); border-radius: 10px; padding: 10px 12px; }",
".az-progress.on { display: flex; }",
".az-bar { height: 7px; background: var(--hz-card-3); border: 1px solid var(--hz-border); border-radius: 999px; overflow: hidden; }",
".az-bar i { display: block; height: 100%; width: 0%; background: linear-gradient(90deg, var(--hz-accent), var(--hz-accent-2)); transition: width .35s ease; }",
".az-stage { font-size: 11.5px; color: var(--hz-muted); line-height: 1.65; }",
".az-err { display: none; background: var(--hz-err-bg); border: 1px solid var(--hz-err-border); color: var(--hz-err-text); border-radius: 9px; padding: 10px 12px; font-size: 12px; line-height: 1.75; }",
".az-err.on { display: block; }",
".az-output { display: none; border: 1px solid var(--hz-border); border-radius: 11px; background: var(--hz-card-2); padding: 13px; }",
".az-output.on { display: block; }",
".az-out-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; padding-bottom: 10px; margin-bottom: 10px; border-bottom: 1px solid var(--hz-border); }",
".az-out-title { font-size: 12.5px; font-weight: 700; color: var(--hz-accent); }",
".az-out-actions { display: flex; gap: 6px; flex-wrap: wrap; }",
".az-mini { background: var(--hz-btn-bg, var(--hz-card)); color: var(--hz-text); border: 1px solid var(--hz-border); border-radius: 8px; padding: 5px 11px; font-family: inherit; font-size: 11.5px; font-weight: 600; cursor: pointer; transition: border-color .15s ease, background-color .15s ease, color .15s ease; }",
".az-mini:hover { border-color: var(--hz-accent); background: var(--hz-btn-hover, var(--hz-card-3)); color: var(--hz-accent); }",
".az-body { font-size: 13px; line-height: 1.9; color: var(--hz-text); white-space: pre-wrap; word-break: break-word; text-align: start; }",
".az-body.ltr { direction: ltr; text-align: left; }",
".az-body h1, .az-body h2, .az-body h3, .az-body h4 { font-size: 13.5px; margin: 12px 0 6px; color: var(--hz-accent); }",
".az-body code { background: var(--hz-code-bg); color: var(--hz-code-text); border: 1px solid var(--hz-border); border-radius: 5px; padding: 1px 5px; font-family: var(--hz-font-mono); font-size: 11.5px; direction: ltr; display: inline-block; }",
".az-body pre { background: var(--hz-code-bg); color: var(--hz-code-text); border: 1px solid var(--hz-border); border-radius: 8px; padding: 10px; overflow-x: auto; direction: ltr; text-align: left; }",
".az-body pre code { border: 0; background: none; padding: 0; display: block; }",
".az-sources { margin-top: 11px; border-top: 1px dashed var(--hz-border); padding-top: 9px; }",
".az-sources-title { font-size: 11px; color: var(--hz-muted); margin-bottom: 6px; }",
".az-sources a { display: block; font-size: 11.5px; color: var(--hz-accent); text-decoration: none; line-height: 1.85; direction: ltr; text-align: left; word-break: break-all; }",
".az-sources a:hover { text-decoration: underline; }",
".az-empty { font-size: 12px; color: var(--hz-muted); line-height: 1.75; padding: 14px; text-align: center; border: 1px dashed var(--hz-border); border-radius: 10px; background: var(--hz-card-2); }",
".az-keybar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; background: var(--hz-card-2); border: 1px solid var(--hz-border); border-radius: 10px; padding: 8px 10px; }",
".az-key-label { font-size: 11.5px; color: var(--hz-muted); white-space: nowrap; }",
"#az_gemini_key_input { flex: 1 1 220px; min-width: 160px; background: var(--hz-input-bg); color: var(--hz-text); border: 1px solid var(--hz-border); border-radius: 8px; padding: 7px 9px; font-family: var(--hz-font-mono); font-size: 11.5px; direction: ltr; text-align: left; box-sizing: border-box; }",
"#az_gemini_key_input:focus { outline: none; border-color: var(--hz-accent); }",
".az-key-badge { font-size: 10.5px; border: 1px solid var(--hz-border); border-radius: 999px; padding: 3px 9px; color: var(--hz-muted); background: var(--hz-card-3); white-space: nowrap; }",
".az-key-badge.ok { color: var(--hz-ok-text); border-color: var(--hz-ok-border); background: var(--hz-ok-bg); }",
".az-key-badge.warn { color: var(--hz-warn-text, #d97706); border-color: var(--hz-warn-border, rgba(245,158,11,.4)); background: var(--hz-warn-bg, rgba(245,158,11,.12)); }",
".az-key-badge.bad { color: var(--hz-err-text); border-color: var(--hz-err-border); background: var(--hz-err-bg); }",
".az-key-msg { display: none; font-size: 11px; line-height: 1.7; color: var(--hz-muted); }",
".az-key-msg.on { display: block; }",
".az-key-msg.ok { color: var(--hz-ok-text); }",
".az-key-msg.bad { color: var(--hz-err-text); }",
"@media (max-width: 900px) { .az-shell { grid-template-columns: 1fr; } .az-sidebar { position: static; max-height: none; } }"
].join("\n");
var st = document.createElement("style");
st.id = "az_style";
st.textContent = css;
document.head.appendChild(st);
}
function buildShell() {
var host = $("tab_analyzer");
if (!host) return false;
if (host.dataset.azBuilt === "1") { state.built = true; return true; }
host.innerHTML = [
'<div class="az-shell">',
'  <aside class="az-sidebar">',
'    <div class="az-side-head"><span id="az_side_title">' + _L("Analysis Tools", "ابزارهای تحلیل") + '</span><span class="az-count" id="az_count">0</span></div>',
'    <div class="az-list" id="az_tool_list"><div class="az-empty">' + _L("Loading…", "در حال بارگذاری…") + '</div></div>',
'  </aside>',
'  <section class="az-main">',
'    <div class="az-ws-head">',
'      <div class="az-ws-meta">',
'        <div class="az-tool-head">',
'          <span class="az-tool-title" id="az_tool_title">' + _L("Select a tool", "یک ابزار انتخاب کنید") + '</span>',
'          <span class="az-badge" id="az_tool_badge">—</span>',
'        </div>',
'        <div class="az-tool-summary" id="az_tool_summary"></div>',
'      </div>',
'      <div class="az-engine" id="az_engine_bar"></div>',
'    </div>',
'    <div id="az_llm_bar"></div>',
'    <div class="az-inputs" id="az_inputs"></div>',
'    <div class="az-card">',
'      <label class="az-label" id="az_prompt_label" for="az_prompt">' + _L("Custom instruction or question (optional)", "دستور یا سوال دلخواه (اختیاری)") + '</label>',
'      <textarea id="az_prompt" dir="auto" placeholder="' + _L("Add an optional focus, question, or output requirement…", "اگر سوال یا تمرکز خاصی دارید اینجا بنویسید…") + '"></textarea>',
'    </div>',
'    <details class="az-advanced" id="az_advanced">',
'      <summary>',
'        <span id="az_advanced_summary">' + _L("Advanced · Prompt Settings", "پیشرفته · تنظیمات پرامپت") + '</span>',
'        <span class="az-adv-chev">▸</span>',
'      </summary>',
'      <div class="az-adv-body">',
'        <div class="az-adv-head">',
'          <span class="az-adv-note" id="az_adv_note">' + _L("Default instructions are kept in English for higher multimodal accuracy.", "پرامپت‌های پیش‌فرض برای دقت بالاتر مدل‌های چندرسانه‌ای به انگلیسی هستند.") + '</span>',
'          <button type="button" class="az-mini" id="az_reset_prompts">' + _L("↺ Reset to Default", "↺ بازگشت به پیش‌فرض") + '</button>',
'        </div>',
'        <div>',
'          <label class="az-label" id="az_default_prompt_label" for="az_default_prompt">' + _L("Default Task Prompt (EN)", "پرامپت پیش‌فرض وظیفه (EN)") + '</label>',
'          <textarea id="az_default_prompt" dir="ltr" spellcheck="false"></textarea>',
'        </div>',
'        <div>',
'          <label class="az-label" id="az_system_prompt_label" for="az_system_prompt">' + _L("System Prompt (Preview / Override)", "پرامپت سیستم (پیش‌نمایش / بازنویسی)") + '</label>',
'          <textarea id="az_system_prompt" dir="ltr" spellcheck="false"></textarea>',
'        </div>',
'      </div>',
'    </details>',
'    <div class="az-actions">',
'      <button type="button" class="az-run" id="az_run">' + _L("Run Analysis", "اجرای تحلیل") + '</button>',
'      <button type="button" class="az-stop" id="az_stop" disabled>' + _L("Stop", "توقف") + '</button>',
'      <span class="az-timer" id="az_timer"></span>',
'    </div>',
'    <div class="az-progress" id="az_progress">',
'      <div class="az-bar"><i id="az_bar_fill"></i></div>',
'      <div class="az-stage" id="az_stage"></div>',
'    </div>',
'    <div class="az-err" id="az_err"></div>',
'    <div class="az-output" id="az_output">',
'      <div class="az-out-head">',
'        <span class="az-out-title" id="az_out_title">' + _L("Output", "خروجی") + '</span>',
'        <span class="az-out-actions">',
'          <button type="button" class="az-mini" id="az_copy">' + _L("Copy", "کپی") + '</button>',
'          <button type="button" class="az-mini" id="az_download">' + _L("Download (.txt)", "دانلود (.txt)") + '</button>',
'          <button type="button" class="az-mini" id="az_to_pf" style="display:none;">' + _L("Send to PromptForge", "ارسال به مهندسی پرامپت") + '</button>',
'        </span>',
'      </div>',
'      <div class="az-body" id="az_body" dir="auto"></div>',
'      <div class="az-sources" id="az_sources" style="display:none;"></div>',
'    </div>',
'  </section>',
'</div>'
].join("\n");
els.list = $("az_tool_list");
els.count = $("az_count");
els.engineBar = $("az_engine_bar");
els.title = $("az_tool_title");
els.summary = $("az_tool_summary");
els.badge = $("az_tool_badge");
els.inputs = $("az_inputs");
els.prompt = $("az_prompt");
els.defaultPrompt = $("az_default_prompt");
els.systemPrompt = $("az_system_prompt");
els.resetPrompts = $("az_reset_prompts");
els.advanced = $("az_advanced");
els.run = $("az_run");
els.stop = $("az_stop");
els.timer = $("az_timer");
els.progress = $("az_progress");
els.barFill = $("az_bar_fill");
els.stage = $("az_stage");
els.err = $("az_err");
els.output = $("az_output");
els.body = $("az_body");
els.sources = $("az_sources");
els.copy = $("az_copy");
els.download = $("az_download");
els.toPf = $("az_to_pf");
els.run.addEventListener("click", run);
els.stop.addEventListener("click", stopRun);
els.copy.addEventListener("click", copyOutput);
els.download.addEventListener("click", downloadOutput);
els.toPf.addEventListener("click", sendToPromptForge);
if (els.resetPrompts) {
els.resetPrompts.addEventListener("click", function () {
if (!state.tool) return;
if (els.defaultPrompt) els.defaultPrompt.value = state.tool.default_prompt || "";
if (els.systemPrompt) els.systemPrompt.value = state.tool.system_prompt || "";
});
}
mountLlmBar();
host.dataset.azBuilt = "1";
state.built = true;
return true;
}
function loadSpecs() {
return fetch(SPECS_URL, { cache: "no-store" })
.then(function (r) {
return r.json().then(function (d) {
if (!r.ok) throw new Error(d.detail || _L("Failed to load analyzer tool specs", "خطا در دریافت مشخصات ابزارها"));
return d;
});
})
.then(function (data) {
state.specs = data || {};
state.groups = state.specs.groups || {};
state.tools = Array.isArray(state.specs.tools) ? state.specs.tools : [];
state.loadError = "";
renderSidebar();
renderEngineBar();
var first = state.tool || state.tools[0] || null;
if (first) selectTool(first.id);
return data;
})
.catch(function (e) {
state.loadError = e.message || _L("Failed to load analyzer tool specs", "خطا در دریافت مشخصات ابزارها");
if (els.list) {
els.list.innerHTML = '<div class="az-empty">' + esc(state.loadError) + "</div>";
}
showError(state.loadError);
throw e;
});
}
function renderSidebar() {
if (!els.list) return;
var order = Object.keys(state.groups);
if (!order.length) order = ["image", "video", "audio", "general"];
var html = "";
order.forEach(function (gid) {
var g = state.groups[gid] || { title: gid, color: "#38bdf8" };
var tools = state.tools.filter(function (t) { return t.group === gid; });
if (!tools.length) return;
html += '<div class="az-group">';
html += '<div class="az-group-title"><span class="az-group-dot" style="background:' +
esc(g.color) + '"></span>' + esc(_azTitle(g, gid)) + "</div>";
tools.forEach(function (t) {
var color = t.color || g.color || "#38bdf8";
var pills = (t.inputs || []).slice(0, 3).map(function (k) {
return '<span class="az-pill p-' + esc(k) + '">' + esc(inputPillLabel(k)) + "</span>";
}).join("");
html += '<button type="button" class="az-tool" data-tool="' + esc(t.id) +
'" style="--az-color:' + esc(color) + ';">' +
'<span class="az-tool-lbl">' + esc(_azTitle(t, t.id)) + "</span>" +
'<span class="az-tool-pills">' + pills + "</span></button>";
});
html += "</div>";
});
els.list.innerHTML = html || ('<div class="az-empty">' + _L("No tools defined.", "ابزاری تعریف نشده است.") + "</div>");
if (els.count) els.count.textContent = String(state.tools.length);
els.list.querySelectorAll(".az-tool").forEach(function (btn) {
btn.addEventListener("click", function () { selectTool(btn.dataset.tool); });
});
}
function markActiveTool() {
if (!els.list) return;
els.list.querySelectorAll(".az-tool").forEach(function (b) {
b.classList.toggle("active", !!(state.tool && b.dataset.tool === state.tool.id));
});
}
function findCloudWorkflow() {
var list = window.ALL_WORKFLOWS || [];
var want = (state.specs && state.specs.gemma4_workflow_key) || "gemma4_analyzer";
var exact = null, loose = null;
list.forEach(function (w) {
var k = String((w && w.key) || "");
if (!exact && k === want) exact = w;
if (!loose && k.toLowerCase().indexOf("gemma4") !== -1) loose = w;
});
return exact || loose || null;
}
function activeLlmProvider() {
if (window.LLMBar) return window.LLMBar.getConfig().provider || "gemini";
return "gemini";
}
function mountLlmBar() {
var box = $("az_llm_bar");
if (!box) return;
box.style.display = state.engine === CLOUD ? "none" : "block";
if (window.LLMBar && state.engine !== CLOUD) {
window.LLMBar.mount("az_llm_bar", {
onChange: function () {
renderEngineBar();
showWarnIfLarge();
}
});
}
}
function renderEngineBar() {
if (!els.engineBar) return;
var cloudWf = findCloudWorkflow();
if (!cloudWf && state.engine === CLOUD) state.engine = GOOGLE;
var llmProv = activeLlmProvider();
var html = '<div class="az-eng-seg">';
html += '<button type="button" class="az-eng-btn' + (state.engine === GOOGLE ? " active" : "") +
'" data-engine="' + GOOGLE + '">' + _L("Google Free Tier", "سرویس رایگان گوگل") + "</button>";
if (cloudWf) {
html += '<button type="button" class="az-eng-btn' + (state.engine === CLOUD ? " active" : "") +
'" data-engine="' + CLOUD + '">' + _L("Gemma 4 Cloud", "Gemma 4 ابری") + "</button>";
}
html += "</div>";
if (state.engine === GOOGLE && llmProv === "gemini") {
html += '<label class="az-toggle"><input type="checkbox" id="az_search"' +
(state.search ? " checked" : "") + "> " + _L("Web Search", "جستجوی وب") + "</label>";
} else if (state.engine === CLOUD) {
html += '<label class="az-toggle"><input type="checkbox" id="az_thinking"' +
(state.thinking ? " checked" : "") + "> " + _L("Thinking", "تفکر عمیق") +
" <small>" + _L("more credits", "کردیت بیشتر") + "</small></label>";
}
els.engineBar.innerHTML = html;
els.engineBar.querySelectorAll(".az-eng-btn").forEach(function (b) {
b.addEventListener("click", function () {
if (state.busy) return;
state.engine = b.dataset.engine === CLOUD ? CLOUD : GOOGLE;
mountLlmBar();
renderEngineBar();
renderInputs();
showWarnIfLarge();
});
});
var s = $("az_search");
if (s) s.addEventListener("change", function () { state.search = !!s.checked; });
var t = $("az_thinking");
if (t) t.addEventListener("change", function () { state.thinking = !!t.checked; });
var llmBox = $("az_llm_bar");
if (llmBox) llmBox.style.display = state.engine === CLOUD ? "none" : "block";
}
function refreshAnalyzerWorkflows() {
if (!state.built) return;
renderEngineBar();
}
function selectTool(id) {
var tool = state.tools.filter(function (t) { return t.id === id; })[0];
if (!tool) return;
revokeAllPreviews();
state.tool = tool;
state.media = {};
markActiveTool();
if (els.title) els.title.textContent = _azTitle(tool, tool.id);
if (els.summary) els.summary.textContent = _azSummary(tool);
if (els.badge) els.badge.textContent = (tool.group || "") + " · " + (tool.id || "");
if (els.prompt) {
els.prompt.value = "";
els.prompt.placeholder = _azPh(tool) || _L("Add an optional focus, question, or output requirement…", "اگر سوال یا تمرکز خاصی دارید اینجا بنویسید…");
}
if (els.defaultPrompt) els.defaultPrompt.value = tool.default_prompt || "";
if (els.systemPrompt) els.systemPrompt.value = tool.system_prompt || "";
if (els.advanced) els.advanced.removeAttribute("open");
if (els.toPf) els.toPf.style.display = tool.send_to_pf ? "inline-flex" : "none";
clearError();
hideOutput();
renderInputs();
}
function assignMediaFile(kind, file) {
revokePreview(kind);
if (file) state.media[kind] = file;
else delete state.media[kind];
renderPreview(kind, file || null);
showWarnIfLarge();
}
function renderInputs() {
if (!els.inputs || !state.tool) return;
var kinds = (state.tool.inputs || []).filter(function (k) { return k !== "text"; });
if (!kinds.length) {
els.inputs.innerHTML = '<div class="az-empty">' + _L("This tool accepts text input only.", "این ابزار فقط ورودی متنی می‌گیرد.") + "</div>";
return;
}
var html = "";
kinds.forEach(function (kind) {
html += '<div class="az-media" data-kind="' + esc(kind) + '">' +
'<div class="az-media-head"><span>' + esc(mediaKindLabel(kind)) + '</span>' +
'<span class="az-size-badge" data-meta="' + esc(kind) + '">' + _L("No file", "بدون فایل") + "</span></div>" +
'<div class="az-drop-hint">' + _L("Drag and drop a file here or browse below.", "فایل را اینجا بکشید و رها کنید یا از پایین انتخاب نمایید.") + "</div>" +
'<input type="file" data-file="' + esc(kind) + '" accept="' + esc(kind) + '/*">' +
'<div class="az-prev" data-prev="' + esc(kind) + '"></div>' +
'<div class="az-warn" data-warn="' + esc(kind) + '" style="display:none;"></div>' +
"</div>";
});
els.inputs.innerHTML = html;
els.inputs.querySelectorAll(".az-media").forEach(function (zone) {
var kind = zone.getAttribute("data-kind");
var inp = zone.querySelector('input[type="file"]');
if (inp) {
inp.addEventListener("change", function () {
var f = inp.files && inp.files[0];
assignMediaFile(kind, f || null);
});
}
["dragenter", "dragover"].forEach(function (evName) {
zone.addEventListener(evName, function (e) {
e.preventDefault();
e.stopPropagation();
if (!state.busy) zone.classList.add("dragover");
});
});
["dragleave", "drop"].forEach(function (evName) {
zone.addEventListener(evName, function (e) {
e.preventDefault();
e.stopPropagation();
zone.classList.remove("dragover");
});
});
zone.addEventListener("drop", function (e) {
if (state.busy) return;
var dt = e.dataTransfer;
var f = dt && dt.files && dt.files[0];
if (!f) return;
assignMediaFile(kind, f);
});
});
Object.keys(state.media).forEach(function (kind) {
if (state.media[kind]) renderPreview(kind, state.media[kind]);
});
}
function renderPreview(kind, file) {
var box = els.inputs.querySelector('[data-prev="' + kind + '"]');
var meta = els.inputs.querySelector('[data-meta="' + kind + '"]');
if (!box) return;
if (!file) {
box.innerHTML = "";
if (meta) meta.textContent = _L("No file", "بدون فایل");
return;
}
var url = URL.createObjectURL(file);
state.previewUrls[kind] = url;
var html = "";
if (kind === "image") {
html = '<img src="' + url + '" alt="preview">';
} else if (kind === "video") {
html = '<video src="' + url + '" controls preload="metadata"></video>';
} else {
html = '<audio src="' + url + '" controls preload="metadata"></audio>';
}
html += '<div class="az-filemeta">' + esc(file.name) + "<br>" + esc(fmtBytes(file.size)) + "</div>";
html += '<button type="button" class="az-mini" data-clear="' + esc(kind) + '">' + _L("Clear", "پاک کردن") + "</button>";
box.innerHTML = html;
if (meta) meta.textContent = fmtBytes(file.size);
var clr = box.querySelector("[data-clear]");
if (clr) {
clr.addEventListener("click", function () {
var inp = els.inputs.querySelector('[data-file="' + kind + '"]');
if (inp) inp.value = "";
assignMediaFile(kind, null);
});
}
}
function showWarnIfLarge() {
if (!els.inputs) return;
var prov = activeLlmProvider();
els.inputs.querySelectorAll("[data-warn]").forEach(function (w) {
var kind = w.dataset.warn;
var f = state.media[kind];
var big = state.engine === GOOGLE && prov === "gemini" && f && f.size > MAX_GOOGLE_MB * 1024 * 1024;
var nonImg = state.engine === GOOGLE && prov !== "gemini" && f && kind !== "image";
if (big) {
w.style.display = "block";
w.textContent = _L(
"File exceeds " + MAX_GOOGLE_MB + " MB; Google Free Tier may reject it. Use Gemma 4 Cloud for larger files.",
"حجم فایل بیش از " + MAX_GOOGLE_MB + " مگابایت است؛ ممکن است سهمیه رایگان گوگل رد شود. برای فایل‌های بزرگ‌تر از موتور ابری استفاده کنید."
);
} else if (nonImg) {
w.style.display = "block";
w.textContent = _L(
"Video and audio files are supported on Gemini or Gemma 4 Cloud only; ignored on " + prov + ".",
"فایل‌های ویدیو و صدا فقط در Gemini یا Gemma 4 ابری پشتیبانی می‌شوند؛ در " + prov + " نادیده گرفته می‌شوند."
);
} else {
w.style.display = "none";
w.textContent = "";
}
});
}
function showError(msg, info) {
if (!els.err) return;
var payload = Object.assign({}, info || {});
if (!payload.detail && !payload.error_code) payload.detail = String(msg == null ? "" : msg);
if (window.hzShowNotice) {
window.hzShowNotice(els.err, payload);
els.err.classList.add("on");
return;
}
els.err.textContent = msg;
els.err.classList.add("on");
}
function clearError() {
if (!els.err) return;
if (window.hzClearNotice) window.hzClearNotice(els.err);
else els.err.textContent = "";
els.err.classList.remove("on");
}
function hideOutput() {
if (els.output) els.output.classList.remove("on");
if (els.body) els.body.innerHTML = "";
if (els.sources) { els.sources.style.display = "none"; els.sources.innerHTML = ""; }
state.lastText = "";
state.lastSources = [];
}
function setProgress(on, pct, msg) {
if (!els.progress) return;
els.progress.classList.toggle("on", !!on);
if (els.barFill) els.barFill.style.width = Math.max(0, Math.min(100, pct || 0)) + "%";
if (els.stage && msg !== undefined) els.stage.textContent = msg;
}
function startTimer() {
stopTimer();
state.runStartedAt = Date.now();
if (els.timer) els.timer.textContent = "0s";
state.elapsedTimer = setInterval(function () {
var s = Math.floor((Date.now() - state.runStartedAt) / 1000);
if (els.timer) els.timer.textContent = s + "s";
}, 500);
}
function stopTimer(keepFinal) {
if (state.elapsedTimer) {
clearInterval(state.elapsedTimer);
state.elapsedTimer = null;
}
if (!keepFinal && els.timer) els.timer.textContent = "";
}
function setBusy(isBusy) {
state.busy = !!isBusy;
try { if (window.hzSetFlowBusy) window.hzSetFlowBusy("analyzer", !!isBusy, []); } catch (e) {}
if (isBusy) startTimer();
else stopTimer(true);
if (els.run) {
els.run.disabled = !!isBusy;
els.run.textContent = isBusy ? _L("Running…", "در حال اجرا…") : _L("Run Analysis", "اجرای تحلیل");
}
if (els.stop) els.stop.disabled = !isBusy;
if (els.engineBar) {
els.engineBar.querySelectorAll("button, input").forEach(function (el) { el.disabled = !!isBusy; });
}
if (els.inputs) {
els.inputs.querySelectorAll("input, button").forEach(function (el) { el.disabled = !!isBusy; });
}
if (window.LLMBar) window.LLMBar.setBusy(!!isBusy);
}
function renderRich(text) {
var raw = String(text || "");
var blocks = raw.split(/```/);
var out = "";
for (var i = 0; i < blocks.length; i++) {
if (i % 2 === 1) {
var code = blocks[i].replace(/^[a-zA-Z0-9_+-]*\n/, "");
out += "<pre><code>" + esc(code.replace(/\s+$/, "")) + "</code></pre>";
} else {
out += renderPlainBlocks(blocks[i]);
}
}
return out;
}
function renderPlainBlocks(chunk) {
var lines = chunk.split(/\r?\n/);
var html = "";
var listOpen = false;
for (var i = 0; i < lines.length; i++) {
var line = lines[i];
var trimmed = line.trim();
var isBullet = /^([-*•]|\d+[.)])\s+/.test(trimmed);
if (isBullet && !listOpen) { html += "<ul>"; listOpen = true; }
if (!isBullet && listOpen) { html += "</ul>"; listOpen = false; }
if (!trimmed) { html += "<br>"; continue; }
if (/^#{1,6}\s+/.test(trimmed)) {
var lvl = Math.min(4, (trimmed.match(/^#+/) || ["#"])[0].length);
html += "<h" + lvl + ">" + inline(trimmed.replace(/^#{1,6}\s+/, "")) + "</h" + lvl + ">";
continue;
}
if (isBullet) {
html += "<li>" + inline(trimmed.replace(/^([-*•]|\d+[.)])\s+/, "")) + "</li>";
continue;
}
html += inline(trimmed) + "<br>";
}
if (listOpen) html += "</ul>";
return html;
}
function inline(s) {
var t = esc(s);
t = t.replace(/`([^`]+)`/g, "<code>$1</code>");
t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
return t;
}
function composePrompts() {
var tool = state.tool || {};
var defaultPrompt = ((els.defaultPrompt && els.defaultPrompt.value) || "").trim() || (tool.default_prompt || "");
var custom = ((els.prompt && els.prompt.value) || "").trim();
var userText = "";
if (defaultPrompt && custom && custom !== defaultPrompt) {
userText = defaultPrompt + "\n\nUser instruction / question:\n" + custom;
} else {
userText = custom || defaultPrompt;
}
var systemText = ((els.systemPrompt && els.systemPrompt.value) || "").trim() || (tool.system_prompt || "");
return { userText: userText, systemText: systemText };
}
function fileToBase64(file) {
return new Promise(function (resolve, reject) {
var fr = new FileReader();
fr.onload = function () {
var s = String(fr.result || "");
var idx = s.indexOf(",");
resolve(idx >= 0 ? s.slice(idx + 1) : s);
};
fr.onerror = function () { reject(new Error(_L("Failed to read file.", "خواندن فایل ناموفق بود."))); };
fr.readAsDataURL(file);
});
}
function buildAttachments() {
var list = [];
var kinds = Object.keys(state.media);
if (!kinds.length) return Promise.resolve(list);
var jobs = kinds.map(function (kind) {
var f = state.media[kind];
if (!f) return Promise.resolve();
return fileToBase64(f).then(function (b64) {
list.push({
kind: kind,
mime_type: mimeOf(kind, f),
data: b64,
name: f.name || (kind + "_input"),
label: kind
});
});
});
return Promise.all(jobs).then(function () { return list; });
}
function run() {
if (state.busy) return;
if (!state.tool) { showError(_L("Please select a tool first.", "ابتدا یک ابزار انتخاب کنید.")); return; }
clearError();
hideOutput();
if (state.engine === CLOUD) return runCloud();
return runGoogle();
}
var ANALYZER_TIMEOUT_MS = 65000;
var DEFAULT_GEMINI_CHAIN = [
"gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.6-flash",
"gemini-3.5-flash-lite", "gemini-3.1-flash-lite"
];
function analyzerGeminiChain() {
var panel = window.LLMPanel || window.LLMBar;
if (panel && typeof panel.getGeminiChain === "function") return panel.getGeminiChain();
var raw = (state.specs && state.specs.gemini_fallback_chain) || [];
var out = [];
raw.forEach(function (m) {
m = String(m || "").trim();
if (m && out.indexOf(m) < 0) out.push(m);
});
return out.length ? out : DEFAULT_GEMINI_CHAIN.slice();
}
function anPostGenerate(payload, timeoutMs, userSignal) {
var ctrl = new AbortController();
var timedOut = false;
var timer = setTimeout(function () { timedOut = true; ctrl.abort(); }, timeoutMs);
var onUserAbort = function () { ctrl.abort(); };
if (userSignal) {
if (userSignal.aborted) return Promise.reject(new DOMException("Aborted", "AbortError"));
userSignal.addEventListener("abort", onUserAbort, { once: true });
}
var cleanup = function () {
clearTimeout(timer);
if (userSignal) userSignal.removeEventListener("abort", onUserAbort);
};
return fetch("/api/llm/generate", {
method: "POST",
headers: { "Content-Type": "application/json" },
credentials: "same-origin",
body: JSON.stringify(payload),
signal: ctrl.signal
}).then(function (res) {
cleanup();
return res.json().catch(function () { return {}; }).then(function (data) {
if (!res.ok) {
var detail = (data && (data.detail || data.error)) || ("HTTP " + res.status);
if (typeof detail === "object") detail = detail.message || JSON.stringify(detail);
var err = new Error(String(detail));
err.status = res.status;
err.upstreamStatus = res.status;
throw err;
}
return data;
});
}).catch(function (err) {
cleanup();
if (userSignal && userSignal.aborted) throw new DOMException("Aborted", "AbortError");
if (timedOut || (err && err.name === "AbortError")) {
var te = new Error(_L("Server response timed out.", "زمان پاسخ‌دهی سرور به پایان رسید."));
te.name = "TimeoutError";
te.retriable = true;
throw te;
}
throw err;
});
}
function runGoogle() {
var panel = window.LLMPanel || window.LLMBar;
var cfg = panel ? panel.getConfig() : { provider: "gemini", compute_mode: "auto", model: null, raw_model: "auto", base_url: null };
var p = composePrompts();
var isGemini = cfg.provider === "gemini";
state.abort = new AbortController();
setBusy(true);
setProgress(true, 15, _L("Preparing and sending to ", "آماده‌سازی و ارسال به ") + cfg.provider + (cfg.model ? " (" + cfg.model + ")" : "") + "…");
buildAttachments()
.then(function (attachments) {
function attemptModel(model) {
if (state.abort && state.abort.signal.aborted) return Promise.reject(new DOMException("Aborted", "AbortError"));
setProgress(true, 45, _L("Processing with ", "در حال پردازش با ") + cfg.provider + (model ? ":" + model : _L(" (auto)", " (خودکار)")) + "…");
var payload = {
provider: cfg.provider,
model: model,
compute_mode: cfg.compute_mode || "auto",
base_url: cfg.base_url || null,
prompt: p.userText,
system_prompt: p.systemText,
temperature: 0.4,
max_tokens: 4096,
num_ctx: 4096,
json_mode: false,
google_search: !!(state.search && cfg.provider === "gemini"),
attachments: attachments
};
return anPostGenerate(payload, ANALYZER_TIMEOUT_MS, state.abort ? state.abort.signal : undefined);
}
if (!isGemini) return attemptModel(cfg.model || null);
var chain = analyzerGeminiChain();
var manual = cfg.model && chain.indexOf(cfg.model) >= 0 ? cfg.model : null;
if (panel && typeof panel.runGeminiAuto === "function") {
return panel.runGeminiAuto({
chain: chain,
signal: state.abort ? state.abort.signal : null,
manualModel: manual,
request: function (model) { return attemptModel(model); },
onProgress: function (msg) { setProgress(true, 45, msg); }
});
}
return attemptModel(manual || chain[0] || null);
})
.then(function (data) {
var text = String((data && data.text) || "")
.replace(/<think>[\s\S]*?<\/think>/gi, "")
.trim();
var info = (data && data.info) || {};
var sources = Array.isArray(info.sources) ? info.sources : [];
if (!text) throw new Error(_L("Empty response. Try adjusting the instruction or input file.", "پاسخ خالی بود. دستور یا فایل ورودی را تغییر دهید."));
state.answeredModel = (info.provider || cfg.provider) + ":" + (info.model || cfg.model || "");
state.lastText = text;
state.lastSources = sources;
showOutput(text, sources);
var stageMsg = _L("Completed — Responder: ", "تکمیل شد — پاسخ‌دهنده: ") + state.answeredModel;
if (info.warnings && info.warnings.length) stageMsg += " · " + info.warnings.join(" ");
setProgress(true, 100, stageMsg);
})
.catch(function (e) {
if (e && e.name === "AbortError") {
setProgress(false, 0, "");
showError(_L("Stopped by user.", "اجرا توسط کاربر متوقف شد."));
} else {
setProgress(false, 0, "");
showError((e && e.message) || _L("Unknown execution error.", "خطای نامشخص در اجرا."));
}
})
.then(function () {
setBusy(false);
state.abort = null;
});
}
function showOutput(text, sources) {
if (!els.output) return;
els.output.classList.add("on");
els.body.innerHTML = renderRich(text);
els.body.setAttribute("dir", "auto");
var hasLtr = /[A-Za-z]/.test(text.slice(0, 200)) && !/[\u0600-\u06FF]/.test(text.slice(0, 200));
els.body.classList.toggle("ltr", hasLtr);
if (sources && sources.length && els.sources) {
var html = '<div class="az-sources-title">' + _L("Search Sources (", "منابع جستجو (") + sources.length + ")</div>";
sources.forEach(function (s) {
html += '<a href="' + esc(s.uri) + '" target="_blank" rel="noopener noreferrer">' +
esc(s.title || s.uri) + "</a>";
});
els.sources.innerHTML = html;
els.sources.style.display = "block";
} else if (els.sources) {
els.sources.style.display = "none";
els.sources.innerHTML = "";
}
}
function stopRun() {
if (!state.busy) return;
if (state.abort) {
try { state.abort.abort(); } catch (e) {  }
}
state.stopRequested = true;
if (state.pollTimer) { clearTimeout(state.pollTimer); state.pollTimer = null; }
}
function copyOutput() {
if (!state.lastText) return;
var done = function () {
if (!els.copy) return;
els.copy.textContent = _L("Copied!", "کپی شد!");
setTimeout(function () { if (els.copy) els.copy.textContent = _L("Copy", "کپی"); }, 1600);
};
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(state.lastText).then(done).catch(function () { fallbackCopy(state.lastText, done); });
} else {
fallbackCopy(state.lastText, done);
}
}
function downloadOutput() {
if (!state.lastText) return;
try {
var tid = (state.tool && state.tool.id) || "analysis";
var stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
var blob = new Blob([state.lastText], { type: "text/plain;charset=utf-8" });
var url = URL.createObjectURL(blob);
var a = document.createElement("a");
a.href = url;
a.download = "HZ_Analyzer_" + tid + "_" + stamp + ".txt";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
} catch (e) {
showError(_L("Failed to download output.", "دانلود خروجی ناموفق بود."));
}
}
function fallbackCopy(text, done) {
try {
var ta = document.createElement("textarea");
ta.value = text;
ta.style.position = "fixed";
ta.style.opacity = "0";
document.body.appendChild(ta);
ta.select();
document.execCommand("copy");
document.body.removeChild(ta);
done();
} catch (e) {
showError(_L("Copy blocked by the browser.", "کپی خروجی توسط مرورگر مسدود شد."));
}
}
function sendToPromptForge() {
if (!state.lastText) return;
var btn = document.querySelector('.tab-btn[data-tab="promptforge"]');
if (typeof window.switchTab === "function") window.switchTab("tab_promptforge", btn);
var idea = document.getElementById("pf_idea");
if (idea) {
idea.value = state.lastText;
idea.dispatchEvent(new Event("input", { bubbles: true }));
idea.focus();
} else {
showError(_L("PromptForge input field not found.", "ورودی مهندسی پرامپت پیدا نشد."));
}
}
function fieldRole(field) {
var type = String(field.type || "").toLowerCase();
if (type === "image" || type === "video" || type === "audio") return type;
var raw = (String(field.key || "") + " " + String(field.label || "") + " " + String(field.field_name || "")).toLowerCase();
if (raw.indexOf("system") !== -1 || raw.indexOf("سیستم") !== -1) return "system";
if (raw.indexOf("thinking") !== -1 || raw.indexOf("تفکر") !== -1) return "thinking";
if (raw.indexOf("prompt") !== -1 || raw.indexOf("دستور") !== -1 || raw.indexOf("متن") !== -1) return "prompt";
return "ignore";
}
function runCloud() {
var wf = findCloudWorkflow();
if (!wf) {
showError(_L("Cloud Engine workflow is not enabled for Analyzer.", "ورک‌فلوی موتور ابری برای تحلیل‌گر فعال نیست."));
return;
}
var schema = wf.schema || [];
if (!schema.length) {
showError(_L("Cloud Engine workflow schema is empty.", "ساختار ورودی ورک‌فلوی موتور ابری خالی است."));
return;
}
var p = composePrompts();
var fd = new FormData();
fd.append("episode", "analyzer");
fd.append("shot_id", String(state.tool.id || "tool") + "_" + Date.now());
fd.append("workflow_key", String(wf.key || ""));
var mapped = { system: false, prompt: false, thinking: false, image: false, video: false, audio: false };
schema.forEach(function (field) {
var role = fieldRole(field);
var key = field.key;
if (role === "image" || role === "video" || role === "audio") {
var f = state.media[role];
if (f) {
fd.append(key, f, f.name || (role + "_input"));
mapped[role] = true;
}
return;
}
if (role === "system") { fd.append(key, p.systemText); mapped.system = true; return; }
if (role === "prompt") { fd.append(key, p.userText); mapped.prompt = true; return; }
if (role === "thinking") { fd.append(key, state.thinking ? "true" : "false"); mapped.thinking = true; return; }
var dv = field.default;
if (dv !== undefined && dv !== null && dv !== "") fd.append(key, String(dv));
});
if (!mapped.prompt) {
var firstText = schema.filter(function (f) {
return ["image", "video", "audio"].indexOf(String(f.type || "")) === -1;
})[0];
if (firstText) fd.append(firstText.key, p.userText);
}
state.stopRequested = false;
state.abort = new AbortController();
setBusy(true);
setProgress(true, 6, _L("Uploading inputs to Gemma 4 Cloud…", "آپلود ورودی‌ها به موتور ابری…"));
fetch("/api/render-dynamic", {
method: "POST",
body: fd,
signal: state.abort.signal
})
.then(function (res) {
return res.json().then(function (d) {
if (!res.ok) throw new Error(d.detail || _L("Task submission failed.", "ثبت تسک ناموفق بود."));
return d;
});
})
.then(function (d) {
if (!d.job_id) throw new Error(_L("Task ID not received.", "شناسه تسک دریافت نشد."));
pollCloudJob(d.job_id);
})
.catch(function (e) {
if (e && e.name === "AbortError") {
setProgress(false, 0, "");
showError(_L("Stopped by user.", "اجرا توسط کاربر متوقف شد."));
} else {
setProgress(false, 0, "");
showError((e && e.message) || _L("Cloud Engine execution error.", "خطا در اجرای موتور ابری."));
}
setBusy(false);
state.abort = null;
});
}
function pollCloudJob(jobId) {
var started = Date.now();
function tick() {
if (state.stopRequested) {
setProgress(false, 0, "");
showError(_L("Stopped by user.", "اجرا توسط کاربر متوقف شد."));
setBusy(false);
state.abort = null;
return;
}
fetch("/api/jobs/" + encodeURIComponent(jobId), { cache: "no-store" })
.then(function (r) { return r.json(); })
.then(function (job) {
var pct = Number(job.progress || 0);
var elapsed = Math.round((Date.now() - started) / 1000);
setProgress(true, Math.max(6, Math.min(97, pct)), (job.stage || _L("Processing…", "در حال پردازش…")) + " (" + elapsed + "s)");
if (job.status === "done") {
finishCloud(job.result || {});
return;
}
if (job.status === "error") {
setProgress(false, 0, "");
showError(job.error || _L("Cloud Engine run failed.", "اجرای موتور ابری ناموفق بود."));
setBusy(false);
state.abort = null;
return;
}
state.pollTimer = setTimeout(tick, 1500);
})
.catch(function (e) {
setProgress(false, 0, "");
showError((e && e.message) || _L("Failed to poll task status.", "خطا در پیگیری وضعیت تسک."));
setBusy(false);
state.abort = null;
});
}
tick();
}
function finishCloud(result) {
var texts = (result && result.text_outputs) || [];
var text = (texts[0] || "").trim();
var urls = (result && (result.output_urls || result.media_urls)) || [];
function done(t) {
if (!t) {
setProgress(false, 0, "");
showError(_L("No text output received from Cloud Engine. Check the output folder.", "خروجی متنی از موتور ابری دریافت نشد. پوشه خروجی را بررسی کنید."));
setBusy(false);
state.abort = null;
return;
}
state.lastText = t;
state.lastSources = [];
showOutput(t, []);
setProgress(true, 100, _L("Completed.", "تکمیل شد."));
setBusy(false);
state.abort = null;
if (typeof window.loadWorkflows === "function") {
try { window.loadWorkflows(); } catch (e) {  }
}
}
if (text) { done(text); return; }
var txtUrl = (urls || []).filter(function (u) { return /\.txt(\?|$)/i.test(String(u)); })[0];
if (!txtUrl) { done(""); return; }
fetch(txtUrl, { cache: "no-store" })
.then(function (r) { return r.text(); })
.then(function (t) { done(String(t || "").trim()); })
.catch(function () { done(""); });
}
window.initAnalyzer = function () {
if (!buildShell()) return;
ensureStyles();
mountLlmBar();
if (!window.__azLlmSyncBound) {
window.__azLlmSyncBound = true;
window.addEventListener("llm-config-updated", function () {
renderEngineBar();
showWarnIfLarge();
});
}
if (state.specs) {
renderEngineBar();
markActiveTool();
return;
}
if (state.loadError) return;
loadSpecs().catch(function () {  });
};
window.refreshAnalyzerWorkflows = refreshAnalyzerWorkflows;
window.analyzerTestKey = function () {
setProgress(true, 12, _L("Testing Gemini key with the first model in the chain…", "در حال تست کلید Gemini با اولین مدل زنجیره…"));
return fetch("/api/gemini-key", {
method: "POST",
headers: { "Content-Type": "application/json" },
credentials: "same-origin",
body: JSON.stringify({ api_key: "", test_connection: true })
})
.then(function (r) {
return r.json().catch(function () { return {}; }).then(function (j) {
if (!r.ok) throw new Error(j.detail || (_L("Error ", "خطای ") + r.status));
return j;
});
})
.then(function (j) {
var answered = j.answered_model || j.tested_model || "—";
var tried = Array.isArray(j.tried_models) ? j.tried_models : [];
var msg = _L("Key is valid — Responder: ", "کلید معتبر است — پاسخ‌دهنده: ") + answered +
(tried.length > 1 ? _L(" (of " + tried.length + " chain models)", " (از " + tried.length + " مدل زنجیره)") : "") +
_L(" · Free Tier depends on your Google AI Studio account & region.", " · Free Tier به حساب و منطقهٔ Google AI Studio بستگی دارد.");
if (j.failed_models && j.failed_models.length) {
msg += _L(" · Skipped: ", " · رد شد: ") + j.failed_models.join(", ");
}
setProgress(true, 100, msg);
return j;
})
.catch(function (e) {
setProgress(false, 0, "");
showError(_L("Key test failed: ", "تست کلید ناموفق: ") + ((e && e.message) || _L("Unknown error", "خطای نامشخص")) +
_L(" · Free Tier availability depends on your Google AI Studio account and region.", " · در دسترس بودن Free Tier به حساب Google AI Studio و منطقهٔ جغرافیایی بستگی دارد."));
return null;
});
};
function applyAnalyzerLang() {
if (!state.built) return;
var st = $("az_side_title"); if (st) st.textContent = _L("Analysis Tools", "ابزارهای تحلیل");
var pl = $("az_prompt_label"); if (pl) pl.textContent = _L("Custom instruction or question (optional)", "دستور یا سوال دلخواه (اختیاری)");
if (els.prompt && state.tool) {
els.prompt.placeholder = _azPh(state.tool) || _L("Add an optional focus, question, or output requirement…", "اگر سوال یا تمرکز خاصی دارید اینجا بنویسید…");
}
var advSum = $("az_advanced_summary"); if (advSum) advSum.textContent = _L("Advanced · Prompt Settings", "پیشرفته · تنظیمات پرامپت");
var advNote = $("az_adv_note"); if (advNote) advNote.textContent = _L("Default instructions are kept in English for higher multimodal accuracy.", "پرامپت‌های پیش‌فرض برای دقت بالاتر مدل‌های چندرسانه‌ای به انگلیسی هستند.");
var dpLbl = $("az_default_prompt_label"); if (dpLbl) dpLbl.textContent = _L("Default Task Prompt (EN)", "پرامپت پیش‌فرض وظیفه (EN)");
var spLbl = $("az_system_prompt_label"); if (spLbl) spLbl.textContent = _L("System Prompt (Preview / Override)", "پرامپت سیستم (پیش‌نمایش / بازنویسی)");
if (els.resetPrompts) els.resetPrompts.textContent = _L("↺ Reset to Default", "↺ بازگشت به پیش‌فرض");
if (els.run) els.run.textContent = state.busy ? _L("Running…", "در حال اجرا…") : _L("Run Analysis", "اجرای تحلیل");
if (els.stop) els.stop.textContent = _L("Stop", "توقف");
var ot = $("az_out_title"); if (ot) ot.textContent = _L("Output", "خروجی");
if (els.copy) els.copy.textContent = _L("Copy", "کپی");
if (els.download) els.download.textContent = _L("Download (.txt)", "دانلود (.txt)");
if (els.toPf) els.toPf.textContent = _L("Send to PromptForge", "ارسال به مهندسی پرامپت");
if (els.title) els.title.textContent = state.tool ? _azTitle(state.tool, state.tool.id) : _L("Select a tool", "یک ابزار انتخاب کنید");
if (els.summary) els.summary.textContent = state.tool ? _azSummary(state.tool) : "";
if (state.specs) { renderSidebar(); markActiveTool(); }
renderEngineBar();
if (els.inputs) {
els.inputs.querySelectorAll(".az-media").forEach(function (box) {
var kind = box.getAttribute("data-kind");
var lbl = box.querySelector(".az-media-head > span:first-child");
if (lbl) lbl.textContent = mediaKindLabel(kind);
var hint = box.querySelector(".az-drop-hint");
if (hint) hint.textContent = _L("Drag and drop a file here or browse below.", "فایل را اینجا بکشید و رها کنید یا از پایین انتخاب نمایید.");
var meta = box.querySelector('[data-meta="' + kind + '"]');
if (meta && !state.media[kind]) meta.textContent = _L("No file", "بدون فایل");
var clr = box.querySelector("[data-clear]");
if (clr) clr.textContent = _L("Clear", "پاک کردن");
});
if (!Object.keys(state.media).length && state.tool && !(state.tool.inputs || []).filter(function (k) { return k !== "text"; }).length) {
els.inputs.innerHTML = '<div class="az-empty">' + _L("This tool accepts text input only.", "این ابزار فقط ورودی متنی می‌گیرد.") + "</div>";
}
showWarnIfLarge();
}
}
window.HZ_ON_LANG_CHANGE = window.HZ_ON_LANG_CHANGE || [];
window.HZ_ON_LANG_CHANGE.push(applyAnalyzerLang);
})();
