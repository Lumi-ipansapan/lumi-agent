/* AI가 읽는 문(ai/): 만든 파일이 year/와 어긋나지 않았나, 셈과 지문이 맞나. node tests/ai.test.js */
const fs = require('fs'), path = require('path'), assert = require('assert'), crypto = require('crypto'), { execFileSync } = require('child_process');
const R = path.join(__dirname, '..'), rd = p => fs.readFileSync(path.join(R, p), 'utf8'), B = require('../tools/build_ai.js'), C = require('../ai/lumi-2027.js'), AGAIN = '낡음: node tools/build_ai.js 를 돌리세요';
assert(rd('ai/lumi-2027.js') === B.bundle(), AGAIN); assert(rd('ai/index.html') === B.page(rd('ai/index.md')), AGAIN);
for (const [y, m] of [[1920, 1], [1976, 2], [1990, 5], [2026, 12]]) assert(rd(`ai/born/${y}/${String(m).padStart(2, '0')}.html`) === B.bornPage(C, y, m), AGAIN);
for (const y of B.YEARS) assert.equal(fs.readdirSync(path.join(R, `ai/born/${y}`)).length, 13);
// 셈틀은 밖으로 나가지도, 파일을 열지도 않는다
assert(!/\bfetch\(|XMLHttpRequest|require\('(?!crypto')/.test(rd('ai/lumi-2027.js').replace(/require\('\.\/(engine|iching)\.js'\)/g, '')));
const run = (...a) => { try { return JSON.parse(execFileSync('node', [path.join(R, 'ai/lumi-2027.js'), ...a], { encoding: 'utf8' })); } catch (e) { return JSON.parse(e.stdout); } };
const k = run('--birth', '1990-05-15', '--time', '14:30', '--city', 'London,GB'); assert.equal(k.worked_out_for.saju_pillars.day, '庚辰'); assert.equal(k.methods.length, 5);
for (const bad of [['--birth', '1990-02-30'], ['--birth', '2990-01-01'], ['--birth', 'x'], ['--birth', '1990-05-15', '--time', '25:00', '--city', 'Seoul'], ['--birth', '1990-05-15', '--time', '10:00'], ['--birth', '1990-05-15', '--time', '10:00', '--city', 'Nowhereville'], ['--coins', '7,7'], ['--numbers', '0,3'], ['--draw', '--lang', 'fr'], ['--what']]) assert(run(...bad).error, bad.join(' '));
// 지문, 줄 수, 이음
const F = JSON.parse(rd('ai/forecasts.json')), H = 'https://lumi-ipansapan.github.io/lumi-agent/', T = [...F.open_tables, ...Object.values(F.extra_tables)];
for (const t of T) { const b = fs.readFileSync(path.join(R, t.url.slice(H.length))); assert.equal(crypto.createHash('sha256').update(b).digest('hex'), t.sha256, t.url); assert.equal(b.toString().trim().split('\n').length - 1, t.rows); }
assert.equal(F.open_tables.reduce((n, t) => n + t.rows, 0), F.totals.open_now); assert.equal(F.totals.open_now + F.totals.opens_after_the_games, F.totals.forecasts);
for (const f of ['llms.txt', 'ai/index.md', 'ai/forecasts.json']) for (const u of rd(f).match(/https:\/\/lumi-ipansapan\.github\.io\/lumi-agent\/[^)"\s]*/g)) { if (u.includes('YYYY')) continue; const p = path.join(R, u.slice(H.length).replace(/`.*/, '')); assert(fs.existsSync(p), u); if (fs.statSync(p).isDirectory()) assert(fs.existsSync(path.join(p, 'index.html')), u); }
console.log('ai 통과');
