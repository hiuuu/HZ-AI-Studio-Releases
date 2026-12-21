const ENABLE_DONATE = true;
(function () {
"use strict";
var GF_EXP = new Uint8Array(512), GF_LOG = new Uint8Array(256);
(function () {
var x = 1;
for (var i = 0; i < 255; i++) { GF_EXP[i] = x; GF_LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
for (var j = 255; j < 512; j++) GF_EXP[j] = GF_EXP[j - 255];
})();
function gfMul(a, b) { return (a === 0 || b === 0) ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]]; }
function rsGenerator(deg) {
var poly = [1];
for (var i = 0; i < deg; i++) {
var next = new Array(poly.length + 1).fill(0);
for (var j = 0; j < poly.length; j++) {
next[j] ^= poly[j];
next[j + 1] ^= gfMul(poly[j], GF_EXP[i]);
}
poly = next;
}
return poly;
}
function rsRemainder(data, gen) {
var rem = new Array(gen.length - 1).fill(0);
for (var d = 0; d < data.length; d++) {
var factor = data[d] ^ rem[0];
for (var i = 0; i < rem.length - 1; i++) rem[i] = rem[i + 1] ^ gfMul(gen[i + 1], factor);
rem[rem.length - 1] = gfMul(gen[gen.length - 1], factor);
}
return rem;
}
var RS_M = {
1: [10, [16]], 2: [16, [28]], 3: [26, [44]], 4: [18, [32, 32]], 5: [24, [43, 43]],
6: [16, [27, 27, 27, 27]], 7: [18, [31, 31, 31, 31]],
8: [22, [38, 38, 39, 39]], 9: [22, [36, 36, 36, 37, 37]], 10: [26, [43, 43, 43, 43, 44]]
};
var ALIGN = {
1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34],
7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50]
};
function toAsciiBytes(text) {
var out = [];
for (var i = 0; i < text.length; i++) {
var c = text.charCodeAt(i);
if (c > 0x7f) throw new Error("QR encoder supports ASCII only");
out.push(c);
}
return out;
}
function pickVersion(n) {
for (var v = 1; v <= 10; v++) {
var blocks = RS_M[v][1], total = 0;
for (var i = 0; i < blocks.length; i++) total += blocks[i];
var need = 4 + (v <= 9 ? 8 : 16) + n * 8;
if (need <= total * 8) return v;
}
throw new Error("QR payload too long");
}
function buildCodewords(text, version) {
var bytes = toAsciiBytes(text);
var ecPerBlock = RS_M[version][0], blockLens = RS_M[version][1];
var totalData = 0;
for (var i = 0; i < blockLens.length; i++) totalData += blockLens[i];
var bits = [];
function push(val, len) { for (var k = len - 1; k >= 0; k--) bits.push((val >>> k) & 1); }
push(0x4, 4);
push(bytes.length, version <= 9 ? 8 : 16);
for (var b = 0; b < bytes.length; b++) push(bytes[b], 8);
var cap = totalData * 8;
for (var t = 0; t < 4 && bits.length < cap; t++) bits.push(0);
while (bits.length % 8) bits.push(0);
var cw = [];
for (var p = 0; p < bits.length; p += 8) {
var v = 0;
for (var q = 0; q < 8; q++) v = (v << 1) | bits[p + q];
cw.push(v);
}
var pads = [0xec, 0x11];
for (var r = 0; cw.length < totalData; r++) cw.push(pads[r & 1]);
var blocks = [], ecBlocks = [], off = 0, gen = rsGenerator(ecPerBlock);
for (var s = 0; s < blockLens.length; s++) {
var blk = cw.slice(off, off + blockLens[s]);
off += blockLens[s];
blocks.push(blk);
ecBlocks.push(rsRemainder(blk, gen));
}
var out = [], maxLen = Math.max.apply(null, blockLens);
for (var c = 0; c < maxLen; c++) for (var bi = 0; bi < blocks.length; bi++) if (c < blocks[bi].length) out.push(blocks[bi][c]);
for (var e = 0; e < ecPerBlock; e++) for (var bj = 0; bj < ecBlocks.length; bj++) out.push(ecBlocks[bj][e]);
return out;
}
function buildBase(version) {
var size = 17 + version * 4;
var m = [], f = [];
for (var i = 0; i < size; i++) { m.push(new Uint8Array(size)); f.push(new Uint8Array(size)); }
function set(x, y, dark) { if (x < 0 || y < 0 || x >= size || y >= size) return; m[y][x] = dark ? 1 : 0; f[y][x] = 1; }
function finder(cx, cy) {
for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
var d = Math.max(Math.abs(dx), Math.abs(dy));
set(cx + dx, cy + dy, d !== 2 && d !== 4);
}
}
finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
for (var t = 0; t < size; t++) {
if (!f[6][t]) set(t, 6, t % 2 === 0);
if (!f[t][6]) set(6, t, t % 2 === 0);
}
var pos = ALIGN[version] || [];
for (var a = 0; a < pos.length; a++) for (var b2 = 0; b2 < pos.length; b2++) {
var cx = pos[b2], cy = pos[a];
if ((cx === 6 && cy === 6) || (cx === 6 && cy === size - 7) || (cx === size - 7 && cy === 6)) continue;
for (var ey = -2; ey <= 2; ey++) for (var ex = -2; ex <= 2; ex++) {
var dd = Math.max(Math.abs(ex), Math.abs(ey));
set(cx + ex, cy + ey, dd !== 1);
}
}
for (var k = 0; k <= 8; k++) { if (!f[8][k]) set(k, 8, 0); if (!f[k][8]) set(8, k, 0); }
for (var k2 = 0; k2 < 8; k2++) if (!f[8][size - 1 - k2]) set(size - 1 - k2, 8, 0);
for (var k3 = 8; k3 < 15; k3++) if (!f[size - 15 + k3][8]) set(8, size - 15 + k3, 0);
set(8, size - 8, 1);
if (version >= 7) {
var rem = version;
for (var vi = 0; vi < 12; vi++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
var vbits = (version << 12) | rem;
for (var vj = 0; vj < 18; vj++) {
var bit = (vbits >>> vj) & 1;
var vx = size - 11 + (vj % 3), vy = Math.floor(vj / 3);
set(vx, vy, bit);
set(vy, vx, bit);
}
}
return { size: size, m: m, f: f };
}
function placeData(m, f, size, cw) {
var bitIdx = 0, totalBits = cw.length * 8;
for (var right = size - 1; right >= 1; right -= 2) {
if (right === 6) right = 5;
for (var vert = 0; vert < size; vert++) {
for (var j = 0; j < 2; j++) {
var x = right - j;
var upward = ((right + 1) & 2) === 0;
var y = upward ? size - 1 - vert : vert;
if (!f[y][x] && bitIdx < totalBits) {
m[y][x] = (cw[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
bitIdx++;
}
}
}
}
}
function maskBit(mask, x, y) {
switch (mask) {
case 0: return (x + y) % 2 === 0;
case 1: return y % 2 === 0;
case 2: return x % 3 === 0;
case 3: return (x + y) % 3 === 0;
case 4: return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0;
case 5: return (x * y) % 2 + (x * y) % 3 === 0;
case 6: return ((x * y) % 2 + (x * y) % 3) % 2 === 0;
default: return ((x + y) % 2 + (x * y) % 3) % 2 === 0;
}
}
function applyFormat(m, size, mask) {
var data = (0 << 3) | mask;
var rem = data;
for (var i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
var bits = ((data << 10) | rem) ^ 0x5412;
function bit(k) { return (bits >>> k) & 1; }
for (var a = 0; a <= 5; a++) m[a][8] = bit(a);
m[7][8] = bit(6);
m[8][8] = bit(7);
m[8][7] = bit(8);
for (var b = 9; b < 15; b++) m[8][14 - b] = bit(b);
for (var c = 0; c < 8; c++) m[8][size - 1 - c] = bit(c);
for (var d = 8; d < 15; d++) m[size - 15 + d][8] = bit(d);
m[size - 8][8] = 1;
}
function penalty(m, size) {
var score = 0, y, x;
for (var pass = 0; pass < 2; pass++) {
for (var a = 0; a < size; a++) {
var runColor = -1, runLen = 0, line = "";
for (var b = 0; b < size; b++) {
var c = pass === 0 ? m[a][b] : m[b][a];
line += c;
if (c === runColor) { runLen++; if (runLen === 5) score += 3; else if (runLen > 5) score += 1; }
else { runColor = c; runLen = 1; }
}
var pats = ["00001011101", "10111010000"];
for (var p = 0; p < 2; p++) {
var idx = line.indexOf(pats[p]);
while (idx !== -1) { score += 40; idx = line.indexOf(pats[p], idx + 1); }
}
}
}
for (y = 0; y < size - 1; y++) for (x = 0; x < size - 1; x++) {
var v = m[y][x];
if (v === m[y][x + 1] && v === m[y + 1][x] && v === m[y + 1][x + 1]) score += 3;
}
var dark = 0;
for (y = 0; y < size; y++) for (x = 0; x < size; x++) dark += m[y][x];
var total = size * size;
score += Math.floor(Math.abs(dark * 100 - total * 50) / (total * 5)) * 10;
return score;
}
function encodeQr(text) {
var bytes = toAsciiBytes(text);
var version = pickVersion(bytes.length);
var size = 17 + version * 4;
var cw = buildCodewords(text, version);
var base = buildBase(version);
placeData(base.m, base.f, size, cw);
var best = null, bestScore = Infinity;
for (var mask = 0; mask < 8; mask++) {
var m = base.m.map(function (row) { return Uint8Array.from(row); });
for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
if (!base.f[y][x] && maskBit(mask, x, y)) m[y][x] ^= 1;
}
applyFormat(m, size, mask);
var sc = penalty(m, size);
if (sc < bestScore) { bestScore = sc; best = m; }
}
return { version: version, size: size, modules: best };
}
function qrSvg(text, px) {
var qr = encodeQr(text);
var border = 4, dim = qr.size + border * 2;
var path = "";
for (var y = 0; y < qr.size; y++) for (var x = 0; x < qr.size; x++) {
if (qr.modules[y][x]) path += "M" + (x + border) + "," + (y + border) + "h1v1h-1z";
}
var p = Math.max(168, px || 184);
return '<svg viewBox="0 0 ' + dim + " " + dim + '" width="' + p + '" height="' + p +
'" shape-rendering="crispEdges" role="img" aria-label="QR Code" data-qr-version="' + qr.version +
'" data-qr-size="' + qr.size + '" style="display:block;width:' + p + "px;height:" + p + 'px;max-width:100%;background:#fff">' +
'<rect width="' + dim + '" height="' + dim + '" fill="#fff"/><path d="' + path + '" fill="#000"/></svg>';
}
if (typeof document === "undefined") {
if (typeof module !== "undefined" && module.exports) module.exports = { encodeQr: encodeQr, qrSvg: qrSvg };
return;
}
var TRON_ADDRESS = "TF5KYwqDXHGTa7QKPxAS5xtfVjX3dMwQwz";
var ETH_ADDRESS = "0x2C88B04f6457B06e01B6Ce8150Ad79b784c9DC08";
var AUTHOR = "Hamed Zandieh";
var EMAIL = "hamed.zandieh@gmail.com";
var REPO_URL = "https://github.com/hiuuu/HZ-AI-Studio-Releases";
var APACHE_LICENSE_TEXT = `Apache License
Version 2.0, January 2004
http://www.apache.org/licenses/
TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION
1. Definitions.
"License" shall mean the terms and conditions for use, reproduction,
and distribution as defined by Sections 1 through 9 of this document.
"Licensor" shall mean the copyright owner or entity authorized by
the copyright owner that is granting the License.
"Legal Entity" shall mean the union of the acting entity and all
other entities that control, are controlled by, or are under common
control with that entity. For the purposes of this definition,
"control" means (i) the power, direct or indirect, to cause the
direction or management of such entity, whether by contract or
otherwise, or (ii) ownership of fifty percent (50%) or more of the
outstanding shares, or (iii) beneficial ownership of such entity.
"You" (or "Your") shall mean an individual or Legal Entity
exercising permissions granted by this License.
"Source" form shall mean the preferred form for making modifications,
including but not limited to software source code, documentation
source, and configuration files.
"Object" form shall mean any form resulting from mechanical
transformation or translation of a Source form, including but
not limited to compiled object code, generated documentation,
and conversions to other media types.
"Work" shall mean the work of authorship, whether in Source or
Object form, made available under the License, as indicated by a
copyright notice that is included in or attached to the work
(an example is provided in the Appendix below).
"Derivative Works" shall mean any work, whether in Source or Object
form, that is based on (or derived from) the Work and for which the
editorial revisions, annotations, elaborations, or other modifications
represent, as a whole, an original work of authorship. For the purposes
of this License, Derivative Works shall not include works that remain
separable from, or merely link (or bind by name) to the interfaces of,
the Work and Derivative Works thereof.
"Contribution" shall mean any work of authorship, including
the original version of the Work and any modifications or additions
to that Work or Derivative Works thereof, that is intentionally
submitted to Licensor for inclusion in the Work by the copyright owner
or by an individual or Legal Entity authorized to submit on behalf of
the copyright owner. For the purposes of this definition, "submitted"
means any form of electronic, verbal, or written communication sent
to the Licensor or its representatives, including but not limited to
communication on electronic mailing lists, source code control systems,
and issue tracking systems that are managed by, or on behalf of, the
Licensor for the purpose of discussing and improving the Work, but
excluding communication that is conspicuously marked or otherwise
designated in writing by the copyright owner as "Not a Contribution."
"Contributor" shall mean Licensor and any individual or Legal Entity
on behalf of whom a Contribution has been received by Licensor and
subsequently incorporated within the Work.
2. Grant of Copyright License. Subject to the terms and conditions of
this License, each Contributor hereby grants to You a perpetual,
worldwide, non-exclusive, no-charge, royalty-free, irrevocable
copyright license to reproduce, prepare Derivative Works of,
publicly display, publicly perform, sublicense, and distribute the
Work and such Derivative Works in Source or Object form.
3. Grant of Patent License. Subject to the terms and conditions of
this License, each Contributor hereby grants to You a perpetual,
worldwide, non-exclusive, no-charge, royalty-free, irrevocable
(except as stated in this section) patent license to make, have made,
use, offer to sell, sell, import, and otherwise transfer the Work,
where such license applies only to those patent claims licensable
by such Contributor that are necessarily infringed by their
Contribution(s) alone or by combination of their Contribution(s)
with the Work to which such Contribution(s) was submitted. If You
institute patent litigation against any entity (including a
cross-claim or counterclaim in a lawsuit) alleging that the Work
or a Contribution incorporated within the Work constitutes direct
or contributory patent infringement, then any patent licenses
granted to You under this License for that Work shall terminate
as of the date such litigation is filed.
4. Redistribution. You may reproduce and distribute copies of the
Work or Derivative Works thereof in any medium, with or without
modifications, and in Source or Object form, provided that You
meet the following conditions:
(a) You must give any other recipients of the Work or
Derivative Works a copy of this License; and
(b) You must cause any modified files to carry prominent notices
stating that You changed the files; and
(c) You must retain, in the Source form of any Derivative Works
that You distribute, all copyright, patent, trademark, and
attribution notices from the Source form of the Work,
excluding those notices that do not pertain to any part of
the Derivative Works; and
(d) If the Work includes a "NOTICE" text file as part of its
distribution, then any Derivative Works that You distribute must
include a readable copy of the attribution notices contained
within such NOTICE file, excluding those notices that do not
pertain to any part of the Derivative Works, in at least one
of the following places: within a NOTICE text file distributed
as part of the Derivative Works; within the Source form or
documentation, if provided along with the Derivative Works; or,
within a display generated by the Derivative Works, if and
wherever such third-party notices normally appear. The contents
of the NOTICE file are for informational purposes only and
do not modify the License. You may add Your own attribution
notices within Derivative Works that You distribute, alongside
or as an addendum to the NOTICE text from the Work, provided
that such additional attribution notices cannot be construed
as modifying the License.
You may add Your own copyright statement to Your modifications and
may provide additional or different license terms and conditions
for use, reproduction, or distribution of Your modifications, or
for any such Derivative Works as a whole, provided Your use,
reproduction, and distribution of the Work otherwise complies with
the conditions stated in this License.
5. Submission of Contributions. Unless You explicitly state otherwise,
any Contribution intentionally submitted for inclusion in the Work
by You to the Licensor shall be under the terms and conditions of
this License, without any additional terms or conditions.
Notwithstanding the above, nothing herein shall supersede or modify
the terms of any separate license agreement you may have executed
with Licensor regarding such Contributions.
6. Trademarks. This License does not grant permission to use the trade
names, trademarks, service marks, or product names of the Licensor,
except as required for reasonable and customary use in describing the
origin of the Work and reproducing the content of the NOTICE file.
7. Disclaimer of Warranty. Unless required by applicable law or
agreed to in writing, Licensor provides the Work (and each
Contributor provides its Contributions) on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
implied, including, without limitation, any warranties or conditions
of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
PARTICULAR PURPOSE. You are solely responsible for determining the
appropriateness of using or redistributing the Work and assume any
risks associated with Your exercise of permissions under this License.
8. Limitation of Liability. In no event and under no legal theory,
whether in tort (including negligence), contract, or otherwise,
unless required by applicable law (such as deliberate and grossly
negligent acts) or agreed to in writing, shall any Contributor be
liable to You for damages, including any direct, indirect, special,
incidental, or consequential damages of any character arising as a
result of this License or out of the use or inability to use the
Work (including but not limited to damages for loss of goodwill,
work stoppage, computer failure or malfunction, or any and all
other commercial damages or losses), even if such Contributor
has been advised of the possibility of such damages.
9. Accepting Warranty or Additional Liability. While redistributing
the Work or Derivative Works thereof, You may choose to offer,
and charge a fee for, acceptance of support, warranty, indemnity,
or other liability obligations and/or rights consistent with this
License. However, in accepting such obligations, You may act only
on Your own behalf and on Your sole responsibility, not on behalf
of any other Contributor, and only if You agree to indemnify,
defend, and hold each Contributor harmless for any liability
incurred by, or claims asserted against, such Contributor by reason
of your accepting any such warranty or additional liability.
END OF TERMS AND CONDITIONS
APPENDIX: How to apply the Apache License to your work.
To apply the Apache License to your work, attach the following
boilerplate notice, with the fields enclosed by brackets "[]"
replaced with your own identifying information. (Don't include
the brackets!)  The text should be enclosed in the appropriate
comment syntax for the file format. We also recommend that a
file or class name and description of purpose be included on the
same "printed page" as the copyright notice for easier
identification within third-party archives.
Copyright 2025-2026 Hamed Zandieh (hamed.zandieh@gmail.com)
Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at
http://www.apache.org/licenses/LICENSE-2.0
Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.`;
var CSS = `
.credit-box { flex-wrap: wrap; }
.hz-meta-btn { background: var(--hz-card-2, #1e293b); color: var(--hz-text, #e5e7eb); border: 1px solid var(--hz-border, #334155); border-radius: 999px; padding: 5px 12px; font-size: 12px; line-height: 1.4; font-family: inherit; cursor: pointer; white-space: nowrap; transition: border-color .15s, color .15s, background .15s, transform .15s, box-shadow .15s; }
.hz-meta-btn:hover { border-color: var(--hz-accent, #38bdf8); color: var(--hz-accent, #38bdf8); transform: translateY(-1px); }
#hz_donate_btn {
display: inline-flex; align-items: center; gap: 5px; font-weight: 700;
background: linear-gradient(135deg, rgba(251,191,36,.20), rgba(245,158,11,.14));
border: 1px solid rgba(251,191,36,.55);
color: #fde68a;
box-shadow: 0 4px 14px -8px rgba(245,158,11,.65), inset 0 1px 0 rgba(255,255,255,.16);
}
#hz_donate_btn:hover {
background: linear-gradient(135deg, #f59e0b, #d97706);
border-color: #fbbf24;
color: #111827;
box-shadow: 0 8px 20px -8px rgba(245,158,11,.8);
transform: translateY(-1px);
}
html[data-hz-mode="light"] #hz_donate_btn {
background: linear-gradient(135deg, rgba(245,158,11,.16), rgba(217,119,6,.10));
border-color: rgba(217,119,6,.48);
color: #92400e;
box-shadow: 0 3px 10px -6px rgba(217,119,6,.35);
}
html[data-hz-mode="light"] #hz_donate_btn:hover {
background: linear-gradient(135deg, #f59e0b, #d97706);
color: #fff;
border-color: #d97706;
}
.hz-ad-lic-box { margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--hz-border, #334155); }
.hz-ad-lic-box > summary { cursor: pointer; font-weight: 700; font-size: 13px; color: var(--hz-accent, #38bdf8); padding: 4px 0; list-style-position: inside; }
.hz-ad-lic-box .hz-ad-summary { margin-top: 8px; margin-bottom: 8px; }
.hz-ad-lic-box .hz-ad-license { max-height: 240px; }
html.hz-ad-lock, html.hz-ad-lock body { overflow: hidden; }
.hz-ad-backdrop { position: fixed; inset: 0; z-index: 10050; background: rgba(2, 6, 23, .66); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 16px; direction: inherit; }
.hz-ad-backdrop[hidden] { display: none; }
.hz-ad-modal { width: min(660px, 96vw); max-height: 88vh; overflow-y: auto; background: var(--hz-card, #1b2233); color: var(--hz-text, #e5e7eb); border: 1px solid var(--hz-border, #334155); border-radius: 14px; box-shadow: var(--hz-shadow, 0 20px 60px rgba(0,0,0,.45)); padding: 16px 18px 18px; direction: inherit; font-family: inherit; text-align: start; }
.hz-ad-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
.hz-ad-title { font-weight: bold; font-size: 15px; color: var(--hz-accent, #38bdf8); }
.hz-ad-x { background: transparent; border: 1px solid var(--hz-border, #334155); color: var(--hz-text, #e5e7eb); width: 30px; height: 30px; border-radius: 8px; cursor: pointer; font-size: 13px; line-height: 1; font-family: inherit; flex: 0 0 auto; }
.hz-ad-x:hover { border-color: var(--hz-accent, #38bdf8); color: var(--hz-accent, #38bdf8); }
.hz-ad-hero { background: var(--hz-card-2, #1e293b); border: 1px solid var(--hz-border, #334155); border-radius: 12px; padding: 12px 14px; margin-bottom: 12px; display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.hz-ad-appname { font-size: 16px; font-weight: bold; color: var(--hz-text, #f1f5f9); direction: ltr; }
.hz-ad-ver { font-size: 12px; color: var(--hz-muted, #94a3b8); }
.hz-ad-ver span { color: var(--hz-accent, #38bdf8); font-weight: bold; direction: ltr; display: inline-block; }
.hz-ad-grid { display: grid; grid-template-columns: 148px minmax(0, 1fr); gap: 8px 12px; align-items: start; font-size: 13px; }
.hz-ad-k { color: var(--hz-muted, #94a3b8); }
.hz-ad-v { color: var(--hz-text, #e5e7eb); word-break: break-word; min-width: 0; line-height: 1.8; }
.hz-ad-link { color: var(--hz-accent, #38bdf8); text-decoration: none; direction: ltr; display: inline-block; unicode-bidi: isolate; }
.hz-ad-link:hover { text-decoration: underline; }
.hz-ad-linkbtn { background: none; border: none; padding: 0; margin: 0; color: var(--hz-accent, #38bdf8); cursor: pointer; font: inherit; text-decoration: underline; text-underline-offset: 3px; }
.hz-ad-mini { background: var(--hz-card-2, #1e293b); color: var(--hz-text, #e5e7eb); border: 1px solid var(--hz-border, #334155); border-radius: 6px; padding: 1px 8px; font-size: 11px; font-family: inherit; cursor: pointer; margin-inline-start: 6px; white-space: nowrap; }
.hz-ad-mini:hover { border-color: var(--hz-accent, #38bdf8); color: var(--hz-accent, #38bdf8); }
.hz-ad-summary { font-size: 12.5px; line-height: 1.9; color: var(--hz-text, #e5e7eb); background: var(--hz-card-2, #1e293b); border: 1px solid var(--hz-border, #334155); border-radius: 10px; padding: 10px 12px; margin: 0 0 12px; }
.hz-ad-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
.hz-ad-btn { background: var(--hz-accent, #38bdf8); color: #fff; border: 1px solid transparent; border-radius: 8px; padding: 7px 12px; font-size: 12.5px; font-family: inherit; font-weight: bold; cursor: pointer; transition: filter .15s, transform .1s; }
.hz-ad-btn:hover { filter: brightness(1.08); }
.hz-ad-btn:active { transform: translateY(1px); }
.hz-ad-btn.hz-ad-copied, .hz-ad-mini.hz-ad-copied { background: #16a34a; border-color: #16a34a; color: #fff; }
.hz-ad-license { direction: ltr; text-align: left; max-height: 50vh; overflow: auto; margin: 0; padding: 12px 14px; background: var(--hz-code-bg, #0b1220); color: var(--hz-code-text, #dbeafe); border: 1px solid var(--hz-border, #334155); border-radius: 10px; font-family: ui-monospace, SFMono-Regular, Consolas, "Courier New", monospace; font-size: 11.5px; line-height: 1.55; white-space: pre; tab-size: 2; }
.hz-ad-donate-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.hz-ad-wallet { background: var(--hz-card-2, #1e293b); border: 1px solid var(--hz-border, #334155); border-radius: 12px; padding: 12px; display: flex; flex-direction: column; align-items: center; gap: 10px; min-width: 0; }
.hz-ad-net { font-size: 12px; font-weight: bold; color: var(--hz-accent, #38bdf8); background: var(--hz-accent-soft, rgba(56,189,248,.12)); border: 1px solid var(--hz-accent-border, rgba(56,189,248,.35)); border-radius: 20px; padding: 3px 10px; direction: ltr; }
.hz-ad-qr { background: #fff; border-radius: 10px; padding: 8px; border: 1px solid var(--hz-border, #334155); line-height: 0; }
.hz-ad-addr { width: 100%; box-sizing: border-box; direction: ltr; text-align: left; font-family: ui-monospace, SFMono-Regular, Consolas, "Courier New", monospace; font-size: 11px; line-height: 1.5; background: var(--hz-code-bg, #0b1220); color: var(--hz-code-text, #dbeafe); border: 1px solid var(--hz-border, #334155); border-radius: 8px; padding: 6px 8px; word-break: break-all; user-select: all; -webkit-user-select: all; }
.hz-ad-wallet .hz-ad-btn { width: 100%; }
.hz-ad-note { margin-top: 12px; font-size: 12px; line-height: 1.9; color: var(--hz-text, #e5e7eb); background: rgba(245, 158, 11, .12); border: 1px solid rgba(245, 158, 11, .45); border-radius: 10px; padding: 8px 12px; }
html[data-hz-mode="light"] .hz-ad-backdrop { background: rgba(15, 23, 42, .42); }
html[data-hz-mode="light"] .hz-ad-modal { background: var(--hz-card, #ffffff); color: var(--hz-text, #0f172a); box-shadow: 0 18px 50px rgba(15, 23, 42, .22); }
html[data-hz-mode="light"] .hz-ad-license, html[data-hz-mode="light"] .hz-ad-addr { background: var(--hz-code-bg, #f1f5f9); color: var(--hz-code-text, #0f172a); }
@media (max-width: 600px) {
.hz-ad-donate-grid { grid-template-columns: 1fr; }
.hz-ad-grid { grid-template-columns: 1fr; gap: 2px 0; }
.hz-ad-k { margin-top: 8px; font-size: 11.5px; }
.hz-ad-modal { padding: 14px; }
}
`;
function copyText(text) {
if (navigator.clipboard && navigator.clipboard.writeText) {
return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
}
return Promise.resolve(legacyCopy(text));
}
function legacyCopy(text) {
try {
var ta = document.createElement("textarea");
ta.value = text;
ta.setAttribute("readonly", "");
ta.style.position = "fixed";
ta.style.top = "-1000px";
ta.style.opacity = "0";
document.body.appendChild(ta);
ta.select();
ta.setSelectionRange(0, text.length);
var ok = document.execCommand("copy");
document.body.removeChild(ta);
return ok;
} catch (e) { return false; }
}
function flashCopied(btn) {
if (!btn) return;
if (!btn.dataset.hzOrig) btn.dataset.hzOrig = btn.textContent;
btn.textContent = (window.t ? window.t("status.copied", "✅ Copied") : "✅ Copied");
btn.classList.add("hz-ad-copied");
clearTimeout(btn._hzT);
btn._hzT = setTimeout(function () {
btn.textContent = btn.dataset.hzOrig;
btn.classList.remove("hz-ad-copied");
}, 1600);
}
function injectStyle() {
if (document.getElementById("hz-ad-style")) return;
var st = document.createElement("style");
st.id = "hz-ad-style";
st.textContent = CSS;
document.head.appendChild(st);
}
function refreshVersion() {
var el = document.getElementById("hz_about_version");
if (!el) return;
var badge = document.getElementById("version_badge");
var v = badge ? String(badge.textContent || "").trim() : "";
v = v.replace(/^v/i, "");
if (v && /\d/.test(v)) { el.textContent = "v" + v; return; }
fetch("/api/updater/check", { cache: "no-store" })
.then(function (r) { return r.ok ? r.json() : null; })
.then(function (d) {
if (!d) return;
var lv = String(d.local_version || d.app_version || "").trim();
if (lv) el.textContent = lv.charAt(0).toLowerCase() === "v" ? lv : "v" + lv;
})
.catch(function () {});
}
function buildModals() {
if (document.getElementById("hz_about_modal")) return;
var wrap = document.createElement("div");
wrap.id = "hz-ad-root";
var html = "";
html += '<div class="hz-ad-backdrop" id="hz_about_modal" role="dialog" aria-modal="true" aria-labelledby="hz_about_title" hidden>' +
'<div class="hz-ad-modal" role="document">' +
'<div class="hz-ad-head"><div class="hz-ad-title" id="hz_about_title" data-i18n="about.title">ℹ️ About</div>' +
'<button type="button" class="hz-ad-x" data-hz-close="hz_about_modal" aria-label="Close">✕</button></div>' +
'<div class="hz-ad-hero"><div class="hz-ad-appname">H.Z. AI Studio</div>' +
'<div class="hz-ad-ver"><span data-i18n="about.version">Version</span> <span id="hz_about_version">—</span></div></div>' +
'<div class="hz-ad-grid">' +
'<div class="hz-ad-k" data-i18n="about.author">Author</div><div class="hz-ad-v">' + AUTHOR + '</div>' +
'<div class="hz-ad-k" data-i18n="about.email">Email (Contact)</div><div class="hz-ad-v"><a class="hz-ad-link" href="mailto:' + EMAIL + '">' + EMAIL + '</a>' +
'<button type="button" class="hz-ad-mini" data-hz-copy="' + EMAIL + '" title="Copy email" data-i18n="about.copy_email">Copy</button></div>' +
'<div class="hz-ad-k" data-i18n="about.license">License</div><div class="hz-ad-v"><button type="button" class="hz-ad-linkbtn" id="hz_about_open_license">Apache License 2.0</button></div>' +
'<div class="hz-ad-k" data-i18n="about.repo">GitHub Repository</div><div class="hz-ad-v"><a class="hz-ad-link" href="' + REPO_URL + '" target="_blank" rel="noopener noreferrer">' + REPO_URL + '</a></div>' +
'<div class="hz-ad-k" data-i18n="about.copyright">Copyright</div><div class="hz-ad-v" dir="ltr" style="text-align:start">© 2025–2026 Hamed Zandieh. All rights reserved under Apache-2.0.</div>' +
'<div class="hz-ad-k" data-i18n="about.arch">Architecture &amp; Platform</div><div class="hz-ad-v" dir="ltr" style="text-align:start" data-i18n="about.arch_value">AI Production Studio (FastAPI + Local Offline Engines + Cloud Render Gateway)</div>' +
'</div>' +
'<details class="hz-ad-lic-box" id="hz_about_license_details">' +
'<summary>📜 Apache License 2.0</summary>' +
'<p class="hz-ad-summary" data-i18n="license.summary">Freedom to use, modify and distribute commercially/non-commercially while keeping copyright and license notices, with no warranty / AS-IS.</p>' +
'<div class="hz-ad-actions"><button type="button" class="hz-ad-btn" data-hz-copy-license="1" data-i18n="license.copy">📋 Copy license text</button></div>' +
'<pre class="hz-ad-license" id="hz_about_license_pre" dir="ltr"></pre>' +
'</details>' +
'</div></div>';
html += '<div class="hz-ad-backdrop" id="hz_license_modal" role="dialog" aria-modal="true" aria-labelledby="hz_license_title" hidden>' +
'<div class="hz-ad-modal" role="document">' +
'<div class="hz-ad-head"><div class="hz-ad-title" id="hz_license_title">📜 Apache License 2.0</div>' +
'<button type="button" class="hz-ad-x" data-hz-close="hz_license_modal" aria-label="Close">✕</button></div>' +
'<p class="hz-ad-summary" data-i18n="license.summary">Freedom to use, modify and distribute commercially/non-commercially while keeping copyright and license notices, with no warranty / AS-IS.</p>' +
'<div class="hz-ad-actions"><button type="button" class="hz-ad-btn" data-hz-copy-license="1" data-i18n="license.copy">📋 Copy license text</button></div>' +
'<pre class="hz-ad-license" id="hz_license_pre" dir="ltr"></pre>' +
'</div></div>';
if (ENABLE_DONATE) {
html += '<div class="hz-ad-backdrop" id="hz_donate_modal" role="dialog" aria-modal="true" aria-labelledby="hz_donate_title" hidden>' +
'<div class="hz-ad-modal" role="document">' +
'<div class="hz-ad-head"><div class="hz-ad-title" id="hz_donate_title" data-i18n="donate.title">💛 Donate</div>' +
'<button type="button" class="hz-ad-x" data-hz-close="hz_donate_modal" aria-label="Close">✕</button></div>' +
'<p class="hz-ad-summary" data-i18n="donate.summary">If this tool helped you, you can support its development. All addresses and QR codes are generated fully offline.</p>' +
'<div class="hz-ad-donate-grid">' +
'<div class="hz-ad-wallet">' +
'<div class="hz-ad-net">TRC-20 (TRON Network)</div>' +
'<div class="hz-ad-qr">' + qrSvg(TRON_ADDRESS, 184) + '</div>' +
'<div class="hz-ad-addr" dir="ltr">' + TRON_ADDRESS + '</div>' +
'<button type="button" class="hz-ad-btn" data-hz-copy="' + TRON_ADDRESS + '" data-i18n="donate.copy_trc">📋 Copy TRC-20 address</button>' +
'</div>' +
'<div class="hz-ad-wallet">' +
'<div class="hz-ad-net">ERC-20 (Ethereum Network)</div>' +
'<div class="hz-ad-qr">' + qrSvg(ETH_ADDRESS, 184) + '</div>' +
'<div class="hz-ad-addr" dir="ltr">' + ETH_ADDRESS + '</div>' +
'<button type="button" class="hz-ad-btn" data-hz-copy="' + ETH_ADDRESS + '" data-i18n="donate.copy_erc">📋 Copy ERC-20 address</button>' +
'</div>' +
'</div>' +
'<div class="hz-ad-note" data-i18n="donate.note">⚠️ When sending, make sure the selected network (TRC-20 or ERC-20) matches the card exactly.</div>' +
'</div></div>';
}
wrap.innerHTML = html;
document.body.appendChild(wrap);
var pre = document.getElementById("hz_license_pre");
if (pre) pre.textContent = APACHE_LICENSE_TEXT;
var apre = document.getElementById("hz_about_license_pre");
if (apre) apre.textContent = APACHE_LICENSE_TEXT;
wrap.addEventListener("click", function (e) {
var t = e.target;
if (!t || !t.closest) return;
var lic = t.closest("[data-hz-copy-license]");
if (lic) { copyText(APACHE_LICENSE_TEXT).then(function () { flashCopied(lic); }); return; }
var cp = t.closest("[data-hz-copy]");
if (cp) { copyText(cp.getAttribute("data-hz-copy")).then(function () { flashCopied(cp); }); return; }
var cl = t.closest("[data-hz-close]");
if (cl) { closeModal(cl.getAttribute("data-hz-close")); return; }
if (t.classList && t.classList.contains("hz-ad-backdrop")) closeModal(t.id);
});
var openLic = document.getElementById("hz_about_open_license");
if (openLic) openLic.addEventListener("click", function () {
var det = document.getElementById("hz_about_license_details");
if (det) {
det.open = true;
det.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
});
document.addEventListener("keydown", function (e) {
if (e.key !== "Escape" && e.key !== "Esc") return;
var all = document.querySelectorAll(".hz-ad-backdrop");
for (var i = all.length - 1; i >= 0; i--) {
if (!all[i].hidden) { e.preventDefault(); closeModal(all[i].id); return; }
}
});
}
function openModal(id) {
var el = document.getElementById(id);
if (!el) return;
if (id === "hz_about_modal") refreshVersion();
el.hidden = false;
document.documentElement.classList.add("hz-ad-lock");
var x = el.querySelector(".hz-ad-x");
if (x && x.focus) { try { x.focus(); } catch (e) {} }
}
function closeModal(id) {
var el = document.getElementById(id);
if (!el) return;
el.hidden = true;
var any = false, all = document.querySelectorAll(".hz-ad-backdrop");
for (var i = 0; i < all.length; i++) if (!all[i].hidden) any = true;
if (!any) document.documentElement.classList.remove("hz-ad-lock");
}
function injectTopbarButtons() {
var menu = document.getElementById("hz_settings_menu");
var box = menu || document.querySelector(".credit-box");
if (!box || document.getElementById("hz_about_btn")) return;
function mkMenuItem(id, key, label, svgInner, fn) {
var b = document.createElement("button");
b.type = "button";
b.id = id;
b.className = menu ? "hz-pop-item" : "btn-sm hz-meta-btn";
if (id === "hz_donate_btn" && menu) b.className += " hz-pop-donate";
b.innerHTML =
'<svg class="hz-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + svgInner + '</svg>' +
'<span data-i18n="' + key + '">' + label + '</span>';
b.addEventListener("click", function () {
if (typeof window.closeHzSettings === "function") window.closeHzSettings();
fn();
});
return b;
}
var heartSvg = '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>';
var infoSvg = '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>';
if (ENABLE_DONATE) box.appendChild(mkMenuItem("hz_donate_btn", "topbar.donate", "Support / Donate", heartSvg, function () { openModal("hz_donate_modal"); }));
box.appendChild(mkMenuItem("hz_about_btn", "topbar.about", "About & Apache 2.0 License", infoSvg, function () { openModal("hz_about_modal"); }));
if (window.applyLang) window.applyLang(window.hzLang ? window.hzLang() : "en", false);
}
function init() {
injectStyle();
buildModals();
injectTopbarButtons();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
})();
