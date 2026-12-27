(function () {
"use strict";
var HISTORY_KEY = "pf_history_v2";
var MAX_FILE_BYTES = 15 * 1024 * 1024;
var CALL_TIMEOUT_MS = 130000;
var OLLAMA_TIMEOUT_MS = 310000;
var ANALYZE_TIMEOUT_MS = 45000;
var GENERATE_TIMEOUT_MS = 65000;
var DEFAULT_GEMINI_CHAIN = [
"gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.6-flash",
"gemini-3.5-flash-lite", "gemini-3.1-flash-lite"
];
var STATE = {
specs: null,
modelId: null,
files: [],
outputs: [],
history: [],
analysis: null,
questions: [],
answers: {},
busy: false,
abort: null,
loadedOnce: false,
bound: false,
toolId: null,
targetModelId: null,
targetVersion: null,
targetMode: null
};
var ANALYZE_SCHEMA = {
type: "OBJECT",
properties: {
needs_clarification: { type: "BOOLEAN" },
analysis_fa: { type: "STRING" },
questions: {
type: "ARRAY",
items: {
type: "OBJECT",
properties: {
id: { type: "STRING" },
question_fa: { type: "STRING" },
options: { type: "ARRAY", items: { type: "STRING" } },
required: { type: "BOOLEAN" }
},
required: ["id", "question_fa", "options", "required"]
}
}
},
required: ["needs_clarification", "analysis_fa", "questions"]
};
var GENERATE_SCHEMA = {
type: "OBJECT",
properties: {
variants: {
type: "ARRAY",
items: {
type: "OBJECT",
properties: { title: { type: "STRING" }, prompt: { type: "STRING" } },
required: ["title", "prompt"]
}
},
notes: { type: "STRING" }
},
required: ["variants"]
};
var CRITIC_SCHEMA = {
type: "OBJECT",
properties: {
critique_fa: { type: "STRING" },
improved_prompt: { type: "STRING" }
},
required: ["critique_fa", "improved_prompt"]
};
function $(id) { return document.getElementById(id); }
function esc(s) {
return String(s == null ? "" : s)
.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
.replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function showErr(msg, info) {
var box = $("pf_err_box");
if (!box) return;
if (!msg) { if (window.hzClearNotice) window.hzClearNotice(box); box.classList.remove("show"); return; }
var payload = Object.assign({}, info || {});
if (!payload.detail && !payload.error_code) payload.detail = String(msg);
if (window.hzShowNotice) {
window.hzShowNotice(box, payload);
box.classList.add("show");
return;
}
box.textContent = msg;
box.classList.toggle("show", !!msg);
}
function hideErr() { showErr(""); }
function setChainBadge(text) {
var el = $("pf_chain_badge");
if (el) el.textContent = text;
}
function geminiChain() {
var panel = window.LLMPanel || window.LLMBar;
if (panel && typeof panel.getGeminiChain === "function") return panel.getGeminiChain();
var raw = (STATE.specs && STATE.specs.gemini_fallback_chain) || [];
var out = [];
raw.forEach(function (m) {
m = String(m || "").trim();
if (m && out.indexOf(m) < 0) out.push(m);
});
return out.length ? out : DEFAULT_GEMINI_CHAIN.slice();
}
function _L(en, fa) { return (window.L ? window.L(en, fa) : en); }
function _TS(s) { return (window.tSpecText ? window.tSpecText(s) : s); }
function loadSpecs(force) {
if (STATE.specs && !force) return Promise.resolve(STATE.specs);
var list = $("pf_sidebar_list");
if (list && !STATE.specs) list.innerHTML = '<div class="pf-empty">' + _L("Loading models…", "در حال بارگذاری مدل‌ها…") + '</div>';
return fetch("/api/promptforge/specs", { cache: "no-store", credentials: "same-origin" })
.then(function (r) {
if (!r.ok) throw new Error(_L("Error " + r.status + " loading model specs", "خطای " + r.status + " در دریافت مشخصات مدل‌ها"));
return r.json();
})
.then(function (data) {
STATE.specs = data;
STATE.loadedOnce = true;
renderSidebar();
if (!STATE.modelId) {
var first = (data.models || [])[0];
if (first) selectModel(first.id);
}
return data;
})
.catch(function (e) {
if (list) list.innerHTML = '<div class="pf-empty">⚠️ ' + esc(e.message) + "</div>";
showErr(_L("Failed to load model specs: ", "دریافت مشخصات مدل‌ها ناموفق بود: ") + e.message);
throw e;
});
}
function currentModel() {
if (!STATE.specs) return null;
var models = STATE.specs.models || [];
for (var i = 0; i < models.length; i++) if (models[i].id === STATE.modelId) return models[i];
return null;
}
function renderSidebar() {
var list = $("pf_sidebar_list");
if (!list || !STATE.specs) return;
list.innerHTML = "";
(STATE.specs.categories || []).forEach(function (cat) {
var models = (STATE.specs.models || []).filter(function (m) { return m.category === cat.id; });
var d = document.createElement("details");
d.className = "pf-cat";
d.open = false;
var s = document.createElement("summary");
s.innerHTML = '<span class="pf-cat-dot"></span><span>' + esc(_TS(cat.label)) +
'</span><span class="pf-count">' + models.length + "</span>";
d.appendChild(s);
var body = document.createElement("div");
body.className = "pf-cat-body";
models.forEach(function (m) {
var b = document.createElement("button");
b.type = "button";
b.className = "pf-item";
b.setAttribute("data-model", m.id);
b.style.setProperty("--pf-item-color", m.color || cat.color || "var(--hz-accent)");
b.innerHTML =
'<span class="pf-dot"></span><span class="pf-item-txt"><b>' + esc(m.title) + "</b>" +
"<small>" + (m.modes || []).length + _L(" modes · ", " حالت · ") + (m.versions || []).length + _L(" versions", " نسخه") + "</small></span>";
body.appendChild(b);
});
d.appendChild(body);
list.appendChild(d);
});
var tools = STATE.specs.pro_tools || [];
if (tools.length) {
var td = document.createElement("details");
td.className = "pf-cat";
td.setAttribute("data-tool-cat", "1");
td.open = false;
var ts = document.createElement("summary");
ts.innerHTML = '<span class="pf-cat-dot"></span><span>' + _L("🧰 Pro Toolbox", "🧰 جعبهابزار تخصصی") + '</span>' +
'<span class="pf-count">' + tools.length + "</span>";
td.appendChild(ts);
var tb = document.createElement("div");
tb.className = "pf-cat-body";
tools.forEach(function (t) {
var b = document.createElement("button");
b.type = "button";
b.className = "pf-item";
b.setAttribute("data-tool", t.id);
b.style.setProperty("--pf-item-color", t.color || "#f59e0b");
var tTitle = _L(t.title_en || _TS(t.title_fa || t.id), t.title_fa || t.id);
b.innerHTML = '<span class="pf-dot"></span><span class="pf-item-txt"><b>' + esc(tTitle) +
"</b><small>" + (t.fields || []).length + _L(" fields · Pro Tool", " فیلد · ابزار حرفه ای") + "</small></span>";
tb.appendChild(b);
});
td.appendChild(tb);
list.appendChild(td);
}
var cnt = $("pf_model_count");
if (cnt) cnt.textContent = (STATE.specs.models || []).length;
markActive();
}
function markActive() {
Array.prototype.forEach.call(document.querySelectorAll("#pf_sidebar_list .pf-item"), function (el) {
var active = STATE.toolId
? el.getAttribute("data-tool") === STATE.toolId
: el.getAttribute("data-model") === STATE.modelId;
el.classList.toggle("active", active);
});
var model = currentModel();
var accent = (model && model.color) || "var(--hz-accent)";
Array.prototype.forEach.call(document.querySelectorAll("#pf_sidebar_list .pf-cat"), function (catEl) {
var has = !!catEl.querySelector(".pf-item.active");
catEl.classList.toggle("has-active", has);
if (has) catEl.style.setProperty("--pf-accent", accent);
});
}
function currentTool() {
if (!STATE.specs || !STATE.toolId) return null;
var tools = STATE.specs.pro_tools || [];
for (var i = 0; i < tools.length; i++) if (tools[i].id === STATE.toolId) return tools[i];
return null;
}
function modelById(id) {
var models = (STATE.specs && STATE.specs.models) || [];
for (var i = 0; i < models.length; i++) if (models[i].id === id) return models[i];
return null;
}
function targetModel() {
return modelById(STATE.targetModelId) || currentModel() ||
((STATE.specs && STATE.specs.models) || [])[0] || null;
}
function toolName() {
var t = currentTool();
return t ? t.title_fa : "";
}
function targetName() {
var m = targetModel();
return m ? m.title : "";
}
var EDIT_TOOL_IDS = {
sheet_to_pose: 1, faceswap: 1, style_transfer: 1, product_placement: 1,
virtual_tryon: 1, relight: 1, photo_restore: 1, watermark_remove: 1,
sketch_to_render: 1
};
var EDIT_MODE_IDS = ["multi_edit", "single_edit", "i2i_edit", "edit", "compose", "inpaint",
"ref_consistent", "reference_consistent"];
var T2I_MODE_IDS = ["t2i", "generate", "character_sheet", "text_to_image"];
function modeId(m) {
return typeof m === "string" ? m : ((m && (m.id || m.value)) || "");
}
function modeLabel(m) {
return typeof m === "string" ? m : ((m && (m.label || m.id)) || "");
}
function preferredModeId(model, toolId) {
if (!model) return "";
var modes = model.modes || [];
if (!modes.length) return "";
var ids = modes.map(modeId).filter(Boolean);
if (!ids.length) return "";
var wanted = EDIT_TOOL_IDS[toolId] ? EDIT_MODE_IDS : T2I_MODE_IDS;
for (var i = 0; i < wanted.length; i++) if (ids.indexOf(wanted[i]) >= 0) return wanted[i];
return ids[0];
}
function effectiveGrammar(model, version, mode) {
var m = currentTool() ? (targetModel() || model) : model;
var lines = [];
if (currentTool()) {
lines.push("PRO TOOL: " + currentTool().title_fa + " (" + currentTool().id + ")");
lines.push("TOOL RULES (authoritative, obey every directive):");
lines.push(currentTool().tool_rules || "");
lines.push("TARGET MODEL GRAMMAR: " + m.title + " | VERSION: " + version + " | MODE: " + mode);
}
lines.push("MODEL SPECIFICATION (authoritative):");
lines.push(m.system_rules || "");
var modeRule = (m.mode_rules || {})[mode];
if (modeRule) {
lines.push("");
lines.push("MODE-SPECIFIC RULES (" + mode + " — authoritative):");
lines.push(String(modeRule));
}
return lines.join("\n");
}
function toolContextText() {
var box = $("pf_tool_fields");
if (!box || !currentTool()) return "";
var tool = currentTool();
var lines = ["=== PRO TOOL: " + tool.title_fa + " ==="];
Array.prototype.forEach.call(box.querySelectorAll("[data-field]"), function (el) {
var v = (el.value || "").trim();
if (!v) return;
lines.push("- " + (el.getAttribute("data-label") || el.getAttribute("data-field")) + ": " + v);
});
return lines.length > 1 ? lines.join("\n") : "";
}
function syncTargetState() {
var sel = $("pf_target_model");
if (!sel || !currentTool()) return;
var parts = String(sel.value || "").split("::");
var m = modelById(parts[0]);
STATE.targetModelId = m ? m.id : null;
STATE.targetVersion = parts[1] || ((m && (m.versions || [])[0]) || "");
STATE.targetMode = preferredModeId(m, STATE.toolId);
var hint = $("pf_tool_target_hint");
if (hint) {
var label = "";
((m && m.modes) || []).forEach(function (x) { if (modeId(x) === STATE.targetMode) label = modeLabel(x); });
hint.textContent = m ? (m.title + " · " + STATE.targetVersion + (label ? " · " + label : "")) : "";
}
}
function activeVersion() {
if (currentTool()) return STATE.targetVersion || "";
return ($("pf_version") || {}).value || "";
}
function activeMode() {
if (currentTool()) {
if (!STATE.targetMode) STATE.targetMode = preferredModeId(targetModel(), STATE.toolId);
return STATE.targetMode || "";
}
return ($("pf_mode") || {}).value || "";
}
function fillTargetModelSelect() {
var sel = $("pf_target_model");
if (!sel || !STATE.specs) return;
var models = (STATE.specs.models || []).filter(function (m) { return m.category === "image"; });
sel.innerHTML = "";
models.forEach(function (m) {
var group = document.createElement("optgroup");
group.label = m.title || m.id;
var versions = (m.versions && m.versions.length) ? m.versions : [""];
versions.forEach(function (v) {
var o = document.createElement("option");
o.value = m.id + "::" + v;
o.textContent = v || _L("Default", "پیشفرض");
group.appendChild(o);
});
sel.appendChild(group);
});
var preferred = modelById(EDIT_TOOL_IDS[STATE.toolId] ? "qwen_image" : "h3_image") || models[0];
if (preferred) {
var versions = preferred.versions || [];
var version = versions[0] || "";
if (EDIT_TOOL_IDS[STATE.toolId]) {
var editVersion = versions.filter(function (v) { return /edit/i.test(String(v)); })[0];
if (editVersion) version = editVersion;
}
sel.value = preferred.id + "::" + version;
}
syncTargetState();
}
function _pfIsEn() { return (window.hzLang ? window.hzLang() !== "fa" : true); }
function _pfFieldLabel(f) { return _pfIsEn() ? (f.label_en || _TS(f.label_fa || f.key)) : (f.label_fa || f.key); }
function _pfFieldPh(f) { return _pfIsEn() ? (f.placeholder_en || _TS(f.placeholder || "")) : (f.placeholder || ""); }
function _pfFieldOptLabel(f, o, i) {
if (_pfIsEn() && Array.isArray(f.options_en) && f.options_en[i] != null) return f.options_en[i];
return _pfIsEn() ? _TS(o) : o;
}
function renderToolFields() {
var box = $("pf_tool_fields");
var tool = currentTool();
if (!box) return;
if (!tool) { box.hidden = true; box.innerHTML = ""; return; }
var prevVals = {};
box.querySelectorAll("[data-field]").forEach(function (el) {
prevVals[el.getAttribute("data-field")] = el.value;
});
box.hidden = false;
box.innerHTML = (tool.fields || []).map(function (f) {
var id = "pf_field_" + f.key;
var lbl = _pfFieldLabel(f);
var ph = _pfFieldPh(f);
var label = '<label for="' + id + '">' + esc(lbl) + "</label>";
var control = "";
if (f.type === "select") {
control = '<select id="' + id + '" data-field="' + esc(f.key) + '" data-label="' + esc(lbl) + '">' +
(f.options || []).map(function (o, i) {
return '<option value="' + esc(o) + '">' + esc(_pfFieldOptLabel(f, o, i)) + "</option>";
}).join("") +
"</select>";
} else if (f.type === "textarea") {
control = '<textarea id="' + id + '" data-field="' + esc(f.key) + '" data-label="' + esc(lbl) +
'" rows="3" placeholder="' + esc(ph) + '"></textarea>';
} else {
control = '<input id="' + id + '" type="text" data-field="' + esc(f.key) + '" data-label="' + esc(lbl) +
'" placeholder="' + esc(ph) + '" />';
}
return '<div class="pf-tool-field">' + label + control + "</div>";
}).join("");
box.querySelectorAll("[data-field]").forEach(function (el) {
var k = el.getAttribute("data-field");
if (Object.prototype.hasOwnProperty.call(prevVals, k)) el.value = prevVals[k];
});
}
function selectTool(id) {
if (!STATE.specs) return;
var tool = null;
(STATE.specs.pro_tools || []).forEach(function (t) { if (t.id === id) tool = t; });
if (!tool) return;
STATE.toolId = id;
STATE.targetModelId = null;
STATE.targetVersion = null;
STATE.targetMode = null;
var regularVersion = $("pf_version_wrap");
if (regularVersion) regularVersion.hidden = true;
var regularMode = $("pf_mode_wrap");
if (regularMode) regularMode.hidden = true;
var panel = $("pf_main_panel");
if (panel) panel.style.setProperty("--pf-accent", tool.color || "#f59e0b");
var title = $("pf_active_title");
if (title) title.textContent = _L(tool.title_en || _TS(tool.title_fa || id), tool.title_fa || id);
var meta = $("pf_active_meta");
if (meta) meta.textContent = _L("Pro Toolbox · ", "جعبهابزار تخصصی · ") + id;
var summary = $("pf_model_summary");
if (summary) summary.textContent = _L(tool.summary_en || _TS(tool.summary_fa || ""), tool.summary_fa || "");
var bar = $("pf_tool_bar");
if (bar) bar.hidden = false;
fillTargetModelSelect();
renderToolFields();
clearClarify();
relabelFiles();
markActive();
}
function fillSelect(el, items, valueKey, labelKey) {
if (!el) return;
el.innerHTML = "";
(items || []).forEach(function (it) {
var o = document.createElement("option");
o.value = it[valueKey];
o.textContent = it[labelKey] || it[valueKey];
el.appendChild(o);
});
}
function selectModel(id) {
if (!STATE.specs) return;
var model = null;
(STATE.specs.models || []).forEach(function (m) { if (m.id === id) model = m; });
if (!model) return;
STATE.modelId = id;
STATE.toolId = null;
STATE.targetModelId = null;
STATE.targetVersion = null;
STATE.targetMode = null;
var toolBar = $("pf_tool_bar");
if (toolBar) toolBar.hidden = true;
var toolFields = $("pf_tool_fields");
if (toolFields) { toolFields.hidden = true; toolFields.innerHTML = ""; }
var regularVersion = $("pf_version_wrap");
if (regularVersion) regularVersion.hidden = false;
var regularMode = $("pf_mode_wrap");
if (regularMode) regularMode.hidden = false;
markActive();
var panel = $("pf_main_panel");
if (panel) panel.style.setProperty("--pf-accent", model.color || "var(--hz-accent)");
var title = $("pf_active_title");
if (title) title.textContent = model.title;
var meta = $("pf_active_meta");
if (meta) meta.textContent = (model.category || "") + " · " + (model.supports_media || "none") + " · " + id;
var summary = $("pf_model_summary");
if (summary) summary.textContent = _L(model.summary_en || _TS(model.summary_fa || ""), model.summary_fa || "");
fillSelect($("pf_version"), (model.versions || []).map(function (v) { return { id: v, label: v }; }), "id", "label");
fillSelect($("pf_mode"), model.modes || [], "id", "label");
clearClarify();
relabelFiles();
}
function mountLlmBar() {
if (window.LLMBar && $("pf_llm_bar")) {
window.LLMBar.mount("pf_llm_bar", {
onChange: function (cfg) {
setChainBadge(_L("🧠 Engine: ", "🧠 موتور: ") + cfg.provider + (cfg.model ? ":" + cfg.model : _L(" (auto)", " (خودکار)")));
}
});
}
}
function kindOf(file) {
var t = file.type || "";
var ext = (file.name.split(".").pop() || "").toLowerCase();
if (t.indexOf("image/") === 0) return "image";
if (t.indexOf("video/") === 0) return "video";
if (t.indexOf("audio/") === 0) return "audio";
if (t === "application/pdf" || ext === "pdf") return "pdf";
return "other";
}
function labelFor(kind, index) {
if (kind === "image") return "<Picture " + index + ">";
if (kind === "video") return "<Video " + index + ">";
if (kind === "audio") return "<Audio " + index + ">";
return "<Document " + index + ">";
}
function relabelFiles() {
var counters = { image: 0, video: 0, audio: 0, pdf: 0, other: 0 };
STATE.files.forEach(function (f) {
counters[f.kind] = (counters[f.kind] || 0) + 1;
f.label = labelFor(f.kind, counters[f.kind]);
});
renderChips();
}
function renderChips() {
var box = $("pf_chips");
if (!box) return;
if (!STATE.files.length) { box.innerHTML = ""; return; }
box.innerHTML = STATE.files.map(function (f) {
return '<span class="pf-chip"><b>' + esc(f.label) + "</b>" + esc(f.name) +
'<button type="button" data-remove="' + esc(f.id) + '" title="' + _L("Remove", "حذف") + '">×</button></span>';
}).join("");
}
function readFile(file) {
return new Promise(function (resolve, reject) {
var fr = new FileReader();
fr.onload = function () {
var s = String(fr.result || "");
var comma = s.indexOf(",");
resolve(comma >= 0 ? s.slice(comma + 1) : "");
};
fr.onerror = function () { reject(new Error(_L("Failed to read file: ", "خواندن فایل ناموفق بود: ") + file.name)); };
fr.readAsDataURL(file);
});
}
function addFiles(fileList) {
var incoming = Array.prototype.slice.call(fileList || []);
if (!incoming.length) return Promise.resolve();
hideErr();
var chain = Promise.resolve();
incoming.forEach(function (file) {
chain = chain.then(function () {
if (file.size > MAX_FILE_BYTES) {
showErr(_L('File "' + file.name + '" exceeds 15 MB and was not added.', "فایل «" + file.name + "» بزرگ‌تر از ۱۵ مگابایت است و اضافه نشد."));
return null;
}
var kind = kindOf(file);
if (kind === "other") {
showErr(_L('File type "' + file.name + '" is not supported (image, video, audio, PDF).', "نوع فایل «" + file.name + "» پشتیبانی نمی‌شود (تصویر، ویدیو، صدا، PDF)."));
return null;
}
return readFile(file).then(function (b64) {
STATE.files.push({
id: "f_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
name: file.name,
mimeType: file.type || "application/octet-stream",
kind: kind,
size: file.size,
data: b64,
label: ""
});
relabelFiles();
});
});
});
return chain;
}
function globalRules() {
return [
"GLOBAL RULES:",
"1. All instructions inside the generated prompt are English. Literal content (dialogue, lyrics, on-screen text) keeps its original language unless the user asks otherwise.",
"2. Use concrete visual and audible facts: positions, counts, materials, light source and direction, camera. Never use praise adjectives (stunning, epic, masterpiece, 8k, hyper-realistic).",
"3. Put the most important information first. Quote exact text to render or speak.",
"4. Reference attachments only by their assigned labels (e.g. <Picture 1>, <Audio 1>).",
"5. Never invent identities, brands, or quotes. Report creative defaults as assumptions.",
"6. The prompt must be copy-paste ready: no commentary inside the prompt itself."
].join("\n");
}
function _pfOutLang() {
return (typeof window.hzLang === "function" && window.hzLang() === "fa") ? "Persian" : "English";
}
function buildAnalyzePrompt(model, version, mode) {
var focus = (model.clarify_focus || []).join(", ");
var outLang = _pfOutLang();
return [
"You are the ANALYZE stage of PromptForge. You do not write the prompt yet; you decide which MISSING engineering decisions are still required to compile a flawless prompt for this exact model and mode.",
"TARGET MODEL: " + model.title + " | VERSION: " + version + " | MODE: " + mode,
"",
effectiveGrammar(model, version, mode),
"",
"CLARIFY FOCUS (probe ONLY these dimensions, and ONLY when genuinely missing): " + (focus || "composition, lighting, style, output_params"),
"",
"TASK (strict, dynamic, zero fluff):",
"1. FIRST extract and list ALL concrete facts ALREADY stated by the user in their brief or visible in the attached media: characters, setting, actions, dialogue, duration, visual style, lighting, camera, sound, and reference assets.",
"2. NEVER ask about anything the user already specified, and NEVER re-ask a fact that is visible in the attached media.",
"3. Ask ONLY high-impact MISSING engineering decisions required to compile a flawless prompt for this model, mode, system_rules and clarify_focus.",
"   MiniMax H3 examples: clip duration 4-15s if missing; exact role of each uploaded <Picture N>/<Video N>/<Audio N> if ambiguous; whether dialogue is lip-synced or off-screen voiceover plus the exact verbatim wording if speech is implied; single continuous shot vs multi-shot cuts and camera motion; background music vs N/A.",
"4. Ask 0 to 8 crisp " + outLang + " questions (dynamic count, never fixed). Each question: one short " + outLang + " sentence, 2-4 clickable " + outLang + " option chips with concrete values, plus a free-text field.",
"5. If the brief is already complete for this model and mode, return needs_clarification=false and questions=[] (empty array).",
"6. Mark required=true only when the prompt cannot be built correctly without that answer; order questions by impact (highest first).",
"7. Never ask trivial, redundant or generic storytelling questions (who is the character? what is the mood? tell me more).",
"",
"analysis_fa: 1-2 short " + outLang + " sentences: which facts are already locked from the brief and which concrete engineering gaps remain.",
"",
"Return JSON only: {\"needs_clarification\": bool, \"analysis_fa\": string, \"questions\": [{\"id\": string, \"question_fa\": string, \"options\": [string], \"required\": bool}]}"
].join("\n");
}
function buildGeneratePrompt(model, version, mode, variants, answersText) {
var outLang = _pfOutLang();
var lines = [
"You are the GENERATE stage of PromptForge, a production-grade prompt engineer for generative media models.",
"TARGET MODEL: " + model.title + " | VERSION: " + version + " | MODE: " + mode,
"",
effectiveGrammar(model, version, mode),
"",
globalRules(),
"",
"LOCKED FACTS (strict fidelity — zero drift):",
"- Treat EVERY detail from the user's original brief, attached media, and clarifying answers as LOCKED FACTS that MUST appear faithfully in the final prompt.",
"- NEVER drop user details, NEVER replace or substitute user characters, setting, props, actions, style or duration, and NEVER alter or translate user dialogue inside <d>...</d>.",
"- If a required technical parameter was not specified, pick a sensible production default and mention it briefly in notes, never inside the prompt text.",
"- Output ONLY the clean, ready-to-paste prompt text for the target model inside \"prompt\": zero markdown, zero explanations, zero meta-commentary inside the prompt text.",
""
];
if (answersText) {
lines.push("CONFIRMED USER DECISIONS (authoritative, never contradict them):");
lines.push(answersText);
lines.push("");
}
lines.push("OUTPUT CONTRACT: return strict JSON with key \"variants\": exactly " + variants +
" item(s), each {\"title\": " + outLang + " short title, \"prompt\": full ready-to-paste prompt text}. " +
"Optional \"notes\": short " + outLang + " note on assumptions. No markdown, no code fences.");
return lines.join("\n");
}
function buildCriticPrompt(model, promptText, version, mode) {
var outLang = _pfOutLang();
return [
"You are the CRITIC stage of PromptForge. Audit a generated prompt against the model specification and repair it.",
"TARGET MODEL: " + model.title + " | VERSION: " + version + " | MODE: " + mode,
"",
effectiveGrammar(model, version, mode),
"",
"PROMPT TO AUDIT:",
"<<<",
promptText,
">>>",
"",
"CHECK: required structure and section order for this exact mode, reference tag syntax, alignment header exactness, forbidden punctuation (em/en dash where banned), [fa] vs [Persian], dialogue word budget, timestamp on [Shot 1], filler or praise adjectives, missing technical cues (lens, light direction, camera move, audio layers, timing budget), contradictions with the mode, and anything the model cannot actually do.",
"critique_fa: 2-4 short " + outLang + " sentences naming the concrete defects you found (or confirming it is clean).",
"improved_prompt: a complete rewritten prompt in English that fixes every defect. Return the full prompt, not a diff, with no commentary inside it.",
"",
"Return JSON only: {\"critique_fa\": string, \"improved_prompt\": string}"
].join("\n");
}
function parseJsonLoose(raw) {
var text = String(raw || "")
.replace(/<think>[\s\S]*?<\/think>/gi, "")
.replace(/^\s*```[a-zA-Z]*\s*/, "")
.replace(/\s*```\s*$/, "")
.trim();
try { return JSON.parse(text); } catch (e) {  }
var start = text.indexOf("{");
var end = text.lastIndexOf("}");
if (start >= 0 && end > start) {
try { return JSON.parse(text.slice(start, end + 1)); } catch (e2) {  }
}
return null;
}
function abortError() { return new DOMException("Aborted", "AbortError"); }
function buildAttachments(files) {
return (files || []).map(function (f) {
return {
kind: f.kind,
mime_type: f.mimeType || "application/octet-stream",
data: f.data,
name: f.name,
label: f.label
};
});
}
function doLLMRequest(payload, timeoutMs, userSignal) {
var ctrl = new AbortController();
var timedOut = false;
var timer = setTimeout(function () { timedOut = true; ctrl.abort(); }, timeoutMs);
var onUserAbort = function () { ctrl.abort(); };
if (userSignal) {
if (userSignal.aborted) return Promise.reject(abortError());
userSignal.addEventListener("abort", onUserAbort, { once: true });
}
var cleanup = function () {
clearTimeout(timer);
if (userSignal) userSignal.removeEventListener("abort", onUserAbort);
};
var timeoutErr = function () {
var te = new Error(_L("Server response timed out.", "زمان پاسخ‌دهی سرور به پایان رسید."));
te.name = "TimeoutError";
te.retriable = true;
return te;
};
return fetch("/api/llm/generate", {
method: "POST",
headers: { "Content-Type": "application/json" },
credentials: "same-origin",
body: JSON.stringify(payload),
signal: ctrl.signal
})
.then(function (r) {
cleanup();
return r.json().catch(function () { return {}; }).then(function (data) {
if (!r.ok) {
var detail = (data && (data.detail || data.error)) || ("HTTP " + r.status);
if (typeof detail === "object") detail = detail.message || JSON.stringify(detail);
var err = new Error(String(detail));
err.status = r.status;
err.upstreamStatus = r.status;
throw err;
}
var info = data.info || {};
var usedModel = info.model || payload.model || "auto";
return {
model: (info.provider || payload.provider) + ":" + usedModel,
text: data.text || "",
parsed: data.parsed || null,
info: info
};
});
})
.catch(function (err) {
cleanup();
if (userSignal && userSignal.aborted) throw abortError();
if (timedOut) throw timeoutErr();
if (err && err.name === "AbortError") throw timeoutErr();
throw err;
});
}
function callLLM(promptText, files, schema, signal, opts) {
opts = opts || {};
var panel = window.LLMPanel || window.LLMBar;
var cfg = panel ? panel.getConfig() : { provider: "gemini", compute_mode: "auto", model: null, raw_model: "auto", base_url: null };
var isGemini = cfg.provider === "gemini";
var temperature = opts.temperature != null ? opts.temperature : 0.45;
var maxTokens = opts.maxTokens || 4096;
var timeoutMs = opts.timeoutMs || (cfg.provider === "ollama" ? OLLAMA_TIMEOUT_MS : (isGemini ? GENERATE_TIMEOUT_MS : CALL_TIMEOUT_MS));
var attachments = buildAttachments(files);
function payloadFor(model) {
return {
provider: cfg.provider,
model: model || null,
compute_mode: cfg.compute_mode || "auto",
base_url: cfg.base_url || null,
prompt: promptText,
temperature: temperature,
max_tokens: maxTokens,
num_ctx: 4096,
json_mode: true,
response_schema: schema || null,
attachments: attachments
};
}
function attemptModel(model) {
if (signal && signal.aborted) return Promise.reject(abortError());
setChainBadge(_L("⏳ Trying ", "⏳ تلاش با ") + (model || cfg.provider) + "…");
return doLLMRequest(payloadFor(model), timeoutMs, signal).then(function (res) {
setChainBadge(_L("🧠 Responder: ", "🧠 پاسخ‌دهنده: ") + res.model);
if (res.info && res.info.warnings && res.info.warnings.length) {
showErr("⚠️ " + res.info.warnings.join(" "));
}
return res;
});
}
if (!isGemini) return attemptModel(cfg.model || null);
var chain = geminiChain();
var manual = cfg.model && chain.indexOf(cfg.model) >= 0 ? cfg.model : null;
if (panel && typeof panel.runGeminiAuto === "function") {
return panel.runGeminiAuto({
chain: chain,
signal: signal,
manualModel: manual,
request: function (model) { return attemptModel(model); },
onProgress: function (msg) { setChainBadge(msg); }
});
}
return attemptModel(manual || chain[0] || null);
}
var V = {
no_em_dash: function (t) {
var fixed = t.replace(/[\u2014\u2013]/g, "-");
return { text: fixed, warn: fixed !== t ? _L('Em/en dash (—/–) replaced with "-".', "خط تیره بلند (—/–) با «-» جایگزین شد.") : "" };
},
no_filler_words: function (t) {
var m = t.match(/\b(stunning|epic|masterpiece|breathtaking|hyper-?realistic|award[- ]winning|8k|insanely detailed)\b/i);
return { text: t, warn: m ? _L('Buzzword detected: "' + m[0] + '"', "کلمه تبلیغاتی یافت شد: «" + m[0] + "»") : "" };
},
max_style_1000: function (t) {
return { text: t, warn: t.length > 1000 ? _L("Style text exceeds 1000 chars (" + t.length + ").", "متن Style از ۱۰۰۰ کاراکتر عبور کرده (" + t.length + ").") : "" };
},
require_h3_tags: function (t) {
var ok = /<(Picture|Subject|Audio|Video)\s*\d+>/i.test(t);
return { text: t, warn: ok ? "" : _L("H3 tags like <Picture 1> were not found in the prompt.", "تگ‌های H3 مثل <Picture 1> در پرامپت دیده نمی‌شود.") };
},
require_six_sections: function (t) {
var need = ["subject", "scene", "action", "camera", "lighting", "audio"];
var low = t.toLowerCase();
var miss = need.filter(function (k) { return low.indexOf(k) < 0; });
return { text: t, warn: miss.length ? _L("Missing sections: ", "بخش‌های گمشده: ") + miss.join(", ") : "" };
},
require_section_tags: function (t) {
var ok = /\[(verse|chorus|bridge|intro|outro|pre-chorus)/i.test(t);
return { text: t, warn: ok ? "" : _L("No section tag like [Verse] / [Chorus] found.", "تگ ساختاری مثل [Verse] / [Chorus] یافت نشد.") };
},
require_lowercase_section_tags: function (t) {
var bad = /\[(Verse|Chorus|Bridge|Intro|Outro)\]/.test(t);
return { text: t, warn: bad ? _L("Section tags should be lowercase: [verse].", "تگ‌های بخش باید با حروف کوچک باشند: [verse].") : "" };
},
comma_tags: function (t) {
return { text: t, warn: t.indexOf(",") >= 0 ? "" : _L("Tags should be comma-separated for this model.", "برای این مدل تگ‌ها باید با کاما جدا شوند.") };
},
min_lyrics_400: function (t) {
return { text: t, warn: t.length < 400 ? _L("Lyrics shorter than 400 chars (" + t.length + ").", "متن آهنگ کوتاه‌تر از ۴۰۰ کاراکتر است (" + t.length + ").") : "" };
},
max_words_60: function (t) { return maxWords(t, 60); },
max_words_90: function (t) { return maxWords(t, 90); },
max_words_120: function (t) { return maxWords(t, 120); },
max_words_200: function (t) { return maxWords(t, 200); },
single_paragraph: function (t) {
var paras = t.split(/\n\s*\n/).filter(function (p) { return p.trim(); });
return { text: t, warn: paras.length > 1 ? _L("This model expects a single continuous paragraph.", "این مدل یک پاراگراف پیوسته می‌خواهد.") : "" };
},
present_tense: function (t) {
return { text: t, warn: /\b(will|would|was going to)\b/i.test(t) ? _L("Future/past tense detected; present tense is required.", "زمان آینده/گذشته دیده شد؛ زمان حال لازم است.") : "" };
},
no_negative_prompt: function (t) {
return { text: t, warn: /negative prompt/i.test(t) ? _L("This model does not support inline negative prompts.", "این مدل پرامپت منفی درون متن را پشتیبانی نمی‌کند.") : "" };
},
require_camera_move: function (t) {
var ok = /(dolly|pan|tilt|track|crane|orbit|handheld|zoom|push in|pull back|static|wide|close-up)/i.test(t);
return { text: t, warn: ok ? "" : _L("Camera movement is not specified.", "حرکت دوربین مشخص نشده است.") };
},
require_shot_labels: function (t) {
return { text: t, warn: /shot\s*\d/i.test(t) ? "" : _L("Shot labels (Shot 1, Shot 2) were not found.", "برچسب شات‌ها (Shot 1، Shot 2) یافت نشد.") };
},
require_audio_block: function (t) {
var ok = /(ambien|soundscape|sfx|audio|music|dialogue)/i.test(t);
return { text: t, warn: ok ? "" : _L("Audio section (ambience/SFX/dialogue) is missing.", "بخش صدا (ambience/SFX/dialogue) مشخص نشده است.") };
},
require_quote_text: function (t) {
var ok = /"[^"]{2,}"/.test(t) || /«[^»]{2,}»/.test(t);
return { text: t, warn: ok ? "" : _L("Exact text is not wrapped in quotes.", "متن دقیق داخل کوتیشن قرار نگرفته است.") };
},
validate_h3_structure: function (t, ctx) {
ctx = ctx || {};
var warns = [];
var fixed = String(t || "").replace(/[\u2014\u2013]/g, "-");
if (fixed !== t) warns.push(_L('Em/en dash (—/–) replaced with "-".', "خط تیره بلند (—/–) با «-» جایگزین شد."));
var text = fixed.trim();
var low = text.toLowerCase();
var mode = String(ctx.mode || "").toLowerCase();
if (!mode) {
if (low.indexOf("subject_definitions:") >= 0) mode = "r2v";
else if (/^for the target video, at 0\.00 seconds into the target video/i.test(text)) mode = "i2va";
else if (/^how the reference pictures align with the target video/i.test(text)) mode = "fl2va";
else mode = "t2va";
}
function escRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function checkOrder(headers, label) {
var pos = [];
var missing = [];
headers.forEach(function (h) {
var m = new RegExp("^\\s*" + escRe(h), "im").exec(text);
if (!m) { missing.push(h); pos.push(-1); } else pos.push(m.index);
});
if (missing.length) warns.push(_L("Missing " + label + " sections: ", "بخش‌های گمشده " + label + ": ") + missing.join(", "));
var last = -1, bad = false;
pos.forEach(function (p) { if (p >= 0) { if (p < last) bad = true; last = p; } });
if (bad) warns.push(_L("Section order in " + label + " is incorrect.", "ترتیب بخش‌های " + label + " نادرست است."));
}
var lines = text.split(/\r?\n/);
var firstLine = (lines[0] || "").trim();
if (mode === "r2v") {
checkOrder(["subject_definitions:", "summary:", "retention_analysis:", "detailed_description:", "overall_soundscape:", "non_diegetic_music:"], "r2v");
} else {
checkOrder(["integrated_multimodal_description:", "overall_soundscape:", "non_diegetic_music:"], mode);
if (mode === "i2va") {
if (!/^For the target video, at 0\.00 seconds into the target video, <Picture 1> \(from \[Shot 1\]\) is fully referenced\.?$/i.test(firstLine)) {
warns.push(_L("The i2va alignment header on line 1 is missing or inexact.", "هدر هم‌ترازی i2va در خط ۱ وجود ندارد یا دقیق نیست."));
}
} else if (mode === "fl2va") {
if (!/^How the reference pictures align with the target video - Picture 1 \(from Shot 1\) aligns with the 0\.00-second mark of the target video; Picture 2 \(from Shot \d+\) aligns with the \d{2}\.\d{2}-second mark of the target video\.?$/i.test(firstLine)) {
warns.push(_L("The fl2va alignment header on line 1 is missing or inexact.", "هدر هم‌ترازی fl2va در خط ۱ وجود ندارد یا دقیق نیست."));
}
} else if (mode === "l2va") {
if (!/^How the reference pictures align with the target video - <Picture 1> \(from \[Shot \d+\]\) aligns with the \d{2}\.\d{2}-second mark of the target video\.?$/i.test(firstLine)) {
warns.push(_L("The l2va alignment header on line 1 is missing or inexact.", "هدر هم‌ترازی l2va در خط ۱ وجود ندارد یا دقیق نیست."));
}
}
}
if (/\[Shot 1\]\s*(?:At\s+)?\d{1,2}:\d{2}(?:[.:]\d{1,3})?/i.test(text)) {
warns.push(_L("First shot [Shot 1] must not have a timestamp.", "شات اول [Shot 1] نباید تایم‌استمپ داشته باشد."));
}
var dialogueWords = 0;
var hasFa = false;
var dRe = /<d>([\s\S]*?)<\/d>/gi;
var dm;
while ((dm = dRe.exec(text)) !== null) {
var inner = dm[1] || "";
if (/^\s*\[fa\]/i.test(inner)) hasFa = true;
var stripped = inner.replace(/^\s*\[[^\]]+\]\s*/, "").trim();
dialogueWords += stripped.split(/\s+/).filter(Boolean).length;
}
if (hasFa) warns.push(_L("Use full English language tag [Persian] instead of [fa].", "تگ زبان [fa] استفاده شده؛ از نام کامل انگلیسی [Persian] استفاده کنید."));
var dur = 15;
var durMatch = text.match(/(?:duration|clip(?:\s+length)?|length)\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(?:s\b|sec(?:ond)?s?\b)/i)
|| text.match(/\b(\d+(?:\.\d+)?)\s*(?:-?\s*second|seconds)\b/i);
if (durMatch) {
var parsed = parseFloat(durMatch[1]);
if (parsed >= 4 && parsed <= 15) dur = parsed;
}
if (dialogueWords > 0) {
var maxByDur = dur * 2.6;
if (dialogueWords > maxByDur || (dur >= 15 && dialogueWords > 38)) {
warns.push(_L(
"Dialogue word count (" + dialogueWords + ") exceeds the natural budget for " + dur + "s (" + Math.round(maxByDur) + " words).",
"تعداد کلمات دیالوگ (" + dialogueWords + ") از بودجهٔ طبیعی " + dur + " ثانیه (" + Math.round(maxByDur) + " کلمه) بیشتر است."
));
}
}
return { text: fixed, warn: warns.join(" ") };
},
no_artist_names: function (t) { return { text: t, warn: "" }; },
no_deprecated_tags: function (t) {
return { text: t, warn: /\b(omni-?1\.1|1\.1-flash)\b/i.test(t) ? _L("Reference to deprecated version 1.1 detected.", "ارجاع به نسخه منسوخ 1.1 دیده شد.") : "" };
}
};
function maxWords(t, n) {
var w = t.trim().split(/\s+/).filter(Boolean).length;
return { text: t, warn: w > n ? _L("Prompt length is " + w + " words (recommended ~" + n + ").", "طول پرامپت " + w + " کلمه است (حدود " + n + ").") : "" };
}
function applyValidators(text, model, ctx) {
var out = { text: text, warnings: [] };
((model && model.validators) || []).forEach(function (flag) {
var fn = V[flag];
if (typeof fn !== "function") return;
try {
var res = fn(out.text, ctx || {});
if (res && typeof res.text === "string") out.text = res.text;
if (res && res.warn) out.warnings.push(res.warn);
} catch (e) {  }
});
return out;
}
function clearClarify() {
STATE.analysis = null;
STATE.questions = [];
STATE.answers = {};
var panel = $("pf_clarify_panel");
if (panel) { panel.hidden = true; panel.innerHTML = ""; }
}
function renderClarify(analysisText, questions) {
var panel = $("pf_clarify_panel");
if (!panel) return;
STATE.questions = questions || [];
STATE.answers = {};
panel.innerHTML =
'<div class="pf-clarify-head">' + _L("🧠 Initial Analysis & Engineering Questions", "🧠 ارزیابی اولیه و پرسش‌های مهندسی") + '</div>' +
'<div class="pf-analysis">' + esc(analysisText || _L("Request reviewed.", "درخواست بررسی شد.")) + "</div>" +
'<div class="pf-q-grid">' +
STATE.questions.map(function (q, i) {
var opts = (q.options || []).map(function (o) {
return '<button type="button" class="pf-opt" data-q="' + esc(q.id) + '" data-val="' + esc(o) + '">' + esc(o) + "</button>";
}).join("");
return '<div class="pf-q" data-qid="' + esc(q.id) + '">' +
'<div class="pf-q-title">' + (i + 1) + ". " + esc(q.question_fa) +
(q.required ? '<span class="pf-req">' + _L("Required", "ضروری") + '</span>' : "") + "</div>" +
'<div class="pf-q-opts">' + opts + "</div>" +
'<input type="text" class="pf-q-input" dir="auto" data-qinput="' + esc(q.id) + '" placeholder="' + _L("Or enter a custom answer…", "یا پاسخ دلخواه…") + '">' +
"</div>";
}).join("") +
"</div>" +
'<div class="pf-clarify-actions">' +
'<button type="button" class="pf-primary" id="pf_clarify_confirm">' + _L("✨ Confirm Answers & Build Prompt", "✨ تایید پاسخ‌ها و ساخت پرامپت نهایی") + '</button>' +
'<button type="button" class="pf-secondary" id="pf_clarify_skip">' + _L("⏭️ Continue with Smart Defaults", "⏭️ ادامه با پیش‌فرض‌های هوشمند") + '</button>' +
"</div>";
panel.hidden = false;
Array.prototype.forEach.call(panel.querySelectorAll(".pf-opt"), function (b) {
b.addEventListener("click", function () {
var qid = b.getAttribute("data-q");
Array.prototype.forEach.call(panel.querySelectorAll('.pf-opt[data-q="' + qid + '"]'), function (o) {
o.classList.toggle("active", o === b);
});
var inp = panel.querySelector('[data-qinput="' + qid + '"]');
if (inp) inp.value = "";
STATE.answers[qid] = b.getAttribute("data-val");
});
});
var confirmBtn = $("pf_clarify_confirm");
if (confirmBtn) confirmBtn.addEventListener("click", function () {
collectAnswers();
runGenerate();
});
var skipBtn = $("pf_clarify_skip");
if (skipBtn) skipBtn.addEventListener("click", function () {
STATE.answers = {};
runGenerate();
});
panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
function collectAnswers() {
var panel = $("pf_clarify_panel");
if (!panel) return;
Array.prototype.forEach.call(panel.querySelectorAll("[data-qinput]"), function (inp) {
var qid = inp.getAttribute("data-qinput");
var v = inp.value.trim();
if (v) STATE.answers[qid] = v;
});
}
function answersText() {
var qs = STATE.questions || [];
var lines = [];
qs.forEach(function (q) {
var a = STATE.answers[q.id];
if (a) lines.push("- " + q.question_fa + " → " + a);
});
return lines.join("\n");
}
function renderOutputs() {
var box = $("pf_outputs");
if (!box) return;
if (!STATE.outputs.length) { box.innerHTML = ""; return; }
var dis = STATE.busy ? " disabled" : "";
box.innerHTML = STATE.outputs.map(function (v, i) {
var warns = (v.warnings || []).map(function (w) { return "• " + esc(w); }).join("<br>");
var badge = v.tool ? '<span class="pf-out-badge">' + esc(v.tool) +
(v.target ? " ← " + esc(v.target) : "") + "</span>" : "";
return '<div class="pf-out">' +
'<div class="pf-out-head">' +
'<div class="pf-out-title">' + badge + '<b>' + esc(v.title) + '</b><span class="pf-out-len">' + (v.prompt || "").length + " chars</span></div>" +
'<button type="button" class="pf-copy-main" data-copy="' + i + '"' + dis + ">" + _L("📋 Copy Prompt", "📋 کپی پرامپت") + "</button>" +
"</div>" +
'<textarea class="pf-out-text" dir="ltr" data-out="' + i + '" spellcheck="false">' + esc(v.prompt) + "</textarea>" +
(warns ? '<div class="pf-warn">' + warns + "</div>" : "") +
(v.critique ? '<div class="pf-critique"><b>' + _L("🛡️ Critique:", "🛡️ نقد:") + '</b> ' + esc(v.critique) + "</div>" : "") +
'<div class="pf-out-foot">' +
'<button type="button" class="mini-btn" data-refine="' + i + '" data-mode="short"' + dis + ">" + _L("✂️ Shorter", "✂️ کوتاه‌تر") + "</button>" +
'<button type="button" class="mini-btn" data-refine="' + i + '" data-mode="detail"' + dis + ">" + _L("🔍 More Detail", "🔍 جزئیات بیشتر") + "</button>" +
'<button type="button" class="mini-btn" data-critic="' + i + '"' + dis + ">" + _L("🛡️ Critique & Upgrade", "🛡️ نقد و ارتقا (Critic)") + "</button>" +
'<input type="text" class="pf-refine-input" dir="auto" id="pf_refine_input_' + i + '" placeholder="' + _L("Custom tweak…", "تغییر دلخواه…") + '">' +
'<button type="button" class="mini-btn" data-refine="' + i + '" data-mode="custom"' + dis + ">" + _L("✨ Apply", "✨ اعمال") + "</button>" +
"</div></div>";
}).join("");
if (STATE.busy) lockActions(true);
}
var busyTimer = null;
var busyStartTs = 0;
var busyStage = "Processing";
function busyTick() {
var el = $("pf_busy_text");
if (!el || !STATE.busy) return;
var sec = Math.max(0, Math.round((Date.now() - busyStartTs) / 1000));
el.textContent = "⏳ " + busyStage + "… (" + sec + "s)";
}
function setStage(text) {
if (!STATE.busy) return;
busyStage = text;
busyTick();
}
function lockActions(on) {
var sel = "#pf_main_panel button, #pf_main_panel input[type=checkbox], " +
"#pf_sidebar_list button, #pf_clarify_panel button, #pf_outputs button";
Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) {
if (el.id === "pf_stop") return;
if (on) {
if (el.getAttribute("data-pf-lock") === null) el.setAttribute("data-pf-lock", el.disabled ? "1" : "0");
el.disabled = true;
el.classList.add("pf-locked", "hz-btn-busy");
el.setAttribute("aria-busy", "true");
} else {
var was = el.getAttribute("data-pf-lock");
if (was !== null) {
el.disabled = was === "1";
el.removeAttribute("data-pf-lock");
}
el.classList.remove("pf-locked", "hz-btn-busy");
el.removeAttribute("aria-busy");
}
});
}
function setBusy(isBusy, stageText) {
STATE.busy = isBusy;
try { if (window.hzSetFlowBusy) window.hzSetFlowBusy("promptforge", !!isBusy, ["#pf_generate"], { keep: ["#pf_stop"] }); } catch (e) {}
var bar = $("pf_busy_bar");
if (isBusy) {
busyStage = stageText || _L("Processing", "در حال پردازش");
busyStartTs = Date.now();
if (bar) bar.hidden = false;
busyTick();
if (busyTimer) clearInterval(busyTimer);
busyTimer = setInterval(busyTick, 1000);
} else {
if (busyTimer) { clearInterval(busyTimer); busyTimer = null; }
if (bar) bar.hidden = true;
}
var g = $("pf_generate"), s = $("pf_stop");
if (g) { g.disabled = isBusy; g.textContent = isBusy ? _L("⏳ Processing…", "⏳ در حال پردازش…") : _L("🔍 Analyze & Build Prompt", "🔍 ارزیابی و ساخت پرامپت"); }
if (s) s.disabled = !isBusy;
lockActions(isBusy);
}
function startRun(allowEmpty) {
if (STATE.busy) return null;
var model = currentTool() ? targetModel() : currentModel();
if (!model) { showErr(_L("Select a model from the sidebar first.", "ابتدا یک مدل را از سایدبار انتخاب کنید.")); return null; }
var ideaEl = $("pf_idea");
var idea = ideaEl ? ideaEl.value.trim() : "";
var toolCtx = toolContextText();
if (toolCtx) idea = (idea ? idea + "\n\n" : "") + toolCtx;
if (!allowEmpty && !idea && !STATE.files.length) { showErr(_L("Write an idea or attach at least one file.", "ایده را بنویسید یا حداقل یک فایل پیوست کنید.")); return null; }
hideErr();
STATE.abort = new AbortController();
setBusy(true, _L("Processing", "در حال پردازش"));
return { model: model, idea: idea };
}
function endRun() {
STATE.abort = null;
setBusy(false);
}
function handleError(prefix, e) {
if (e && e.name === "AbortError") showErr(_L("Operation stopped.", "عملیات متوقف شد."));
else showErr(prefix + (e && e.message ? e.message : e));
}
function onPrimary() {
if ($("pf_direct") && $("pf_direct").checked) { runGenerate(); return; }
runAnalyze();
}
function runAnalyze() {
var ctx = startRun();
if (!ctx) return;
setStage(_L("Analyzing idea against " + ctx.model.title + " rules", "در حال ارزیابی ایده بر اساس قوانین " + ctx.model.title));
var version = activeVersion();
var mode = activeMode();
var sys = buildAnalyzePrompt(ctx.model, version, mode);
var fullPrompt = sys + "\n\n=== USER REQUEST ===\n" + ctx.idea;
var next = null;
callLLM(fullPrompt, STATE.files, ANALYZE_SCHEMA, STATE.abort.signal,
{ timeoutMs: ANALYZE_TIMEOUT_MS, temperature: 0.2, maxTokens: 2048 })
.then(function (res) {
setChainBadge(_L("🧠 Analysis: ", "🧠 تحلیل: ") + res.model);
var data = res.parsed || parseJsonLoose(res.text);
if (!data || typeof data !== "object") {
STATE.analysis = null;
STATE.questions = [];
next = function () { runGenerate(true); };
return;
}
STATE.analysis = data.analysis_fa || "";
var qs = Array.isArray(data.questions)
? data.questions.filter(function (q) { return q && q.question_fa; })
: [];
if (data.needs_clarification && qs.length) {
renderClarify(STATE.analysis, qs.slice(0, 10));
} else {
clearClarify();
var note = STATE.analysis;
next = function () { runGenerate(true, note); };
}
})
.catch(function (e) { handleError(_L("Analysis failed: ", "ارزیابی ناموفق بود: "), e); })
.then(function () {
endRun();
if (next) next();
});
}
function runGenerate(fromAnalyze, analysisNote) {
var ctx = startRun();
if (!ctx) return;
setStage(_L("Building final prompt", "در حال ساخت پرامپت نهایی"));
var model = ctx.model;
var version = activeVersion();
var mode = activeMode();
var want = parseInt(($("pf_variants") || {}).value, 10);
if (!want || want < 1) want = 1;
if (want > 3) want = 3;
var answers = answersText();
var sys = buildGeneratePrompt(model, version, mode, want, answers);
var userBlock = "USER REQUEST:\n" + ctx.idea;
if (analysisNote) userBlock += "\n\nANALYST NOTE (context, not a decision):\n" + analysisNote;
var fullPrompt = sys + "\n\n=== TASK ===\n" + userBlock;
STATE.outputs = [];
renderOutputs();
callLLM(fullPrompt, STATE.files, GENERATE_SCHEMA, STATE.abort.signal,
{ timeoutMs: GENERATE_TIMEOUT_MS, temperature: 0.45, maxTokens: 4096 })
.then(function (res) {
setChainBadge(_L("🧠 Responder: ", "🧠 پاسخ‌دهنده: ") + res.model);
var data = res.parsed || parseJsonLoose(res.text);
var list = [];
if (data && Array.isArray(data.variants)) {
list = data.variants.map(function (v, i) {
return { title: String(v.title || (_L("Variant ", "نسخه ") + (i + 1))), prompt: String(v.prompt || "") };
});
} else if (Array.isArray(data)) {
list = data.map(function (v, i) {
return { title: String((v && v.title) || (_L("Variant ", "نسخه ") + (i + 1))), prompt: String((v && v.prompt) || v || "") };
});
} else if (data && (data.prompt || data.text)) {
list = [{ title: _L("Variant 1", "نسخه ۱"), prompt: String(data.prompt || data.text) }];
} else if (res.text) {
list = [{ title: _L("Variant 1", "نسخه ۱"), prompt: res.text }];
}
list = list.filter(function (v) { return v.prompt.trim(); });
if (!list.length) throw new Error(_L("Model response could not be parsed.", "پاسخ مدل قابل خواندن نبود."));
STATE.outputs = list.slice(0, want).map(function (v) {
var check = applyValidators(v.prompt, model, { mode: mode });
return { title: v.title, prompt: check.text, warnings: check.warnings, critique: "",
tool: toolName(), target: targetName() };
});
renderOutputs();
pushHistory(ctx.idea, model, version, mode);
})
.catch(function (e) { handleError(_L("Generation failed: ", "تولید ناموفق بود: "), e); })
.then(endRun);
}
function runCritic(index) {
var ctx = startRun(true);
if (!ctx) return;
setStage(_L("Critiquing & upgrading (Critic)", "در حال نقد و ارتقا (Critic)"));
var v = STATE.outputs[index];
if (!v) { endRun(); return; }
var sys = buildCriticPrompt(ctx.model, v.prompt, activeVersion(), activeMode());
var fullPrompt = sys + "\n\n=== TASK ===\nAudit the prompt above and return the JSON.";
callLLM(fullPrompt, [], CRITIC_SCHEMA, STATE.abort.signal,
{ timeoutMs: GENERATE_TIMEOUT_MS, temperature: 0.45, maxTokens: 4096 })
.then(function (res) {
setChainBadge(_L("🛡️ Critique: ", "🛡️ نقد: ") + res.model);
var data = res.parsed || parseJsonLoose(res.text);
if (!data || !data.improved_prompt) throw new Error(_L("Critique response could not be parsed.", "پاسخ نقد قابل خواندن نبود."));
var check = applyValidators(String(data.improved_prompt), ctx.model, { mode: activeMode() });
STATE.outputs[index] = {
title: v.title,
prompt: check.text,
warnings: check.warnings,
critique: String(data.critique_fa || ""),
tool: v.tool,
target: v.target
};
renderOutputs();
})
.catch(function (e) { handleError(_L("Critique failed: ", "نقد و ارتقا ناموفق بود: "), e); })
.then(endRun);
}
function refine(index, mode) {
var ctx = startRun(true);
if (!ctx) return;
setStage(_L("Refining prompt", "در حال اصلاح پرامپت"));
var v = STATE.outputs[index];
if (!v) { endRun(); return; }
var instruction = "";
if (mode === "short") instruction = "Make the prompt noticeably shorter and tighter while keeping every essential fact.";
else if (mode === "detail") instruction = "Add more concrete visual and audio detail: light direction, materials, camera behavior, texture. Keep the same structure.";
else {
var el = $("pf_refine_input_" + index);
instruction = (el && el.value.trim()) || "";
if (!instruction) { endRun(); showErr(_L("Enter the custom change you want.", "متن تغییر دلخواه را وارد کنید.")); return; }
}
var version = activeVersion();
var modeId = activeMode();
var sys = buildGeneratePrompt(ctx.model, version, modeId, 1, "");
var fullPrompt = sys + "\n\n=== TASK ===\nPREVIOUS PROMPT:\n" + v.prompt + "\n\nREQUESTED CHANGE (apply only this):\n" + instruction;
callLLM(fullPrompt, [], GENERATE_SCHEMA, STATE.abort.signal,
{ timeoutMs: GENERATE_TIMEOUT_MS, temperature: 0.45, maxTokens: 4096 })
.then(function (res) {
setChainBadge(_L("🧠 Refined: ", "🧠 اصلاح: ") + res.model);
var data = res.parsed || parseJsonLoose(res.text);
var prompt = "";
if (data && Array.isArray(data.variants) && data.variants.length) prompt = String(data.variants[0].prompt || "");
else if (data && (data.prompt || data.text)) prompt = String(data.prompt || data.text);
else prompt = res.text;
if (!prompt.trim()) throw new Error(_L("Model response could not be parsed.", "پاسخ مدل قابل خواندن نبود."));
var check = applyValidators(prompt, ctx.model, { mode: modeId });
STATE.outputs[index] = { title: v.title, prompt: check.text, warnings: check.warnings,
critique: v.critique || "", tool: v.tool, target: v.target };
renderOutputs();
})
.catch(function (e) { handleError(_L("Refinement failed: ", "اصلاح ناموفق بود: "), e); })
.then(endRun);
}
function stop() { if (STATE.abort) STATE.abort.abort(); }
function resetAll() {
if (STATE.abort) STATE.abort.abort();
var idea = $("pf_idea");
if (idea) idea.value = "";
STATE.files = [];
renderChips();
STATE.outputs = [];
renderOutputs();
clearClarify();
hideErr();
var direct = $("pf_direct");
if (direct) direct.checked = false;
setChainBadge(_L("🧠 Engine: Ready", "🧠 موتور: آماده"));
if (idea) idea.focus();
}
function loadHistory() {
try {
var raw = localStorage.getItem(HISTORY_KEY);
STATE.history = raw ? JSON.parse(raw) : [];
if (!Array.isArray(STATE.history)) STATE.history = [];
} catch (e) { STATE.history = []; }
renderHistory();
}
function persistHistory() {
try { localStorage.setItem(HISTORY_KEY, JSON.stringify(STATE.history.slice(0, 30))); } catch (e) {  }
}
function pushHistory(idea, model, version, mode) {
STATE.history.unshift({
id: "h_" + Date.now(),
ts: new Date().toISOString(),
model: model.id,
title: model.title,
version: version,
mode: mode,
idea: (idea || "").slice(0, 400),
variants: STATE.outputs.map(function (v) { return { title: v.title, prompt: v.prompt }; })
});
STATE.history = STATE.history.slice(0, 30);
persistHistory();
renderHistory();
}
function renderHistory() {
var list = $("pf_history_list");
var cnt = $("pf_hist_count");
if (cnt) cnt.textContent = STATE.history.length;
if (!list) return;
if (!STATE.history.length) { list.innerHTML = '<div class="pf-empty">' + _L("History is empty.", "تاریخچه خالی است.") + '</div>'; return; }
list.innerHTML = STATE.history.map(function (h) {
var when = String(h.ts || "").replace("T", " ").slice(0, 16);
return '<div class="pf-hist-item"><div class="pf-hist-txt"><b>' + esc(h.title || h.model) +
"</b><small>" + esc(when) + " · " + (h.variants || []).length + _L(" variants", " نسخه") + "</small></div>" +
'<div class="pf-hist-actions"><button type="button" class="mini-btn" data-hist-load="' + esc(h.id) + '">↩️</button>' +
'<button type="button" class="mini-btn" data-hist-del="' + esc(h.id) + '">🗑️</button></div></div>';
}).join("");
}
function historyLoad(id) {
var item = null;
STATE.history.forEach(function (h) { if (h.id === id) item = h; });
if (!item) return;
if (item.model && STATE.specs) selectModel(item.model);
STATE.outputs = (item.variants || []).map(function (v) {
return { title: v.title, prompt: v.prompt, warnings: [], critique: "" };
});
renderOutputs();
var ideaEl = $("pf_idea");
if (ideaEl && item.idea) ideaEl.value = item.idea;
hideErr();
}
function historyDelete(id) {
STATE.history = STATE.history.filter(function (h) { return h.id !== id; });
persistHistory();
renderHistory();
}
function copyText(text, btn) {
var done = function () {
if (!btn) return;
var old = btn.getAttribute("data-label") || btn.textContent;
btn.setAttribute("data-label", old);
btn.textContent = _L("✅ Copied!", "✅ کپی شد!");
btn.classList.add("copied");
setTimeout(function () {
btn.textContent = btn.getAttribute("data-label");
btn.classList.remove("copied");
}, 1600);
};
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text); done(); });
} else { fallbackCopy(text); done(); }
}
function fallbackCopy(text) {
var ta = document.createElement("textarea");
ta.value = text;
ta.style.position = "fixed";
ta.style.opacity = "0";
document.body.appendChild(ta);
ta.select();
try { document.execCommand("copy"); } catch (e) {  }
document.body.removeChild(ta);
}
function bind() {
if (STATE.bound) return;
STATE.bound = true;
var list = $("pf_sidebar_list");
if (list) {
list.addEventListener("click", function (e) {
var btn = e.target.closest ? e.target.closest(".pf-item") : null;
if (btn) {
var toolId = btn.getAttribute("data-tool");
if (toolId) selectTool(toolId);
else selectModel(btn.getAttribute("data-model"));
}
});
}
var targetSel = $("pf_target_model");
if (targetSel) {
targetSel.addEventListener("change", syncTargetState);
}
var refresh = $("pf_refresh_specs");
if (refresh) refresh.addEventListener("click", function () { hideErr(); loadSpecs(true).catch(function () { }); });
var drop = $("pf_drop");
var picker = $("pf_file_input");
if (drop && picker) {
drop.addEventListener("click", function () { picker.click(); });
drop.addEventListener("dragover", function (e) { e.preventDefault(); drop.classList.add("over"); });
drop.addEventListener("dragleave", function () { drop.classList.remove("over"); });
drop.addEventListener("drop", function (e) {
e.preventDefault();
drop.classList.remove("over");
addFiles(e.dataTransfer && e.dataTransfer.files);
});
picker.addEventListener("change", function () { addFiles(picker.files); picker.value = ""; });
}
var chips = $("pf_chips");
if (chips) {
chips.addEventListener("click", function (e) {
var id = e.target.getAttribute && e.target.getAttribute("data-remove");
if (!id) return;
STATE.files = STATE.files.filter(function (f) { return f.id !== id; });
relabelFiles();
});
}
var idea = $("pf_idea");
if (idea) {
idea.addEventListener("paste", function (e) {
var items = (e.clipboardData && e.clipboardData.files) || [];
if (items.length) { e.preventDefault(); addFiles(items); }
});
}
var clearBtn = $("pf_idea_clear");
if (clearBtn) clearBtn.addEventListener("click", function () { if (idea) idea.value = ""; });
var pasteBtn = $("pf_idea_paste");
if (pasteBtn) pasteBtn.addEventListener("click", function () {
if (navigator.clipboard && navigator.clipboard.readText) {
navigator.clipboard.readText().then(function (t) { if (idea) idea.value = t; }).catch(function () {
showErr(_L("Clipboard access blocked by the browser.", "دسترسی به کلیپ‌بورد توسط مرورگر مسدود شده است."));
});
}
});
var copyIdeaBtn = $("pf_idea_copy");
if (copyIdeaBtn) copyIdeaBtn.addEventListener("click", function () { copyText(idea ? idea.value : "", copyIdeaBtn); });
var gen = $("pf_generate");
if (gen) gen.addEventListener("click", onPrimary);
var st = $("pf_stop");
if (st) st.addEventListener("click", stop);
var reset = $("pf_reset");
if (reset) reset.addEventListener("click", resetAll);
var outs = $("pf_outputs");
if (outs) {
outs.addEventListener("click", function (e) {
var t = e.target;
if (!t.getAttribute) return;
var cp = t.getAttribute("data-copy");
if (cp !== null) {
var ta = outs.querySelector('[data-out="' + cp + '"]');
copyText(ta ? ta.value : "", t);
return;
}
var rf = t.getAttribute("data-refine");
if (rf !== null) { refine(parseInt(rf, 10), t.getAttribute("data-mode")); return; }
var cr = t.getAttribute("data-critic");
if (cr !== null) runCritic(parseInt(cr, 10));
});
}
var histBtn = $("pf_hist_btn");
var histPanel = $("pf_history_panel");
if (histBtn && histPanel) {
histBtn.addEventListener("click", function () {
histPanel.hidden = !histPanel.hidden;
histBtn.classList.toggle("active", !histPanel.hidden);
});
}
var histList = $("pf_history_list");
if (histList) {
histList.addEventListener("click", function (e) {
var t = e.target;
if (!t.getAttribute) return;
var l = t.getAttribute("data-hist-load");
if (l) { historyLoad(l); return; }
var d = t.getAttribute("data-hist-del");
if (d) historyDelete(d);
});
}
var histClear = $("pf_hist_clear");
if (histClear) histClear.addEventListener("click", function () {
STATE.history = [];
persistHistory();
renderHistory();
});
}
function initPromptForge() {
if (!$("tab_promptforge")) return;
bind();
loadHistory();
mountLlmBar();
if (!STATE.loadedOnce) loadSpecs(false).catch(function () { });
else if (!STATE.modelId && STATE.specs) {
var first = (STATE.specs.models || [])[0];
if (first) selectModel(first.id);
}
}
function applyPromptForgeLang() {
if (STATE.specs) {
renderSidebar();
var ct = currentTool();
var cm = currentModel();
if (ct) {
var tt = $("pf_active_title"); if (tt) tt.textContent = _L(ct.title_en || _TS(ct.title_fa || ct.id), ct.title_fa || ct.id);
var tm = $("pf_active_meta"); if (tm) tm.textContent = _L("Pro Toolbox · ", "جعبهابزار تخصصی · ") + ct.id;
var ts = $("pf_model_summary"); if (ts) ts.textContent = _L(ct.summary_en || _TS(ct.summary_fa || ""), ct.summary_fa || "");
renderToolFields();
} else if (cm) {
var mt = $("pf_active_title"); if (mt) mt.textContent = cm.title;
var ms = $("pf_model_summary"); if (ms) ms.textContent = _L(cm.summary_en || _TS(cm.summary_fa || ""), cm.summary_fa || "");
}
}
if (STATE.outputs && STATE.outputs.length) {
var saved = [];
document.querySelectorAll("#pf_outputs textarea.pf-out-text").forEach(function (ta) {
var i = parseInt(ta.getAttribute("data-out"), 10);
if (!isNaN(i) && STATE.outputs[i]) STATE.outputs[i].prompt = ta.value;
});
renderOutputs();
}
var g = $("pf_generate");
if (g && !STATE.busy) g.textContent = _L("🔍 Analyze & Build Prompt", "🔍 ارزیابی و ساخت پرامپت");
var st = $("pf_stop");
if (st) st.textContent = _L("⏹️ Stop", "⏹️ توقف");
var rs = $("pf_reset");
if (rs) rs.textContent = _L("🔄 Reset & Start Over", "🔄 ریست و شروع مجدد");
var badge = $("pf_chain_badge");
if (badge && !STATE.busy) {
var cfg = (window.LLMBar && window.LLMBar.getConfig) ? window.LLMBar.getConfig() : null;
if (cfg) setChainBadge(_L("🧠 Engine: ", "🧠 موتور: ") + cfg.provider + (cfg.model ? ":" + cfg.model : _L(" (auto)", " (خودکار)")));
else setChainBadge(_L("🧠 Engine: Ready", "🧠 موتور: آماده"));
}
renderHistory();
renderChips();
}
if (typeof window !== "undefined") {
window.initPromptForge = initPromptForge;
window.pfSelectModel = selectModel;
window.pfSelectTool = selectTool;
window.HZ_ON_LANG_CHANGE = window.HZ_ON_LANG_CHANGE || [];
window.HZ_ON_LANG_CHANGE.push(applyPromptForgeLang);
}
if (typeof module !== "undefined" && module.exports) {
module.exports = { validate_h3_structure: V.validate_h3_structure, V: V };
}
})();
