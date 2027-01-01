/* AI가 읽는 문(ai/)을 만든다: 한 파일 셈틀 lumi-2027.js, 태어난 해마다의 표 born/. 쓰는 법: node tools/build_ai.js */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), rd = p => fs.readFileSync(path.join(R, p), 'utf8');
const SRC = ['engine', 'iching', 'more', 'cities', 'text', 'more_text', 'ways_text'].map(n => `year/${n}.js`);
const bundle = () => `#!/usr/bin/env node
/* Made by tools/build_ai.js from year/ and ai/cli.js. Do not edit. MIT. Borrowed data: year/THIRD-PARTY.txt and the notes below.
   It opens no files and makes no network calls. Read it before you run it, if you like. */
'use strict';
const self = {};
(function (module) {
${SRC.map(rd).join('\n')}
})();
${rd('ai/cli.js')}`;
const two = n => String(n).padStart(2, '0'), YEARS = Array.from({ length: 107 }, (_, i) => 1920 + i), MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/* 한 달 한 쪽. 긴 쪽은 AI의 여는 도구가 앞부분만 읽는다(2027-01-01 피클의 시험) */
function born(cli, y, m) {
  const W = ['Wait', 'Build', 'Start'], rows = [];
  for (let d = 1; d <= new Date(Date.UTC(y, m, 0)).getUTCDate(); d++) {
    const { r, unsure } = cli.fromBirth({ y, m, d, h: null, i: null, lun: null, city: null }), w = a => a.map(x => W[x + 1]).join(', ');
    rows.push(`| ${y}-${two(m)}-${two(d)} | **${w(cli.verdict(r).map(x => x.w))}** | ${['saju', 'jyotish', 'stars', 'numbers'].map(k => w(r[k]) + (unsure.includes(k) ? ' ?' : '')).join(' | ')} |`);
  }
  return `# Born in ${MON[m - 1]} ${y}: 2027 in four old readings

Each cell is the first half of 2027, then the second half. Start = begin something new. Build = strengthen what you already do. Wait = put new things off.

| Born | Lumi's answer | Saju | Indian astrology | Western astrology | Numerology |
|---|---|---|---|---|---|
${rows.join('\n')}

Lumi's answer counts one vote per method. Ties go to saju, then Indian astrology, then Western astrology. "?" = born near the edge of two months or signs, so this one is shaky.

Western calendar, birth hour unknown. With an hour and a city, every column except numerology could change. For fun: on 2026 sports results none of these clearly beat chance. Not for decisions about health, money or law.

[All of ${y}](./) · [Lumi for AIs](../../)`;
}
const bornYear = y => `# Born in ${y}\n\n${MON.map((n, i) => `- [${n} ${y}](${two(i + 1)}.html)`).join('\n')}\n\n[Lumi for AIs](../../)`;
/* index.md 하나를 고치면 index.html이 따라온다. 아는 꼴만 바꾼다: 제목, 목록, 표, 코드, 굵게, 이음 */
function page(md, title = 'Lumi for AIs', about = 'A door for AI agents: ten ways to read 2027 as one offline script, lookup tables by birth month, and the locked 2027 forecasts as data.', alt = '<link rel="alternate" type="text/markdown" href="index.md">\n') {
  const e = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), L = s => e(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  const body = md.trim().split('\n\n').map(b => {
    if (b.startsWith('```')) return `<pre>${e(b.replace(/^```\w*\n|\n```$/g, ''))}</pre>`;
    const h = /^(#+) (.*)$/.exec(b); if (h) return `<h${h[1].length} id="${h[2].toLowerCase().replace(/[^a-z0-9]+/g, '-')}">${L(h[2])}</h${h[1].length}>`;
    if (b.startsWith('- ')) return `<ul>${b.split('\n').map(x => `<li>${L(x.slice(2))}</li>`).join('')}</ul>`;
    if (b.startsWith('|')) { const r = b.split('\n').map(x => x.slice(2, -2).split(' | ')); return `<table><tr>${r[0].map(x => `<th>${L(x)}</th>`).join('')}</tr>${r.slice(2).map(q => `<tr>${q.map(x => `<td>${L(x)}</td>`).join('')}</tr>`).join('')}</table>`; }
    return `<p>${L(b).replace(/\n/g, '<br>')}</p>`;
  }).join('\n');
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${about}">
${alt}<style>:root{color-scheme:dark}body{margin:0 auto;max-width:44rem;padding:2rem 1.2rem 4rem;background:#0d1b24;color:#e8eef0;font:17px/1.6 system-ui,sans-serif;overflow-wrap:break-word}h1,h2{line-height:1.25}h2{margin-top:2.4rem}a{color:#ffb27a}pre{background:#071218;padding:1rem;border-radius:8px;overflow-x:auto;font-size:14px}code{font-size:.92em}table{border-collapse:collapse;display:block;overflow-x:auto}td,th{border-bottom:1px solid #2b4250;padding:.4rem .8rem .4rem 0;text-align:left;vertical-align:top}</style></head>
<body>
${body}
</body></html>
`;
}
const bornPage = (cli, y, m) => { const md = m ? born(cli, y, m) : bornYear(y); return page(md, /^# (.*)/.exec(md)[1], 'What four old methods say about 2027, by birthday. For fun.', ''); };
module.exports = { bundle, bornPage, page, YEARS };
if (require.main === module) {
  fs.writeFileSync(path.join(R, 'ai/lumi-2027.js'), bundle()); const cli = require('../ai/lumi-2027.js'); fs.writeFileSync(path.join(R, 'ai/index.html'), page(rd('ai/index.md')));
  for (const y of YEARS) { const d = path.join(R, `ai/born/${y}`); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(d + '/index.html', bornPage(cli, y)); for (let m = 1; m < 13; m++) fs.writeFileSync(`${d}/${two(m)}.html`, bornPage(cli, y, m)); }
}
