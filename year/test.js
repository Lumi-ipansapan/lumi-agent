// node year/test.js <옛 app/saju.js> <astronomy-engine> <lunar-javascript>
const E = require('./engine.js'), Old = require(process.argv[2]), A = require(process.argv[3]), { Solar } = require(process.argv[4]), assert = require('assert');
let seed = 7; const rnd = n => (seed = (seed * 48271) % 2147483647) % n;
const seoul = { lat: 37.6, lon: 126.98, tz: 'Asia/Seoul' };
let n = 0, diff = [];
for (let k = 0; k < 4000; k++) {
  const b = { y: 1930 + rnd(97), m: 1 + rnd(12), d: 1 + rnd(28), h: rnd(24), i: rnd(60) };
  const o = Old.chart({ ...b, cal: 'solar', city: '서울' }), c = E.chart({ ...b, city: seoul });
  const s = x => [x.Y, x.M, x.D, x.T].map(p => p.h).join(' ');
  if (s(o) !== s(c)) { diff.push([JSON.stringify(b), s(o), s(c)]); continue; } n++;
  for (const sc of E.SCHOOLS) { assert.deepEqual(E.good(c, sc), Old.goodElements(o, sc)); const g = Old.years(o, sc, 2027, 1)[0]; const r = E.year(c, 2027).rows[E.SCHOOLS.indexOf(sc)]; assert.equal(g.v, r[0] + 2 * r[1]); }
}
console.log('서울 4000명 네 기둥 같음', n, '다름', diff.length, diff.slice(0, 6));
// 베이징 시계로 lunar-javascript와 해·달 기둥 견주기, 온 세계 시간대
let m = 0; const Z = ['America/New_York', 'Europe/London', 'Asia/Kolkata', 'Australia/Sydney', 'America/Sao_Paulo', 'Africa/Lagos', 'Pacific/Apia'];
for (let k = 0; k < 3000; k++) {
  const tz = Z[k % 7], b = { y: 1930 + rnd(97), m: 1 + rnd(12), d: 1 + rnd(28), h: rnd(24), i: rnd(60), city: { lat: 0, lon: 0, tz } }, c = E.chart(b);
  const q = new Date(c.ut + 480 * 6e4), L = Solar.fromYmdHms(q.getUTCFullYear(), q.getUTCMonth() + 1, q.getUTCDate(), q.getUTCHours(), q.getUTCMinutes(), 0).getLunar();
  if (c.Y.h === L.getYearInGanZhiExact() && c.M.h === L.getMonthInGanZhiExact()) m++; else console.log('x', b, c.Y.h, c.M.h, L.getYearInGanZhiExact(), L.getMonthInGanZhiExact());
}
console.log('세계 시간대 3000명 해·달 기둥 같음', m);
// 알려진 시각: 뉴욕 1988-07-04 12:00 은 서머타임이라 16:00 세계시
assert.equal(new Date(E.toUT(Date.UTC(1988, 6, 4, 12), 'America/New_York')).toISOString(), '1988-07-04T16:00:00.000Z');
// 2027년 달 기둥과 날
console.log(E.months(E.chart({ y: 1990, m: 5, d: 15, h: null }), 2027).map(x => x.g.h).join(' '), new Date(E.yearStart(2027)).toISOString());
// 해, 달, 떠오르는 자리
let ds = 0, dm = 0, dr = 0;
for (let k = 0; k < 1500; k++) {
  const t = Date.UTC(1930 + rnd(97), rnd(12), 1 + rnd(28), rnd(24), rnd(60)), d = new Date(t), g = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
  ds = Math.max(ds, g(A.SunPosition(d).elon, E.sunLon(t))); dm = Math.max(dm, g(A.EclipticGeoMoon(d).lon, E.moonLon(t)));
  const lat = rnd(130) - 65, lon = rnd(360) - 180, r = E.rising(t, lat, lon), ob = new A.Observer(lat, lon, 0);
  const v = new A.Vector(Math.cos(r * Math.PI / 180), Math.sin(r * Math.PI / 180), 0, A.MakeTime(d)), eq = A.RotateVector(A.Rotation_ECT_EQD(d), v), h = A.RotateVector(A.Rotation_EQD_HOR(d, ob), eq), hs = A.HorizonFromVector(h, null);
  dr = Math.max(dr, Math.abs(hs.lat)); assert(hs.lon < 180, 'east');
}
console.log('해 오차', ds.toFixed(3), '달', dm.toFixed(3), '떠오르는 자리의 높이', dr.toFixed(3), '도');
// 2027년 목성과 토성
const lon = (b, d) => { const v = A.GeoVector(b, d, true); return A.SphereFromVector(A.RotateVector(A.Rotation_EQJ_ECT(d), v)).lon; };
let p = null; for (let t = Date.UTC(2027, 0, 1); t < Date.UTC(2028, 1, 5); t += 36e5) { const d = new Date(t), q = ['Jupiter', 'Saturn'].map(b => Math.floor(lon(b, d) / 30)).join(); if (q !== p) { console.log(d.toISOString(), '목성,토성 자리', q); p = q; } }
// 2027년 답이 한쪽으로 쏠리나
const H = {}, W = {}; for (let k = 0; k < 20000; k++) { const c = E.chart({ y: 1950 + rnd(60), m: 1 + rnd(12), d: 1 + rnd(28), h: rnd(24), i: rnd(60), city: seoul }); const h = E.year(c, 2027).halves.join(); H[h] = (H[h] || 0) + 1; for (const x of E.months(c, 2027)) W[x.w] = (W[x.w] || 0) + 1; }
console.log(H, W);
