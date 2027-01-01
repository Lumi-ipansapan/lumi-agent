// node year/more.test.js <node_modules 폴더>
const E = require('./engine.js'), M = require('./more.js'), I = require('./iching.js'), P = require('path').resolve(process.argv[2]) + '/', assert = require('assert');
const { Solar } = require(P + 'lunar-javascript'), { astro } = require(P + 'iztro'), fs = require('fs'), { pathToFileURL } = require('url');
let seed = 11; const rnd = n => (seed = (seed * 48271) % 2147483647) % n;
// 음력: 1920~2029 모든 날
let n = 0; for (let t = Date.UTC(1920, 0, 1); t < Date.UTC(2030, 0, 1); t += 864e5) { const d = new Date(t), a = M.lunar(t / 864e5), b = Solar.fromYmd(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()).getLunar(); assert.deepEqual([a.y, a.leap ? -a.m : a.m, a.d], [b.getYear(), b.getMonth(), b.getDay()], d.toISOString()); n++; }
console.log('음력 날짜 같음', n);
// 매화역수: 옛 책의 보기. 진년 12월 17일 신시 = 택화혁, 첫 줄이 움직여 택산함
const q = M.plum(5 + 12 + 17, 5 + 12 + 17 + 9, 5 + 12 + 17 + 9); assert.deepEqual([q.first, q.then, q.line, q.rel[0]], [49, 31, 0, 4]); console.log('매화역수 옛 보기: 혁 → 함, 일이 나를 누름. 가운데', q.middle, '(천풍구 44)'); assert.equal(q.middle, 44);
const W = {}; const tally = (k, h) => { (W[k] = W[k] || {})[h] = (W[k][h] || 0) + 1; };
for (let a = 1; a < 9; a++) for (let b = 1; b < 9; b++) for (let c = 1; c < 7; c++) tally('매화', M.plum(a, b, c).halves);
// 자미두수: iztro와 명궁, 오행국, 열네 별, 2027년 해의 방과 달의 방
const star = ['ziweiMaj', 'tianjiMaj', 'taiyangMaj', 'wuquMaj', 'tiantongMaj', 'lianzhenMaj', 'tianfuMaj', 'taiyinMaj', 'tanlangMaj', 'jumenMaj', 'tianxiangMaj', 'tianliangMaj', 'qishaMaj', 'pojunMaj'];
const zh = ['紫微', '天机', '太阳', '武曲', '天同', '廉贞', '天府', '太阴', '贪狼', '巨门', '天相', '天梁', '七杀', '破军'], BR = '子丑寅卯辰巳午未申酉戌亥', JU = { 水二局: 2, 木三局: 3, 金四局: 4, 土五局: 5, 火六局: 6 };
let z = 0, mo = 0; for (let k = 0; k < 2500; k++) {
  const y = 1925 + rnd(100), m = 1 + rnd(12), d = 1 + rnd(28), h = rnd(12), L = M.lunar(Date.UTC(y, m - 1, d) / 864e5), a = M.ziwei(L.y, L.m, L.d, h, L.leap), b = astro.bySolar(`${y}-${m}-${d}`, h, 'male', true, 'zh-CN');
  assert.equal(BR[a.life], b.earthlyBranchOfSoulPalace); assert.equal(a.ju, JU[b.fiveElementsClass], b.fiveElementsClass);
  for (const p of b.palaces) { const br = BR.indexOf(p.earthlyBranch); assert.deepEqual(p.majorStars.map(s => s.name).sort(), M.starsIn(a, br).map(i => zh[i]).sort()); } z++;
  const Y = M.ziweiYear(a); tally('자미', Y.halves);
  if (k % 10 === 0) { const t = 1 + rnd(12), dt = new Date(M.lunarMonthStart(2027, t) + 5 * 864e5), H = b.horoscope(`${dt.getUTCFullYear()}-${dt.getUTCMonth() + 1}-${dt.getUTCDate()}`, 3); assert.equal(H.yearly.earthlyBranch, '未'); assert.deepEqual(H.yearly.mutagen, ['太阴', '天同', '天机', '巨门']);
    const br = BR.indexOf(b.palaces[H.monthly.index].earthlyBranch); for (const s of Y.sub) assert.equal(s.month === t, a.at[s.star] === br, 'month'); mo++; }
}
console.log('자미두수 명궁·국·열네 별 같음', z, '달의 방 같음', mo);
// 땅점: 그림 이름과 점
const T = JSON.parse(fs.readFileSync(P + 'magick-data/dist/geomancy/tetragrams.json')), names = ['via', 'cauda_draconis', 'puer', 'fortuna_minor', 'puella', 'amissio', 'carcer', 'laetitia', 'caput_draconis', 'conjunctio', 'acquisitio', 'rubeus', 'fortuna_major', 'albus', 'tristitia', 'populus'];
names.forEach((k, i) => assert.equal(T[k].rows.map(r => r % 2).join(''), M.FIG[i], k)); const J = new Set();
global.self = global; require('./text.js'); require('./more_text.js'); const X = self.TEXT;
for (let k = 0; k < 65536; k++) { const s = M.shield(Array.from({ length: 16 }, (_, i) => k >> i & 1)), j = M.figure(s.J); J.add(j); tally('땅점', s.W.map(w => X.sand[M.figure(w)].w)); } assert.equal(J.size, 8);
console.log('땅점 그림 열여섯 같음, 재판관은 여덟 가지:', [...J].map(i => names[i]).join(' '));
for (let m = 1; m < 13; m++) for (let d = 1; d < 29; d++) tally('수비학', M.numbers(1990, m, d).halves);
assert.equal(M.numbers(1990, 6, 1).year, 9); assert.equal(M.numbers(1990, 1, 10).year, 4);
// 인도 점성술: Swiss Ephemeris 라히리
(async () => {
  const S = (await import(pathToFileURL(P + 'swisseph-wasm/src/swisseph.js'))).default, sw = new S(); await sw.initSwissEph(); sw.set_sid_mode(sw.SE_SIDM_LAHIRI, 0, 0);
  const w = (ut, b) => sw.calc_ut(ut / 864e5 + 2440587.5, b, sw.SEFLG_SWIEPH | sw.SEFLG_SIDEREAL)[0], g = (a, b) => Math.abs(((a - b + 540) % 360) - 180); let mx = 0, sg = 0, nk = 0, N = 3000;
  for (let k = 0; k < N; k++) { const ut = Date.UTC(1925 + rnd(100), rnd(12), 1 + rnd(28), rnd(24), rnd(60)), a = M.jyotish(ut, true), l = w(ut, sw.SE_MOON); mx = Math.max(mx, g(a.lon, l)); const sN = Math.floor(l / 30), nN = Math.floor(l * 27 / 360); if (sN !== a.sign) { sg++; assert(a.signNear); } if (nN !== a.nak) { nk++; assert(a.nakNear); } tally('인도', a.halves); }
  console.log('인도 점성술 달 오차 최대', mx.toFixed(3), '도. 자리 다름', sg, '집 다름', nk, '/', N, '(다른 것은 모두 경계 표시가 켜짐)');
  let p = ''; for (let t = Date.UTC(2027, 0, 1); t < Date.UTC(2028, 0, 1); t += 36e5) { const s = [sw.SE_JUPITER, sw.SE_SATURN].map(b => Math.floor(w(t, b) / 30)).join(); if (s !== p) { console.log(new Date(t).toISOString(), '목성,토성', s); p = s; } }
  for (const k in W) { const t = Object.values(W[k]).reduce((a, b) => a + b); console.log(k, Object.entries(W[k]).map(([a, b]) => a + ' ' + Math.round(b / t * 100) + '%').join(' | ')); }
})();
