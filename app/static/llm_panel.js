(function () {
"use strict";
var STORAGE_KEY = "tss_llm_config_v1";
var VALID_PROVIDERS = ["gemini", "ollama", "openai"];
var OPENAI_PRESETS = [
{ label: "OpenAI", url: "https://api.openai.com/v1", model: "gpt-4o-mini" },
{ label: "DeepSeek", url: "https://api.deepseek.com/v1", model: "deepseek-chat" },
{ label: "OpenRouter", url: "https://openrouter.ai/api/v1", model: "openai/gpt-4o-mini" },
{ label: "Groq", url: "https://api.groq.com/openai/v1", model: "llama-3.3-70b-versatile" },
{ label: "LM Studio", url: "http://127.0.0.1:1234/v1", model: "local-model" }
];
var DEFAULT_STATE = {
provider: "gemini",
compute_mode: "auto",
model_by_provider: {
gemini: "auto",
ollama: "auto",
openai: "gpt-4o-mini"
},
openai_base_url: "https://api.openai.com/v1",
ollama_base_url: "http://127.0.0.1:11434"
};
var statusCache = null;
var liveModelsCache = {
gemini: null,
ollama: null,
openai: null
};
var instances = [];
var VERIFIED_GEMINI_FREE_TIER = [
"gemini-4-hydrogen",
"gemini-3.8-flash",
"gemini-3.6-flash",
"gemini-3.5-flash-lite",
"gemini-3.1-flash-lite"
];
var GEMINI_MAX_ROUNDS = 3;
var GEMINI_ROUND_PAUSE_MS = 1200;
var autoState = { pinnedModel: null };
function getPinnedModel() {
return autoState.pinnedModel || null;
}
function notifyAutoPinChanged(source) {
instances.forEach(function (inst) {
if (inst && typeof inst.updateAutoPin === "function") {
try { inst.updateAutoPin(); } catch (e) {  }
}
});
if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
try {
window.dispatchEvent(new CustomEvent("llm-auto-pin-updated", {
detail: { pinned: getPinnedModel(), source: source || "" }
}));
} catch (e) {  }
}
}
function setPinnedModel(model) {
var m = String(model || "").trim() || null;
if (m && VERIFIED_GEMINI_FREE_TIER.indexOf(m) === -1) m = null;
if (autoState.pinnedModel === m) return m;
autoState.pinnedModel = m;
notifyAutoPinChanged("set");
return m;
}
function resetPinnedModel() {
autoState.pinnedModel = null;
notifyAutoPinChanged("reset");
return null;
}
function _abortErr() {
if (typeof DOMException !== "undefined") return new DOMException("Aborted", "AbortError");
var e = new Error("Aborted");
e.name = "AbortError";
return e;
}
function _isAbort(err, signal) {
if (signal && signal.aborted) return true;
return !!(err && err.name === "AbortError");
}
function _isAuthErr(err, detail) {
var st = err && (err.upstreamStatus || err.status);
if (st === 401 || st === 403) return true;
var d = String(detail || (err && err.message) || "");
return /HTTP\s+(401|403)\b/.test(d) || /نامعتبر|دسترسی ندارد/.test(d);
}
function _statusOf(err, detail) {
var st = (err && (err.upstreamStatus || err.status)) || null;
var m = String(detail || "").match(/HTTP\s+(\d{3})/);
if (m) st = st || parseInt(m[1], 10);
return st;
}
function _isRetriable(err, st) {
if (err && (err.name === "TimeoutError" || err.retriable || err.code === "NETWORK")) return true;
return st === 400 || st === 404 || st === 429 || st === 500 || st === 502 || st === 503 || st === 504 || st === 408;
}
function _sleepAbortable(ms, signal) {
return new Promise(function (resolve, reject) {
if (signal && signal.aborted) return reject(_abortErr());
if (!ms || ms <= 0) return resolve();
var timer = setTimeout(function () { cleanup(); resolve(); }, ms);
function onAbort() { cleanup(); reject(_abortErr()); }
function cleanup() {
clearTimeout(timer);
if (signal && signal.removeEventListener) signal.removeEventListener("abort", onAbort);
}
if (signal && signal.addEventListener) signal.addEventListener("abort", onAbort, { once: true });
});
}
function runGeminiAuto(opts) {
opts = opts || {};
var chain = (Array.isArray(opts.chain) && opts.chain.length ? opts.chain : VERIFIED_GEMINI_FREE_TIER).slice();
var L = chain.length;
var maxRounds = opts.maxRounds || GEMINI_MAX_ROUNDS;
var totalSteps = maxRounds * L;
var signal = opts.signal || null;
var request = opts.request;
var onProgress = typeof opts.onProgress === "function" ? opts.onProgress : function () {};
var manual = opts.manualModel && opts.manualModel !== "auto" ? String(opts.manualModel) : null;
var pauseMs = opts.roundPauseMs != null ? opts.roundPauseMs : GEMINI_ROUND_PAUSE_MS;
function _L(en, fa) {
return (typeof window !== "undefined" && window.L) ? window.L(en, fa) : en;
}
function allFailedError(attempts) {
var e = new Error(_L(
"After 3 full rounds through all free models, none responded. Please check your API key, proxy, or daily quota.",
"پس از ۳ دور بررسی کامل تمام مدل‌های رایگان، هیچ‌کدام پاسخ ندادند. لطفاً کلید API، پروکسی یا سهمیه روزانه را بررسی کنید."
));
e.code = "ALL_ROUNDS_FAILED";
e.attempts = attempts;
return e;
}
function autoLoop(step, startIdx, preservePin) {
if (signal && signal.aborted) return Promise.reject(_abortErr());
if (step >= totalSteps) {
if (!preservePin) setPinnedModel(null);
return Promise.reject(allFailedError(step));
}
var idx = (startIdx + step) % L;
var model = chain[idx];
var round = Math.floor(step / L) + 1;
var nextModel = chain[(startIdx + step + 1) % L];
return Promise.resolve()
.then(function () {
return request(model, { round: round, step: step + 1, totalSteps: totalSteps });
})
.then(function (res) {
if (!preservePin) setPinnedModel(model);
return res;
})
.catch(function (err) {
if (_isAbort(err, signal)) throw err;
var detail = String((err && err.message) || "");
if (_isAuthErr(err, detail)) throw err;
var st = _statusOf(err, detail);
if (!_isRetriable(err, st)) throw err;
if (!preservePin && getPinnedModel() === model) setPinnedModel(null);
onProgress(_L(
"⏭️ " + model + " (HTTP " + (st || "ERR") + " | Round " + round + "/" + maxRounds + ") — trying " + nextModel + "...",
"⏭️ " + model + " (HTTP " + (st || "ERR") + " | دور " + round + "/" + maxRounds + ") — تلاش با " + nextModel + "..."
), {
model: model, status: st, round: round, next: nextModel
});
var nextStep = step + 1;
if (nextStep % L === 0 && nextStep < totalSteps) {
return _sleepAbortable(pauseMs, signal).then(function () {
return autoLoop(nextStep, startIdx, preservePin);
});
}
return autoLoop(nextStep, startIdx, preservePin);
});
}
if (manual) {
var manualIdx = chain.indexOf(manual);
var manualNext = manualIdx >= 0 ? chain[(manualIdx + 1) % L] : chain[0];
onProgress(_L("⏳ Trying " + manual + "…", "⏳ تلاش با " + manual + "…"), { model: manual, round: 1, manual: true });
return Promise.resolve()
.then(function () {
return request(manual, { round: 1, step: 1, totalSteps: 1, manual: true });
})
.catch(function (err) {
if (_isAbort(err, signal)) throw err;
var detail = String((err && err.message) || "");
if (_isAuthErr(err, detail)) throw err;
var st = _statusOf(err, detail);
if (!_isRetriable(err, st)) throw err;
onProgress(_L(
"⏭️ " + manual + " (HTTP " + (st || "ERR") + ") — trying " + manualNext + "...",
"⏭️ " + manual + " (HTTP " + (st || "ERR") + ") — تلاش با " + manualNext + "..."
), {
model: manual, status: st, next: manualNext, manual: true
});
return autoLoop(0, 0, true);
});
}
var pinned = getPinnedModel();
var startIdx = (pinned && chain.indexOf(pinned) >= 0) ? chain.indexOf(pinned) : 0;
return autoLoop(0, startIdx, false);
}
function esc(s) {
return String(s == null ? "" : s)
.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
.replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function loadPrefs() {
var cfg = {
provider: DEFAULT_STATE.provider,
compute_mode: DEFAULT_STATE.compute_mode,
model_by_provider: {
gemini: DEFAULT_STATE.model_by_provider.gemini,
ollama: DEFAULT_STATE.model_by_provider.ollama,
openai: DEFAULT_STATE.model_by_provider.openai
},
openai_base_url: DEFAULT_STATE.openai_base_url,
ollama_base_url: DEFAULT_STATE.ollama_base_url
};
try {
var raw = localStorage.getItem(STORAGE_KEY);
if (raw) {
var parsed = JSON.parse(raw);
if (parsed && typeof parsed === "object") {
if (VALID_PROVIDERS.indexOf(parsed.provider) !== -1) cfg.provider = parsed.provider;
if (["auto", "gpu", "cpu"].indexOf(parsed.compute_mode) !== -1) cfg.compute_mode = parsed.compute_mode;
if (parsed.model_by_provider && typeof parsed.model_by_provider === "object") {
VALID_PROVIDERS.forEach(function (p) {
if (typeof parsed.model_by_provider[p] === "string" && parsed.model_by_provider[p].trim()) {
cfg.model_by_provider[p] = parsed.model_by_provider[p].trim();
}
});
}
if (typeof parsed.openai_base_url === "string" && parsed.openai_base_url.trim()) {
cfg.openai_base_url = parsed.openai_base_url.trim();
}
if (typeof parsed.ollama_base_url === "string" && parsed.ollama_base_url.trim()) {
cfg.ollama_base_url = parsed.ollama_base_url.trim();
}
}
}
} catch (e) {  }
return cfg;
}
var sharedPrefs = loadPrefs();
function savePrefs(sourceId) {
try {
localStorage.setItem(STORAGE_KEY, JSON.stringify(sharedPrefs));
} catch (e) {  }
broadcastUpdate(sourceId);
}
function broadcastUpdate(sourceId) {
instances.forEach(function (inst) {
if (inst.id !== sourceId) inst.render();
});
try {
window.dispatchEvent(new CustomEvent("llm-config-updated", {
detail: { source: sourceId || "llm_bar", config: getConfig() }
}));
} catch (e) {  }
}
function ensureStyles() {
if (document.getElementById("llm_bar_style")) return;
var css = [
".llm-bar { background: var(--hz-card-2); border: 1px solid var(--hz-border, var(--border)); border-radius: 10px; padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; }",
".llm-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }",
".llm-prov-group { display: inline-flex; gap: 5px; flex-wrap: wrap; }",
".llm-prov-btn { display: inline-flex; align-items: center; gap: 5px; background: var(--hz-btn-bg, var(--hz-card-3)); border: 1px solid var(--hz-border, var(--border)); color: var(--hz-muted, var(--muted)); border-radius: 999px; padding: 5px 11px; font-family: inherit; font-size: 11.5px; cursor: pointer; transition: all .15s; }",
".llm-prov-btn:hover { border-color: var(--hz-accent); color: var(--hz-text); }",
".llm-prov-btn.active { background: var(--hz-accent-soft); border-color: var(--hz-accent); color: var(--hz-accent); font-weight: 700; box-shadow: inset 0 0 0 1px var(--hz-accent-border, var(--hz-accent-line)); }",
".llm-label { font-size: 11.5px; color: var(--hz-muted, var(--muted)); white-space: nowrap; }",
".llm-select, .llm-input { background: var(--hz-input-bg); color: var(--hz-input-text, var(--hz-text)); border: 1px solid var(--hz-input-border, var(--hz-border)); border-radius: 8px; padding: 6px 9px; font-family: var(--hz-font-mono); font-size: 11.5px; box-sizing: border-box; }",
".llm-select { min-width: 170px; max-width: 260px; direction: ltr; text-align: left; }",
".llm-select.rtl { font-family: inherit; direction: inherit; text-align: start; min-width: 110px; }",
".llm-input { flex: 1 1 180px; min-width: 140px; direction: ltr; text-align: left; }",
".llm-select:focus, .llm-input:focus { outline: none; border-color: var(--hz-accent); box-shadow: 0 0 0 2px var(--hz-accent-soft); }",
".llm-btn { background: var(--hz-btn-bg, var(--hz-card-3)); color: var(--hz-text); border: 1px solid var(--hz-border, var(--border)); border-radius: 8px; padding: 6px 10px; font-family: inherit; font-size: 11.5px; cursor: pointer; white-space: nowrap; }",
".llm-btn:hover:not(:disabled) { border-color: var(--hz-accent); background: var(--hz-btn-hover, var(--hz-card-3)); color: var(--hz-accent); }",
".llm-btn:disabled { opacity: .5; cursor: not-allowed; }",
".llm-badge { font-size: 10.5px; border: 1px solid var(--hz-border, var(--border)); border-radius: 999px; padding: 3px 9px; color: var(--hz-muted, var(--muted)); background: var(--hz-card-3); white-space: nowrap; }",
".llm-badge.ok { color: var(--hz-ok-text); border-color: var(--hz-ok-border); background: var(--hz-ok-bg); }",
".llm-badge.warn { color: var(--hz-warn-text); border-color: var(--hz-warn-border); background: var(--hz-warn-bg); }",
".llm-badge.bad { color: var(--hz-err-text); border-color: var(--hz-err-border); background: var(--hz-err-bg); }",
".llm-badge.info { color: var(--hz-info-text); border-color: var(--hz-info-border); background: var(--hz-info-bg); }",
".llm-presets { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }",
".llm-preset-chip { background: var(--hz-btn-bg, var(--hz-card-3)); border: 1px solid var(--hz-border, var(--border)); color: var(--hz-muted); border-radius: 999px; padding: 2px 8px; font-size: 10.5px; cursor: pointer; font-family: inherit; }",
".llm-preset-chip:hover { border-color: var(--hz-accent); color: var(--hz-accent); }",
".llm-msg { display: none; font-size: 11px; line-height: 1.7; color: var(--hz-muted, var(--muted)); }",
".llm-msg.on { display: block; }",
".llm-msg.ok { color: var(--hz-ok-text); }",
".llm-msg.bad { color: var(--hz-err-text); }",
".llm-hw { font-size: 10.5px; color: var(--hz-info-text); display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }",
".llm-show-wrap { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; color: var(--hz-muted, var(--muted)); cursor: pointer; white-space: nowrap; }",
".llm-show-wrap input { width: auto; margin: 0; }",
".llm-auto-reset-btn { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; padding: 0; border-radius: 8px; border: 1px solid var(--hz-border, var(--border)); background: var(--hz-btn-bg, var(--hz-card-3)); color: var(--hz-text); font-size: 14px; line-height: 1; cursor: pointer; }",
".llm-auto-reset-btn:hover { border-color: var(--hz-accent); color: var(--hz-accent); }",
".llm-auto-pin { display: inline-flex; align-items: center; font-size: 10.5px; border: 1px solid var(--hz-border, var(--border)); border-radius: 999px; padding: 2px 8px; color: var(--hz-muted, var(--muted)); background: var(--hz-card-3); white-space: nowrap; direction: ltr; }"
].join("\n");
var st = document.createElement("style");
st.id = "llm_bar_style";
st.textContent = css;
document.head.appendChild(st);
}
function getConfig() {
var prov = sharedPrefs.provider || "gemini";
var model = (sharedPrefs.model_by_provider && sharedPrefs.model_by_provider[prov]) || "auto";
var baseUrl = null;
if (prov === "openai") baseUrl = sharedPrefs.openai_base_url || null;
if (prov === "ollama") baseUrl = sharedPrefs.ollama_base_url || null;
return {
provider: prov,
compute_mode: sharedPrefs.compute_mode || "auto",
model: model === "auto" ? null : model,
raw_model: model,
base_url: baseUrl
};
}
function fetchStatus(force) {
if (statusCache && !force) return Promise.resolve(statusCache);
return fetch("/api/llm/status", { cache: "no-store", credentials: "same-origin" })
.then(function (r) {
if (!r.ok) throw new Error("HTTP " + r.status);
return r.json();
})
.then(function (data) {
statusCache = data || {};
if (data.openai && data.openai.base_url && !localStorage.getItem(STORAGE_KEY)) {
sharedPrefs.openai_base_url = data.openai.base_url;
}
if (data.ollama && Array.isArray(data.ollama.models) && data.ollama.models.length) {
liveModelsCache.ollama = data.ollama.models.map(function (m) { return m.name; });
}
instances.forEach(function (inst) { inst.renderStatusOnly(); });
return statusCache;
})
.catch(function () { return statusCache; });
}
function modelOptionsFor(prov) {
var list = [];
if (prov === "gemini") {
list = ["auto"];
VERIFIED_GEMINI_FREE_TIER.forEach(function (m) {
if (list.indexOf(m) === -1) list.push(m);
});
return list;
}
if (prov === "ollama") {
list = ["auto"];
var oList = liveModelsCache.ollama ||
((statusCache && statusCache.ollama && statusCache.ollama.models) || []).map(function (m) { return m.name; });
oList.forEach(function (m) {
if (m && list.indexOf(m) === -1) list.push(m);
});
return list;
}
var rec = (statusCache && statusCache.openai && statusCache.openai.models) ||
["gpt-4o-mini", "gpt-4.1-mini", "deepseek-chat", "openai/gpt-4o-mini", "anthropic/claude-3.5-sonnet"];
var oLive = liveModelsCache.openai || [];
rec.concat(oLive).forEach(function (m) {
if (m && list.indexOf(m) === -1) list.push(m);
});
var cur = sharedPrefs.model_by_provider.openai;
if (cur && list.indexOf(cur) === -1) list.unshift(cur);
return list;
}
function mount(containerId, opts) {
ensureStyles();
var host = document.getElementById(containerId);
if (!host) return null;
opts = opts || {};
for (var k = 0; k < instances.length; k++) {
if (instances[k].id === containerId) {
instances[k].render();
return instances[k];
}
}
var pfx = containerId + "_";
var stateMsg = { text: "", tone: "" };
var busy = false;
var showKey = false;
function byId(name) { return document.getElementById(pfx + name); }
function setMsg(text, tone) {
stateMsg.text = text || "";
stateMsg.tone = tone || "";
var el = byId("msg");
if (!el) return;
el.textContent = stateMsg.text;
el.className = "llm-msg " + (stateMsg.text ? "on " : "") + stateMsg.tone;
}
function _L(en, fa) {
return (typeof window !== "undefined" && window.L) ? window.L(en, fa) : en;
}
function hardwareSummaryText() {
if (!statusCache) return _L("⏳ Checking hardware & models…", "⏳ در حال بررسی سخت‌افزار و مدل‌ها…");
var hw = statusCache.hardware || {};
var ol = statusCache.ollama || {};
var gpuTxt = hw.has_nvidia
? ("GPU: " + (hw.gpu_name || "NVIDIA") + " (" + (hw.vram_mb || 0) + " MB) · Auto → " + String(hw.recommended_mode || "gpu").toUpperCase())
: "CPU-only · Auto → CPU";
var olTxt = ol.online
? _L(
"Ollama online (" + ((ol.models && ol.models.length) || 0) + " healthy models)",
"Ollama آنلاین (" + ((ol.models && ol.models.length) || 0) + " مدل سالم)"
)
: _L("Ollama offline", "Ollama آفلاین");
return "🖥️ " + gpuTxt + " | 🦙 " + olTxt;
}
function keyStatusBadge() {
var prov = sharedPrefs.provider;
if (prov === "ollama") {
var ol = statusCache && statusCache.ollama;
if (ol && ol.online) return { text: _L("🟢 Ollama connected", "🟢 Ollama متصل"), cls: "ok" };
return { text: _L("⚪ Ollama offline", "⚪ Ollama آفلاین"), cls: "warn" };
}
var sec = statusCache && statusCache[prov];
if (sec && sec.configured) {
return { text: _L("✅ Key saved: ", "✅ کلید ثبت‌شده: ") + (sec.masked || "OK"), cls: "ok" };
}
return { text: _L("⚠️ No key saved", "⚠️ کلید ثبت نشده"), cls: "warn" };
}
function render() {
var prevKeyEl = byId("key");
var prevKeyVal = prevKeyEl ? prevKeyEl.value : "";
var prov = sharedPrefs.provider || "gemini";
var models = modelOptionsFor(prov);
var currentModel = sharedPrefs.model_by_provider[prov] || models[0] || "auto";
var badge = keyStatusBadge();
var modelOptsHtml = models.map(function (m) {
var label = m === "auto"
? (prov === "gemini"
? _L("⚡ Auto (Free Tier Chain)", "⚡ خودکار (زنجیره Free Tier)")
: _L("⚡ Auto (Best Healthy Model)", "⚡ خودکار (بهترین مدل سالم)"))
: m;
return '<option value="' + esc(m) + '"' + (m === currentModel ? " selected" : "") + ">" + esc(label) + "</option>";
}).join("");
var onlineKeyPlaceholder = prov === "gemini"
? ((statusCache && statusCache.gemini && statusCache.gemini.masked) || "AIza...")
: ((statusCache && statusCache.openai && statusCache.openai.masked) || "sk-...");
var html = [
'<div class="llm-bar">',
'  <div class="llm-row" style="justify-content:space-between;">',
'    <div class="llm-prov-group">',
'      <button type="button" class="llm-prov-btn' + (prov === "gemini" ? " active" : "") + '" data-prov="gemini">🌐 Google Gemini</button>',
'      <button type="button" class="llm-prov-btn' + (prov === "ollama" ? " active" : "") + '" data-prov="ollama">' + _L("🦙 Ollama (Local)", "🦙 Ollama (لوکال)") + '</button>',
'      <button type="button" class="llm-prov-btn' + (prov === "openai" ? " active" : "") + '" data-prov="openai">' + _L("🔌 OpenAI / Compatible", "🔌 OpenAI / سازگار") + '</button>',
'    </div>',
'    <span class="llm-badge ' + badge.cls + '" id="' + pfx + 'badge">' + esc(badge.text) + "</span>",
"  </div>",
'  <div class="llm-hw" id="' + pfx + 'hw">' + esc(hardwareSummaryText()) + "</div>",
'  <div class="llm-row">',
'    <span class="llm-label">' + _L("Model:", "مدل:") + '</span>',
'    <select class="llm-select" id="' + pfx + 'model">' + modelOptsHtml + "</select>",
(prov === "gemini"
? ('<button type="button" class="llm-auto-reset-btn" id="' + pfx + 'auto_reset" title="' + _L("Reset pinned model and restart from the top of the chain", "ریست مدل قفل‌شده و بررسی مجدد از ابتدای لیست") + '">↺</button>' +
'<span class="llm-auto-pin" id="' + pfx + 'auto_pin" style="display:none;"></span>')
: ""),
(prov === "openai"
? '<input type="text" class="llm-input" id="' + pfx + 'custom_model" dir="ltr" value="' + esc(currentModel) + '" placeholder="' + _L("Custom model name (e.g. deepseek-chat)", "نام مدل دلخواه (مثلاً deepseek-chat)") + '" style="max-width:210px;">'
: ""),
(prov === "ollama"
? ('<span class="llm-label">' + _L("Compute:", "پردازش:") + '</span>' +
'<select class="llm-select" id="' + pfx + 'compute">' +
'<option value="auto"' + (sharedPrefs.compute_mode === "auto" ? " selected" : "") + '>' + _L("Auto", "خودکار (Auto)") + '</option>' +
'<option value="gpu"' + (sharedPrefs.compute_mode === "gpu" ? " selected" : "") + '>GPU</option>' +
'<option value="cpu"' + (sharedPrefs.compute_mode === "cpu" ? " selected" : "") + '>' + _L("CPU only (num_gpu=0)", "فقط CPU (num_gpu=0)") + '</option>' +
"</select>")
: ""),
'    <button type="button" class="llm-btn" id="' + pfx + 'refresh">' + _L("🔄 Refresh Models", "🔄 بروزرسانی مدل‌ها") + '</button>',
"  </div>"
];
if (prov === "gemini" || prov === "openai") {
html.push(
'  <div class="llm-row">',
'    <span class="llm-label">' + (prov === "gemini" ? _L("🔑 Gemini Key:", "🔑 کلید Gemini:") : _L("🔑 API Key:", "🔑 کلید API:")) + "</span>",
'    <input type="' + (showKey ? "text" : "password") + '" class="llm-input" id="' + pfx + 'key" dir="ltr" placeholder="' + esc(onlineKeyPlaceholder) + '" autocomplete="off">',
'    <label class="llm-show-wrap"><input type="checkbox" id="' + pfx + 'show_key"' + (showKey ? " checked" : "") + "> " + _L("Show", "نمایش") + "</label>",
'    <button type="button" class="llm-btn" id="' + pfx + 'save_key">' + _L("💾 Save & Test Key", "💾 ذخیره و تست کلید") + '</button>',
"  </div>"
);
}
if (prov === "openai") {
html.push(
'  <div class="llm-row">',
'    <span class="llm-label">🌐 Base URL:</span>',
'    <input type="text" class="llm-input" id="' + pfx + 'base_url" dir="ltr" value="' + esc(sharedPrefs.openai_base_url) + '" placeholder="https://api.openai.com/v1">',
'    <div class="llm-presets">' + OPENAI_PRESETS.map(function (p) {
return '<button type="button" class="llm-preset-chip" data-url="' + esc(p.url) + '" data-model="' + esc(p.model) + '">' + esc(p.label) + "</button>";
}).join("") + "</div>",
"  </div>"
);
} else if (prov === "ollama") {
html.push(
'  <div class="llm-row">',
'    <span class="llm-label">' + _L("🏠 Ollama URL:", "🏠 آدرس Ollama:") + '</span>',
'    <input type="text" class="llm-input" id="' + pfx + 'ollama_url" dir="ltr" value="' + esc(sharedPrefs.ollama_base_url) + '" placeholder="http://127.0.0.1:11434" style="max-width:260px;">',
"  </div>"
);
}
html.push(
'  <div class="llm-msg ' + (stateMsg.text ? "on " : "") + stateMsg.tone + '" id="' + pfx + 'msg">' + esc(stateMsg.text) + "</div>",
"</div>"
);
host.innerHTML = html.join("\n");
var newKeyEl = byId("key");
if (newKeyEl && prevKeyVal) newKeyEl.value = prevKeyVal;
bindEvents();
setDisabled(busy);
updateAutoPin();
}
function updateAutoPin() {
var pinEl = byId("auto_pin");
var resetEl = byId("auto_reset");
var prov = sharedPrefs.provider || "gemini";
var rawModel = (sharedPrefs.model_by_provider && sharedPrefs.model_by_provider[prov]) || "auto";
var pinned = getPinnedModel();
if (pinEl) {
if (prov === "gemini" && pinned) {
pinEl.textContent = "📌 " + pinned;
pinEl.style.display = "inline-flex";
} else {
pinEl.textContent = "";
pinEl.style.display = "none";
}
}
if (resetEl) {
resetEl.style.display = (prov === "gemini" && rawModel === "auto") ? "inline-flex" : "none";
}
}
function renderStatusOnly() {
var hw = byId("hw");
if (hw) hw.textContent = hardwareSummaryText();
var badgeEl = byId("badge");
if (badgeEl) {
var badge = keyStatusBadge();
badgeEl.textContent = badge.text;
badgeEl.className = "llm-badge " + badge.cls;
}
var modSel = byId("model");
if (modSel) {
var prov = sharedPrefs.provider || "gemini";
var models = modelOptionsFor(prov);
var currentModel = sharedPrefs.model_by_provider[prov] || models[0] || "auto";
var existing = Array.prototype.map.call(modSel.options, function (o) { return o.value; });
if (existing.join("\n") !== models.join("\n")) {
modSel.innerHTML = models.map(function (m) {
var label = m === "auto"
? (prov === "gemini"
? _L("⚡ Auto (Free Tier Chain)", "⚡ خودکار (زنجیره Free Tier)")
: _L("⚡ Auto (Best Healthy Model)", "⚡ خودکار (بهترین مدل سالم)"))
: m;
return '<option value="' + esc(m) + '"' + (m === currentModel ? " selected" : "") + ">" + esc(label) + "</option>";
}).join("");
}
}
var keyInp = byId("key");
if (keyInp && statusCache) {
var p = sharedPrefs.provider;
if (p === "gemini" && statusCache.gemini) keyInp.placeholder = statusCache.gemini.masked || "AIza...";
if (p === "openai" && statusCache.openai) keyInp.placeholder = statusCache.openai.masked || "sk-...";
}
updateAutoPin();
}
function setDisabled(flag) {
busy = !!flag;
try { if (window.hzSetFlowBusy) window.hzSetFlowBusy("llm_panel", !!busy, []); } catch (e) {}
host.querySelectorAll("button, select, input").forEach(function (el) {
el.disabled = busy;
if (busy) el.classList.add("hz-btn-busy"); else el.classList.remove("hz-btn-busy");
});
}
function bindEvents() {
host.querySelectorAll(".llm-prov-btn").forEach(function (btn) {
btn.addEventListener("click", function () {
if (busy) return;
var p = btn.getAttribute("data-prov");
if (VALID_PROVIDERS.indexOf(p) === -1 || sharedPrefs.provider === p) return;
sharedPrefs.provider = p;
setMsg("", "");
render();
savePrefs(containerId);
if (typeof opts.onChange === "function") opts.onChange(getConfig());
});
});
var modSel = byId("model");
if (modSel) {
modSel.addEventListener("change", function () {
var p = sharedPrefs.provider;
sharedPrefs.model_by_provider[p] = modSel.value;
var cm = byId("custom_model");
if (cm) cm.value = modSel.value;
savePrefs(containerId);
updateAutoPin();
if (typeof opts.onChange === "function") opts.onChange(getConfig());
});
}
var autoReset = byId("auto_reset");
if (autoReset) {
autoReset.addEventListener("click", function () {
if (busy) return;
resetPinnedModel();
setMsg(_L("Auto chain reset — next request starts from the top of the list", "زنجیره خودکار ریست شد — درخواست بعدی از ابتدای لیست بررسی می‌شود"), "ok");
updateAutoPin();
});
}
var customModel = byId("custom_model");
if (customModel) {
var syncCustomModel = function () {
var val = customModel.value.trim();
if (val) {
sharedPrefs.model_by_provider.openai = val;
try { localStorage.setItem(STORAGE_KEY, JSON.stringify(sharedPrefs)); } catch (e) {  }
}
};
customModel.addEventListener("input", syncCustomModel);
customModel.addEventListener("change", function () {
syncCustomModel();
savePrefs(containerId);
if (typeof opts.onChange === "function") opts.onChange(getConfig());
});
}
var compSel = byId("compute");
if (compSel) {
compSel.addEventListener("change", function () {
sharedPrefs.compute_mode = compSel.value;
savePrefs(containerId);
if (typeof opts.onChange === "function") opts.onChange(getConfig());
});
}
var showCb = byId("show_key");
if (showCb) {
showCb.addEventListener("change", function () {
showKey = !!showCb.checked;
var ki = byId("key");
if (ki) ki.type = showKey ? "text" : "password";
});
}
var baseInp = byId("base_url");
if (baseInp) {
baseInp.addEventListener("input", function () {
sharedPrefs.openai_base_url = baseInp.value.trim() || "https://api.openai.com/v1";
try { localStorage.setItem(STORAGE_KEY, JSON.stringify(sharedPrefs)); } catch (e) {  }
});
baseInp.addEventListener("change", function () {
sharedPrefs.openai_base_url = baseInp.value.trim() || "https://api.openai.com/v1";
savePrefs(containerId);
});
}
var olUrlInp = byId("ollama_url");
if (olUrlInp) {
olUrlInp.addEventListener("input", function () {
sharedPrefs.ollama_base_url = olUrlInp.value.trim() || "http://127.0.0.1:11434";
try { localStorage.setItem(STORAGE_KEY, JSON.stringify(sharedPrefs)); } catch (e) {  }
});
olUrlInp.addEventListener("change", function () {
sharedPrefs.ollama_base_url = olUrlInp.value.trim() || "http://127.0.0.1:11434";
savePrefs(containerId);
});
}
host.querySelectorAll(".llm-preset-chip").forEach(function (chip) {
chip.addEventListener("click", function () {
if (busy) return;
var url = chip.getAttribute("data-url");
var model = chip.getAttribute("data-model");
if (url) sharedPrefs.openai_base_url = url;
if (model) sharedPrefs.model_by_provider.openai = model;
render();
savePrefs(containerId);
setMsg(_L("Preset " + chip.textContent + " selected.", "پریست " + chip.textContent + " انتخاب شد."), "ok");
});
});
var refBtn = byId("refresh");
if (refBtn) refBtn.addEventListener("click", refreshModels);
var saveBtn = byId("save_key");
if (saveBtn) saveBtn.addEventListener("click", saveKeyAndTest);
var keyInp = byId("key");
if (keyInp) {
keyInp.addEventListener("keydown", function (e) {
if (e.key === "Enter") { e.preventDefault(); saveKeyAndTest(); }
});
}
}
function refreshModels() {
var prov = sharedPrefs.provider;
var btn = byId("refresh");
if (btn) { btn.disabled = true; btn.textContent = _L("⏳ Fetching…", "⏳ در حال دریافت…"); }
setMsg("", "");
var baseParam = prov === "openai"
? sharedPrefs.openai_base_url
: (prov === "ollama" ? sharedPrefs.ollama_base_url : "");
var keyInp = byId("key");
var typedKey = keyInp ? keyInp.value.trim() : "";
var url = "/api/llm/models?provider=" + encodeURIComponent(prov) +
(baseParam ? "&base_url=" + encodeURIComponent(baseParam) : "");
var headers = {};
if (typedKey) headers["X-LLM-Api-Key"] = typedKey;
fetch(url, { cache: "no-store", credentials: "same-origin", headers: headers })
.then(function (r) {
return r.json().catch(function () { return {}; }).then(function (d) {
if (!r.ok) throw new Error(d.detail || (_L("Error ", "خطای ") + r.status));
return d;
});
})
.then(function (d) {
var models = Array.isArray(d.models) ? d.models : [];
liveModelsCache[prov] = models;
if (prov === "openai" && models.length && !sharedPrefs.model_by_provider.openai) {
sharedPrefs.model_by_provider.openai = models[0];
}
fetchStatus(true);
render();
savePrefs(containerId);
setMsg(_L("✅ " + models.length + " live models loaded for " + prov + ".", "✅ " + models.length + " مدل زنده برای " + prov + " دریافت شد."), "ok");
})
.catch(function (e) {
setMsg(_L("Failed to refresh models: ", "بروزرسانی مدل‌ها ناموفق بود: ") + (e.message || _L("Unknown error", "خطای نامشخص")), "bad");
})
.then(function () {
var b = byId("refresh");
if (b) { b.disabled = busy; b.textContent = _L("🔄 Refresh Models", "🔄 بروزرسانی مدل‌ها"); }
});
}
function saveKeyAndTest() {
var prov = sharedPrefs.provider;
var keyInp = byId("key");
var btn = byId("save_key");
var key = keyInp ? keyInp.value.trim() : "";
if (prov === "gemini") {
if (!key && !(statusCache && statusCache.gemini && statusCache.gemini.configured)) {
setMsg(_L("Enter a Google API key to save.", "برای ذخیره، کلید API گوگل را وارد کنید."), "bad");
if (keyInp) keyInp.focus();
return;
}
setMsg("", "");
if (btn) { btn.disabled = true; btn.textContent = _L("⏳ Testing key…", "⏳ در حال تست کلید…"); }
fetch("/api/gemini-key", {
method: "POST",
headers: { "Content-Type": "application/json" },
credentials: "same-origin",
body: JSON.stringify({ api_key: key, test_connection: true })
})
.then(function (r) {
return r.json().catch(function () { return {}; }).then(function (j) {
if (!r.ok) throw new Error(j.detail || (_L("Error ", "خطای ") + r.status));
return j;
});
})
.then(function (j) {
var freeList = j.available_free_models || j.available_models;
if (Array.isArray(freeList) && freeList.length) {
liveModelsCache.gemini = freeList;
}
if (keyInp) keyInp.value = "";
var answered = j.answered_model || j.tested_model || "";
var msg = _L("✅ Gemini key saved & verified", "✅ کلید Gemini ذخیره و تایید شد") +
(answered ? _L(" — Responder: ", " — پاسخ‌دهنده: ") + answered : "") +
(j.masked ? " (" + j.masked + ")" : "");
if (j.failed_models && j.failed_models.length) {
msg += _L(" · Skipped: ", " · رد شد: ") + j.failed_models.join(", ");
}
setMsg(msg, "ok");
return fetchStatus(true).then(function () {
instances.forEach(function (inst) { inst.render(); });
try {
window.dispatchEvent(new CustomEvent("gemini-key-updated", {
detail: { source: containerId, configured: !!j.configured, masked: j.masked || "" }
}));
} catch (e) {  }
});
})
.catch(function (e) {
setMsg(_L("Save or key test failed: ", "ذخیره یا تست کلید ناموفق بود: ") + (e.message || _L("Unknown error", "خطای نامشخص")), "bad");
})
.then(function () {
var b = byId("save_key");
if (b) { b.disabled = busy; b.textContent = _L("💾 Save & Test Key", "💾 ذخیره و تست کلید"); }
});
return;
}
if (prov === "openai") {
var baseInp = byId("base_url");
var baseUrl = (baseInp ? baseInp.value.trim() : "") || sharedPrefs.openai_base_url;
sharedPrefs.openai_base_url = baseUrl;
if (!key && !(statusCache && statusCache.openai && statusCache.openai.configured)) {
setMsg(_L("Enter the API key.", "کلید API را وارد کنید."), "bad");
if (keyInp) keyInp.focus();
return;
}
setMsg("", "");
if (btn) { btn.disabled = true; btn.textContent = _L("⏳ Testing…", "⏳ در حال تست…"); }
fetch("/api/llm/config", {
method: "POST",
headers: { "Content-Type": "application/json" },
credentials: "same-origin",
body: JSON.stringify({ provider: "openai", api_key: key, base_url: baseUrl, test_connection: true })
})
.then(function (r) {
return r.json().catch(function () { return {}; }).then(function (j) {
if (!r.ok) throw new Error(j.detail || (_L("Error ", "خطای ") + r.status));
return j;
});
})
.then(function (j) {
if (Array.isArray(j.models) && j.models.length) {
liveModelsCache.openai = j.models;
}
if (keyInp) keyInp.value = "";
setMsg(_L("✅ Key & URL saved (" + (j.model_count || 0) + " models available).", "✅ کلید و آدرس ذخیره شد (" + (j.model_count || 0) + " مدل در دسترس)."), "ok");
savePrefs(containerId);
return fetchStatus(true).then(function () {
instances.forEach(function (inst) { inst.render(); });
});
})
.catch(function (e) {
setMsg("ذخیره یا تست ناموفق بود: " + (e.message || "خطای نامشخص"), "bad");
})
.then(function () {
var b = byId("save_key");
if (b) { b.disabled = busy; b.textContent = "💾 ذخیره و تست کلید"; }
});
}
}
var inst = {
id: containerId,
render: render,
renderStatusOnly: renderStatusOnly,
updateAutoPin: updateAutoPin,
setDisabled: setDisabled,
refreshStatus: function () { return fetchStatus(true); }
};
instances.push(inst);
render();
fetchStatus(false);
return inst;
}
var LLMPanelAPI = {
mount: mount,
getConfig: getConfig,
refreshStatus: function () { return fetchStatus(true); },
setBusy: function (flag) {
instances.forEach(function (inst) { inst.setDisabled(flag); });
},
VERIFIED_GEMINI_FREE_TIER: VERIFIED_GEMINI_FREE_TIER.slice(),
GEMINI_MAX_ROUNDS: GEMINI_MAX_ROUNDS,
getGeminiChain: function () { return VERIFIED_GEMINI_FREE_TIER.slice(); },
getPinnedModel: getPinnedModel,
setPinnedModel: setPinnedModel,
resetPinnedModel: resetPinnedModel,
resetGeminiAutoPin: resetPinnedModel,
runGeminiAuto: runGeminiAuto
};
if (typeof window !== "undefined") {
window.LLMBar = LLMPanelAPI;
window.LLMPanel = LLMPanelAPI;
window.HZ_ON_LANG_CHANGE = window.HZ_ON_LANG_CHANGE || [];
window.HZ_ON_LANG_CHANGE.push(function () {
instances.forEach(function (inst) { inst.render(); });
});
}
if (typeof module !== "undefined" && module.exports) {
module.exports = LLMPanelAPI;
}
})();
