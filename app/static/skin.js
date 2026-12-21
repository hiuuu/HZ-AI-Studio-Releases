(function () {
"use strict";
var KEY_ACCENT = "hz_accent";
var KEY_STYLE = "hz_skin";
var KEY_MODE = "hz_mode";
var ACCENTS = [
{ id: "cyan", color: "#22d3ee", label: "Cyan" },
{ id: "emerald", color: "#34d399", label: "Emerald" },
{ id: "violet", color: "#a78bfa", label: "Violet" },
{ id: "amber", color: "#fbbf24", label: "Amber" }
];
var STYLES = [
{ id: "0", label: "اصلی", title: "ظاهر اصلی برنامه (Default)" },
{ id: "1", label: "S1", title: "پوسته تیره کدنویسی" },
{ id: "2", label: "S2", title: "پوسته شیشه مایع" }
];
function store(key, value) {
try {
if (value === undefined) return localStorage.getItem(key);
localStorage.setItem(key, value);
} catch (e) {
}
return null;
}
function normalizeStyle(id) {
if (id === "none" || id === "default" || id === "") return "0";
for (var i = 0; i < STYLES.length; i++) {
if (STYLES[i].id === id) return id;
}
return "0";
}
function currentAccent() {
var saved = store(KEY_ACCENT);
for (var i = 0; i < ACCENTS.length; i++) {
if (ACCENTS[i].id === saved) return saved;
}
return "cyan";
}
function applyAccent(id) {
document.documentElement.dataset.hzAccent = id;
document.documentElement.setAttribute("data-hz-accent", id);
store(KEY_ACCENT, id);
var swatches = document.querySelectorAll("#hzskin-bar .hz-sw");
for (var i = 0; i < swatches.length; i++) {
swatches[i].setAttribute(
"aria-pressed",
swatches[i].getAttribute("data-accent") === id ? "true" : "false"
);
}
}
function currentMode() {
return store(KEY_MODE) === "light" ? "light" : "dark";
}
function setMode(mode, silent) {
mode = mode === "light" ? "light" : "dark";
document.documentElement.dataset.hzMode = mode;
document.documentElement.setAttribute("data-hz-mode", mode);
if (!silent) store(KEY_MODE, mode);
var btn = document.querySelector("#hzskin-bar .hz-mode");
if (btn) {
btn.textContent = mode === "light" ? "🌙 تاریک" : "☀️ روشن";
btn.setAttribute("aria-pressed", mode === "light" ? "true" : "false");
}
}
function setStyle(id, silent) {
id = normalizeStyle(id);
var root = document.documentElement;
root.setAttribute("data-hz-style", id);
root.dataset.hzskin = id;
root.setAttribute("data-hzskin", id);
if (!silent) store(KEY_STYLE, id);
var bar = document.getElementById("hzskin-bar");
if (bar) bar.setAttribute("data-style", id);
var segs = document.querySelectorAll("#hzskin-bar .hz-seg > button");
for (var k = 0; k < segs.length; k++) {
segs[k].setAttribute(
"aria-pressed",
segs[k].getAttribute("data-style") === id ? "true" : "false"
);
}
if (id === "1") light.start();
else light.stop();
}
function build() {
if (document.getElementById("hzskin-bar")) return;
var topline = document.createElement("div");
topline.id = "hzskin-topline";
document.body.appendChild(topline);
var bar = document.createElement("div");
bar.id = "hzskin-bar";
bar.setAttribute("role", "contentinfo");
bar.setAttribute("aria-label", "HZ Studio Skin");
var seg = document.createElement("div");
seg.className = "hz-seg";
seg.setAttribute("role", "group");
seg.setAttribute("aria-label", "Style");
STYLES.forEach(function (style) {
var b = document.createElement("button");
b.type = "button";
b.textContent = style.label;
b.title = style.title;
b.setAttribute("data-style", style.id);
b.setAttribute("aria-pressed", "false");
b.addEventListener("click", function () {
setStyle(style.id);
});
seg.appendChild(b);
});
bar.appendChild(seg);
var active = currentAccent();
ACCENTS.forEach(function (accent) {
var sw = document.createElement("button");
sw.type = "button";
sw.className = "hz-sw";
sw.style.backgroundColor = accent.color;
sw.style.color = accent.color;
sw.setAttribute("data-accent", accent.id);
sw.setAttribute("aria-pressed", accent.id === active ? "true" : "false");
sw.setAttribute("aria-label", "Accent " + accent.label);
sw.title = accent.label;
sw.addEventListener("click", function () {
applyAccent(accent.id);
});
bar.appendChild(sw);
});
var mb = document.createElement("button");
mb.type = "button";
mb.className = "hz-mode";
mb.title = "تغییر حالت روشن / تاریک";
mb.addEventListener("click", function () {
setMode(currentMode() === "light" ? "dark" : "light");
});
bar.appendChild(mb);
document.body.appendChild(bar);
applyAccent(active);
setMode(currentMode(), true);
}
function syncLens() {
var tabs = document.querySelector(".tabs");
if (!tabs) return;
var active = tabs.querySelector(".tab-btn.active");
if (!active) return;
var width = active.offsetWidth;
if (!width) return;
tabs.style.setProperty("--hz-lens-x", active.offsetLeft + "px");
tabs.style.setProperty("--hz-lens-w", width + "px");
tabs.setAttribute("data-hz-lens", "1");
}
function watchLens() {
syncLens();
[120, 400, 1000, 2000, 3500].forEach(function (delay) {
setTimeout(syncLens, delay);
});
var tabs = document.querySelector(".tabs");
if (tabs && typeof MutationObserver === "function") {
try {
var mo = new MutationObserver(function () {
requestAnimationFrame(syncLens);
});
mo.observe(tabs, {
attributes: true,
attributeFilter: ["class"],
subtree: true,
childList: true
});
} catch (e) {
}
}
document.addEventListener(
"click",
function (event) {
var btn = event.target && event.target.closest && event.target.closest(".tab-btn");
if (!btn) return;
requestAnimationFrame(function () {
requestAnimationFrame(syncLens);
});
},
true
);
window.addEventListener("resize", syncLens);
if (typeof ResizeObserver === "function") {
try {
var ro = new ResizeObserver(syncLens);
if (tabs) ro.observe(tabs);
} catch (e) {
}
}
}
function paintRange(el) {
if (!el || el.type !== "range") return;
var min = parseFloat(el.min);
var max = parseFloat(el.max);
if (isNaN(min)) min = 0;
if (isNaN(max) || max === min) max = 100;
var value = parseFloat(el.value);
if (isNaN(value)) value = min;
var pct = ((value - min) / (max - min)) * 100;
pct = Math.max(0, Math.min(100, pct));
el.style.setProperty("--hz-p", pct + "%");
}
function paintAllRanges(root) {
var scope = root && root.querySelectorAll ? root : document;
var inputs = scope.querySelectorAll('input[type="range"]');
for (var i = 0; i < inputs.length; i++) paintRange(inputs[i]);
}
function watchRanges() {
paintAllRanges(document);
document.addEventListener(
"input",
function (event) {
var el = event.target;
if (el && el.type === "range") paintRange(el);
},
true
);
if (typeof MutationObserver === "function") {
try {
var mo = new MutationObserver(function (records) {
for (var i = 0; i < records.length; i++) {
var added = records[i].addedNodes;
for (var j = 0; j < added.length; j++) {
var node = added[j];
if (node.nodeType !== 1) continue;
if (node.matches && node.matches('input[type="range"]')) paintRange(node);
else if (node.querySelectorAll) paintAllRanges(node);
}
}
});
mo.observe(document.body, { childList: true, subtree: true });
} catch (e) {
}
}
}
function trackSpecular(event) {
var btn = event.target;
if (!btn || !btn.closest) return;
btn = btn.closest(".btn-success, .btn-primary");
if (!btn) return;
var rect = btn.getBoundingClientRect();
if (!rect.width || !rect.height) return;
var mx = ((event.clientX - rect.left) / rect.width) * 100;
var my = ((event.clientY - rect.top) / rect.height) * 100;
btn.style.setProperty("--hz-mx", Math.round(mx) + "%");
btn.style.setProperty("--hz-my", Math.round(my) + "%");
}
function watchSpecular() {
document.addEventListener("pointermove", trackSpecular, { passive: true });
}
var PANEL_SELECTOR = [
".card",
".wf-sidebar",
".wf-main",
".lai-sidebar",
".lai-main",
".is-sidebar",
".is-main",
".pf-sidebar",
".pf-main",
".auth-load-card",
".modal-card"
].join(",");
var REST = 0.3;
var REST_DY = -1.16;
var EPS = 0.0015;
var reduceMotion =
window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var light = {
panels: [],
px: -1e6,
py: -1e6,
raf: 0,
frames: 0,
boxesDirty: true,
k: reduceMotion ? 1 : 0.16,
wanted: function () {
return true;
},
collect: function () {
var nodes = document.querySelectorAll(PANEL_SELECTOR);
var next = [];
for (var i = 0; i < nodes.length; i++) {
var el = nodes[i];
var found = null;
for (var j = 0; j < this.panels.length; j++) {
if (this.panels[j].el === el) {
found = this.panels[j];
break;
}
}
next.push(
found || {
el: el,
li: 0,
dx: 0,
dy: REST_DY,
box: null,
last: {}
}
);
}
this.panels = next;
this.boxesDirty = true;
},
measure: function () {
for (var i = 0; i < this.panels.length; i++) {
var p = this.panels[i];
var r = p.el.getBoundingClientRect();
p.box =
r.width > 8 && r.height > 8
? { left: r.left, top: r.top, width: r.width, height: r.height }
: null;
}
this.boxesDirty = false;
},
write: function (p, name, value) {
if (p.last[name] === value) return false;
p.last[name] = value;
p.el.style.setProperty(name, value);
return true;
},
frame: function () {
var self = light;
self.raf = 0;
self.frames++;
if (self.boxesDirty || self.frames % 90 === 0) self.measure();
var px = self.px;
var py = self.py;
var k = self.k;
var moving = false;
for (var i = 0; i < self.panels.length; i++) {
var p = self.panels[i];
var b = p.box;
if (!b) continue;
var cx = b.left + b.width / 2;
var cy = b.top + b.height / 2;
var ox = Math.max(b.left - px, 0, px - (b.left + b.width));
var oy = Math.max(b.top - py, 0, py - (b.top + b.height));
var dOut = Math.sqrt(ox * ox + oy * oy);
var span = Math.max(b.width, b.height);
var falloff = Math.max(240, Math.min(780, span * 0.55));
var t = Math.min(1, dOut / falloff);
var prox = 1 - t * t * (3 - 2 * t);
var ndx = (px - cx) / (b.width / 2);
var ndy = (py - cy) / (b.height / 2);
if (ndx > 1.6) ndx = 1.6;
if (ndx < -1.6) ndx = -1.6;
if (ndy > 1.6) ndy = 1.6;
if (ndy < -1.6) ndy = -1.6;
var tLi = REST + (1 - REST) * prox;
var tDx = ndx * prox;
var tDy = REST_DY * (1 - prox) + ndy * prox;
p.li += (tLi - p.li) * k;
p.dx += (tDx - p.dx) * k;
p.dy += (tDy - p.dy) * k;
if (
Math.abs(tLi - p.li) > EPS ||
Math.abs(tDx - p.dx) > EPS ||
Math.abs(tDy - p.dy) > EPS
) {
moving = true;
}
var lx = 50 + p.dx * 50;
var ly = 50 + p.dy * 50;
var la = (Math.atan2(p.dx, -p.dy) * 180) / Math.PI;
var near = (p.li - REST) / (1 - REST);
near = near < 0 ? 0 : near > 1 ? 1 : near;
var bigR = Math.max(300, Math.min(900, span * 0.95));
var smallR = Math.max(120, Math.min(320, span * 0.34));
var lr = bigR + (smallR - bigR) * near;
var wrote = false;
wrote = self.write(p, "--hz-li", p.li.toFixed(2)) || wrote;
wrote = self.write(p, "--hz-lx", lx.toFixed(1) + "%") || wrote;
wrote = self.write(p, "--hz-ly", ly.toFixed(1) + "%") || wrote;
wrote = self.write(p, "--hz-la", Math.round(la) + "deg") || wrote;
wrote = self.write(p, "--hz-lr", Math.round(lr) + "px") || wrote;
if (wrote) moving = true;
}
if (moving && self.raf === 0) self.raf = requestAnimationFrame(self.frame);
},
kick: function () {
if (this.raf === 0) this.raf = requestAnimationFrame(this.frame);
},
start: function () {
if (!this.wanted()) return;
if (document.documentElement.getAttribute("data-hz-style") !== "1") return;
this.collect();
this.boxesDirty = true;
this.kick();
},
stop: function () {
if (this.raf) {
cancelAnimationFrame(this.raf);
this.raf = 0;
}
for (var i = 0; i < this.panels.length; i++) {
var p = this.panels[i];
p.last = {};
p.el.style.removeProperty("--hz-li");
p.el.style.removeProperty("--hz-lx");
p.el.style.removeProperty("--hz-ly");
p.el.style.removeProperty("--hz-la");
p.el.style.removeProperty("--hz-lr");
}
this.panels = [];
}
};
function watchLight() {
document.addEventListener(
"pointermove",
function (event) {
if (!light.panels.length) return;
light.px = event.clientX;
light.py = event.clientY;
light.kick();
},
{ passive: true }
);
document.addEventListener("pointerleave", function () {
light.px = -1e6;
light.py = -1e6;
light.kick();
});
window.addEventListener(
"scroll",
function () {
light.boxesDirty = true;
light.kick();
},
{ passive: true, capture: true }
);
window.addEventListener("resize", function () {
light.boxesDirty = true;
light.kick();
});
if (typeof MutationObserver === "function") {
try {
var pending = 0;
var mo = new MutationObserver(function () {
if (!light.panels.length) return;
light.boxesDirty = true;
if (pending) return;
pending = requestAnimationFrame(function () {
pending = 0;
light.collect();
light.kick();
});
});
mo.observe(document.body, { childList: true, subtree: true });
} catch (e) {
}
}
}
try {
var root = document.documentElement;
var bootStyle = normalizeStyle(store(KEY_STYLE) || "0");
root.dataset.hzskin = bootStyle;
root.setAttribute("data-hzskin", bootStyle);
root.setAttribute("data-hz-style", bootStyle);
root.dataset.hzAccent = currentAccent();
root.dataset.hzMode = currentMode();
root.setAttribute("data-hz-dynlight", "1");
} catch (e) {
}
function start() {
build();
watchLens();
watchRanges();
watchSpecular();
watchLight();
setStyle(normalizeStyle(store(KEY_STYLE) || "0"), true);
setMode(currentMode(), true);
}
if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", start);
} else {
start();
}
})();
