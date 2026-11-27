// Generates the project cover art in public/projects/*.svg.
// Run: node scripts/make-covers.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const W = 800, H = 500;
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const t = (x, y, s, { size = 14, fill = "#cfe9ec", op = 1, weight = 400, anchor = "start", ls = 0 } = {}) =>
  `<text xml:space="preserve" x="${x}" y="${y}" font-family="${MONO}" font-size="${size}" font-weight="${weight}" fill="${fill}" fill-opacity="${op}" text-anchor="${anchor}" letter-spacing="${ls}">${esc(s)}</text>`;
const r = (x, y, w, h, { rx = 6, fill = "none", stroke = "none", sw = 1, op = 1, dash = "" } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" opacity="${op}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
const c = (x, y, rad, { fill = "none", stroke = "none", sw = 1, op = 1 } = {}) =>
  `<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" opacity="${op}"/>`;
const l = (x1, y1, x2, y2, { stroke = "#fff", sw = 1.5, op = 1, dash = "" } = {}) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}" opacity="${op}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
const check = (x, y, s, col) =>
  `<path d="M${x - s} ${y} l${s * 0.7} ${s * 0.7} l${s * 1.3} -${s * 1.4}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
const shield = (x, y, s, col, fill = "none") =>
  `<path d="M${x} ${y - s} l${s * 0.82} ${s * 0.3} v${s * 0.62} c0 ${s * 0.55} -${s * 0.4} ${s * 0.9} -${s * 0.82} ${s * 1.08} c-${s * 0.42} -${s * 0.18} -${s * 0.82} -${s * 0.53} -${s * 0.82} -${s * 1.08} v-${s * 0.62} z" fill="${fill}" stroke="${col}" stroke-width="2.4" stroke-linejoin="round"/>`;
const win = (x, y, w, h, title, a) =>
  r(x, y, w, h, { rx: 12, fill: "#061315", stroke: a, sw: 1, op: 0.96 }) +
  `<path d="M${x} ${y + 34} h${w}" stroke="${a}" stroke-opacity="0.35"/>` +
  c(x + 20, y + 17, 5, { fill: "#ff5f57" }) + c(x + 38, y + 17, 5, { fill: "#febc2e" }) + c(x + 56, y + 17, 5, { fill: "#28c840" }) +
  t(x + 78, y + 22, title, { size: 12, fill: "#8ab8bd" });

function frame(id, a, label, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#07191c"/><stop offset="1" stop-color="#020a0c"/></linearGradient>
<radialGradient id="glow" cx="0.72" cy="0.3" r="0.75"><stop offset="0" stop-color="${a}" stop-opacity="0.34"/><stop offset="0.55" stop-color="${a}" stop-opacity="0.06"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient>
<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#ffffff" stroke-opacity="0.045"/></pattern>
<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0.55" stop-color="#020a0c" stop-opacity="0"/><stop offset="1" stop-color="#020a0c" stop-opacity="0.85"/></linearGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/><rect width="${W}" height="${H}" fill="url(#grid)"/><rect width="${W}" height="${H}" fill="url(#glow)"/>
${body}
<rect width="${W}" height="${H}" fill="url(#fade)"/>
${r(28, H - 54, label.length * 8.6 + 38, 28, { rx: 14, fill: "#020a0c", stroke: a, op: 0.9 })}${c(44, H - 40, 4, { fill: a })}${t(56, H - 35.5, label, { size: 12, fill: "#e6f6f7", ls: 0.6 })}
</svg>`;
}

const covers = {};

/* ---- API pentest ---- */
{
  const a = "#ff5a4f";
  let b = win(70, 50, 520, 330, "burp · vampi.local:5000", a);
  const rows = [
    ["POST", "/users/v1/login", "200", "#8ab8bd"],
    ["GET ", "/users/v1/_debug", "200", a],
    ["GET ", "/books/v1/admin-secret", "200", a],
    ["PUT ", "/users/v1/name1/password", "204", a],
    ["POST", "/users/v1/register  admin=true", "200", a],
    ["GET ", "/me", "200", "#8ab8bd"],
  ];
  rows.forEach(([m, p, s, col], i) => {
    const y = 114 + i * 30;
    if (col === a) b += r(84, y - 17, 492, 25, { rx: 4, fill: a, op: 0.1 });
    b += t(96, y, m, { fill: "#5fd1d9", weight: 700 }) + t(146, y, p, { fill: col === a ? "#ffd9d5" : "#cfe9ec" }) + t(560, y, s, { fill: col === a ? a : "#6ee7a8", anchor: "end", weight: 700 });
  });
  b += t(96, 316, "Authorization: Bearer", { size: 12, fill: "#8ab8bd" });
  b += r(96, 328, 150, 28, { fill: "#ff5a4f", op: 0.22, stroke: "#ff5a4f" }) + t(106, 347, "eyJhbGciOiJIUzI1", { size: 12, fill: "#ffb4ad" });
  b += r(252, 328, 170, 28, { fill: "#a78bfa", op: 0.22, stroke: "#a78bfa" }) + t(262, 347, "eyJzdWIiOiJhZG1pbiJ9", { size: 12, fill: "#d6c8ff" });
  b += r(428, 328, 148, 28, { fill: "#22d3ee", op: 0.22, stroke: "#22d3ee" }) + t(438, 347, "hs256·cracked", { size: 12, fill: "#b9f1fa" });
  b += c(668, 150, 62, { stroke: a, sw: 1.5, op: 0.9 }) + c(668, 150, 38, { stroke: a, sw: 1, op: 0.55 }) + c(668, 150, 5, { fill: a });
  b += l(668, 72, 668, 112, { stroke: a }) + l(668, 188, 668, 228, { stroke: a }) + l(590, 150, 630, 150, { stroke: a }) + l(706, 150, 746, 150, { stroke: a });
  b += r(612, 262, 150, 34, { rx: 17, fill: a, op: 0.95 }) + t(687, 284, "ADMIN FORGED", { size: 12, fill: "#1a0504", weight: 700, anchor: "middle", ls: 1 });
  b += t(687, 330, "6 findings · 4 critical", { size: 12, fill: "#ffb4ad", anchor: "middle" });
  covers["api-pentest"] = frame("api", a, "OWASP API TOP 10", b);
}

/* ---- SOC ---- */
{
  const a = "#22d3ee";
  let b = r(60, 50, 400, 190, { rx: 12, fill: "#061315", stroke: a, op: 0.95 }) + t(80, 80, "alerts / hour", { size: 12, fill: "#8ab8bd" });
  const hs = [22, 30, 26, 44, 38, 60, 52, 96, 120, 74, 46, 58, 34, 28, 40, 30];
  hs.forEach((h, i) => (b += r(82 + i * 23, 218 - h, 14, h, { rx: 3, fill: h > 90 ? "#ff5a4f" : a, op: h > 90 ? 0.95 : 0.35 + h / 200 })));
  b += l(80, 150, 440, 150, { stroke: "#ff5a4f", sw: 1, op: 0.5, dash: "4 6" });
  b += c(620, 150, 104, { stroke: a, sw: 1.2, op: 0.9, fill: "#061315" }) + c(620, 150, 70, { stroke: a, op: 0.45 }) + c(620, 150, 36, { stroke: a, op: 0.3 });
  b += l(516, 150, 724, 150, { stroke: a, sw: 1, op: 0.25 }) + l(620, 46, 620, 254, { stroke: a, sw: 1, op: 0.25 });
  b += `<path d="M620 150 L706 92 A104 104 0 0 1 724 150 Z" fill="${a}" opacity="0.2"/>` + l(620, 150, 706, 92, { stroke: a, sw: 2 });
  b += c(668, 118, 6, { fill: "#ff5a4f" }) + c(668, 118, 13, { stroke: "#ff5a4f", op: 0.5 }) + c(574, 190, 4, { fill: a }) + c(650, 206, 4, { fill: a }) + c(590, 104, 4, { fill: "#febc2e" });
  const rows = [["#ff5a4f", "T1110  ssh brute force", "wazuh → thehive", "case #214"], ["#febc2e", "T1046  port scan", "cortex · enriched", "triage: llama"], ["#22d3ee", "T1059  powershell", "shuffle playbook", "auto-closed"]];
  rows.forEach(([col, x1, x2, x3], i) => {
    const y = 268 + i * 42;
    b += r(60, y, 680, 34, { rx: 8, fill: "#061315", stroke: col, op: 0.9 }) + c(80, y + 17, 5, { fill: col }) + t(98, y + 22, x1, { size: 13 }) + t(380, y + 22, x2, { size: 12, fill: "#8ab8bd" }) + t(724, y + 22, x3, { size: 12, fill: col, anchor: "end" });
  });
  covers["soc"] = frame("soc", a, "SIEM · SOAR · AI TRIAGE", b);
}

/* ---- MPLS backbone ---- */
{
  const a = "#34d399";
  const node = (x, y, lab, col = a) => c(x, y, 26, { fill: "#061315", stroke: col, sw: 2 }) + `<path d="M${x - 12} ${y} h24 M${x} ${y - 12} v24 M${x - 8} ${y - 8} l-5 -5 M${x + 8} ${y + 8} l5 5" stroke="${col}" stroke-width="2" stroke-linecap="round"/>` + t(x, y + 46, lab, { size: 11, fill: "#8ab8bd", anchor: "middle" });
  let b = r(40, 60, 360, 320, { rx: 16, stroke: a, dash: "6 8", op: 0.55 }) + t(58, 84, "MPLS CORE · OSPF AREA 0", { size: 11, fill: a, ls: 1 });
  const pts = [[110, 220], [220, 130], [220, 310], [330, 220]];
  [[0, 1], [0, 2], [1, 3], [2, 3], [1, 2]].forEach(([i, j]) => (b += l(pts[i][0], pts[i][1], pts[j][0], pts[j][1], { stroke: a, sw: 2, op: 0.7 })));
  b += node(110, 220, "PE1") + node(220, 130, "P1") + node(220, 310, "P2") + node(330, 220, "PE2");
  b += l(356, 220, 448, 220, { stroke: a, sw: 2 });
  b += r(448, 176, 84, 88, { rx: 8, fill: "#1a0a08", stroke: "#ff5a4f", sw: 2 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) b += r(455 + j * 24 + (i % 2) * 6 - 3, 184 + i * 19, 20, 14, { rx: 2, fill: "#ff5a4f", op: 0.55 - i * 0.07 });
  b += t(490, 286, "ASAv", { size: 12, fill: "#ffb4ad", anchor: "middle", weight: 700 });
  b += l(532, 198, 600, 130, { stroke: "#febc2e", sw: 2 }) + l(532, 242, 600, 310, { stroke: a, sw: 2 });
  b += r(590, 60, 170, 130, { rx: 12, stroke: "#febc2e", dash: "5 6", fill: "#febc2e", op: 0.9 }).replace('fill="#febc2e"', 'fill="#febc2e" fill-opacity="0.06"') + t(606, 84, "DMZ", { size: 11, fill: "#febc2e", ls: 2 });
  [0, 1].forEach((i) => (b += r(612 + i * 68, 104, 52, 64, { rx: 6, fill: "#061315", stroke: "#febc2e" }) + l(622 + i * 68, 122, 654 + i * 68, 122, { stroke: "#febc2e", op: 0.7 }) + l(622 + i * 68, 136, 654 + i * 68, 136, { stroke: "#febc2e", op: 0.7 }) + c(627 + i * 68, 154, 3, { fill: "#28c840" })));
  b += r(590, 250, 170, 130, { rx: 12, stroke: a, dash: "5 6" }) + t(606, 274, "INSIDE · AAA", { size: 11, fill: a, ls: 1.5 });
  [0, 1, 2].forEach((i) => (b += r(608 + i * 48, 296, 36, 26, { rx: 4, fill: "#061315", stroke: a }) + l(618 + i * 48, 330, 634 + i * 48, 330, { stroke: a }) )) ;
  b += t(675, 362, "RADIUS · Zabbix", { size: 11, fill: "#8ab8bd", anchor: "middle" });
  covers["mpls"] = frame("mpls", a, "IP/MPLS · FIREWALL · DMZ", b);
}

/* ---- Emotet ---- */
{
  const a = "#f472b6";
  let b = win(50, 50, 400, 330, "emotet.dll · hexdump", a);
  const hex = ["4D 5A 90 00 03 00 00 00", "04 00 00 00 FF FF 00 00", "B8 00 00 00 00 00 00 00", "50 45 00 00 4C 01 05 00", "E8 3F 1A 00 00 8B F0 85", "68 74 74 70 3A 2F 2F 63", "32 2E 62 61 64 2F 67 61", "74 65 2E 70 68 70 00 00", "FF 15 A4 20 40 00 33 C0"];
  hex.forEach((h, i) => {
    const y = 110 + i * 28, hot = i === 0 || (i >= 5 && i <= 7);
    if (hot) b += r(128, y - 17, 232, 24, { rx: 4, fill: a, op: 0.16 });
    b += t(68, y, (0x400000 + i * 8).toString(16).toUpperCase().padStart(8, "0").slice(2), { size: 12, fill: "#5d7f84" }) + t(136, y, h, { size: 13, fill: hot ? "#ffd3e8" : "#9fc4c8" });
    b += t(376, y, ["MZ..", "....", "....", "PE..", ".?..", "http", "2.ba", "te.p", "..@."][i], { size: 12, fill: hot ? a : "#5d7f84" });
  });
  const box = (x, y, w, s, col) => r(x, y, w, 36, { rx: 8, fill: "#061315", stroke: col, sw: 1.5 }) + t(x + w / 2, y + 23, s, { size: 12, fill: col === a ? "#ffd3e8" : "#cfe9ec", anchor: "middle" });
  b += box(500, 60, 150, "WINWORD.EXE", "#8ab8bd") + l(530, 96, 530, 124, { stroke: "#8ab8bd" }) + l(530, 124, 548, 124, { stroke: "#8ab8bd" });
  b += box(548, 106, 160, "powershell -enc", "#febc2e") + l(578, 142, 578, 170, { stroke: "#febc2e" }) + l(578, 170, 596, 170, { stroke: "#febc2e" });
  b += box(596, 152, 150, "rundll32.exe", a) + l(626, 188, 626, 216, { stroke: a }) + l(626, 216, 644, 216, { stroke: a });
  b += box(644, 198, 112, "emotet.dll", a);
  b += `<path d="M620 268 l56 96 h-112 z" fill="#1a0810" stroke="${a}" stroke-width="2.4" stroke-linejoin="round"/>` + l(620, 300, 620, 334, { stroke: a, sw: 4 }) + c(620, 348, 3.5, { fill: a });
  b += t(700, 312, "C2 beacon", { size: 12, fill: "#ffd3e8" }) + t(700, 332, "persistence", { size: 12, fill: "#8ab8bd" }) + t(700, 352, "IOCs: 27", { size: 12, fill: "#8ab8bd" });
  covers["emotet"] = frame("emotet", a, "MALWARE ANALYSIS", b);
}

/* ---- SafeClub ---- */
{
  const a = "#a78bfa", g = "#fbbf24";
  const hexa = (x, y, s, col, fill) => `<path d="M${x} ${y - s} l${s * 0.87} ${s * 0.5} v${s} l-${s * 0.87} ${s * 0.5} l-${s * 0.87} -${s * 0.5} v-${s} z" fill="${fill}" stroke="${col}" stroke-width="2"/>`;
  let b = "";
  [130, 290, 450, 610].forEach((x, i) => {
    if (i) b += l(x - 116, 150, x - 44, 150, { stroke: a, sw: 2, dash: "3 7" });
    b += hexa(x, 150, 50, i === 3 ? g : a, i === 3 ? "#1c1503" : "#0b0a1c") + t(x, 146, "#" + (1842 + i), { size: 13, fill: i === 3 ? g : "#d6c8ff", anchor: "middle", weight: 700 }) + t(x, 166, ["0x3fa1", "0x9c0e", "0x51bd", "pending"][i], { size: 10, fill: "#8ab8bd", anchor: "middle" });
  });
  b += r(60, 250, 330, 130, { rx: 12, fill: "#061315", stroke: a, op: 0.95 }) + t(80, 278, "Proposal 12 · fund the hackathon", { size: 12, fill: "#d6c8ff" });
  b += r(80, 294, 290, 14, { rx: 7, fill: "#1b1838" }) + r(80, 294, 209, 14, { rx: 7, fill: a }) + t(80, 330, "yes 72%", { size: 12, fill: a }) + t(370, 330, "quorum reached", { size: 12, fill: "#6ee7a8", anchor: "end" });
  b += r(80, 344, 290, 14, { rx: 7, fill: "#1b1838" }) + r(80, 344, 81, 14, { rx: 7, fill: "#ff5a4f", op: 0.8 });
  b += r(420, 250, 320, 130, { rx: 12, fill: "#061315", stroke: g, op: 0.95 });
  ["function execute(uint id)", "  external nonReentrant {", "  require(passed(id));", "  treasury.transfer(to, amt);"].forEach((s, i) => (b += t(438, 280 + i * 22, s, { size: 12, fill: i === 1 ? g : "#cfe9ec" })));
  covers["safeclub"] = frame("safeclub", a, "SOLIDITY · DAO TREASURY", b);
}

/* ---- TerraShield ---- */
{
  const a = "#8b5cf6";
  let b = win(50, 50, 470, 330, "main.tf", a);
  const code = [["resource \"aws_s3_bucket\" \"logs\" {", 0], ["  acl    = \"public-read\"", 2], ["  bucket = \"corp-audit-logs\"", 0], ["}", 0], ["", 0], ["resource \"aws_security_group\" \"db\" {", 0], ["  ingress {", 0], ["    cidr_blocks = [\"0.0.0.0/0\"]", 2], ["    from_port   = 5432", 1], ["  }", 0]];
  code.forEach(([s, lvl], i) => {
    const y = 110 + i * 27, col = lvl === 2 ? "#ff5a4f" : "#febc2e";
    if (lvl) b += r(64, y - 17, 442, 24, { rx: 4, fill: col, op: 0.13 }) + r(64, y - 17, 3, 24, { rx: 1, fill: col });
    b += t(74, y, String(i + 1).padStart(2, " "), { size: 12, fill: "#4c6a6e" }) + t(104, y, s, { size: 13, fill: lvl ? "#ffe1dd" : "#cfe9ec" });
  });
  b += shield(650, 150, 78, a, "#0d0a20") + check(642, 162, 20, "#c4b5fd");
  b += r(560, 268, 190, 30, { rx: 8, fill: "#061315", stroke: "#ff5a4f" }) + c(578, 283, 4, { fill: "#ff5a4f" }) + t(592, 288, "HIGH  public bucket", { size: 11, fill: "#ffb4ad" });
  b += r(560, 306, 190, 30, { rx: 8, fill: "#061315", stroke: "#ff5a4f" }) + c(578, 321, 4, { fill: "#ff5a4f" }) + t(592, 326, "HIGH  open ingress", { size: 11, fill: "#ffb4ad" });
  b += r(560, 344, 190, 30, { rx: 8, fill: "#061315", stroke: a }) + c(578, 359, 4, { fill: a }) + t(592, 364, "mcp · audit_plan()", { size: 11, fill: "#d6c8ff" });
  covers["terrashield"] = frame("terrashield", a, "MCP · TERRAFORM AUDIT", b);
}

/* ---- DocVault ---- */
{
  const a = "#2dd4bf";
  const stages = ["code", "semgrep", "gitleaks", "trivy", "zap", "kyverno"];
  let b = t(60, 82, "security gate", { size: 12, fill: "#8ab8bd", ls: 1 }) + r(630, 62, 110, 28, { rx: 14, fill: a, op: 0.95 }) + t(685, 81, "PASSING", { size: 12, fill: "#02110f", weight: 700, anchor: "middle", ls: 1 });
  stages.forEach((s, i) => {
    const x = 105 + i * 118;
    if (i) b += l(x - 86, 150, x - 32, 150, { stroke: a, sw: 2, op: 0.7 });
    b += c(x, 150, 30, { fill: "#061315", stroke: a, sw: 2 }) + check(x - 3, 152, 9, a) + t(x, 206, s, { size: 12, fill: "#cfe9ec", anchor: "middle" });
  });
  b += t(105, 224, "push", { size: 10, fill: "#5d7f84", anchor: "middle" }) + t(223, 224, "SAST", { size: 10, fill: "#5d7f84", anchor: "middle" }) + t(341, 224, "secrets", { size: 10, fill: "#5d7f84", anchor: "middle" }) + t(459, 224, "deps · image", { size: 10, fill: "#5d7f84", anchor: "middle" }) + t(577, 224, "DAST", { size: 10, fill: "#5d7f84", anchor: "middle" }) + t(695, 224, "admission", { size: 10, fill: "#5d7f84", anchor: "middle" });
  b += r(60, 256, 300, 124, { rx: 12, fill: "#061315", stroke: a, op: 0.95 });
  [["V1", "SQL injection", "fixed"], ["V2", "IDOR on download", "fixed"], ["V3", "hardcoded secret", "fixed"], ["V5", "debug / verbose errors", "fixed"]].forEach(([id, s, st], i) => (b += t(78, 284 + i * 24, id, { size: 12, fill: a, weight: 700 }) + t(112, 284 + i * 24, s, { size: 12 }) + t(342, 284 + i * 24, st, { size: 11, fill: "#6ee7a8", anchor: "end" })));
  b += `<path d="M450 262 h70 l28 28 v88 h-98 z" fill="#061315" stroke="${a}" stroke-width="2" stroke-linejoin="round"/><path d="M520 262 v28 h28" fill="none" stroke="${a}" stroke-width="2"/>` + l(466, 312, 530, 312, { stroke: a, op: 0.5 }) + l(466, 328, 520, 328, { stroke: a, op: 0.5 });
  b += r(478, 344, 42, 28, { rx: 5, fill: a }) + `<path d="M487 344 v-8 a12 12 0 0 1 24 0 v8" fill="none" stroke="${a}" stroke-width="3"/>` + c(499, 357, 3.5, { fill: "#02110f" });
  b += r(590, 262, 150, 116, { rx: 12, stroke: a, dash: "5 6" }) + t(606, 284, "k8s · netpol", { size: 11, fill: a });
  [0, 1, 2].forEach((i) => (b += r(606 + i * 42, 300, 32, 32, { rx: 6, fill: "#061315", stroke: a }) + c(622 + i * 42, 316, 4, { fill: "#28c840" })));
  b += t(665, 362, "default deny", { size: 11, fill: "#8ab8bd", anchor: "middle" });
  covers["docvault"] = frame("docvault", a, "DEVSECOPS PIPELINE", b);
}

/* ---- category fallbacks ---- */
{
  const a = "#38bdf8";
  let b = "";
  [[250, 120, 0.35], [190, 90, 0.6], [130, 60, 1]].forEach(([x, y, op], i) => {
    b += `<g opacity="${op}">` + win(x, y, 420, 260, ["api · /v1", "admin · dashboard", "app · client"][i], a);
    if (i === 2) {
      b += r(x + 20, y + 54, 110, 186, { rx: 8, fill: a, op: 0.1 }) + [0, 1, 2, 3].map((k) => r(x + 32, y + 70 + k * 30, 86, 14, { rx: 4, fill: a, op: k ? 0.25 : 0.7 })).join("");
      b += r(x + 146, y + 54, 254, 70, { rx: 8, fill: a, op: 0.14 }) + [0, 1, 2].map((k) => r(x + 146 + k * 88, y + 138, 78, 102, { rx: 8, fill: "#061315", stroke: a })).join("");
      b += `<path d="M${x + 160} ${y + 108} l40 -26 l36 14 l44 -30 l40 20 l60 -24" fill="none" stroke="${a}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    b += "</g>";
  });
  b += r(590, 300, 160, 80, { rx: 12, fill: "#061315", stroke: a }) + t(606, 328, "REST · JWT · RBAC", { size: 11, fill: "#bfe9fd" }) + t(606, 350, "PostgreSQL", { size: 11, fill: "#8ab8bd" }) + t(606, 368, "CI · Docker", { size: 11, fill: "#8ab8bd" });
  covers["fullstack"] = frame("fullstack", a, "FULL-STACK", b);
}
{
  const a = "#facc15";
  let b = r(290, 140, 220, 220, { rx: 18, fill: "#0d0c03", stroke: a, sw: 2 }) + r(330, 180, 140, 140, { rx: 10, stroke: a, op: 0.6 }) + t(400, 246, "MCU", { size: 22, fill: a, anchor: "middle", weight: 700, ls: 3 }) + t(400, 270, "ARM · 32-bit", { size: 11, fill: "#8ab8bd", anchor: "middle" }) + c(312, 162, 5, { fill: a });
  for (let i = 0; i < 7; i++) {
    const p = 164 + i * 29;
    b += l(250, p, 290, p, { stroke: a, sw: 3 }) + l(510, p, 550, p, { stroke: a, sw: 3 }) + l(p + 150, 100, p + 150, 140, { stroke: a, sw: 3 }) + l(p + 150, 360, p + 150, 400, { stroke: a, sw: 3 });
  }
  [[250, 164, 120, 164, 120, 90], [250, 251, 90, 251, 90, 330], [550, 193, 660, 193, 660, 110], [550, 309, 700, 309, 700, 380], [314, 100, 314, 60, 200, 60], [488, 400, 488, 440, 620, 440]].forEach(([x1, y1, x2, y2, x3, y3]) => (b += `<path d="M${x1} ${y1} L${x2} ${y2} L${x3} ${y3}" fill="none" stroke="${a}" stroke-width="1.6" opacity="0.55"/>` + c(x3, y3, 6, { fill: "#0d0c03", stroke: a, sw: 2 })));
  b += r(620, 150, 120, 60, { rx: 8, fill: "#061315", stroke: a }) + `<path d="M632 190 q12 -34 24 0 t24 0 t24 0 t24 0" fill="none" stroke="${a}" stroke-width="2"/>` + t(680, 228, "sensor bus", { size: 10, fill: "#8ab8bd", anchor: "middle" });
  covers["embedded"] = frame("embedded", a, "EMBEDDED · IOT", b);
}
{
  const a = "#0fa4af";
  let b = shield(400, 205, 130, a, "#04181b") + shield(400, 205, 96, a) + r(366, 204, 68, 54, { rx: 8, fill: a }) + `<path d="M380 204 v-16 a20 20 0 0 1 40 0 v16" fill="none" stroke="${a}" stroke-width="6"/>` + c(400, 228, 6, { fill: "#04181b" }) + l(400, 228, 400, 244, { stroke: "#04181b", sw: 4 });
  [[150, 120, "auth"], [150, 300, "crypto"], [650, 120, "hardening"], [650, 300, "audit"]].forEach(([x, y, s]) => (b += l(x, y, 400, 215, { stroke: a, sw: 1, op: 0.3, dash: "3 7" }) + r(x - 60, y - 18, 120, 36, { rx: 18, fill: "#061315", stroke: a }) + t(x, y + 5, s, { size: 12, fill: "#bfeef2", anchor: "middle" })));
  covers["security"] = frame("security", a, "SECURITY", b);
}

mkdirSync("public/projects", { recursive: true });
for (const [name, svg] of Object.entries(covers)) writeFileSync(`public/projects/${name}.svg`, svg);
console.log(Object.keys(covers).join(", "));
