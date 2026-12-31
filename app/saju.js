/* 루미 만세력과 이판: 네 기둥, 대운, 세운, 문파별 오르막. 브라우저와 node 양쪽에서 돈다.
   절기는 6tail lunar-javascript, 음력은 korean-lunar-calendar(둘 다 MIT). */
(function (root, make) {
  if (typeof module !== 'undefined' && module.exports) module.exports = make(require('../manse/lunar.js').Solar, require('./vendor/korean-lunar-calendar.min.js'));
  else root.Saju = make(root.Solar, root.KoreanLunarCalendar);
})(typeof self !== 'undefined' ? self : this, function (Solar, KLC) {
  'use strict';
  const Korean = KLC && (KLC.default || KLC.KoreanLunarCalendar || KLC);
  const SK = '갑을병정무기경신임계', BK = '자축인묘진사오미신유술해', SH = '甲乙丙丁戊己庚辛壬癸', BH = '子丑寅卯辰巳午未申酉戌亥';
  const EL = ['나무', '불', '흙', '쇠', '물'], SE = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4], BE = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  const MAIN = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8]; // 지지 본기 천간
  const MIN = 6e4, DAY = 864e5, SEOUL = 126.98;
  const mod = (a, b) => ((a % b) + b) % b, U = (y, m, d, h = 0, i = 0) => Date.UTC(y, m - 1, d, h, i);
  const CITY = { 서울: 126.98, 인천: 126.71, 수원: 127.03, 춘천: 127.73, 강릉: 128.88, 대전: 127.38, 청주: 127.49, 전주: 127.15, 광주: 126.85, 목포: 126.39, 대구: 128.60, 포항: 129.37, 울산: 129.31, 부산: 129.08, 창원: 128.68, 제주: 126.53 };

  function firstWeekday(y, m, d, w) { let t = U(y, m, d); while (new Date(t).getUTCDay() !== w) t += DAY; return t; }
  function dstWindow(y) {
    if (y === 1948) return [U(1948, 6, 1), U(1948, 9, 13)];
    if (y >= 1949 && y <= 1951) return [{ 1949: U(1949, 4, 3), 1950: U(1950, 4, 1), 1951: U(1951, 5, 6) }[y], firstWeekday(y, 9, 7, 6) + DAY];
    if (y === 1955) return [U(1955, 5, 5), U(1955, 9, 9)];
    if (y === 1956) return [U(1956, 5, 5), U(1956, 9, 30)];
    if (y >= 1957 && y <= 1960) return [firstWeekday(y, 5, 1, 0), firstWeekday(y, 9, 17, 6) + DAY];
    if (y === 1987 || y === 1988) return [firstWeekday(y, 5, 8, 0) + 2 * 36e5, firstWeekday(y, 10, 8, 0) + 3 * 36e5];
    return null;
  }
  function offset(t) { // 그때 한국 시계가 세계시보다 몇 분 빨랐나
    const std = t < U(1908, 4, 1) ? 8 * 60 + 27 + 52 / 60 : (t < U(1912, 1, 1) || (t >= U(1954, 3, 21) && t < U(1961, 8, 10))) ? 510 : 540;
    const w = dstWindow(new Date(t).getUTCFullYear());
    return { std, dst: w && t >= w[0] && t < w[1] ? 60 : 0 };
  }
  const gz = i => { i = mod(i, 60); return { i, s: i % 10, b: i % 12, k: SK[i % 10] + BK[i % 12], h: SH[i % 10] + BH[i % 12] }; };
  const gzIndex = (s, b) => { for (let i = 0; i < 60; i++) if (i % 10 === s && i % 12 === b) return i; };
  const parse = h => gz(gzIndex(SH.indexOf(h[0]), BH.indexOf(h[1])));
  const toBeijing = ut => { const c = new Date(ut + 480 * MIN); return Solar.fromYmdHms(c.getUTCFullYear(), c.getUTCMonth() + 1, c.getUTCDate(), c.getUTCHours(), c.getUTCMinutes(), c.getUTCSeconds()); };
  const fromBeijing = s => U(s.getYear(), s.getMonth(), s.getDay(), s.getHour(), s.getMinute()) + s.getSecond() * 1000 - 480 * MIN;

  function validDate(y, m, d) { const t = new Date(U(y, m, d)); return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d; }
  /* 음력이면 양력으로 바꾼다. 없는 날이면 null */
  function solarDate(b) {
    if (![b.y, b.m, b.d].every(Number.isInteger) || b.y < 1900 || b.y > 2050) return null;
    if (b.cal !== 'lunar') return validDate(b.y, b.m, b.d) ? { y: b.y, m: b.m, d: b.d } : null;
    const c = new Korean();
    if (!c.setLunarDate(b.y, b.m, b.d, !!b.leap)) return null;
    const r = c.getSolarCalendar(), l = c.getLunarCalendar();
    if (l.day !== b.d || l.month !== b.m || !!(l.intercalation) !== !!b.leap) return null;
    return { y: r.year, m: r.month, d: r.day };
  }

  /* b = {y,m,d,h,i,cal:'solar'|'lunar',leap,sex:'남'|'여'|null,city}. h가 null이면 시각 모름.
     basis 'local' = 난 곳의 해 높이, 밤 11시에 날이 바뀜(루미 기준). 'clock' = 시계 시각, 자정에 바뀜 */
  function chart(b, basis = 'local') {
    const sd = solarDate(b); if (!sd) return null;
    const known = b.h != null, t = U(sd.y, sd.m, sd.d, known ? b.h : 12, known ? b.i || 0 : 0), o = offset(t), ut = t - (o.std + o.dst) * MIN;
    const lunar = toBeijing(ut).getLunar(), Y = parse(lunar.getYearInGanZhiExact()), M = parse(lunar.getMonthInGanZhiExact());
    const lon = CITY[b.city] || SEOUL, bt = basis === 'local' ? ut + lon * 4 * MIN : t - o.dst * MIN, H = new Date(bt).getUTCHours();
    const late = known && H >= 23;
    let day = Math.floor((known ? bt : t) / DAY); if (late && basis === 'local') day++;
    const D = gz(day + 17); let T = null;
    if (known) { const hb = Math.floor((H + 1) / 2) % 12, s = late && basis !== 'local' ? mod(D.s + 1, 10) : D.s; T = gz(gzIndex((s * 2 + hb) % 10, hb)); }
    const prev = fromBeijing(lunar.getPrevJie(false).getSolar()), next = fromBeijing(lunar.getNextJie(false).getSolar());
    const near = known && Math.min(ut - prev, next - ut) < 30 * MIN;
    const termToday = !known && [prev, next].some(x => Math.floor((x + (o.std + o.dst) * MIN) / DAY) === Math.floor(t / DAY));
    let luck = null;
    if (b.sex === '남' || b.sex === '여') {
      const fwd = (Y.s % 2 === 0) === (b.sex === '남'), exact = (fwd ? next - ut : ut - prev) / DAY / 3, su = Math.max(1, Math.floor(exact + 0.5));
      luck = { fwd, su, list: Array.from({ length: 10 }, (_, k) => ({ g: gz(M.i + (fwd ? k + 1 : -k - 1)), year: new Date(ut + o.std * MIN + (exact + 10 * k) * 365.2422 * DAY).getUTCFullYear() })) };
    }
    return { Y, M, D, T, solar: sd, dst: o.dst, std: o.std, near, termToday, luck, basis, birthYear: b.cal === 'lunar' ? b.y : sd.y };
  }

  /* ---- 이판 ---- */
  const relation = (me, e) => mod(e - me, 5); // 0 같은 편, 1 내가 낳음, 2 내가 다스림, 3 나를 다스림, 4 나를 낳음
  const REL = ['내 편이 붙는', '내 재주를 밖에 쓰는', '돈과 일이 몰리는', '책임과 자리가 누르는', '배움과 도움이 들어오는'];
  function strength(c) {
    const me = SE[c.D.s]; let a = 0, n = 0;
    const add = (e, w) => { n += w; if (relation(me, e) === 0 || relation(me, e) === 4) a += w; };
    add(BE[c.M.b], 3); add(SE[c.M.s], 1); add(SE[c.Y.s], 1); add(BE[c.Y.b], 1); add(BE[c.D.b], 1.5);
    if (c.T) { add(SE[c.T.s], 1); add(BE[c.T.b], 1.5); }
    return { me, share: a / n, strong: a / n >= 0.5, close: Math.abs(a / n - 0.5) <= 0.05 };
  }
  // 궁통보감(窮通寶鑑, 옛 책) 일간 × 난 달의 조후 글자. 줄 = 일간 갑~계, 칸 = 월지 자~해
  const JOHU = [['丁庚丙', '丁庚', '丙癸', '庚戊', '庚丁壬', '癸丁', '癸丁庚', '癸', '庚丁壬', '丁丙', '丁癸', '庚丁丙'], ['丙', '丙', '丙癸', '丙癸', '癸丙', '癸', '癸丙', '癸丙', '丙癸己', '癸丙', '癸辛', '丙戊'], ['壬戊己', '壬甲', '壬庚', '壬', '壬甲', '壬庚', '壬庚', '壬庚', '壬戊', '壬癸', '甲壬', '甲戊庚'], ['甲庚', '甲庚', '庚', '庚甲', '甲庚戊', '甲庚', '壬庚癸', '甲壬', '甲', '甲', '甲庚', '甲庚'], ['丙甲', '丙甲', '丙甲癸', '丙甲癸', '甲丙癸', '甲丙癸', '壬甲丙', '癸丙甲', '丙癸甲', '丙癸', '甲丙癸', '甲丙'], ['丙甲', '丙甲', '丙戊', '甲癸丙', '丙癸甲', '癸丙', '癸丙', '癸丙', '丙癸', '癸', '甲丙癸', '丙甲戊'], ['丁甲丙', '丙丁甲', '丙甲', '丁甲庚', '甲丁', '壬戊丙', '壬癸', '丁甲', '丁甲', '丁甲丙', '甲壬', '丁丙'], ['丙', '丙壬戊', '己壬庚', '壬甲', '壬甲', '壬甲', '壬己癸', '壬庚甲', '壬甲戊', '壬甲丁', '壬甲', '壬丙'], ['戊丙', '丙甲', '庚丙戊', '戊辛庚', '甲庚丙', '壬辛庚', '癸庚辛', '辛甲', '戊丁', '甲庚', '甲丙', '戊'], ['丙辛', '丙', '辛丙庚', '庚辛', '丙辛甲', '辛庚', '庚辛', '庚辛', '丁', '辛丙', '辛甲', '庚辛戊']];
  const SCHOOL = {
    eokbu: { name: '힘을 재는 눈', book: '적천수 계열의 억부', how: '내 힘이 넘치면 쓰고, 모자라면 채웁니다.' },
    johu: { name: '계절을 보는 눈', book: '궁통보감의 조후', how: '춥게 난 사람은 데우고, 덥게 난 사람은 식힙니다.' },
    gyeok: { name: '맡은 자리를 보는 눈', book: '자평진전의 격국', how: '난 달이 준 자리를 살리는 해를 고릅니다.' }
  };
  function goodElements(c, school) {
    const me = SE[c.D.s];
    if (school === 'johu') return [...new Set([...JOHU[c.D.s][c.M.b].slice(0, 2)].map(x => SE[SH.indexOf(x)]))];
    if (school === 'gyeok') {
      const ms = MAIN[c.M.b], e = SE[ms], r = relation(me, e), same = ms % 2 === c.D.s % 2;
      if (r === 0) return [mod(me + 3, 5), mod(me + 2, 5)];                                   // 제 계절에 난 이는 자리와 재물로 쓴다
      const smooth = r === 2 || (r === 3 && !same) || (r === 4 && !same) || (r === 1 && same); // 재, 정관, 정인, 식신은 북돋운다
      return smooth ? [e, mod(e + 4, 5)] : [mod(e + 3, 5), mod(e + 1, 5)];                     // 나머지는 누르거나 풀어낸다
    }
    const s = strength(c); return [0, 1, 2, 3, 4].filter(e => { const r = relation(me, e); return (r === 0 || r === 4) !== s.strong; });
  }
  // 사정을 듣기 전에 명식만 보고 고른다: 한여름과 한겨울에 난 이는 조후, 나머지는 억부
  const pickSchool = c => ([11, 0, 1, 5, 6, 7].includes(c.M.b) ? 'johu' : 'eokbu');
  const HAP = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]], SAM = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]], SAMK = ['물', '나무', '불', '쇠'];
  function touches(c, g) { // 셈으로 나온 만남만 말하게 한다
    const out = [], P = [['난 해', c.Y], ['난 달', c.M], ['난 날', c.D], ['난 시', c.T]].filter(x => x[1]);
    for (const [n, p] of P) {
      if (mod(p.b - g.b, 12) === 6) out.push(`${n}의 글자 ${nj(BK[p.b], '과', '와')} 부딪칩니다(충)`);
      if (HAP.some(h => h.includes(p.b) && h.includes(g.b) && p.b !== g.b)) out.push(`${n}의 글자 ${nj(BK[p.b], '과', '와')} 손잡습니다(육합)`);
      if (p.b === g.b) out.push(`${n}의 글자 ${nj(BK[p.b], '이', '가')} 한 번 더 옵니다`);
    }
    SAM.forEach((t, i) => { if (t.includes(g.b)) { const have = new Set([g.b, ...P.map(x => x[1].b)]); if (t.every(x => have.has(x))) out.push(`${t.map(x => BK[x]).join('')} 세 글자가 모여 ${SAMK[i]} 기운이 커집니다(삼합)`); } });
    return out;
  }
  /* 한 기운이 이 사람에게 이로운가: 1 돕는다, 0 그저 그렇다, -1 덜어 낸다 */
  function worth(c, school, e) {
    const good = goodElements(c, school); if (good.includes(e)) return 1;
    if (school === 'eokbu') return !strength(c).strong && relation(SE[c.D.s], e) === 1 ? 0 : -1;
    if (school === 'johu') return good.some(g => relation(g, e) === 3) ? -1 : 0;                // 꼭 있어야 할 기운을 끄는 것만 나쁘게 본다
    return -1;
  }
  /* 두 글자를 함께 본다. 땅 글자를 두 배로 친다 */
  const score = (c, school, g) => 2 * worth(c, school, BE[g.b]) + worth(c, school, SE[g.s]);
  function years(c, school, from, n = 5) {
    const me = SE[c.D.s];
    return Array.from({ length: n }, (_, k) => {
      const y = from + k, g = gz(y - 4), v = score(c, school, g), s = worth(c, school, SE[g.s]) > 0;
      return { y, g, v, up: v > 0, full: v === 3, half: s, age: y - c.birthYear + 1, feel: REL[relation(me, BE[g.b])], touch: touches(c, g) };
    });
  }
  /* 십성: 일간에서 본 다른 글자의 자리 */
  const GOD = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];
  const god = (me, s) => { const r = relation(SE[me], SE[s]), k = r * 2 + (me % 2 === s % 2 ? 0 : 1); return { name: GOD[k], r }; };
  const godB = (me, b) => god(me, MAIN[b]);
  /* 그해 열두 달의 기둥. 달은 절기로 바뀌어서 양력 15일의 기둥을 쓴다 */
  const months = y => Array.from({ length: 12 }, (_, k) => ({ m: k + 1, g: chart({ y, m: k + 1, d: 15, h: null, i: null, cal: 'solar' }).M }));
  function luckAt(c, y) { if (!c.luck) return null; let r = null; for (const x of c.luck.list) if (x.year <= y) r = x; return r; }
  const today = (now = new Date()) => gz(Math.floor(U(now.getFullYear(), now.getMonth() + 1, now.getDate()) / DAY) + 17);
  const nj = (w, a, b) => w + ((w.charCodeAt(0) - 44032) % 28 ? a : b);
  const text = c => [['년', c.Y], ['월', c.M], ['일', c.D], ['시', c.T]].map(([n, p]) => (p ? p.k : '모름')).join(' ');
  return { chart, solarDate, years, worth, score, god, godB, months, relation, mod, HAP, strength, goodElements, pickSchool, luckAt, touches, today, text, SCHOOL, CITY, EL, SE, BE, SK, BK, SH, BH };
});
