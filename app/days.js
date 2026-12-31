/* 날 잡기: 온 식구의 생일과 달력을 함께 셈해 날을 고른다. AI 없이 돈다.
   이판 = 그날의 글자(띠와 부딪치는 날, 열두 신, 손 없는 날), 사판 = 요일과 할 일의 차례. */
(function (root, make) {
  if (typeof module !== 'undefined' && module.exports) module.exports = make(require('./saju.js'), require('./vendor/korean-lunar-calendar.min.js'));
  else root.Days = make(root.Saju, root.KoreanLunarCalendar);
})(typeof self !== 'undefined' ? self : this, function (Saju, KLC) {
  'use strict';
  const Korean = KLC.default || KLC.KoreanLunarCalendar || KLC, DAY = 864e5, mod = Saju.mod, W = '일월화수목금토';
  const KIND = {
    이사: { son: true, todo: [[30, '이삿짐 값을 세 곳에서 받아 견주고 한 곳을 잡기'], [7, '전기, 가스, 수도, 인터넷 옮기기 신청하기'], [1, '귀중품과 계약서는 따로 챙기고 남은 돈 보낼 곳 확인하기'], [0, '짐이 들어가면 바로 전입신고하고 확정일자 받기']] },
    계약: { todo: [[7, '계약서 초안을 미리 받아 읽고 모르는 말에 줄 긋기'], [3, '상대가 정말 그 일을 할 수 있는 사람인지 서류로 확인하기'], [1, '물릴 때 얼마를 잃는지 적어 보기'], [0, '도장 찍기 바로 전에 등기나 서류를 한 번 더 떼어 보기']] },
    개업: { todo: [[30, '허가나 신고가 필요한 일인지 관청에 묻기'], [14, '사업자등록과 카드 받는 기계 챙기기'], [3, '아는 사람 몇에게 먼저 써 보게 하기'], [0, '첫날 온 손님이 무엇을 물었는지 적어 두기']] },
    결혼: { todo: [[180, '식장과 사진은 날부터 확인하고 잡기'], [60, '모실 분 이름 적고 알리기'], [7, '남은 돈 치를 곳과 그날 맡을 사람 정하기'], [1, '일찍 자기']] },
    말하기: { label: '중요한 말 꺼내기', todo: [[3, '하고 싶은 말을 한 줄로 적어 보기'], [1, '듣는 사람이 무엇을 걱정할지 적어 보기'], [0, '배고프거나 바쁜 때는 피하고, 듣고 나서 말하기']] },
    시작: { label: '새로 시작하기', todo: [[7, '첫날에 할 일을 아주 작게 정하기'], [1, '쓸 것을 눈앞에 꺼내 두기'], [0, '작게라도 오늘 하기']] }
  };
  const label = k => (KIND[k] && KIND[k].label) || k;
  /* 열두 신(건제십이신). 달의 글자와 같은 날이 건이고 하루에 하나씩 돈다. 옛 노래: 건만평수는 어둡고, 제위정집은 밝고, 성개는 쓸 만하고, 폐파는 못 쓴다 */
  const TWELVE = [['건', -1], ['제', 2], ['만', -1], ['평', -1], ['정', 2], ['집', 2], ['파', null], ['위', 2], ['성', 2], ['수', -1], ['개', 2], ['폐', null]];
  const MEAN = { 제: '묵은 것을 털어 내는', 정: '자리를 잡는', 집: '손에 쥐는', 위: '조심하며 지키는', 성: '일이 이루어지는', 개: '문이 열리는' };
  const ymd = t => { const d = new Date(t); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; };
  const stamp = (y, m, d) => Date.UTC(y, m - 1, d), key = t => new Date(t).toISOString().slice(0, 10).replace(/-/g, '');
  const unkey = s => { const m = /^(\d{4})(\d\d)(\d\d)$/.exec(s || ''); if (!m) return null; const t = stamp(+m[1], +m[2], +m[3]); return key(t) === s && +m[1] >= 2000 && +m[1] <= 2050 ? t : null; };
  const today = (now = new Date()) => stamp(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const say = t => { const d = ymd(t); return `${d.y}년 ${d.m}월 ${d.d}일 ${W[new Date(t).getUTCDay()]}요일`; };
  const left = (t, now = today()) => { const n = Math.round((t - now) / DAY); return n > 0 ? `${n}일 남음` : n === 0 ? '오늘' : `${-n}일 지남`; };
  const clash = (a, b) => mod(a - b, 12) === 6;

  /* 하루의 글자 */
  function day(t) {
    const s = ymd(t), c = Saju.chart({ ...s, h: null, cal: 'solar' }), k = new Korean(); k.setSolarDate(s.y, s.m, s.d); const l = k.getLunarCalendar(), wd = new Date(t).getUTCDay();
    const next = new Korean(), n = ymd(t + DAY); next.setSolarDate(n.y, n.m, n.d); const eve = next.getLunarCalendar();
    const feast = (l.month === 1 && l.day <= 2) || (eve.month === 1 && eve.day === 1) || (l.month === 8 && l.day >= 14 && l.day <= 16 && !l.intercalation);
    return { t, D: c.D, M: c.M, turn: c.termToday, twelve: TWELVE[mod(c.D.b - c.M.b, 12)], lunar: l, son: [9, 0].includes(l.day % 10), feast, wd, weekend: wd === 0 || wd === 6 };
  }
  /* 한 사람에게 그날이 어떤가 */
  function person(p, g) {
    const c = p.c || (p.c = Saju.chart({ ...p.birth }));
    return { name: p.name, year: clash(c.Y.b, g.D.b), self: clash(c.D.b, g.D.b), good: Saju.score(c, Saju.pickSchool(c), g.D) };
  }
  /* 고르기. ask = { kind, from, days, week: ''|'end'|'work', son, people: [{name, birth}] } */
  function find(ask) {
    const K = KIND[ask.kind], who = ask.people.map(p => ({ name: p.name, birth: p.birth })), out = { seen: 0, hit: 0, weak: 0, list: [] }, all = [];
    for (let i = 1; i <= ask.days; i++) {
      const g = day(ask.from + i * DAY);
      if ((ask.week === 'end' && !g.weekend) || (ask.week === 'work' && g.weekend) || (ask.son && !g.son)) continue;
      out.seen++;
      if (g.feast || g.turn || g.twelve[1] == null) { out.weak++; continue; }
      const P = who.map(p => person(p, g)); if (P.some(x => x.year)) { out.hit++; continue; }
      const fit = P.length ? P.reduce((a, x) => a + x.good, 0) / P.length : 0;
      all.push({ ...g, P, score: g.twelve[1] * 2 + (K.son && g.son ? 3 : 0) + fit - 4 * P.filter(x => x.self).length });
    }
    all.sort((a, b) => b.score - a.score || a.t - b.t);
    for (const gap of [6, 2, 1]) for (const x of all) if (out.list.length < 3 && !out.list.includes(x) && out.list.every(y => Math.abs(y.t - x.t) >= gap * DAY)) out.list.push(x);
    out.left = all.length; return out;
  }
  /* 까닭. 셈에서 나온 것만 말한다 */
  function why(x, kind) {
    const i = [], n = x.P.length, bad = x.P.filter(p => p.self), good = x.P.filter(p => p.good > 0);
    if (n) i.push(n > 1 ? `${n}명 모두의 띠와 부딪치지 않습니다.` : `${x.P[0].name === '나' ? '내' : x.P[0].name} 띠와 부딪치지 않습니다.`);
    if (bad.length) i.push(`다만 ${bad.map(p => p.name).join(', ')}의 태어난 날 글자와는 부딪칩니다.`);
    if (MEAN[x.twelve[0]]) i.push(`옛 책에서 ${MEAN[x.twelve[0]]} 날(${x.twelve[0]}일)입니다.`); else i.push(`옛 책의 열두 날 가운데서는 덜 밝은 날(${x.twelve[0]}일)입니다.`);
    if (kind === '이사' && x.son) i.push('손 없는 날입니다.');
    if (good.length) i.push(n > 1 ? `${good.map(p => p.name).join(', ')}에게 힘이 되는 기운이 듭니다.` : '내게 힘이 되는 기운이 듭니다.');
    const s = [], d = ymd(x.t);
    if (kind === '이사') s.push(x.son || x.weekend || d.d >= 25 ? '이사가 몰리기 쉬운 날이니 값부터 받아 보세요.' : '손 있는 날이고 평일이라 덜 몰리기 쉽습니다. 값을 깎아 달라고 해 보세요.');
    else if (['계약', '개업'].includes(kind)) s.push(x.weekend ? '주말이라 은행과 관청이 쉽니다. 서류와 돈은 앞의 평일에 끝내세요.' : '평일이라 은행과 관청 일을 같은 날 볼 수 있습니다.');
    else s.push(x.weekend ? '쉬는 날이라 모이기 쉽습니다.' : '평일이니 그날 시간이 되는지 먼저 확인하세요.');
    return { i: i.join(' '), s: s.join(' ') };
  }
  /* 받은 사람: 보낸 이의 생일은 모른 채 날짜만 보고 내 생일과 견준다 */
  function check(t, birth) { const g = day(t), p = person({ name: '나', birth }, g); return p.year ? { ok: false, t: '내 띠와 부딪치는 날입니다.' } : p.self ? { ok: false, t: '내가 태어난 날 글자와 부딪칩니다.' } : { ok: true, t: p.good > 0 ? '부딪치지 않고, 힘이 되는 기운이 듭니다.' : '부딪치지 않습니다.' }; }

  /* 보내는 주소에는 일의 이름과 날짜만 든다 */
  const KEYS = Object.keys(KIND), link = (base, kind, list) => `${base}?from=share#d=${KEYS.indexOf(kind)}.${list.map(key).join('.')}`;
  function open(hash) { const m = /^#d=(\d)((?:\.\d{8}){1,3})$/.exec(hash || ''); if (!m || !KEYS[+m[1]]) return null; const L = m[2].slice(1).split('.').map(unkey); return L.every(x => x != null) ? { kind: KEYS[+m[1]], list: [...new Set(L)] } : null; }

  /* 할 일과 그 날짜 */
  const todo = (kind, t) => KIND[kind].todo.map(([n, x]) => ({ t: t - n * DAY, n, x }));
  /* 달력 파일. 할 일마다 하루 일정을 하나씩 넣어, 손님의 달력이 그때 알려 준다 */
  function ics(kind, t, url, now = new Date()) {
    const at = now.toISOString().replace(/[-:]|\.\d{3}/g, ''), esc = s => s.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n'), from = today(now);
    const fold = l => { const e = new TextEncoder(), o = []; let s = '', n = 0; for (const ch of l) { const k = e.encode(ch).length; if (n + k > 73) { o.push(s); s = ' '; n = 1; } s += ch; n += k; } o.push(s); return o.join('\r\n'); };
    const ev = (id, d, sum, desc) => ['BEGIN:VEVENT', `UID:${key(t)}-${KEYS.indexOf(kind)}-${id}@lumi`, `DTSTAMP:${at}`, `DTSTART;VALUE=DATE:${key(d)}`, `DTEND;VALUE=DATE:${key(d + DAY)}`, `SUMMARY:${esc(sum)}`, `DESCRIPTION:${esc(desc)}`, `URL:${url}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(sum)}`, 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT'];
    const L = todo(kind, t).filter(x => x.n && x.t > from), last = todo(kind, t).find(x => !x.n);
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//lumi-agent//days//KO', 'CALSCALE:GREGORIAN', ...ev('d', t, dayName(kind), (last ? last.x + '\n' : '') + '루미에서 할 일 보기: ' + url), ...L.flatMap(x => ev(x.n, x.t, `${label(kind)} ${x.n}일 앞: ${x.x}`, '루미에서 할 일 지우기: ' + url)), 'END:VCALENDAR', ''].map(fold).join('\r\n');
  }
  /* 말로 물으셨을 때: 날을 잡아 달라는 말인가. 몸에 손대는 날은 의사와 정할 일이라 받지 않는다 */
  function hear(q) {
    if (/수술|시술|출산|제왕|분만|검사|치료|항암/.test(q)) return null;
    if (!/택일|날\s*(?:을|좀|도)?\s*(?:잡|골라|받)|손\s*없는\s*날|(?:좋은|길한)\s*날(?!씨)|길일|며칠에|무슨\s*날|날짜\s*(?:를|좀)?\s*(?:잡|골라|추천|정)/.test(q)) return null;
    return /이사|입주/.test(q) ? '이사' : /계약|도장|잔금/.test(q) ? '계약' : /개업|오픈|가게|창업/.test(q) ? '개업' : /결혼|혼인|예식|상견례|약혼/.test(q) ? '결혼' : /고백|말\s*꺼|말하|부탁|협상|사과/.test(q) ? '말하기' : '시작';
  }
  /* 말 속의 식구 생일과 기간까지 읽는다: 「아내는 1988년 5월 14일생이야. 2027년 4월에」 */
  const ROLE = [[/아내|남편|배우자|신랑|신부|예비/, '배우자'], [/아이|아들|딸|첫째|둘째|막내/, '자녀'], [/엄마|어머니|장모|시어머니/, '어머니'], [/아빠|아버지|장인|시아버지/, '아버지'], [/동업/, '동업자'], [/여자\s*친구|남자\s*친구|여친|남친|상대/, '상대방']];
  function read(q, now = new Date()) {
    const kind = hear(q); if (!kind) return null; const D = /((?:19|20)\d\d)\s*[년.\-/]\s*(?:음력|양력)?\s*(\d{1,2})\s*[월.\-/]\s*(\d{1,2})\s*일?/g, people = [], used = {}; let m, last = 0;
    while ((m = D.exec(q))) {
      const b = { y: +m[1], m: +m[2], d: +m[3], h: null, i: null, cal: 'solar', leap: false, sex: null, city: '서울' }, pre = q.slice(last, m.index), post = q.slice(D.lastIndex, D.lastIndex + 8); last = D.lastIndex; if (b.y > now.getFullYear() || (b.y === now.getFullYear() && !/생|태어/.test(post))) continue;
      if (/음력/.test(pre.slice(-6) + m[0] + post.slice(0, 5))) b.cal = 'lunar'; if (!Saju.solarDate(b)) continue;
      const r = ROLE.map(([t, n]) => [pre.search(t), n]).filter(x => x[0] >= 0).sort((a, c) => c[0] - a[0])[0], n = r ? r[1] : used.나 ? '식구' : '나'; used[n] = (used[n] || 0) + 1; people.push({ name: used[n] > 1 ? `${n} ${used[n]}` : n, birth: b });
    }
    const rest = q.replace(D, ' '), t0 = today(now), yr = rest.match(/(20\d\d)\s*년/), Y = yr ? +yr[1] : /내년/.test(rest) ? now.getFullYear() + 1 : null, nowM = now.getMonth() + 1; let from = null, to = null;
    const S = rest.match(/봄|여름|가을|겨울/), R = rest.match(/(?<!\d)(1[0-2]|[1-9])\s*월?\s*(?:에서|부터|~|-|이나|과|와)\s*(1[0-2]|[1-9])\s*월/), O = rest.match(/(?<!\d)(1[0-2]|[1-9])\s*월/);
    const span = R ? [+R[1], +R[2]] : O ? [+O[1], +O[1]] : S ? { 봄: [3, 5], 여름: [6, 8], 가을: [9, 11], 겨울: [12, 14] }[S[0]] : null;
    if (span) { if (span[1] < span[0]) span[1] += 12; const y = Y || (span[1] < nowM ? now.getFullYear() + 1 : now.getFullYear()); from = stamp(y, span[0], 1); to = Date.UTC(y, span[1], 0); }
    else if (/다음\s*달/.test(rest)) { from = Date.UTC(now.getFullYear(), nowM, 1); to = Date.UTC(now.getFullYear(), nowM + 1, 0); }
    else if (Y && Y > now.getFullYear()) { from = stamp(Y, 1, 1); to = stamp(Y, 12, 31); }
    if (from != null) { from = Math.max(from, t0 + DAY); if (to < from) from = to = null; }
    return { kind, people, from, to, week: /주말|토요일|일요일/.test(rest) ? 'end' : /평일/.test(rest) ? 'work' : '', son: /손\s*없는\s*날/.test(rest) && kind === '이사' };
  }
  const dayName = k => ({ 이사: '이삿날', 계약: '계약하는 날', 개업: '여는 날', 결혼: '결혼하는 날', 말하기: '말 꺼내는 날', 시작: '시작하는 날' }[k]);
  return { read, dayName, KIND, KEYS, label, find, why, day, check, link, open, todo, ics, hear, today, say, left, key, unkey, ymd };
});
