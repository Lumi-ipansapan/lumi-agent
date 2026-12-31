/* 이판: 태어난 때로 네 기둥을 세우고, 그 일의 기운과 지금의 때를 그 사람에게 견준다.
   민다, 말린다의 셈은 우리가 정한 것이고 맞는다는 증거는 없다. 생일이 없으면 아무 말도 만들지 않는다. */
(function (root, make) { if (typeof module !== 'undefined' && module.exports) module.exports = make(require('./saju.js'), require('./gyeok.js')); else root.Ipan = make(root.Saju, root.Gyeok); })(typeof self !== 'undefined' ? self : this, function (S, G) {
  'use strict';
  const LIKE = ['큰 나무', '덩굴', '한낮의 해', '등불', '큰 산', '밭', '무쇠', '보석', '큰 강', '봄비'];
  /* 그 일이 다섯 자리 가운데 어디 것인가. 0 사람 1 내 말과 재주 2 돈 3 자리와 책임 4 문서와 배움 */
  const SEAT = { lend: 0, partner: 0, credit: 1, friend: 0, date2: 0, ex: 0, confess: 1, say: 1, rest: 1, side: 2, shop: 2, debt: 2, buy: 2, car: 2, pass: 2, carfix: 2, invest: 2, wait: 2, commute: 3, transfer: 3, offer: 3, lead: 3, law: 3, big: 3, wed: 3, part: 3, debtin: 2, bet: 2, sign: 4, scam: 2, wrong: 3, police: 3, avoid: 3, oppose: 3, inlaw: 3, learn: 4, retry: 4, grad: 4, school: 4, kid: 4, home: 4, rural: 4, presale: 4, jeonse: 4, noise: 4, commuteHome: 4, parent: 4, skip: 0, pet: 1, any: 1, job: 3 };
  const NAME = ['사람', '말과 재주', '돈', '자리와 책임', '문서와 배움'], FLIP = { skip: 1, wait: 1 };   // 빠지기, 기다리기는 그 일을 안 하는 쪽
  const GOOD = ['사람이 힘이 되는 사주입니다', '드러낼수록 풀리는 사주입니다', '돈을 쥐고 부릴 때 풀리는 사주입니다', '자리를 맡을수록 크는 사주입니다', '문서와 배움이 받쳐 주는 사주입니다'];
  const BAD = ['사람에게 기운이 새는 사주입니다', '벌일수록 기운이 새는 사주입니다', '돈을 좇으면 지치는 사주입니다', '자리가 어깨를 누르는 사주입니다', '문서와 배움이 발을 묶는 사주입니다'];
  const EVEN = ['사람 일에는 치우침이 없는 사주입니다', '벌이는 일에는 치우침이 없는 사주입니다', '돈 일에는 치우침이 없는 사주입니다', '자리 일에는 치우침이 없는 사주입니다', '문서 일에는 치우침이 없는 사주입니다'];
  const pillars = now => S.chart({ y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate(), h: now.getHours(), i: now.getMinutes(), cal: 'solar' }, 'clock');
  const mood = v => (v > 0 ? '밀어 줍니다' : v < 0 ? '거스릅니다' : '잔잔합니다');
  /* 문파 셋에 따로 묻고 많은 쪽을 따른다. 갈리면 소수 의견도 보인다. 셋이라 비기지 않는다 */
  const EYE = { eokbu: '억부(힘)', johu: '조후(계절)', gyeok: '격국(자리)' };
  function read(birth, id, heavy, now = new Date()) {
    const c = birth && S.chart(birth); if (!c) return null;
    const pick = S.pickSchool(c), order = [pick, ...['eokbu', 'johu', 'gyeok'].filter(x => x !== pick)], all = order.map(s => ({ s, r: one(c, id, heavy, now, s) })), up = all.filter(x => x.r.lean > 0).length, lean = up >= 2 ? 1 : -1;
    const lead = all.find(x => x.r.lean === lean), votes = all.map(x => ({ school: x.s, name: S.SCHOOL[x.s].name, book: S.SCHOOL[x.s].book, short: EYE[x.s], lean: x.r.lean, why: x.r.seatLine.replace('는 사주입니다', '는 사주로 봅니다').replace('인 사주입니다', '인 사주로 봅니다') }));
    return { ...lead.r, votes, few: votes.filter(v => v.lean !== lean), gyeok: G.of(c), school: lead.s };
  }
  function one(c, id, heavy, now, school) {
    const t = pillars(now), me = S.SE[c.D.s], seat = SEAT[id] == null ? 1 : SEAT[id], w = S.worth(c, school, S.mod(me + seat, 5));
    const yv = S.score(c, school, t.Y), mv = S.score(c, school, t.M), dv = S.score(c, school, t.D), tv = heavy ? yv + mv : mv + dv, fit = 4 * w * (FLIP[id] ? -1 : 1), time = tv * (FLIP[id] ? -1 : 1);
    const sum = fit + time, tip = S.mod(c.D.i + t.D.i + seat, 2) ? 1 : -1, lean = sum ? Math.sign(sum) : tip;   // 꼭 비기면 난 날과 오늘 날을 더해 가른다
    /* 큰일인데 때가 거스르면, 열두 달 안에 처음 밀어 주는 달 */
    let when = ''; if (heavy && lean < 0 && w >= 0) for (let k = 1; k <= 12 && !when; k++) { const d = new Date(now.getFullYear(), now.getMonth() + k, 15, 12), p = pillars(d); if (fit + S.score(c, school, p.Y) + S.score(c, school, p.M) > 0) when = `${d.getFullYear() === now.getFullYear() ? '' : d.getFullYear() === now.getFullYear() + 1 ? '내년 ' : ''}${d.getMonth() + 1}월`; }
    const who = `${LIKE[c.D.s]}의 기운(${S.SK[c.D.s]}${'목목화화토토금금수수'[c.D.s]})으로 난 당신`, seatLine = (w > 0 ? GOOD : w < 0 ? BAD : EVEN)[seat];
    const a = heavy ? yv : mv, b = heavy ? mv : dv, g = Math.sign(a) === Math.sign(b);
    const line2 = g ? `${heavy ? `올해(${t.Y.k})도 이달(${t.M.k})도` : `이달(${t.M.k})도 오늘(${t.D.k})도`} ${mood(a)}.` : `${heavy ? `올해(${t.Y.k})는` : `이달(${t.M.k})은`} ${short(a)}, ${heavy ? `이달(${t.M.k})은` : `오늘(${t.D.k})은`} ${mood(b)}.`;
    return { lean, who, seat: NAME[seat], seatLine, line2, when, sum, w, yv, mv, dv, text: S.text(c), c, near: c.near, termToday: c.termToday, say: `${who}, ${seatLine}. ${line2}${w && time && Math.sign(time) !== lean ? ' 때보다 타고난 쪽을 먼저 봤습니다.' : ''}${when ? ` ${when}부터 때가 풀립니다.` : ''}` };
  }
  const short = v => (v > 0 ? '밀어 주고' : v < 0 ? '거스르고' : '잔잔하고');
  return { read, SEAT, LIKE };
});
