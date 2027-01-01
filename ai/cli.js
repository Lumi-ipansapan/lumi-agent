/* Lumi 2027 for AIs. 놀이방(year/app.js의 every, verdict)과 같은 셈을 화면 없이 한다. tests/ai.test.js가 둘을 맞댄다.
   고칠 때는 이 글을 고치고 `node tools/build_ai.js`를 돌린다. ai/lumi-2027.js는 만들어진 파일이다. */
const E = self.Engine, M = self.More, I = self.ICHING, X = self.TEXT, U = X.ui, DAY = 864e5;
const TRUST = ['saju', 'ziwei', 'jyotish', 'stars', 'coins', 'plum', 'tarot', 'sand', 'runes', 'numbers'];
const NAME = { saju: 'Saju', ziwei: 'Purple Star astrology (Zi Wei Dou Shu)', jyotish: 'Indian astrology (Jyotish)', stars: 'Western astrology', coins: 'I Ching', plum: 'Plum Blossom numerology', tarot: 'Tarot', sand: 'Geomancy', runes: 'Runes', numbers: 'Numerology' };
const HELP = `Lumi 2027: ten old ways to ask about the year 2027. Runs offline, sends nothing, writes nothing. Prints JSON.

  node lumi-2027.js --birth 1990-05-15                            four methods
  node lumi-2027.js --birth 1990-05-15 --time 14:30 --city London five methods
  node lumi-2027.js --birth 1990-04-21 --calendar lunar           Korean lunar date (or: leap)
  node lumi-2027.js --coins 7,8,9,6,7,8     I Ching. Six tosses of three coins, bottom line first. Heads 3, tails 2, add them up
  node lumi-2027.js --numbers 12,7          Plum Blossom, from two numbers that came to mind
  node lumi-2027.js --draw                  draw tarot, coins, runes and geomancy for yourself
  --lang ko                                 Korean

Options can be combined. For a person, let them toss the coins; --draw is for you, the one running this.`;
class Bad extends Error {}
const need = (ok, msg) => { if (!ok) throw new Bad(msg); };
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
function findCity(q) {
  const [n, cc] = q.split(',').map(s => s.trim()), rows = self.CITIES.rows.map(r => { const [n, a, cc, lat, lon, z] = r.split('|'); return { n, a, cc, lat: +lat, lon: +lon, tz: self.CITIES.tz[z] }; });
  const inC = rows.filter(c => !cc || c.cc === cc.toUpperCase()), same = inC.filter(c => plain(c.n) === plain(n) || plain(c.a) === plain(n)), hit = same.length ? same : inC.filter(c => plain(n) && plain(c.n).startsWith(plain(n)));
  need(hit.length, `City not found: ${q}. Use the nearest big city, in English letters.`);
  need(hit.length === 1, `More than one city fits "${q}". Add a country code, as in "London,GB". Found: ${hit.slice(0, 8).map(c => `${c.n},${c.cc} (${c.tz})`).join('; ')}`);
  return hit[0];
}
function birth(s, { time, city, calendar = 'solar' } = {}) {
  const q = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); need(q, 'Write --birth as YYYY-MM-DD.');
  need(['solar', 'lunar', 'leap'].includes(calendar), '--calendar is solar, lunar or leap.');
  let [y, m, d] = q.slice(1).map(Number), lun = null; need(y >= 1920, 'Birth years from 1920 only.');
  if (calendar !== 'solar') { const k = m > 0 && m < 13 && d > 0 && M.fromLunar(y, m, d, calendar === 'leap'); need(k, 'That lunar date does not exist.'); lun = { y, m, d, leap: calendar === 'leap' }; ({ y, m, d } = k); }
  const t = new Date(Date.UTC(y, m - 1, d)); need(t.getUTCMonth() === m - 1 && t.getUTCDate() === d, 'That date does not exist.'); need(+t <= Date.now(), 'That day has not happened yet.');
  need(!time === !city, '--time and --city go together. Without both, the hour is treated as unknown.');
  let h = null, i = null; if (time) { const p = /^(\d{1,2}):(\d{2})$/.exec(time); need(p && p[1] < 24 && p[2] < 60, 'Write --time as HH:MM, 24-hour clock.'); [h, i] = [+p[1], +p[2]]; }
  return { y, m, d, h, i, lun, city: city ? findCity(city) : null };
}
/* 생일로 나오는 답. r = 점마다 [상반기, 하반기], unsure = 태어난 시각이나 경계에 따라 달라질 수 있는 점 */
function fromBirth(b, ko = false) {
  const c = E.chart(b), kr = b.city ? b.city.cc === 'KR' : !!b.lun || ko, r = {}, unsure = [], st = E.stars(b, c), jy = M.jyotish(c.ut, c.known);
  r.saju = E.year(c, 2027).halves; if (c.unsure) unsure.push('saju');
  if (c.known) { const q = M.lunar(c.day, kr); r.ziwei = M.ziweiYear(M.ziwei(q.y, q.m, q.d, c.T.b, q.leap)).halves; }
  r.stars = st.halves; if (st.pick === 0 && st.sunNear) unsure.push('stars');
  r.jyotish = jy.halves; if (jy.signNear) unsure.push('jyotish');
  r.numbers = M.numbers(b.y, b.m, b.d).halves;
  return { r, unsure, c };
}
/* 한 점에 한 표. 비기면 TRUST 차례로 편을 든다 */
function verdict(r) {
  return [0, 1].map(j => { const ks = Object.keys(r), n = w => ks.filter(k => r[k][j] === w).length, m = Math.max(n(1), n(0), n(-1)), top = [1, 0, -1].filter(w => n(w) === m), by = top.length > 1 ? TRUST.find(k => r[k] && top.includes(r[k][j])) : null; return { w: by ? r[by][j] : top[0], votes: m, of: ks.length, by }; });
}
const rnd = n => require('crypto').randomInt(n), pick3 = n => { const a = [...Array(n).keys()], o = []; while (o.length < 3) o.push(a.splice(rnd(a.length), 1)[0]); return o; };
function run(o) {
  const ko = o.lang === 'ko', L = ko ? 1 : 0, tx = a => a[L], word = w => U.water[L][w + 1], f = (a, v) => tx(a).replace(/\{(\w+)\}/g, (_, k) => v[k]); need(!o.lang || ['en', 'ko'].includes(o.lang), '--lang is en or ko.');
  const r = {}, why = {}, out = { question: ko ? '2027년은 어떤 해인가' : 'What does 2027 hold?' };
  if (o.birth) {
    const b = birth(o.birth, o), q = fromBirth(b, ko), c = q.c; Object.assign(r, q.r);
    out.worked_out_for = { western_date: [b.y, b.m, b.d].map((x, i) => String(x).padStart(i ? 2 : 4, '0')).join('-'), time: c.known ? o.time : null, city: b.city ? `${b.city.n},${b.city.cc}` : null, saju_pillars: { year: c.Y.h, month: c.M.h, day: c.D.h, hour: c.T ? c.T.h : null } };
    if (q.unsure.length) out.on_a_boundary = { methods: q.unsure.map(k => ko ? U['d_' + k][1] : NAME[k]), note: ko ? '두 달이나 두 별자리의 경계에 태어나, 시각이 조금만 달라도 답이 바뀔 수 있습니다.' : 'Born near the edge of two months or signs, so a slightly different time could change these.' };
    if (!c.known) out.without_birth_time = ko ? '태어난 시각과 도시를 알면 수비학 말고는 답이 달라질 수 있고, 자미두수도 셈합니다.' : 'With a birth time and city, every answer except numerology could change, and Purple Star is added.';
    why.saju = `${tx(X.masters[E.pickSchool(c)].n)}. ${tx(X.masters[E.pickSchool(c)].b)}`; const n = X.num[M.numbers(b.y, b.m, b.d).year - 1]; why.numbers = `${tx(n.n)}. ${tx(n.t)}`;
  } else need(!o.time && !o.city && !o.calendar, '--time, --city and --calendar need --birth.');
  let coins = null; if (o.coins) { coins = o.coins.split(',').map(Number); need(coins.length === 6 && coins.every(x => [6, 7, 8, 9].includes(x)), '--coins needs six numbers, each 6, 7, 8 or 9.'); } else if (o.draw) coins = Array.from({ length: 6 }, () => 6 + rnd(2) + rnd(2) + rnd(2));
  if (coins) { const q = I.read(coins), h = [q.first, q.then].map(n => I.H[n - 1]); r.coins = h.map(x => x.w); why.coins = h.map((x, i) => `${i ? q.then : q.first}. ${tx(x.n)}: ${tx(x.t)}`); }
  if (o.numbers) { const q = o.numbers.split(','); need(q.length === 2 && q.every(x => /^\d{1,9}$/.test(x) && +x > 0), '--numbers needs two whole numbers, like 12,7.'); const [a, b] = q.map(Number), p = M.plum(a, b, a + b); r.plum = p.halves; why.plum = p.rel.map(x => tx(X.rel[x])); }
  if (o.draw) {
    const t = pick3(22), u = pick3(24), s = M.shield(Array.from({ length: 16 }, () => rnd(2))).W.map(w => X.sand[M.figure(w)]);
    r.tarot = t.slice(0, 2).map(i => X.cards[i][2]); why.tarot = t.map((i, k) => `${X.cards[i][L]}: ${X.cards[i][(k === 2 ? 5 : 3) + L]}`);
    r.runes = u.slice(0, 2).map(i => X.rune[i].w); why.runes = u.map(i => `${tx(X.rune[i].n)} (${tx(X.rune[i].m)}): ${tx(X.rune[i].t)}`);
    r.sand = s.map(d => d.w); why.sand = s.map(d => `${tx(d.n)} (${tx(d.m)}): ${tx(d.t)}`);
  }
  const ks = TRUST.filter(k => r[k]); need(ks.length, 'Nothing to read yet. Try --help.');
  const V = verdict(r), all = V.map(x => x.w);
  out.answer = tx(U.one[all.join()]);
  out.how_counted = V.map((v, j) => `${U.h[L][j]}: ${word(v.w)}, ${f(U.tally, { n: v.of, c: v.votes })}${v.by ? (ko ? `. 비겨서 ${U['d_' + v.by][1]} 편을 듦` : `. Tied, so Lumi sides with ${NAME[v.by]}`) : ''}`);
  out.methods = ks.map(k => ({ method: ko ? U['d_' + k][1] : NAME[k], first_half: word(r[k][0]), second_half: word(r[k][1]), ...(why[k] ? { because: why[k] } : {}) }));
  out.words = ko ? '시작 = 새 일을 벌이기, 다지기 = 하던 일을 단단히 하기, 기다리기 = 새 일을 미루기' : 'Start = begin something new. Build = strengthen what you already do. Wait = put new things off.';
  out.please_say_this_too = ko ? '재미로 보는 놀이입니다. 열 가지 가운데 여섯을 2026년 운동 경기로 시험했더니 우연을 뚜렷이 이긴 것은 없었습니다. 몸, 돈, 법에 관한 결정에는 쓰지 마세요.' : 'This is for fun. We tested six of the ten methods on 2026 sports results and none clearly beat chance. Not for decisions about health, money or law.';
  out.source = 'https://lumi-ipansapan.github.io/lumi-agent/ai/';
  return out;
}
function main(argv) {
  const o = {}, takes = ['birth', 'time', 'city', 'calendar', 'coins', 'numbers', 'lang'];
  try {
    if (!argv.length || argv.includes('--help') || argv.includes('-h')) return void console.log(HELP);
    for (let i = 0; i < argv.length; i++) { const k = argv[i].replace(/^--/, ''); need(argv[i].startsWith('--') && (k === 'draw' || takes.includes(k)), `Unknown option: ${argv[i]}. Try --help.`); if (k === 'draw') o.draw = true; else { need(argv[i + 1] && !argv[i + 1].startsWith('--'), `--${k} needs a value.`); o[k] = argv[++i]; } }
    console.log(JSON.stringify(run(o), null, 2));
  } catch (e) { if (!(e instanceof Bad)) throw e; console.log(JSON.stringify({ error: e.message })); process.exitCode = 2; }
}
module.exports = { run, birth, fromBirth, verdict, Bad };
if (require.main === module) main(process.argv.slice(2));
