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
busy: false,
lastText: "",
lastSources: [],
abort: null,
built: false,
loadError: ""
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
function mediaKindLabel(kind) {
if (kind === "image") return "🖼️ تصویر";
if (kind === "video") return "🎬 ویدیو";
if (kind === "audio") return "🎵 صدا";
return kind;
}
function mimeOf(kind, file) {
if (file && file.type) return file.type;
if (kind === "image") return "image/png";
if (kind === "video") return "video/mp4";
return "audio/mpeg";
}
function ensureStyles() {
if ($("az_style")) return;
var css = [
"#tab_analyzer { direction: rtl; }",
".az-shell { display: grid; grid-template-columns: 250px minmax(0, 1fr); gap: 14px; direction: rtl; align-items: start; }",
".az-sidebar { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 12px; position: sticky; top: 10px; max-height: calc(100vh - 40px); display: flex; flex-direction: column; }",
".az-side-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12.5px; font-weight: bold; color: var(--text); padding-bottom: 9px; border-bottom: 1px solid var(--border); }",
".az-count { background: var(--hz-card-3); border: 1px solid var(--border); border-radius: 999px; padding: 1px 9px; font-size: 11px; color: var(--muted); }",
".az-list { overflow-y: auto; min-height: 0; padding-top: 8px; }",
".az-group { margin-bottom: 10px; }",
".az-group-title { display: flex; align-items: center; gap: 6px; font-size: 11px; font-weight: bold; color: var(--muted); margin: 8px 2px 6px; }",
".az-group-dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; }",
".az-tool { display: flex; align-items: center; gap: 7px; width: 100%; text-align: right; background: #12151d; border: 1px solid var(--border); border-right: 3px solid transparent; border-radius: 9px; padding: 8px 9px; margin-bottom: 6px; cursor: pointer; font-family: inherit; font-size: 12px; color: var(--text); transition: background .15s, border-color .15s; }",
".az-tool:hover { background: #1b1f2a; }",
".az-tool.active { background: #1c2333; font-weight: bold; }",
".az-main { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 14px; min-width: 0; display: flex; flex-direction: column; gap: 12px; }",
".az-engine { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding-bottom: 11px; border-bottom: 1px solid var(--border); }",
".az-eng-btn { display: inline-flex; align-items: center; gap: 6px; background: #12151d; border: 1px solid var(--border); border-radius: 999px; padding: 7px 13px; cursor: pointer; font-family: inherit; font-size: 12px; color: var(--muted); }",
".az-eng-btn.active { color: var(--text); font-weight: bold; border-color: var(--accent); background: #14202c; box-shadow: inset 0 0 0 1px rgba(56,189,248,.25); }",
".az-toggle { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--text); background: #12151d; border: 1px solid var(--border); border-radius: 999px; padding: 5px 11px; white-space: nowrap; cursor: pointer; }",
".az-toggle input { width: auto; margin: 0; accent-color: var(--accent); }",
".az-toggle small { color: var(--muted); font-size: 10px; }",
".az-tool-head { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; }",
".az-tool-title { font-size: 15px; font-weight: bold; color: var(--text); }",
".az-badge { font-size: 10.5px; color: var(--muted); border: 1px solid var(--border); border-radius: 999px; padding: 2px 9px; direction: ltr; }",
".az-inputs { display: flex; flex-direction: column; gap: 10px; }",
".az-media { border: 1px dashed var(--border); border-radius: 10px; padding: 10px; background: #12151d; }",
".az-media-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 11.5px; color: var(--muted); margin-bottom: 8px; }",
".az-media input[type=file] { width: 100%; font-size: 11.5px; color: var(--muted); }",
".az-prev { margin-top: 8px; display: flex; align-items: flex-start; gap: 10px; flex-wrap: wrap; }",
".az-prev img, .az-prev video { max-width: 240px; max-height: 160px; border-radius: 8px; border: 1px solid var(--border); }",
".az-prev audio { width: 100%; max-width: 320px; }",
".az-filemeta { font-size: 10.5px; color: var(--muted); direction: ltr; text-align: right; line-height: 1.8; }",
".az-warn { font-size: 11px; color: #f59e0b; margin-top: 6px; line-height: 1.7; }",
".az-label { font-size: 11.5px; color: var(--muted); margin-bottom: 6px; display: block; }",
"#az_prompt { width: 100%; min-height: 92px; resize: vertical; background: var(--hz-input-bg); color: var(--text); border: 1px solid var(--border); border-radius: 10px; padding: 10px; font-family: inherit; font-size: 12.5px; line-height: 1.9; direction: rtl; text-align: right; box-sizing: border-box; }",
".az-actions { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; }",
".az-run { background: linear-gradient(135deg, var(--hz-accent), var(--hz-accent-2)); color: var(--hz-accent-ink, #04121d); border: 0; border-radius: 10px; padding: 10px 20px; font-family: inherit; font-size: 13px; font-weight: bold; cursor: pointer; }",
".az-run:disabled { opacity: .45; cursor: not-allowed; }",
".az-stop { background: #2a1215; color: #ef4444; border: 1px solid #7f1d1d; border-radius: 10px; padding: 10px 15px; font-family: inherit; font-size: 12.5px; font-weight: bold; cursor: pointer; }",
".az-stop:disabled { opacity: .4; cursor: not-allowed; }",
".az-progress { display: none; flex-direction: column; gap: 6px; }",
".az-progress.on { display: flex; }",
".az-bar { height: 7px; background: var(--hz-card-3); border: 1px solid var(--border); border-radius: 999px; overflow: hidden; }",
".az-bar i { display: block; height: 100%; width: 0%; background: linear-gradient(90deg, var(--hz-accent), var(--hz-accent-2)); transition: width .35s ease; }",
".az-stage { font-size: 11px; color: var(--muted); line-height: 1.8; }",
".az-err { display: none; background: #2a1215; border: 1px solid #7f1d1d; color: #fca5a5; border-radius: 9px; padding: 9px 11px; font-size: 12px; line-height: 1.9; }",
".az-err.on { display: block; }",
".az-output { display: none; border: 1px solid var(--border); border-radius: 11px; background: var(--hz-card); padding: 12px; }",
".az-output.on { display: block; }",
".az-out-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; padding-bottom: 9px; margin-bottom: 10px; border-bottom: 1px solid var(--border); }",
".az-out-title { font-size: 12px; font-weight: bold; color: var(--text); }",
".az-out-actions { display: flex; gap: 7px; flex-wrap: wrap; }",
".az-mini { background: var(--hz-card); color: var(--text); border: 1px solid var(--border); border-radius: 8px; padding: 6px 11px; font-family: inherit; font-size: 11.5px; cursor: pointer; }",
".az-mini:hover { border-color: var(--accent); }",
".az-body { font-size: 12.5px; line-height: 2; color: var(--text); white-space: pre-wrap; word-break: break-word; direction: rtl; text-align: right; }",
".az-body.ltr { direction: ltr; text-align: left; }",
".az-body h1, .az-body h2, .az-body h3, .az-body h4 { font-size: 13px; margin: 12px 0 6px; color: var(--accent); }",
".az-body code { background: #1b1f2a; border: 1px solid var(--border); border-radius: 5px; padding: 1px 5px; font-family: Consolas, monospace; font-size: 11.5px; direction: ltr; display: inline-block; }",
".az-body pre { background: #12151d; border: 1px solid var(--border); border-radius: 8px; padding: 10px; overflow-x: auto; direction: ltr; text-align: left; }",
".az-body pre code { border: 0; background: none; padding: 0; display: block; }",
".az-sources { margin-top: 11px; border-top: 1px dashed var(--border); padding-top: 9px; }",
".az-sources-title { font-size: 11px; color: var(--muted); margin-bottom: 6px; }",
".az-sources a { display: block; font-size: 11.5px; color: #7dd3fc; text-decoration: none; line-height: 1.9; direction: ltr; text-align: left; word-break: break-all; }",
".az-sources a:hover { text-decoration: underline; }",
".az-empty { font-size: 12px; color: var(--muted); line-height: 1.9; padding: 14px; text-align: center; border: 1px dashed var(--border); border-radius: 10px; }",
".az-keybar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; background: #12151d; border: 1px solid var(--border); border-radius: 10px; padding: 8px 10px; }",
".az-key-label { font-size: 11.5px; color: var(--muted); white-space: nowrap; }",
"#az_gemini_key_input { flex: 1 1 220px; min-width: 160px; background: var(--hz-input-bg); color: var(--text); border: 1px solid var(--border); border-radius: 8px; padding: 7px 9px; font-family: Consolas, monospace; font-size: 11.5px; direction: ltr; text-align: left; box-sizing: border-box; }",
"#az_gemini_key_input:focus { outline: none; border-color: var(--accent); }",
".az-key-badge { font-size: 10.5px; border: 1px solid var(--border); border-radius: 999px; padding: 3px 9px; color: var(--muted); white-space: nowrap; }",
".az-key-badge.ok { color: #86efac; border-color: #14532d; background: #052e16; }",
".az-key-badge.warn { color: #fcd34d; border-color: #78350f; background: #2a1c05; }",
".az-key-badge.bad { color: #fca5a5; border-color: #7f1d1d; background: #2a0f12; }",
".az-key-msg { display: none; font-size: 11px; line-height: 1.8; color: var(--muted); }",
".az-key-msg.on { display: block; }",
".az-key-msg.ok { color: #86efac; }",
".az-key-msg.bad { color: #fca5a5; }",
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
'    <div class="az-side-head"><span>🔎 ابزارهای تحلیل</span><span class="az-count" id="az_count">0</span></div>',
'    <div class="az-list" id="az_tool_list"><div class="az-empty">در حال بارگذاری…</div></div>',
'  </aside>',
'  <section class="az-main">',
'    <div class="az-engine" id="az_engine_bar"></div>',
'    <div id="az_llm_bar"></div>',
'    <div class="az-tool-head">',
'      <span class="az-tool-title" id="az_tool_title">یک ابزار انتخاب کنید</span>',
'      <span class="az-badge" id="az_tool_badge">—</span>',
'    </div>',
'    <div class="az-inputs" id="az_inputs"></div>',
'    <div>',
'      <label class="az-label" for="az_prompt">دستور یا سوال دلخواه (اختیاری)</label>',
'      <textarea id="az_prompt" dir="rtl" placeholder="اگر دستور خاصی دارید اینجا بنویسید…"></textarea>',
'    </div>',
'    <div class="az-actions">',
'      <button type="button" class="az-run" id="az_run">▶️ اجرا</button>',
'      <button type="button" class="az-stop" id="az_stop" disabled>⏹️ توقف</button>',
'    </div>',
'    <div class="az-progress" id="az_progress">',
'      <div class="az-bar"><i id="az_bar_fill"></i></div>',
'      <div class="az-stage" id="az_stage"></div>',
'    </div>',
'    <div class="az-err" id="az_err"></div>',
'    <div class="az-output" id="az_output">',
'      <div class="az-out-head">',
'        <span class="az-out-title">📄 خروجی</span>',
'        <span class="az-out-actions">',
'          <button type="button" class="az-mini" id="az_copy">📋 کپی خروجی</button>',
'          <button type="button" class="az-mini" id="az_to_pf" style="display:none;">✨ ارسال به مهندسی پرامپت</button>',
'        </span>',
'      </div>',
'      <div class="az-body" id="az_body"></div>',
'      <div class="az-sources" id="az_sources" style="display:none;"></div>',
'    </div>',
'  </section>',
'</div>'
].join("\n");
els.list = $("az_tool_list");
els.count = $("az_count");
els.engineBar = $("az_engine_bar");
els.title = $("az_tool_title");
els.badge = $("az_tool_badge");
els.inputs = $("az_inputs");
els.prompt = $("az_prompt");
els.run = $("az_run");
els.stop = $("az_stop");
els.progress = $("az_progress");
els.barFill = $("az_bar_fill");
els.stage = $("az_stage");
els.err = $("az_err");
els.output = $("az_output");
els.body = $("az_body");
els.sources = $("az_sources");
els.copy = $("az_copy");
els.toPf = $("az_to_pf");
els.run.addEventListener("click", run);
els.stop.addEventListener("click", stopRun);
els.copy.addEventListener("click", copyOutput);
els.toPf.addEventListener("click", sendToPromptForge);
mountLlmBar();
host.dataset.azBuilt = "1";
state.built = true;
return true;
}
function loadSpecs() {
return fetch(SPECS_URL, { cache: "no-store" })
.then(function (r) {
return r.json().then(function (d) {
if (!r.ok) throw new Error(d.detail || "خطا در دریافت مشخصات ابزارها");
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
state.loadError = e.message || "خطا در دریافت مشخصات ابزارها";
if (els.list) {
els.list.innerHTML = '<div class="az-empty">⚠️ ' + esc(state.loadError) + "</div>";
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
esc(g.color) + '"></span>' + esc(g.title || gid) + "</div>";
tools.forEach(function (t) {
var color = t.color || g.color || "#38bdf8";
html += '<button type="button" class="az-tool" data-tool="' + esc(t.id) +
'" style="border-right-color:' + esc(color) + '">' +
'<span style="color:' + esc(color) + '">●</span>' +
"<span>" + esc(t.title || t.id) + "</span></button>";
});
html += "</div>";
});
els.list.innerHTML = html || '<div class="az-empty">ابزاری تعریف نشده است.</div>';
els.count.textContent = String(state.tools.length);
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
var html = "";
html += '<button type="button" class="az-eng-btn' + (state.engine === GOOGLE ? " active" : "") +
'" data-engine="' + GOOGLE + '">🤖 موتور LLM (Gemini / Ollama / OpenAI)</button>';
if (cloudWf) {
html += '<button type="button" class="az-eng-btn' + (state.engine === CLOUD ? " active" : "") +
'" data-engine="' + CLOUD + '">☁️ Gemma 4 (موتور ابری)</button>';
}
if (state.engine === GOOGLE && llmProv === "gemini") {
html += '<label class="az-toggle"><input type="checkbox" id="az_search"' +
(state.search ? " checked" : "") + "> 🌐 جستجوی زنده اینترنت (Google Search)</label>";
} else if (state.engine === CLOUD) {
html += '<label class="az-toggle"><input type="checkbox" id="az_thinking"' +
(state.thinking ? " checked" : "") + "> 🧠 تفکر عمیق (Thinking) <small>مصرف کردیت بیشتر</small></label>";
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
state.tool = tool;
state.media = {};
markActiveTool();
if (els.title) els.title.textContent = tool.title || tool.id;
if (els.badge) els.badge.textContent = (tool.group || "") + " · " + (tool.id || "");
if (els.prompt) {
els.prompt.value = tool.default_prompt || "";
els.prompt.placeholder = tool.placeholder_fa || "دستور یا سوال دلخواه (اختیاری)";
}
if (els.toPf) els.toPf.style.display = tool.send_to_pf ? "inline-block" : "none";
clearError();
hideOutput();
renderInputs();
}
function renderInputs() {
if (!els.inputs || !state.tool) return;
var kinds = (state.tool.inputs || []).filter(function (k) { return k !== "text"; });
if (!kinds.length) {
els.inputs.innerHTML = '<div class="az-empty">این ابزار فقط متن می‌گیرد.</div>';
return;
}
var html = "";
kinds.forEach(function (kind) {
html += '<div class="az-media" data-kind="' + esc(kind) + '">' +
'<div class="az-media-head"><span>' + esc(mediaKindLabel(kind)) + '</span>' +
'<span class="az-filemeta" data-meta="' + esc(kind) + '">فایلی انتخاب نشده</span></div>' +
'<input type="file" data-file="' + esc(kind) + '" accept="' + esc(kind) + '/*">' +
'<div class="az-prev" data-prev="' + esc(kind) + '"></div>' +
'<div class="az-warn" data-warn="' + esc(kind) + '" style="display:none;"></div>' +
"</div>";
});
els.inputs.innerHTML = html;
els.inputs.querySelectorAll("input[type=file]").forEach(function (inp) {
inp.addEventListener("change", function () {
var kind = inp.dataset.file;
var f = inp.files && inp.files[0];
if (f) state.media[kind] = f; else delete state.media[kind];
renderPreview(kind, f);
showWarnIfLarge();
});
});
}
function renderPreview(kind, file) {
var box = els.inputs.querySelector('[data-prev="' + kind + '"]');
var meta = els.inputs.querySelector('[data-meta="' + kind + '"]');
if (!box) return;
if (!file) {
box.innerHTML = "";
if (meta) meta.textContent = "فایلی انتخاب نشده";
return;
}
var url = URL.createObjectURL(file);
var html = "";
if (kind === "image") {
html = '<img src="' + url + '" alt="preview">';
} else if (kind === "video") {
html = '<video src="' + url + '" controls preload="metadata"></video>';
} else {
html = '<audio src="' + url + '" controls preload="metadata"></audio>';
}
html += '<div class="az-filemeta">' + esc(file.name) + "<br>" + esc(fmtBytes(file.size)) + "</div>";
html += '<button type="button" class="az-mini" data-clear="' + esc(kind) + '">✖ پاک کردن</button>';
box.innerHTML = html;
if (meta) meta.textContent = fmtBytes(file.size);
var clr = box.querySelector('[data-clear]');
if (clr) {
clr.addEventListener("click", function () {
delete state.media[kind];
var inp = els.inputs.querySelector('[data-file="' + kind + '"]');
if (inp) inp.value = "";
renderPreview(kind, null);
showWarnIfLarge();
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
w.textContent = "⚠️ حجم فایل بیش از " + MAX_GOOGLE_MB +
" مگابایت است؛ ممکن است سهمیه Google Free Tier رد شود. برای فایل‌های بزرگ‌تر از موتور ابری استفاده کنید.";
} else if (nonImg) {
w.style.display = "block";
w.textContent = "⚠️ فایل‌های ویدیو و صدا فقط در Gemini یا موتور ابری (Gemma 4) پشتیبانی می‌شوند؛ در " +
prov + " نادیده گرفته می‌شوند.";
} else {
w.style.display = "none";
w.textContent = "";
}
});
}
function showError(msg) {
if (!els.err) return;
els.err.textContent = "❌ " + msg;
els.err.classList.add("on");
}
function clearError() {
if (!els.err) return;
els.err.textContent = "";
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
if (els.stage && msg) els.stage.textContent = msg;
}
function setBusy(isBusy) {
state.busy = !!isBusy;
if (els.run) {
els.run.disabled = !!isBusy;
els.run.textContent = isBusy ? "⏳ در حال اجرا…" : "▶️ اجرا";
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
function fileToBase64(file) {
return new Promise(function (resolve, reject) {
var fr = new FileReader();
fr.onload = function () {
var s = String(fr.result || "");
var idx = s.indexOf(",");
resolve(idx >= 0 ? s.slice(idx + 1) : s);
};
fr.onerror = function () { reject(new Error("خواندن فایل ناموفق بود.")); };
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
if (!state.tool) { showError("ابتدا یک ابزار انتخاب کنید."); return; }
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
var te = new Error("زمان پاسخ‌دهی سرور به پایان رسید.");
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
var systemText = state.tool.system_prompt || "";
var userText = (els.prompt && els.prompt.value.trim()) || state.tool.default_prompt || "";
var isGemini = cfg.provider === "gemini";
state.abort = new AbortController();
setBusy(true);
setProgress(true, 15, "آماده‌سازی و ارسال به " + cfg.provider + (cfg.model ? " (" + cfg.model + ")" : "") + "…");
buildAttachments()
.then(function (attachments) {
function attemptModel(model) {
if (state.abort && state.abort.signal.aborted) return Promise.reject(new DOMException("Aborted", "AbortError"));
setProgress(true, 45, "در حال پردازش با " + cfg.provider + (model ? ":" + model : " (خودکار)") + "…");
var payload = {
provider: cfg.provider,
model: model,
compute_mode: cfg.compute_mode || "auto",
base_url: cfg.base_url || null,
prompt: userText,
system_prompt: systemText,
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
if (!text) throw new Error("پاسخ خالی بود. دستور یا فایل ورودی را تغییر دهید.");
state.answeredModel = (info.provider || cfg.provider) + ":" + (info.model || cfg.model || "");
state.lastText = text;
state.lastSources = sources;
showOutput(text, sources);
var stageMsg = "✅ تکمیل شد — پاسخ‌دهنده: " + state.answeredModel;
if (info.warnings && info.warnings.length) stageMsg += " · ⚠️ " + info.warnings.join(" ");
setProgress(true, 100, stageMsg);
})
.catch(function (e) {
if (e && e.name === "AbortError") {
setProgress(false, 0, "");
showError("اجرا توسط کاربر متوقف شد.");
} else {
setProgress(false, 0, "");
showError((e && e.message) || "خطای نامشخص در اجرا.");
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
var hasLtr = /[A-Za-z]/.test(text.slice(0, 200)) && !/[\u0600-\u06FF]/.test(text.slice(0, 200));
els.body.classList.toggle("ltr", hasLtr);
if (sources && sources.length && els.sources) {
var html = '<div class="az-sources-title">🌐 منابع جستجو (' + sources.length + ")</div>";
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
var old = "📋 کپی خروجی";
els.copy.textContent = "✅ کپی شد!";
setTimeout(function () { els.copy.textContent = old; }, 1600);
};
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(state.lastText).then(done).catch(function () { fallbackCopy(state.lastText, done); });
} else {
fallbackCopy(state.lastText, done);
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
showError("کپی خروجی توسط مرورگر مسدود شد.");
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
showError("ورودی مهندسی پرامپت پیدا نشد.");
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
showError("ورک‌فلوی موتور ابری برای تحلیل‌گر فعال نیست.");
return;
}
var schema = wf.schema || [];
if (!schema.length) {
showError("ساختار ورودی ورک‌فلوی موتور ابری خالی است.");
return;
}
var userText = (els.prompt && els.prompt.value.trim()) || state.tool.default_prompt || "";
var systemText = state.tool.system_prompt || "";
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
if (role === "system") { fd.append(key, systemText); mapped.system = true; return; }
if (role === "prompt") { fd.append(key, userText); mapped.prompt = true; return; }
if (role === "thinking") { fd.append(key, state.thinking ? "true" : "false"); mapped.thinking = true; return; }
var dv = field.default;
if (dv !== undefined && dv !== null && dv !== "") fd.append(key, String(dv));
});
if (!mapped.prompt) {
var firstText = schema.filter(function (f) {
return ["image", "video", "audio"].indexOf(String(f.type || "")) === -1;
})[0];
if (firstText) fd.append(firstText.key, userText);
}
state.stopRequested = false;
state.abort = new AbortController();
setBusy(true);
setProgress(true, 6, "آپلود ورودی‌ها به موتور ابری…");
fetch("/api/render-dynamic", {
method: "POST",
body: fd,
signal: state.abort.signal
})
.then(function (res) {
return res.json().then(function (d) {
if (!res.ok) throw new Error(d.detail || "ثبت تسک ناموفق بود.");
return d;
});
})
.then(function (d) {
if (!d.job_id) throw new Error("شناسه تسک دریافت نشد.");
pollCloudJob(d.job_id);
})
.catch(function (e) {
if (e && e.name === "AbortError") {
setProgress(false, 0, "");
showError("اجرا توسط کاربر متوقف شد.");
} else {
setProgress(false, 0, "");
showError((e && e.message) || "خطا در اجرای موتور ابری.");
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
showError("اجرا توسط کاربر متوقف شد.");
setBusy(false);
state.abort = null;
return;
}
fetch("/api/jobs/" + encodeURIComponent(jobId), { cache: "no-store" })
.then(function (r) { return r.json(); })
.then(function (job) {
var pct = Number(job.progress || 0);
var elapsed = Math.round((Date.now() - started) / 1000);
setProgress(true, Math.max(6, Math.min(97, pct)), (job.stage || "در حال پردازش…") + " (" + elapsed + " ثانیه)");
if (job.status === "done") {
finishCloud(job.result || {});
return;
}
if (job.status === "error") {
setProgress(false, 0, "");
showError(job.error || "اجرای موتور ابری ناموفق بود.");
setBusy(false);
state.abort = null;
return;
}
state.pollTimer = setTimeout(tick, 1500);
})
.catch(function (e) {
setProgress(false, 0, "");
showError((e && e.message) || "خطا در پیگیری وضعیت تسک.");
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
showError("خروجی متنی از موتور ابری دریافت نشد. پوشه خروجی را بررسی کنید.");
setBusy(false);
state.abort = null;
return;
}
state.lastText = t;
state.lastSources = [];
showOutput(t, []);
setProgress(true, 100, "✅ تکمیل شد.");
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
setProgress(true, 12, "⏳ در حال تست کلید Gemini با اولین مدل زنجیره…");
return fetch("/api/gemini-key", {
method: "POST",
headers: { "Content-Type": "application/json" },
credentials: "same-origin",
body: JSON.stringify({ api_key: "", test_connection: true })
})
.then(function (r) {
return r.json().catch(function () { return {}; }).then(function (j) {
if (!r.ok) throw new Error(j.detail || ("خطای " + r.status));
return j;
});
})
.then(function (j) {
var answered = j.answered_model || j.tested_model || "—";
var tried = Array.isArray(j.tried_models) ? j.tried_models : [];
var msg = "✅ کلید معتبر است — پاسخ‌دهنده: " + answered +
(tried.length > 1 ? " (از " + tried.length + " مدل زنجیره)" : "") +
" · Free Tier به حساب و منطقهٔ Google AI Studio بستگی دارد.";
if (j.failed_models && j.failed_models.length) {
msg += " · رد شد: " + j.failed_models.join(" ، ");
}
setProgress(true, 100, msg);
return j;
})
.catch(function (e) {
setProgress(false, 0, "");
showError("تست کلید ناموفق: " + ((e && e.message) || "خطای نامشخص") +
" · در دسترس بودن Free Tier به حساب Google AI Studio و منطقهٔ جغرافیایی بستگی دارد.");
return null;
});
};
})();
