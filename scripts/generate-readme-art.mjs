#!/usr/bin/env node
// Draws the animated SVG scenes used in the profile README. Zero dependencies.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'images', 'readme');

const palettes = {
  dark: {
    bg: '#05060a', card: '#0b0f16', raised: '#131a26', line: '#263349', ink: '#ffffff',
    text: '#eef2f8', muted: '#9fb0c9', faint: '#7d8da6', primary: '#7cc4ff', accent: '#9ed9ff',
    btnText: '#06121e', good: '#3fb950', warn: '#d29922', bad: '#f85149', lineGreen: '#06c755',
    bubble: '#0c3d2b', bubbleLine: '#12603f',
  },
  light: {
    bg: '#f4f8fc', card: '#ffffff', raised: '#e6eef7', line: '#c0cede', ink: '#0a1422',
    text: '#16233a', muted: '#46566e', faint: '#5c6d86', primary: '#0b63b0', accent: '#1a73c9',
    btnText: '#ffffff', good: '#1a7f37', warn: '#9a6700', bad: '#cf222e', lineGreen: '#06c755',
    bubble: '#d7f6e4', bubbleLine: '#a6e6c2',
  },
};

const esc = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const rect = (x, y, w, h, fill, opts = {}) => {
  const { rx = 0, stroke, sw = 1, cls, opacity, style } = opts;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"`
    + (stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : '')
    + (opacity != null ? ` opacity="${opacity}"` : '')
    + (cls ? ` class="${cls}"` : '')
    + (style ? ` style="${style}"` : '') + '/>';
};

const text = (x, y, value, opts = {}) => {
  const { size = 12, fill = '#fff', weight = 400, anchor = 'start', cls, opacity, style, mono } = opts;
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}"`
    + (weight !== 400 ? ` font-weight="${weight}"` : '')
    + (anchor !== 'start' ? ` text-anchor="${anchor}"` : '')
    + (mono ? ' class="mono"' : cls ? ` class="${cls}"` : '')
    + (opacity != null ? ` opacity="${opacity}"` : '')
    + (style ? ` style="${style}"` : '') + `>${esc(value)}</text>`;
};

const line = (x1, y1, x2, y2, stroke, sw = 1) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}"/>`;

const circle = (cx, cy, r, fill, opts = {}) => {
  const { cls, opacity, style, stroke, sw = 1 } = opts;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"`
    + (stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : '')
    + (opacity != null ? ` opacity="${opacity}"` : '')
    + (cls ? ` class="${cls}"` : '')
    + (style ? ` style="${style}"` : '') + '/>';
};

function frame(label, dark, css, body) {
  const p = palettes[dark ? 'dark' : 'light'];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="440" height="280" viewBox="0 0 440 280" role="img" aria-label="${esc(label)}">
<style>
text{font-family:'Segoe UI','Leelawadee UI','Noto Sans Thai','Noto Sans',Tahoma,Arial,sans-serif}
.mono{font-family:'Cascadia Mono',Consolas,'SFMono-Regular','Courier New',monospace}
${css}
@media (prefers-reduced-motion: reduce){*{animation:none!important}}
</style>
${rect(0.5, 0.5, 439, 279, p.card, { rx: 16, stroke: p.line })}
${body(p)}
</svg>
`;
}

function muanjai(dark) {
  const css = `
@keyframes mj-rise{0%{opacity:0;transform:translateY(8px)}7%,90%{opacity:1;transform:translateY(0)}97%,100%{opacity:0;transform:translateY(0)}}
.mj{animation:mj-rise 8s ease-in-out infinite both}
@keyframes mj-dot{0%,60%,100%{opacity:.35;transform:translateY(0)}30%{opacity:1;transform:translateY(-2px)}}
.mj-dot{animation:mj-dot 1.1s ease-in-out infinite}
@keyframes mj-typing{0%,8%{opacity:0}14%,20%{opacity:1}26%,100%{opacity:0}}
.mj-typing{animation:mj-typing 8s linear infinite}
@keyframes mj-glow{0%,100%{opacity:.55}50%{opacity:1}}
.mj-glow{animation:mj-glow 2.4s ease-in-out infinite}`;
  const label = 'Muanjai LINE OA: a question about a licence expiry, a Thai RAG answer with the expiry date, then a reminder card for a document that expires in 18 days';
  const body = (p) => {
    const dotStyle = (delay) => `animation-delay:${delay}s`;
    return [
      circle(28, 27, 13, p.lineGreen),
      text(28, 31, 'M', { size: 11, fill: '#fff', weight: 700, anchor: 'middle' }),
      text(48, 25, 'Muanjai', { size: 13.5, fill: p.ink, weight: 700 }),
      text(48, 39, 'LINE OA · Compliance', { size: 9, fill: p.muted }),
      rect(338, 15, 86, 22, p.raised, { rx: 11, stroke: p.line }),
      circle(352, 26, 3, p.good, { cls: 'mj-glow' }),
      text(362, 30, 'ออนไลน์', { size: 9, fill: p.muted }),
      line(16, 50, 424, 50, p.line),

      `<g class="mj" style="animation-delay:.1s">`,
      rect(246, 60, 176, 44, p.bubble, { rx: 14, stroke: p.bubbleLine }),
      text(334, 78, 'ใบอนุญาตร้านอาหาร', { size: 11.5, fill: dark ? '#eafff5' : '#0a3d26', anchor: 'middle' }),
      text(334, 94, 'หมดอายุเมื่อไหร่?', { size: 11.5, fill: dark ? '#eafff5' : '#0a3d26', anchor: 'middle' }),
      `</g>`,

      `<g class="mj-typing" opacity="0">`,
      rect(18, 112, 48, 22, p.raised, { rx: 11, stroke: p.line }),
      circle(32, 123, 2.6, p.muted, { cls: 'mj-dot' }),
      circle(43, 123, 2.6, p.muted, { cls: 'mj-dot', style: dotStyle(0.15) }),
      circle(54, 123, 2.6, p.muted, { cls: 'mj-dot', style: dotStyle(0.3) }),
      `</g>`,

      `<g class="mj" style="animation-delay:1.5s">`,
      rect(18, 112, 286, 54, p.raised, { rx: 14, stroke: p.line }),
      text(32, 133, 'ใบรับรองมาตรฐานสุขาภิบาลอาหาร', { size: 11, fill: p.text }),
      text(32, 151, 'หมดอายุ 15 ก.ค. 2569 · เหลือ 18 วัน', { size: 9.5, fill: p.muted }),
      `</g>`,

      `<g class="mj" style="animation-delay:2.4s">`,
      rect(18, 176, 404, 88, p.raised, { rx: 14, stroke: p.line }),
      rect(18, 186, 4, 68, p.primary, { rx: 2 }),
      text(34, 199, 'แจ้งเตือนเอกสารใกล้หมดอายุ', { size: 11, fill: p.ink, weight: 600 }),
      rect(294, 184, 112, 20, 'none', { rx: 10, stroke: p.warn }),
      text(350, 198, 'เหลือเวลาอีก 18 วัน', { size: 8.5, fill: p.warn, anchor: 'middle' }),
      rect(34, 214, 16, 20, 'none', { rx: 3, stroke: p.primary }),
      line(38, 221, 46, 221, p.primary, 1),
      line(38, 226, 44, 226, p.primary, 1),
      text(62, 223, 'ใบรับรองมาตรฐานสุขาภิบาลอาหาร', { size: 10.5, fill: p.text }),
      text(62, 239, 'สถานะ: ใกล้หมดอายุ · ครบกำหนด 15 ก.ค. 2569', { size: 9, fill: p.muted }),
      rect(310, 222, 96, 28, p.primary, { rx: 8 }),
      text(358, 240, 'จัดการเอกสาร', { size: 10, fill: p.btnText, weight: 600, anchor: 'middle' }),
      `</g>`,
    ].join('\n');
  };
  return frame(label, dark, css, body);
}

function dormplus(dark) {
  const css = `
@keyframes dp-a{0%,26%{opacity:1}32%,100%{opacity:0}}
@keyframes dp-b{0%,30%{opacity:0}36%,58%{opacity:1}64%,100%{opacity:0}}
@keyframes dp-c{0%,62%{opacity:0}68%,96%{opacity:1}100%{opacity:0}}
.dp-a{animation:dp-a 9s linear infinite}
.dp-b{animation:dp-b 9s linear infinite}
.dp-c{animation:dp-c 9s linear infinite}
@keyframes dp-stamp{0%,64%{opacity:0;transform:scale(.4)}70%,94%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1)}}
.dp-stamp{animation:dp-stamp 9s ease infinite;transform-box:fill-box;transform-origin:center}
@keyframes dp-slip{0%,28%{opacity:.25;transform:translateY(0)}40%,100%{opacity:1;transform:translateY(0)}}
.dp-slip{animation:dp-slip 9s ease infinite}
@keyframes dp-pulse{0%,100%{opacity:.6}50%{opacity:1}}
.dp-pulse{animation:dp-pulse 2.6s ease-in-out infinite}`;
  const label = 'DormPlus: a dorm invoice for room 302 with rent, water and electricity totals, and its status moving from unpaid to waiting for review to paid';
  const body = (p) => {
    const row = (y, left, right) => [
      text(32, y, left, { size: 10.5, fill: p.muted }),
      text(274, y, right, { size: 10.5, fill: p.text, anchor: 'end' }),
    ].join('');
    return [
      text(20, 29, 'DormPlus', { size: 14, fill: p.ink, weight: 700 }),
      text(120, 29, 'บิลค่าหอใน LINE', { size: 9.5, fill: p.muted }),
      rect(350, 14, 70, 22, p.raised, { rx: 11, stroke: p.line }),
      text(385, 29, 'ห้อง 302', { size: 9.5, fill: p.text, anchor: 'middle' }),

      rect(18, 48, 272, 214, p.raised, { rx: 14, stroke: p.line }),
      text(32, 74, 'ใบแจ้งหนี้', { size: 14, fill: p.ink, weight: 700 }),
      text(32, 90, 'รอบบิล พ.ย. 2569', { size: 9.5, fill: p.muted }),
      line(32, 100, 276, 100, p.line),
      row(121, 'ค่าเช่า', '3,500.00'),
      row(141, 'ค่าน้ำ 5 หน่วย', '150.00'),
      row(161, 'ค่าไฟ 112 หน่วย', '448.00'),
      line(32, 173, 276, 173, p.line),
      text(32, 192, 'ยอดที่ต้องชำระ', { size: 10.5, fill: p.muted }),
      text(32, 214, '4,098.00 บาท', { size: 18, fill: p.primary, weight: 700 }),
      text(32, 234, 'ครบกำหนด 5 ม.ค. 2569', { size: 9, fill: p.muted }),
      rect(188, 216, 88, 30, p.primary, { rx: 8 }),
      text(232, 235, 'แนบสลิป', { size: 10.5, fill: p.btnText, weight: 600, anchor: 'middle' }),

      rect(302, 48, 120, 214, p.raised, { rx: 14, stroke: p.line }),
      text(316, 72, 'สถานะบิล', { size: 11, fill: p.ink, weight: 600 }),
      `<g class="dp-a" opacity="0">`,
      rect(312, 86, 100, 28, p.raised, { rx: 14, stroke: p.muted }),
      text(362, 104, 'ยังไม่ชำระ', { size: 10, fill: p.muted, weight: 600, anchor: 'middle' }),
      `</g>`,
      `<g class="dp-b">`,
      rect(312, 86, 100, 28, p.raised, { rx: 14, stroke: p.warn }),
      text(362, 104, 'รอเจ้าของหอยืนยัน', { size: 8.5, fill: p.warn, weight: 600, anchor: 'middle' }),
      `</g>`,
      `<g class="dp-c" opacity="0">`,
      rect(312, 86, 100, 28, p.raised, { rx: 14, stroke: p.good }),
      text(362, 104, 'ชำระแล้ว', { size: 10, fill: p.good, weight: 600, anchor: 'middle' }),
      `</g>`,

      `<g class="dp-slip">`,
      rect(322, 132, 80, 78, p.card, { rx: 8, stroke: p.line }),
      text(362, 148, 'สลิปโอน', { size: 8.5, fill: p.muted, anchor: 'middle' }),
      line(334, 158, 390, 158, p.line),
      line(334, 168, 378, 168, p.line),
      line(334, 178, 384, 178, p.line),
      line(334, 188, 368, 188, p.line),
      text(362, 202, '4,098.00', { size: 8.5, fill: p.text, anchor: 'middle', mono: true }),
      `</g>`,
      `<g class="dp-stamp">`,
      circle(394, 202, 11, p.good),
      `<path d="M388.5 202.5l4 4 7-8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
      `</g>`,
      text(362, 244, 'อัปเดตผ่าน LINE', { size: 8.5, fill: p.faint, anchor: 'middle', cls: 'dp-pulse' }),
    ].join('\n');
  };
  return frame(label, dark, css, body);
}

function americanMotors(dark) {
  const css = `
@keyframes am-a{0%,40%{opacity:1}48%,100%{opacity:0}}
@keyframes am-b{0%,48%{opacity:0}56%,92%{opacity:1}100%{opacity:0}}
.am-a{animation:am-a 7s linear infinite}
.am-b{animation:am-b 7s linear infinite}
@keyframes am-btn{0%,100%{opacity:.75}50%{opacity:1}}
.am-btn{animation:am-btn 3.2s ease-in-out infinite}
@keyframes am-live{0%,100%{opacity:.35}50%{opacity:1}}
.am-live{animation:am-live 2.2s ease-in-out infinite}`;
  const label = 'American Motors service booking: wizard step 2 of 4, quickest free times, and a morning slot grid where the selected time moves from 10:00 to 10:30';
  const body = (p) => {
    const chip = (x, w, value, active) => [
      rect(x, 84, w, 28, p.raised, { rx: 9, stroke: active ? p.primary : p.line }),
      text(x + w / 2, 102, value, { size: 10.5, fill: active ? p.primary : p.text, weight: active ? 600 : 400, anchor: 'middle' }),
    ].join('');
    const slot = (x, y, time, note, noteFill = p.muted) => [
      rect(x, y, 94, 40, p.raised, { rx: 10, stroke: p.line }),
      text(x + 47, y + 19, time, { size: 10.5, fill: p.text, weight: 600, anchor: 'middle' }),
      note ? text(x + 47, y + 32, note, { size: 7.5, fill: noteFill, anchor: 'middle' }) : '',
    ].join('');
    return [
      text(20, 31, 'จองนัดกับเรา', { size: 16, fill: p.ink, weight: 700 }),
      text(20, 47, 'ขั้นที่ 2 จาก 4 · เลือกวันและเวลา', { size: 9.5, fill: p.muted }),
      rect(300, 24, 24, 5, p.primary, { rx: 2.5 }),
      rect(328, 24, 24, 5, p.primary, { rx: 2.5 }),
      rect(356, 24, 24, 5, p.line, { rx: 2.5 }),
      rect(384, 24, 24, 5, p.line, { rx: 2.5 }),

      text(20, 76, 'เวลาว่างเร็วที่สุด', { size: 11, fill: p.ink, weight: 600 }),
      circle(132, 72, 2.5, p.good, { cls: 'am-live' }),
      chip(20, 70, '09:00', false),
      chip(98, 70, '10:30', true),
      chip(176, 70, '13:00', false),

      text(20, 136, 'เลือกเวลา · อา. 4 ม.ค. 2569', { size: 12, fill: p.ink, weight: 700 }),
      text(20, 153, 'ช่วงเช้า', { size: 9, fill: p.muted }),
      slot(20, 160, '09:00', ''),
      slot(122, 160, '09:30', 'ปิดรับแล้ว', p.faint),
      slot(224, 160, '10:00', ''),
      slot(326, 160, '10:30', ''),
      `<g class="am-a">`,
      rect(224, 160, 94, 40, 'none', { rx: 10, stroke: p.primary, sw: 2 }),
      `</g>`,
      `<g class="am-b" opacity="0">`,
      rect(326, 160, 94, 40, 'none', { rx: 10, stroke: p.primary, sw: 2 }),
      `</g>`,

      slot(20, 206, '11:00', 'ไม่ว่าง', p.faint),
      slot(122, 206, '11:30', ''),
      slot(224, 206, '13:00', ''),
      slot(326, 206, '13:30', ''),
      text(20, 264, 'เวลานัดแสดงเป็นเวลาประมาณ', { size: 8.5, fill: p.faint }),
      rect(300, 246, 120, 28, p.primary, { rx: 8, cls: 'am-btn' }),
      text(360, 264, 'ยืนยันเวลา', { size: 10.5, fill: p.btnText, weight: 600, anchor: 'middle' }),
    ].join('\n');
  };
  return frame(label, dark, css, body);
}

function cvScene(dark) {
  const css = `
@keyframes cv-l1{0%,20%{opacity:1}25%,97%{opacity:0}100%{opacity:1}}
@keyframes cv-l2{0%,22%{opacity:0}27%,45%{opacity:1}50%,100%{opacity:0}}
@keyframes cv-l3{0%,47%{opacity:0}52%,70%{opacity:1}75%,100%{opacity:0}}
@keyframes cv-l4{0%,72%{opacity:0}77%,95%{opacity:1}100%{opacity:0}}
.cv-l1{animation:cv-l1 12s linear infinite}
.cv-l2{animation:cv-l2 12s linear infinite}
.cv-l3{animation:cv-l3 12s linear infinite}
.cv-l4{animation:cv-l4 12s linear infinite}
@keyframes cv-blink{0%,49%{opacity:1}50%,100%{opacity:0}}
.cv-blink{animation:cv-blink 1.1s steps(1) infinite}`;
  const label = 'CV portfolio: the WIN TUNER header and hero copy cycling through English, Thai, Japanese and Chinese';
  const langs = [
    { pill: 'EN', kicker: 'Thanatphong Tarin', lead: 'Forging digital', accent: 'interfaces & systems', explore: 'Explore projects', resume: 'Resume', loc: 'Chiang Mai, Thailand' },
    { pill: 'TH', kicker: 'ธณัฐพงค์ ทะรินทร์', lead: 'กำลัง', accent: 'สร้างสรรค์ระบบ', explore: 'ดูโปรเจกต์', resume: 'เรซูเม่', loc: 'เชียงใหม่ ประเทศไทย' },
    { pill: 'JA', kicker: 'Thanatphong Tarin', lead: '今、', accent: 'インターフェースとシステム', explore: 'プロジェクトを見る', resume: '履歴書', loc: 'タイ・チェンマイ' },
    { pill: 'ZH', kicker: 'Thanatphong Tarin', lead: '正在', accent: '构建界面与系统', explore: '查看项目', resume: '简历', loc: '泰国·清迈' },
  ];
  const body = (p) => {
    const header = [
      rect(0.5, 0.5, 439, 29, p.raised, { rx: 0 }),
      line(0, 30, 440, 30, p.line),
      circle(18, 15, 3.5, p.bad), circle(31, 15, 3.5, p.warn), circle(44, 15, 3.5, p.good),
      rect(110, 7, 220, 16, p.card, { rx: 8, stroke: p.line }),
      text(220, 19, 'thanatphong.is-a.dev', { size: 8.5, fill: p.muted, anchor: 'middle', mono: true }),
      text(20, 51, 'WIN', { size: 12, fill: p.ink, weight: 700 }),
      text(50, 51, 'TUNER', { size: 12, fill: p.muted, weight: 700 }),
      text(208, 50, 'HOME', { size: 7.5, fill: p.primary, weight: 600 }),
      line(208, 57, 226, 57, p.primary, 1.5),
      text(254, 50, 'RESUME', { size: 7.5, fill: p.muted }),
      text(304, 50, 'PROJECTS', { size: 7.5, fill: p.muted }),
      text(358, 50, 'BLOG', { size: 7.5, fill: p.muted }),
    ].join('\n');
    const groups = langs.map((l, i) => {
      const names = ['cv-l1', 'cv-l2', 'cv-l3', 'cv-l4'];
      const isJaZh = i >= 2;
      return `<g class="${names[i]}" opacity="${i === 0 ? 1 : 0}">
${text(24, 90, l.kicker, { size: 10, fill: p.muted, weight: 600 })}
${text(24, 122, l.lead, { size: isJaZh ? 21 : 21, fill: p.ink, weight: 700 })}
${text(24, 150, l.accent, { size: isJaZh ? 20 : 21, fill: p.primary, weight: 700 })}
${rect(24, 170, 134, 32, p.primary, { rx: 8 })}
${text(91, 190, l.explore, { size: 9.5, fill: p.btnText, weight: 600, anchor: 'middle' })}
${rect(166, 170, 90, 32, 'none', { rx: 8, stroke: p.line })}
${text(211, 190, l.resume, { size: 9.5, fill: p.text, anchor: 'middle' })}
${circle(29, 229, 3, p.good)}
${text(38, 232, l.loc, { size: 9.5, fill: p.muted })}
${rect(384, 38, 40, 20, p.raised, { rx: 10, stroke: p.line })}
${text(404, 52, l.pill, { size: 8.5, fill: p.text, weight: 600, anchor: 'middle' })}
</g>`;
    }).join('\n');
    // small pixel accents from the CV brand: snow dots
    const snow = [[398, 100, 2], [416, 126, 1.5], [386, 156, 1.8], [408, 188, 1.4], [372, 118, 1.2]]
      .map(([x, y, r]) => circle(x, y, r, p.primary, { opacity: dark ? 0.35 : 0.25 })).join('');
    return `${header}\n${groups}\n${snow}\n${rect(24, 118, 2, 36, p.primary, { cls: 'cv-blink', opacity: 0.01 })}`;
  };
  return frame(label, dark, css, body);
}

const scenes = { muanjai, dormplus, 'american-motors': americanMotors, cv: cvScene };

mkdirSync(outDir, { recursive: true });
for (const [name, draw] of Object.entries(scenes)) {
  for (const dark of [false, true]) {
    const file = join(outDir, `${name}-${dark ? 'dark' : 'light'}.svg`);
    writeFileSync(file, draw(dark), 'utf8');
    console.log(`Wrote ${file}`);
  }
}
