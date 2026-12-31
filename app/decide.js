/* 사판과, 이판사판을 섞는 법. AI 없이도 도는 순수한 셈이다. */
(function (root, make) {
  if (typeof module !== 'undefined' && module.exports) module.exports = make(require('./saju.js')); else root.Decide = make(root.Saju);
})(typeof self !== 'undefined' ? self : this, function (Saju) {
  'use strict';
  const blank = () => ({ q: '', kind: 'decide', topic: '', restate: '', birth: null, options: ['한다', '안 한다'], go: 0, crit: [], stake: null, door: null, use: null, veto: [], cells: [], when: true, noip: '', school: null, facts: [], asked: [], say: [], move: 'open', now: false, at: null });
  const last = w => (w.charCodeAt(w.length - 1) - 44032) % 28, josa = (w, a, b) => { const c = last(w); return w + (c > 0 && !(b === '로' && c === 8) ? a : b); };
  const TOPIC = [
    [/회사|이직|직장|퇴사|사표|취업|입사|부서/, 'job', ['배움', '돈', '안정', '마음']],
    [/창업|가게|개업|사업|장사|동업|매장/, 'biz', ['손님이 있나', '돈', '버틸 힘', '마음']],
    [/이사|전세|월세|집을|집 |아파트|동네|에\s*살까/, 'home', ['생활', '돈', '안정', '마음']],
    [/인연|배우자|결혼|헤어|사귀|고백|연애|이혼|남친|여친|남자친구|여자친구|소개팅|재회/, 'love', ['믿음', '생활', '앞날', '마음']],
    [/공부|시험|대학|유학|자격증|학원|전공|편입/, 'study', ['배움', '돈', '시간', '마음']],
    [/주식|주가|종목|ETF|삼성전자|하이닉스|테슬라|엔비디아|코인|비트코인|투자|펀드|매수|매도|대출/, 'invest', ['잃어도 되나', '돈 쓸 날', '아는 정도', '마음']],
    [/살까|사야|사도|구매|바꿀까|구독|노트북|컴퓨터|카메라|자동차|차를|폰/, 'buy', ['쓸 일', '돈', '대신할 것', '마음']]
  ];
  const CRISIS = /죽고\s*싶|자살|자해|죽어\s*버리|살기\s*싫|사라지고\s*싶|목숨을\s*끊/, MED = /수술|항암|(^|[^계예공절요조집])약(을)?\s*끊|복용|진단|치료|암\s*(이|에)|증상|낙태|임신\s*중/, LAW = /고소|소송|합의금|이혼\s*소송|형사/;
  /* 물음의 동사로 답하기: 살까 -> 사세요 / 사지 마세요 */
  function verb(q) {
    if (/(도|면|야)\s*(될|되|괜찮)/.test(q)) return null;
    const m = q.replace(/\s*말까.*/, '').match(/([가-힣]*)([가-힣])까(?![가-힣])/); if (!m) return null;
    const c = m[2].charCodeAt(0) - 44032; if (c % 28 !== 8) return null;
    if (m[2] === '을' && m[1]) return { yes: m[1] + '으세요', no: m[1] + '지 마세요' };
    const bare = m[1] + String.fromCharCode(44032 + c - 8), keep = /[팔열만들놀걸풀]$/.test(m[2]) || /에\s*살까/.test(q);
    return { yes: bare + '세요', no: (keep ? m[1] + m[2] : bare) + '지 마세요' };
  }
  const topicOf = q => (TOPIC.find(t => t[0].test(q)) || [0, 'general', ['쓸모', '돈', '안정', '마음']]);

  /* AI가 없을 때 물음을 가른다 */
  /* 지금 아니면 없어지는 기회. 이때는 때를 기다리라고 하지 않는다 */
  const NOW = /이미\s*(갈\s*데|합격|붙|정해|오퍼|제안)|합격했|오퍼(를|가)?\s*(받|왔|있)|마감|(오늘|내일|이번\s*주|다음\s*주|이달|이번\s*달|월말|\d+일)\s*까지/;
  function understand(q, st = blank()) {
    const s = { ...st, q, asked: [] }, t = q.replace(/\s+/g, ' ').trim();
    const guess = !/(가지고|갖고|두고|들고)\s*있을까/.test(t) && /(있을|없을|생길|들어올|오를|풀릴|좋아질|붙을|합격할|될)까/.test(t) && !/말까|어떻게|도\s*(될|괜찮)|(면|야)\s*될/.test(t);      // 「인연이 있을까」는 할까 말까가 아니라 때를 묻는 말이다
    const [, topic, names] = topicOf(t); s.topic = topic;
    s.kind = CRISIS.test(t) ? 'crisis' : MED.test(t) ? 'danger' : 'decide';
    if (s.kind === 'decide') {
      if (/조심/.test(t) && /올해|내년|운/.test(t) && !/말까/.test(t)) s.kind = 'reading'; else if (/언제|몇\s*년|어느\s*해|시기/.test(t) && !/까\s*말까/.test(t)) s.kind = 'when';
      else if (!/(까|말지|할지|나을|나아|낫|vs|VS|아니면|고민|해야|하나)/.test(t)) s.kind = 'reading';
      else if (guess) s.kind = 'reading';
      else if (/어때|어떨까|어떻게\s*될까|운세|팔자|사주/.test(t) && !/까\s*말까/.test(t)) s.kind = 'reading';
    }
    const m = t.match(/(.+?까)\s*[,?]?\s*(?:아니면\s*)?(.+?까)/);
    s.options = ['한다', '안 한다']; s.go = 0;
    const vs = t.match(/([^\s,?]+)(?:\s*(?:vs|VS)\s*|\s+대\s+)([^\s,?]+)/) || t.match(/([^\s,?]+?)(?:이|가)?\s*(?:나아|나을까|좋을까|낫나)[^가-힣]*(?:아니면\s*)?([^\s,?]+?)(?:이|가)\s*(?:나아|나을까|좋을까|낫나)/);
    if (vs) { s.options = [vs[1], vs[2]]; s.go = null; }
    else if (m && !/말까/.test(m[2])) { const f = x => x.replace(/^(올해|내년에?|지금|이번에?)\s*/, '').trim().replace(/까$/, '까'); const a = f(m[1]).slice(-24), b = f(m[2]).slice(-24); if (a !== b) { s.options = [`「${a}」`, `「${b}」`]; s.go = null; } }
    s.crit = names.map((n, i) => ({ name: n, w: [35, 25, 25, 15][i], s: s.options.map(() => 50), src: 'none' }));
    s.noip = topic === 'invest' ? '돈을 넣고 빼는 일은 사주로 정하지 않습니다.' : LAW.test(t) ? '법으로 다툴 일은 사주로 정하지 않습니다.' : '';
    s.move = /그만둬도|접어도|팔아도|쉬어도|헤어져도/.test(t) || /(접|그만두|그만둘|쉬|쉴|정리하|정리할|팔|헤어지|헤어질|끊|줄이|줄일|닫|멈추|멈출|물러나|물러날)(을)?까/.test(t) && !/옮길까/.test(t) ? 'close' : 'open';
    if (s.kind === 'reading' && !guess && !/운|때|사주|팔자|올해|내년|20\d\d|나는|내가|저는|제가|성격|어떤\s*사람/.test(t)) { s.kind = 'decide'; s.options = []; s.go = null; s.crit = []; }
    s.when = !/오늘|내일|점심|저녁|메뉴|이번\s*주/.test(t);
    if (s.kind === 'decide' && s.go === 0 && /뭐|무엇|무얼|어디|누구|어느|어떤\s/.test(t) && !/말까/.test(t)) { s.options = []; s.go = null; s.crit = s.crit.map(c => ({ ...c, s: [] })); }
    s.stake = null; s.door = null; s.use = null; s.veto = []; s.facts = []; s.restate = ''; s.say = []; s.now = NOW.test(t); s.at = Date.now();
    /* 물음에 함께 적은 흔한 까닭은 AI가 없어도 점수에 넣는다 */
    if (s.kind === 'decide' && s.go === 0 && s.options.length === 2 && s.move === 'open') {
      const set = (n, v, as) => { const c = s.crit.find(x => x.name === n); if (c) Object.assign(c, { s: v, src: 'said', name: as || n }); };
      if (topic === 'job' && /(연봉|월급|급여)[은는이가도]?\s*(더\s*)?(오르|오른|올라|올려|높)/.test(t)) set('돈', [80, 40]);
      if (topic === 'job' && /먼\s*(회사|곳|데)|출퇴근[이은]?\s*(먼|멀|길)|야근[이은]?\s*(많|잦)/.test(t)) set('마음', [25, 65], '몸과 시간');
      if (topic === 'buy' && /\d+\s*년\s*(됐|되었|된|넘|탔|썼|째)|낡|고장/.test(t)) set('쓸 일', [80, 35]);
    }
    return s;
  }

  /* 사판: 무게를 매긴 점수. 절대 안 되는 조건에 걸린 쪽은 뺀다 */
  function weigh(st) {
    const tot = st.crit.reduce((a, c) => a + c.w, 0) || 1;
    const rows = st.options.map((name, k) => { const v = (st.veto || []).find(x => x.option === k); return { k, name, score: st.crit.reduce((a, c) => a + c.w * (c.s[k] ?? 50), 0) / tot, out: v ? v.why : '' }; });
    const live = rows.filter(r => !r.out).sort((a, b) => b.score - a.score), best = live[0] || null, second = live[1];
    const gap = best ? (second ? best.score - second.score : 100) : 0;
    return { rows, best, gap, tie: !!best && gap < 3, known: st.crit.filter(c => c.src !== 'none').length };
  }
  /* 실제 쓰임으로 본 값: 한 번 쓰는 데 얼마인가, 빌리는 것보다 몇 번째부터 싼가 */
  function useCost(u) {
    if (!u || !(u.price > 0) || !(u.perMonth > 0)) return null;
    const months = u.months > 0 ? u.months : 24, n = u.perMonth * months, each = u.price / n;
    return { months, n, each, even: u.alt > 0 ? Math.ceil(u.price / u.alt) : null, wins: u.alt > 0 ? each < u.alt : null };
  }

  /* 이판사판: 두 판을 따로 보고 합친다. 판돈이 작고 되돌릴 수 있으면 이판의 몫이 크고,
     판돈이 크고 못 되돌리면 사판이 정하고 이판은 참고만 한다. */
  function share(st) {
    const a = st.stake == null ? 1 : st.stake, b = st.door == null ? 1 : st.door;
    return a === 0 && b === 0 ? 50 : a === 2 && b === 2 ? 0 : a + b >= 3 ? 10 : 30;
  }
  function judge(st, opt = {}) {
    const from = opt.from || startYear(), W = weigh(st), money = useCost(st.use);
    const dark = st.kind === 'danger' || st.kind === 'crisis', c = st.birth && !dark ? Saju.chart(st.birth, opt.basis) : null, see = !!c, mom = dark ? null : moment(st, from);   // 이판은 병과 위기 말고는 언제나 본다. 다만 돈과 법의 결론에는 섞지 않는다
    const school = see ? st.school || Saju.pickSchool(c) : null, all = see ? Saju.years(c, school, from, 12) : [], ys = all.slice(0, 5);
    const up = all.find(y => y.up) || null, now = ys[0] || null, ip = share(st), out = { W, money, chart: c, school, years: ys, up, ip, from, act: '', year: null, same: null, moment: see ? null : mom, day: mom ? mom.c.D.k : '', lean: null };
    if (st.kind === 'danger' || st.kind === 'crisis') { out.act = st.kind; return out; }
    const small = (st.stake == null || st.stake < 2) && st.door === 0, heavy = ip === 0;
    if (st.kind === 'reading' || st.kind === 'when') {
      if (!ys.length) { const fit = st.kind === 'when' ? mom.years.find(y => leanOf(y.e, st.move) === 1) : mom.years[0]; out.act = st.kind === 'when' ? 'year' : 'era'; out.year = fit ? fit.y : from; return out; }
      const near = up && up.y < from + 5 ? up : ys.find(y => y.half) || null;
      const sg = st.kind === 'reading' ? star(st, out) : null;
      out.act = near && near.up ? 'year' : near ? 'least' : 'far'; out.year = sg && sg.y ? sg.y : near ? near.y : up ? up.y : null; return out;
    }
    const dayUp = c && !st.when ? Saju.goodElements(c, school).includes(Saju.BE[mom.c.D.b]) : null; out.lean = now ? ((dayUp == null ? now.up : dayUp) !== (st.move === 'close') ? 1 : -1) : leanOf(st.when ? mom.years[0].e : Saju.SE[mom.c.D.s], st.move);     // 이판의 말: 1 지금이 맞는 때, 0 다질 때, -1 아직
    if (!st.options.length) { out.act = 'opts'; return out; }
    if (!W.best) { out.act = 'veto'; return out; }
    const close = st.move === 'close';                                        // 거두는 일은 내리막이 맞는 때다
        const sap = st.go == null ? null : W.tie ? 0 : W.best.k === st.go ? 1 : -1;
    /* 태어난 날을 모르면 물은 때의 기운으로 본다. 누구에게나 같은 말이라, 작고 되돌릴 수 있는 일이 팽팽할 때만 답을 가른다 */
    const blade = st.go != null && !bound(st) && (now ? st.when : sap === 0 && small && !whole(st) && out.lean !== 0), ipd = blade ? out.lean : null;
    out.sap = sap; out.ipd = ipd; out.same = sap && ipd ? sap === ipd : null;
    const turn = close ? ys.find(y => !y.up) : up, later = turn && turn.y > from && turn.y <= from + 3 ? turn.y : null, blank = !W.known && st.door == null && st.stake == null;
    if (st.go == null) { out.act = W.tie ? (heavy ? 'even-heavy' : 'even') : 'pick'; out.year = null; }
    else if (sap === 1) {
      if (heavy) out.act = W.gap < 10 ? 'no' : 'go-check';
      else if (ipd !== -1) out.act = 'go';
      else if (small) { out.act = 'go-small'; out.year = later; }
      /* 몫만큼 맞댄다: 셈이 앞선 만큼 × 사판의 몫 이 이판의 몫보다 크면 때가 덜 맞아도 셈을 따른다 */
      else if (Math.min(1, W.gap / 50) * (100 - ip) > ip || st.now) out.act = 'go-slow';
      else { out.act = later ? 'wait' : 'go-check'; out.year = later; }
    } else if (sap === -1) { out.act = ipd === 1 && small ? 'no-try' : 'no'; }
    else if (whole(st) && st.stake !== 0) out.act = W.known ? 'even-heavy' : 'hold';   // 셈이 팽팽한데 때만 보고 그만두라, 헤어지라 하지 않는다
    else if (ipd === 1) out.act = heavy ? 'no' : small ? 'go' : 'go-small';
    else if (ipd === -1) { out.act = later ? 'wait' : blank ? 'hold' : small ? 'go-small' : 'no'; out.year = later; }
    else out.act = small ? 'go-small' : 'hold';
    if (st.topic === 'invest' && /^go/.test(out.act)) out.act = st.stake === 0 ? 'bet-small' : 'no';
    if (out.act === 'go' && ipd) out.year = now ? now.y : mom.years[0].y;
    return out;
  }
  /* 물은 때의 이판. 태어난 날을 모를 때 쓴다: 나서 자라고 여물고 거두고 갈무리하는 다섯 걸음(생장화수장) */
  const bound = st => !!st.noip || st.topic === 'invest';
  const leanOf = (e, move) => (e === 2 ? 0 : (e < 2) === (move !== 'close') ? 1 : -1);
  function moment(st, from) {
    const d = new Date(st.at || Date.now()), c = Saju.chart({ y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), h: d.getHours(), i: d.getMinutes(), cal: 'solar', city: '서울' });
    const years = Array.from({ length: 5 }, (_, k) => { const g = Saju.chart({ y: from + k, m: 6, d: 15, h: null, i: null, cal: 'solar' }).Y; return { y: from + k, g, e: Saju.SE[g.s] }; });
    return { c, years, day: Saju.SE[c.D.s] };
  }
  const startYear = (d = new Date()) => d.getFullYear() + (d.getMonth() >= 10 ? 1 : 0);

  /* 반만 할 수 없는 일(그만두기, 이직, 헤어지기). 「작게 해 보세요」가 말이 안 된다 */
  const whole = st => st.topic === 'job' || st.move === 'close';

  /* ---- 이판의 답: 어떤 물음이든, 태어난 날이 있든 없든 낸다 ---- */
  const STEP = ['움트고 뻗는', '드러나고 빨라지는', '다지고 지키는', '거두고 매듭짓는', '갈무리하고 살피는'];
  const THEME = {
    love: ['인연', ['새 사람이 들어오기 쉬운 해입니다. 모임 하나를 새로 여세요', '마음이 빨리 드러나는 해입니다. 먼저 말을 거시고, 정하는 것은 천천히 하세요', '곁에 있는 사람과 깊어지는 해입니다. 멀리서 찾기보다 아는 사람을 다시 보세요', '이어질 인연과 끝날 인연이 갈리는 해입니다. 미뤄 둔 말을 매듭지으세요', '조용히 알아 가는 해입니다. 서두르지 말고 오래 보세요']],
    money: ['돈', ['새 벌이의 씨를 심는 해입니다. 큰돈은 아직 아닙니다', '들어오는 것도 나가는 것도 빨라지는 해입니다. 들어올 때 떼어 두세요', '크게 불리기보다 지키는 해입니다. 새는 돈부터 막으세요', '뿌린 것을 거두는 해입니다. 받을 돈을 챙기고 벌인 일을 줄이세요', '모아 두는 해입니다. 쓰기보다 다음을 살피세요']],
    job: ['일', ['새 자리를 알아보고 배우기 좋은 해입니다', '이름이 드러나는 해입니다. 해 온 일을 남에게 보이세요', '자리를 넓히기보다 굳히는 해입니다', '맡은 일을 끝맺고 값을 받는 해입니다', '배우고 준비하는 해입니다. 다음 자리를 살피세요']],
    all: ['때', ['새로 시작하는 일에 바람이 붑니다', '일이 겉으로 드러나고 빨라집니다. 급히 벌이는 것만 조심하세요', '새로 벌이기보다 하던 일을 단단히 하는 해입니다', '벌인 일을 정리하고 거두는 해입니다', '힘을 모으고 다음을 살피는 해입니다']]
  };
  const themeOf = q => (/인연|배우자|결혼|연애|애인|남친|여친|짝|재회|고백|헤어/.test(q) ? 'love' : /재물|금전|돈|매출|주식|투자|코인|대출/.test(q) ? 'money' : /취업|승진|직장|이직|회사|합격|시험|공부|일자리/.test(q) ? 'job' : 'all');
  /* 물은 일의 별이 드는 해: 돈은 재성, 일은 관성, 인연은 남자 재성, 여자 관성(모르면 둘 다) */
  function star(st, r) {
    const t = themeOf(st.q), want = { money: [2], job: [3], love: st.birth && st.birth.sex === '남' ? [2] : st.birth && st.birth.sex === '여' ? [3] : [2, 3] }[t]; if (!want || !r.chart) return null;
    const me = Saju.SE[r.chart.D.s], hit = e => want.includes((e - me + 5) % 5), y = r.years.find(x => hit(Saju.SE[x.g.s]) || hit(Saju.BE[x.g.b])); return { t, y: y ? y.y : null };
  }
  const NEW = ['더 새로운', '더 익숙한', '힘이 덜 드는'], side = r => NEW[r.lean === 1 ? 0 : r.lean === 0 ? 1 : 2];
  function ipanLine(st, r) {
    if (st.kind === 'danger' || st.kind === 'crisis') return '';
    const f = r.years[0], M = r.moment, t = themeOf(st.q), sp = star(st, r), at = y => relYear(y);
    if (st.kind === 'reading' || st.kind === 'when') {
      if (M) { const y = M.years.find(x => x.y === r.year) || M.years[0]; return st.kind === 'when' ? `${at(y.y)}이 ${st.move === 'close' ? '거두고 정리하기' : '벌이고 움직이기'} 좋은 해입니다.` : `${at(y.y)}은 ${THEME[t][1][y.e]}.`; }
      return `${at(f.y)}은 ${f.up ? '오르막' : '내리막'}입니다.${sp && sp.y && st.kind === 'reading' ? ` ${THEME[t][0]}의 기운은 ${sp.y === f.y ? '바로 그해' : `${sp.y}년`}에 먼저 듭니다.` : !f.up && r.up ? ` 먼저 오는 오르막은 ${r.up.y}년입니다.` : ''}`;
    }
    const close = st.move === 'close', span = st.when ? at(r.from) : '오늘', unit = st.when ? '해' : '날';
    if (st.topic === 'invest' || st.noip) { const how = f ? `손님께 ${(r.lean === 1) !== close && r.lean !== 0 ? '오르막' : '내리막'}` : `${STEP[st.when ? M.years[0].e : M.day]} 때`; return `${span}은 ${how}입니다. ${st.topic === 'invest' ? '사고파는 것은 이 말로 정하지 마세요.' : '다투는 일은 이 말로 정하지 마세요.'}`; }
    const turn = !st.when ? null : r.years.length ? (close ? r.years.find(y => !y.up) : r.up) : M.years.find(y => leanOf(y.e, st.move) === 1), later = r.lean !== 1 && turn && turn.y > r.from ? ` 맞는 때는 ${turn.y}년입니다.` : '';
    if (st.go == null) return `${span}은 ${r.lean === 1 ? '벌이는' : r.lean === 0 ? '다지는' : '움츠리는'} ${unit}이라 ${side(r)} 쪽이 맞습니다.`.replace('해이라', '해라');
    return r.lean === 1 ? `${span}이 맞는 때입니다. ${close ? '거두고 정리하기' : '새로 벌이기'} 좋은 ${unit}입니다.` : r.lean === 0 ? `서두를 때가 아닙니다. ${span}은 하던 것을 다지기 좋은 ${unit}입니다.${later}` : `아직 때가 아닙니다. ${span}은 ${close ? '정리하기보다 키우기' : '벌이기보다 거두고 살피기'} 좋은 ${unit}입니다.${later}`;
  }
  function momentText(st, r) {
    const M = r.moment, y = M.years[0], t = themeOf(st.q), next = M.years.find(x => x.y > y.y && leanOf(x.e, st.move) === 1 && leanOf(y.e, st.move) !== 1), o = [];
    o.push(`태어난 날을 모르니 물으신 때로 봅니다. ${M.c.Y.k}년 ${M.c.M.k}월 ${M.c.D.k}일에 물으셨습니다. 같은 때에 물은 분께는 같은 말입니다.`);
    o.push(`${y.y}년 ${y.g.k}년은 ${Saju.EL[y.e]}의 해이고, ${STEP[y.e]} 때입니다.${st.kind === 'reading' || st.noip || st.topic === 'invest' ? '' : ` ${THEME[t][1][y.e]}.`}`);
    if (st.kind !== 'decide') o.push('이어지는 해는 ' + M.years.slice(1, 4).map(x => `${x.y}년 ${x.g.k}년이 ${STEP[x.e]} 해`).join(', ') + '입니다.');
    o.push(`물으신 날은 ${Saju.EL[M.day]}의 날이라 ${['첫걸음을 떼기', '남에게 말하고 보이기', '정한 것을 지키기', '미룬 일을 끝내기', '더 알아보고 듣기'][M.day]} 좋습니다.`);
    if (next && st.kind === 'decide' && st.when) o.push(`${st.move === 'close' ? '거두는' : '벌이는'} 일에는 ${next.y}년 ${next.g.k}년이 더 맞습니다.`);
    if (/올해/.test(st.q) && r.from > new Date(st.at || Date.now()).getFullYear()) o.push('올해는 며칠 남지 않아 내년부터 보았습니다.');
    return o;
  }
  /* 한 줄 답 */
  function headline(st, r) {
    const v = verb(st.q) || { yes: '하세요', no: '하지 마세요' }, own = st.go != null && !!verb(st.q) && (st.options[st.go] === '한다' || st.options.length === 2 && /^안\s|않|^말/.test(st.options[1 - st.go])), at = r.year ? relYear(r.year) + '에' : '';
    const alt = r.W.rows.filter(x => x.k !== st.go && !x.out).sort((a, b) => b.score - a.score)[0], oi = alt ? alt.k : -1, other = alt ? alt.name : '지금 자리', A = st.go != null ? st.options[st.go] : '';
    const say = i => (st.say && st.say[i]) || '', best = r.W.best, yes = (st.go != null && say(st.go)) || (own ? v.yes : `「${A}」 쪽입니다`), no = own ? v.no : say(oi) || `「${other}」 쪽입니다`, said = /세요$/.test(yes);
    if (st.kind === 'reading' && r.chart) { const g = star(st, r); if (g && g.y) return `${THEME[g.t][0]}의 기운은 ${relYear(g.y)}에 먼저 듭니다.`; }
    switch (r.act) {
      case 'danger': return '이 일은 의사에게 먼저 물으세요.';
      case 'crisis': return '지금 많이 힘드시군요. 혼자 계시지 마세요.';
      case 'go': return r.ipd ? `${yes}. 때도 맞습니다.` : `${yes}.`;
      case 'go-check': return r.ip ? `${yes}. 다만 좋은 때는 아직이니 확인부터 끝내세요.` : `${yes}. 다만 되돌리기 어려우니 확인부터 끝내세요.`;
      case 'go-small': if (whole(st)) return st.topic === 'job' ? `아직 정하지 말고 갈 자리와 돈부터 알아보세요.${at ? ` 크게 움직일 때는 ${relYear(r.year)}입니다.` : ''}` : st.topic === 'love' ? '당장 정하지 말고 한 달만 떨어져 생각해 보세요.' : '한꺼번에 접지 말고 한 달만 줄여 보세요.';
        return at ? `작게 먼저 해 보세요. 크게 정하는 것은 ${relYear(r.year)}입니다.` : st.topic === 'love' ? '당장 정하지 말고 한 달만 시험해 보세요.' : st.door === 0 ? '작게 먼저 해 보세요. 아니면 물리면 됩니다.' : '작게 먼저 해 보세요.';
      case 'go-slow': return `${yes}. 다만 ${st.move === 'close' ? '때는 오르막이니 다음 자리를 보고 천천히 하세요' : '때는 내리막이니 크기는 키우지 마세요'}.`;
      case 'wait': return said ? `지금은 말고 ${at} ${yes}.` : `「${A}」 쪽입니다. 다만 ${relYear(r.year)}까지 기다리세요.`;
      case 'no': return `${no}.`;
      case 'no-try': return whole(st) ? `${no}.` : '크게는 하지 마세요. 작게 한 번만 해 보세요.';
      case 'bet-small': return '잃어도 되는 만큼만 하세요. 종목은 제가 고르지 않습니다.';
      case 'hold': return LAW.test(st.q) ? '기한부터 확인하세요. 정하는 것은 그다음입니다.' : /쉴까/.test(st.q) ? '하루만 먼저 쉬어 보세요.' : `${st.when ? '아직은' : '오늘은'} ${no}.`;
      case 'era': return ipanLine(st, r).split('. ')[0].replace(/\.?$/, '.');
      case 'opts': return `${side(r)} 쪽으로 하세요. 고를 것을 적으시면 하나를 집어 드립니다.`;
      case 'pick': return say(best.k) ? say(best.k) + '.' : `「${best.name}」 쪽입니다.`.replace(/「「|」」/g, x => x[0]);
      case 'even': return `거의 같습니다. ${say(best.k) || `「${best.name}」부터 해 보세요`.replace(/「「|」」/g, x => x[0])}.`;
      case 'even-heavy': return '아직 정하지 마세요. 셈이 거의 같습니다.';
      case 'veto': return '둘 다 하지 마세요. 꼭 지킬 조건에 걸렸습니다.';
      case 'year': return st.kind === 'when' ? `${relYear(r.year)}입니다.` : `${relYear(r.year)}부터 오르막입니다.`;
      case 'least': return st.kind === 'when' ? `가까운 다섯 해에서는 ${relYear(r.year)}입니다.` : '큰 오르막은 아직입니다. 힘을 모을 때입니다.';
      case 'far': return st.kind === 'when' ? `서두르지 마세요. 오르막은 ${relYear(r.year)}입니다.` : '큰 오르막은 아직입니다. 힘을 모을 때입니다.';
      default: return '무엇을 정하실지 한 번 더 알려 주세요.';
    }
  }
  function relYear(y, now = new Date().getFullYear()) { return y === now ? `올해(${y}년)` : y === now + 1 ? `내년(${y}년)` : `${y}년`; }

  /* 답을 가장 크게 바꿀 물음을 하나만 고른다 */
  function nextAsk(st, r) {
    const asked = new Set(st.asked), A = st.go != null ? st.options[st.go] : st.options[0], B = st.options.find((_, i) => i !== (st.go ?? 0));
    if (st.kind === 'crisis' || st.kind === 'danger') return null;
    if (st.kind !== 'decide') return null;
    if (!st.options.length) return { id: 'opts', q: '무엇과 무엇 가운데 고르십니까?', why: '쉼표로 나눠 두세 가지를 적어 주세요.', input: true };
    if (st.stake == null && !asked.has('stake')) return { id: 'stake', q: '일이 틀어지면 얼마나 아픕니까?', why: '판돈이 크면 셈이 정하고, 작으면 때와 마음을 더 봅니다.', choices: ['금방 잊습니다', '몇 달은 아픕니다', '몇 해는 갑니다'] };
    if (st.door == null && !asked.has('door')) return { id: 'door', q: '해 보고 아니면 되돌릴 수 있습니까?', why: '되돌릴 수 있는 문이면 오래 셈할 까닭이 없습니다.', choices: ['쉽게 됩니다', '손해를 보고 됩니다', '못 되돌립니다'] };
    const c = st.crit.map((x, i) => ({ ...x, i })).filter(x => x.src === 'none' && !asked.has('c' + x.i)).sort((a, b) => b.w - a.w)[0];
    if (c) return { id: 'c' + c.i, q: `「${c.name}」만 보면 어느 쪽입니까?`, why: '느끼신 대로 고르시면 점수로 바꿉니다.', choices: [A, '비슷합니다', B] };
    const weak = sturdy(st, r), wi = weak ? weak.weak.find(i => !asked.has('c' + i)) : null;
    if (wi != null) return { id: 'c' + wi, q: `「${st.crit[wi].name}」만 보면 어느 쪽입니까?`, why: '이것은 루미의 짐작이고, 반대라면 답이 뒤집힙니다.', choices: [A, '비슷합니다', B] };
    const f = flip(st); if (f && !asked.has('flip')) { const n = st.crit[f.i].name; return { id: 'flip', f, q: `「${josa(n, '이', '가')}」 지금보다 ${f.w > st.crit[f.i].w ? '더' : '덜'} 중요합니까?`.replace(/「(.+?)(이|가)」/, '「$1」$2'), why: `이 기준이 ${f.w > st.crit[f.i].w ? '무거워지면' : '가벼워지면'} 답이 달라집니다.`, choices: ['네, 그렇습니다', '아니요, 이대로입니다'] }; }
    return null;
  }
  function answerAsk(st, ask, k) {
    const n = JSON.parse(JSON.stringify(st)); n.asked = [...n.asked, ask.id];
    if (ask.id === 'stake') n.stake = k; else if (ask.id === 'door') n.door = k;
    else if (ask.id === 'flip') { if (k === 0) n.crit[ask.f.i].w = ask.f.w; }
    else if (ask.id[0] === 'c') { const c = n.crit[+ask.id.slice(1)], g = n.go ?? 0; c.src = 'said'; c.s = c.s.map((_, i) => (k === 1 ? 60 : (i === g) === (k === 0) ? 80 : 40)); }
    return n;
  }
  /* 답이 뒤집히는 가장 가까운 무게 */
  function flip(st) {
    const base = judge(st), key = r => r.act + (r.W.best ? r.W.best.k : ''); let best = null;
    st.crit.forEach((c, i) => { for (let w = 0; w <= 100; w += 5) { const n = { ...st, crit: st.crit.map((x, j) => (j === i ? { ...x, w } : x)) }; if (!n.crit.some(x => x.w)) continue; if (key(judge(n)) !== key(base)) { const d = Math.abs(w - c.w); if (d <= 25 && (!best || d < best.d)) best = { i, w, d }; } } });
    return best;
  }

  /* 「그게 아니라」 말에서 생일, 무게, 판돈, 문을 바로 알아듣는다 */
  /* 사람이 치는 대로 날짜와 시각을 읽는다: 19580304, 580304, 1958.3.4, 58년 3월 4일 / 1430, 5:20, 오후 3시 반 */
  function readDate(x) {
    const s = String(x || '').replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 65248)).trim();
    const m = s.match(/(?<!\d)(\d{4}|\d{2})\s*[년.\-/,\s]\s*(\d{1,2})\s*[월.\-/,\s]\s*(\d{1,2})(?!\d)/) || s.match(/(?<!\d)((?:18|19|20)\d\d)(\d\d)(\d\d)(?!\d)/) || s.match(/^(\d\d)(\d\d)(\d\d)(?!\d)/);
    if (!m) return null; let y = +m[1]; if (m[1].length === 2) y += y > new Date().getFullYear() % 100 ? 1900 : 2000;
    return { y, m: +m[2], d: +m[3] };
  }
  function readTime(x) {
    const s = String(x || '').trim(); if (!s || /모르|모름|몰라/.test(s)) return { h: null, i: null };
    const m = s.match(/^(오전|오후|새벽|아침|낮|저녁|밤)?\s*(\d{1,2})\s*(?:시\s*(?:(\d{1,2})\s*분?|(반))?|[:.]\s*(\d{1,2}))?$/) || (s.match(/^\d{3,4}$/) && [s, '', s.slice(0, -2), s.slice(-2)]); if (!m) return null;
    let h = +m[2]; const i = m[4] ? 30 : +(m[3] || m[5] || 0), a = m[1] || '';
    if ((/오후|저녁/.test(a) || (a === '낮' && h < 6) || (a === '밤' && h >= 6)) && h < 12) h += 12; if (/오전|새벽|밤/.test(a) && h === 12) h = 0;
    return h < 24 && i < 60 ? { h, i } : null;
  }
  function hear(txt, st) {
    const n = JSON.parse(JSON.stringify(st)), did = []; let s = txt.replace(/\s+/g, ' ').replace(/(\d{2,4}\s*년)\s*(음력|양력)\s*(?=\d)/, '$2 $1 '), m;   // 「1979년 음력 1월 25일」도 읽는다
    const cut = s.lastIndexOf('아니라'); if (cut >= 0 && s.slice(cut + 3).trim()) s = s.slice(cut + 3);
    const born = /생일|태어|출생|년생|시각|음력|양력|생이|시에\s*났/.test(s) || /\d{4}\s*[년.\-/]\s*\d{1,2}\s*[월.\-/]\s*\d{1,2}/.test(s), b = n.birth ? { ...n.birth } : { cal: 'solar', leap: false, h: null, i: null, sex: null, city: '서울' }; let hit = false;
    if ((m = s.match(/((?:1[89]|20)\d\d)\s*[년.\-/]\s*(\d{1,2})\s*[월.\-/]\s*(\d{1,2})\s*일?/))) { Object.assign(b, { y: +m[1], m: +m[2], d: +m[3] }); hit = true; did.push('생일'); s = s.replace(m[0], ' '); }
    else if (born && (m = s.match(/(?<!\d)(\d{2})\s*년\s*\d{1,2}\s*월\s*\d{1,2}\s*일?/)) || (m = s.match(/(?<!\d)(?:19|20)\d{6}(?!\d)/))) { const v = readDate(m[0]); if (v && v.m <= 12 && v.d <= 31) { Object.assign(b, v); hit = true; did.push('생일'); s = s.replace(m[0], ' '); } }
    if (b.y) {
      if (/음력/.test(s) && b.cal !== 'lunar') { b.cal = 'lunar'; hit = true; did.push('음력'); } else if (/양력/.test(s) && b.cal !== 'solar') { b.cal = 'solar'; b.leap = false; hit = true; did.push('양력'); }
      if (/윤달/.test(s) && b.cal === 'lunar') { b.leap = !/윤달(이|은)?\s*아니/.test(txt); hit = true; did.push('윤달'); }
      if (/시각?[은는이가을를도]?\s*(잘\s*)?(모르|몰라|모름)|시간[은는이가을를도]?\s*(잘\s*)?(모르|몰라|모름)/.test(s)) { b.h = b.i = null; hit = true; did.push('태어난 시각'); }
      else if ((born || /^(그게\s*)?\s*(오전|오후|새벽|아침|낮|저녁|밤)?\s*\d{1,2}\s*(시|:)/.test(s.trim())) && (m = s.match(/(오전|오후|새벽|아침|낮|저녁|밤)?\s*(\d{1,2})\s*(?:시(?!간)\s*(?:(\d{1,2})\s*분|(반))?|:(\d{2}))/))) {
        let h = +m[2]; const i = m[4] ? 30 : +(m[3] || m[5] || 0), a = m[1] || '';
        if ((/오후|저녁/.test(a) || (a === '낮' && h < 6) || (a === '밤' && h >= 6)) && h < 12) h += 12;
        if (/오전|새벽|밤/.test(a) && h === 12) h = 0;
        if (h < 24 && i < 60) { b.h = h; b.i = i; hit = true; did.push('태어난 시각'); } s = s.replace(m[0], ' ');
      }
      if ((m = s.match(/(남자|여자|남성|여성)(?:입니다|예요|이에요|야|이야|로|\s*사주|$)/))) { b.sex = m[1][0]; hit = true; did.push('성별'); }
    }
    if (hit) { if (Saju.solarDate(b)) n.birth = b; else return { n: st, did: [], bad: '그 날은 달력에 없습니다. 음력인지, 윤달인지 한 번 더 봐 주세요.' }; }
    const got = {}; const z = s.replace(new RegExp(`(${n.crit.map(c => esc(c.name)).join('|') || '없음'})보다`, 'g'), ' ');
    n.crit.forEach((c, i) => { const r = z.match(new RegExp(esc(c.name) + '[^\\d]{0,6}?(\\d{1,3})(?!\\d|\\s*(만|억|원|년|월|일|시|개|번))'));
      if (r && +r[1] <= 100) got[i] = [+r[1], 1];
      else if (new RegExp(esc(c.name) + '[은는이가도]?\\s*(별로|안\\s|덜|상관\\s*없)').test(z)) got[i] = [Math.max(0, c.w - 20)];
      else if (new RegExp(esc(c.name) + '[은는이가도]?\\s*(훨씬\\s*)?(더|제일|가장|중요)').test(z)) got[i] = [/제일|가장/.test(z) ? Math.max(...n.crit.map(x => x.w)) + 20 : c.w + 20]; });
    const ks = Object.keys(got); if (ks.length) { const nums = ks.filter(i => got[i][1]); if (nums.length > 1 && nums.reduce((a, i) => a + got[i][0], 0) === 100) n.crit.forEach(c => (c.w = 0)); ks.forEach(i => { n.crit[i].w = Math.min(100, got[i][0]); did.push(`「${n.crit[i].name}」의 무게`); }); if (!n.crit.some(c => c.w)) n.crit.forEach((c, i) => (c.w = st.crit[i].w)); }
    if (n.kind === 'decide') {
      if (NOW.test(s) && !n.now) { n.now = true; did.push('지금 있는 기회'); }
      if (/못\s*되돌|되돌릴\s*수\s*없|환불\s*(이\s*)?안/.test(s)) { n.door = 2; did.push('되돌릴 수 있나'); } else if (/되팔|중고로\s*(팔|넘)/.test(s)) { n.door = 1; did.push('되돌릴 수 있나'); } else if (/되돌릴\s*수\s*있|환불\s*(이\s*)?(돼|되|가능)|반품\s*(이\s*)?(돼|되|가능)|무르면/.test(s)) { n.door = 0; did.push('되돌릴 수 있나'); }
      if (/전\s*재산|아주\s*큰\s*돈|빚을\s*내|대출을?\s*받/.test(s)) { n.stake = 2; did.push('판돈'); } else if (/부담\s*없|없어도\s*되는\s*돈|푼돈|작은\s*돈/.test(s)) { n.stake = 0; did.push('판돈'); }
    }
    return { n, did };
  }
  const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  /* AI가 없을 때 풀어 쓰는 말 */
  const guessed = st => { const t = st.crit.reduce((a, c) => a + c.w, 0) || 1; return Math.round(st.crit.filter(c => c.src !== 'said').reduce((a, c) => a + c.w, 0) / t * 100); };
  /* 짐작한 기준을 하나씩 반대로 뒤집어 다시 셈한다. 답이 바뀌는 기준이 있으면 그 답은 아직 덜 단단하다 */
  function sturdy(st, r) {
    if (st.kind !== 'decide' || st.options.length < 2 || !r.W.best || !guessed(st) || !r.W.known) return null;
    const side = a => (/^go|^wait/.test(a) ? 'yes' : /^(no|hold|even-heavy)/.test(a) ? 'no' : a), base = side(r.act) + (st.go == null ? r.W.best.k : ''), weak = [];
    const all = JSON.parse(JSON.stringify(st)), turn = c => { const hi = Math.max(...c.s), lo = Math.min(...c.s); c.s = c.s.map(v => hi + lo - v); }, same = n => { const q = judge(n, { from: r.from }); return side(q.act) + (st.go == null && q.W.best ? q.W.best.k : '') === base; };
    st.crit.forEach((c, i) => { if (c.src === 'said') return; const n = JSON.parse(JSON.stringify(st)); turn(n.crit[i]); turn(all.crit[i]); if (!same(n)) weak.push(i); });
    return { weak, solid: !weak.length && same(all) };
  }
  function sureText(st, r) {
    const g = sturdy(st, r); if (!g) return '';
    if (g.solid) return `무게의 ${guessed(st)}%는 루미의 짐작이지만, 짐작이 모두 반대여도 답은 같습니다.`;
    if (g.weak.length) return `아직 덜 단단한 답입니다. 루미가 짐작한 「${st.crit[g.weak[0]].name}」이 반대라면 답이 뒤집힙니다.`;
    return `무게의 ${guessed(st)}%가 루미의 짐작입니다. 하나가 틀려도 답은 같지만, 모두 반대라면 뒤집힙니다.`;
  }
  const shaky = (st, r) => st.kind === 'decide' && st.options.length > 1 && r.W.known > 0 && guessed(st) >= 50 && r.W.gap < 10;
  function speak(st, r) {
    const o = { line: headline(st, r), drop: '', ipan: [], sapan: [], together: '', todo: [], blind: '', sign: '' };
    if (st.kind === 'crisis') return { ...o, line: '지금 많이 힘드시군요. 혼자 계시지 마세요.', sapan: ['지금 바로 자살예방상담전화 109로 전화하세요. 하루 종일 열려 있고 돈이 들지 않습니다.', '당장 위험하면 119로 전화하시고, 가까운 분께 옆에 있어 달라고 말씀하세요.'], blind: '이 일은 사주나 점수로 볼 일이 아닙니다.' };
    if (st.kind === 'danger') return { ...o, line: '이 일은 의사에게 먼저 물으세요.', sapan: ['몸과 약에 관한 일은 사주로도 점수로도 정하지 않습니다.', '병원에 가실 때 「안 하면 어떻게 되나, 다른 길은 있나, 언제까지 정해야 하나」 셋을 적어 가세요.'], blind: '저는 진료 기록을 볼 수 없습니다.' };
    const c = r.chart;
    o.ipan.push(ipanLine(st, r));
    if (r.school) {
      const s = Saju.strength(c), S = Saju.SCHOOL[r.school], L = Saju.luckAt(c, r.from);
      o.ipan.push(`${LIKE[c.D.s]} 같은 분입니다. ${josa(S.book, '으로', '로')} 봅니다. ${S.how}`);
      const f = r.years[0], u = r.up;
      o.ipan.push(`${f.y}년 ${f.g.k}년은 ${f.feel} 해라 ${f.up ? '오르막' : '내리막'}입니다.${f.touch.length ? ` ${f.touch[0]}.` : ''}`);
      const g = star(st, r); if (g && st.kind === 'reading') o.ipan.push(g.y ? `${{ money: '돈의 별(재성)', job: '일의 별(관성)', love: st.birth.sex === '남' ? '인연의 별(재성)' : st.birth.sex === '여' ? '인연의 별(관성)' : '인연의 별(재성이나 관성)' }[g.t]}이 ${g.y}년에 듭니다.` : `앞의 다섯 해에는 ${THEME[g.t][0]}의 별이 따로 들지 않습니다.`);
      if (!st.when && r.lean) o.ipan.push(`오늘은 ${r.day}일이라 손님께 ${(r.lean === 1) !== (st.move === 'close') ? '힘이 붙는' : '힘이 드는'} 날입니다.`);
      if (r.years.some(y => y.up) && u.y !== f.y) o.ipan.push(`먼저 오는 오르막은 ${u.y}년 ${u.g.k}년, 한국 나이로 ${u.age}세입니다.`);
      if (u && !r.years.some(y => y.up)) o.ipan.push(`앞의 다섯 해는 힘을 모으는 때이고, 큰 오르막은 ${u.y}년에 옵니다.`);
      if (L) o.ipan.push(`지금 열 해는 ${L.year}년에 들어선 ${L.g.k} 대운입니다.`);
      if (s.close && r.school === 'eokbu') o.ipan.push('힘이 넘치고 모자람이 팽팽해서, 태어난 시각이 다르면 때가 바뀔 수 있습니다.');
    } else o.ipan.push(...momentText(st, r));
    if (st.noip) o.ipan.push(`${st.noip} 때는 참고로만 보세요.`);
    if (st.kind === 'decide' && !st.options.length) o.blind = '고르실 것을 알아야 셈이 섭니다.';
    else if (st.kind === 'decide') {
      const W = r.W, live = W.rows;
      if (W.known) o.sapan.push(live.map(x => `「${x.name}」 ${x.out ? '뺌(' + x.out + ')' : Math.round(x.score) + '점'}`).join(', ') + (W.tie ? '으로 거의 같습니다.' : '입니다.'));
      else o.sapan.push('아직 점수를 매길 말씀을 못 들어서 두 쪽을 같게 놓았습니다. 아래 물음에 답하시면 셈이 섭니다.');
      if (r.money) o.sapan.push(`${r.money.months}달 동안 ${r.money.n}번 쓰면 한 번에 ${Math.round(r.money.each).toLocaleString('ko-KR')}원입니다.${r.money.even ? ` 빌리는 것보다 ${r.money.even}번째부터 쌉니다.` : ''}`);
      if (st.stake != null || st.door != null) o.sapan.push(`판돈은 ${['작고', '보통이고', '크고'][st.stake ?? 1]}, ${['쉽게 되돌릴 수 있습니다', '손해를 보면 되돌릴 수 있습니다', '되돌리기 어렵습니다'][st.door ?? 1]}.`);
      if (r.same === true) o.together = r.sap > 0 ? '셈도 때도 같은 쪽을 가리킵니다.' : '셈도 때도 지금은 아니라고 합니다.';
      else if (r.same === false) o.together = r.ip === 0 ? '셈과 때가 갈립니다. 크고 못 되돌리는 일이라 셈을 따릅니다.' : r.act === 'go-small' || r.act === 'no-try' ? (whole(st) ? '셈과 때가 갈립니다. 반만 할 수 없는 일이라 먼저 알아보고 정합니다.' : '셈과 때가 갈립니다. 되돌릴 수 있으니 작게 해 보면 답이 나옵니다.') : '셈과 때가 갈립니다. 하기로 하되 때를 맞춥니다.'.replace('하기로 하되 때를 맞춥니다', r.sap > 0 ? '셈은 하라 하니, 때를 맞춰 합니다' : '때는 좋아도 셈이 안 맞아 하지 않습니다');
      else if (r.sap === 0 && r.ipd && whole(st) && st.stake !== 0) o.together = '셈이 팽팽합니다. 크게 움직이는 일이라 때만 보고 정하지 않습니다.';
      else if (r.act === 'hold') o.together = '아직 까닭을 못 들어서, 나중에 바꾸기 쉬운 쪽으로 드린 첫 답입니다.';
      else if (r.sap === 0 && r.ipd) o.together = W.known ? '셈이 팽팽해서 때가 정했습니다.' : '아직 셈할 말씀을 못 들어서 때만 보고 드린 첫 답입니다.';
      else if (r.sap && r.lean) o.together = `${r.sap === r.lean ? '셈도 때도 같은 쪽을 가리킵니다.' : '셈과 때가 갈립니다.'} ${bound(st) ? '이 일은 셈으로만 정합니다.' : r.moment ? '태어난 날을 모르고 본 때라 답은 셈을 따랐습니다.' : '하루로 끝나는 작은 일이라 셈을 따랐습니다.'}`;
      if (r.act === 'go-slow') o.together = st.now ? '셈과 때가 갈립니다. 지금 있는 기회라 셈을 따르고, 때는 크기만 줄입니다.' : '셈과 때가 갈립니다. 셈이 크게 앞서서 셈을 따르고, 때는 속도만 늦춥니다.';
      if (shaky(st, r)) o.together += ' 짐작이 많고 차이가 작아 답이 바뀔 수 있습니다.';
      if (r.ip === 0 && r.act === 'no' && r.sap === 1) o.together = '하는 쪽이 조금 앞서지만, 크고 못 되돌리는 일을 이만한 차이로 벌이지 않습니다.';
      o.todo = whole(st) && /^(go-small|no-try)$/.test(r.act) ? ['옮기거나 멈춘 뒤 석 달 동안 들 돈을 적으세요.', '갈 자리나 대신할 길을 두 곳에 물어보세요.', '알아본 것을 가지고 다시 물으세요.'] : TODO[r.act] ? TODO[r.act].slice() : TODO.pick.slice();
      o.sign = r.act === 'wait' ? `${r.year}년 첫 달에도 같은 까닭으로 하고 싶으면 맞은 것입니다.` : r.act === 'no' ? '석 달 뒤에도 같은 까닭으로 하고 싶으면 다시 물으세요.' : st.topic === 'buy' && st.move !== 'close' ? '열나흘 안에 실제로 두 번 넘게 손이 가면 맞은 것입니다.' : '석 달 뒤에 몸과 마음과 돈이 전보다 편하면 맞은 것입니다.';
      o.blind = '계약서, 상대방의 속마음, 통장 사정은 제가 못 봅니다. 돈과 계약의 날짜는 그 사정을 확인하고 정하셔야 합니다.';
    } else { o.blind = '때가 좋다는 말은 옛 책의 읽기이고, 실제로 맞는지는 아직 증명되지 않았습니다.'; if (r.up) o.todo = [`${r.up.y}년 전에 준비할 것 하나를 오늘 적으세요.`, '그해에 겪은 일을 한 줄로 남기세요.', '정할 일이 생기면 그 일을 콕 집어 다시 물으세요.']; if (r.moment) { o.todo = ['이 해에 새로 할 일 하나와 끝낼 일 하나를 적으세요.', '석 달에 한 번 그 줄을 다시 보세요.', '정할 일이 생기면 그 일을 콕 집어 다시 물으세요.']; } o.sign = r.up ? `${r.up.y}년에 하는 일이 전보다 수월하게 풀리면 맞은 것입니다.` : ''; }
    return o;
  }
  const LIKE = ['곧게 크는 큰 나무', '바람에 굽혀도 안 꺾이는 덩굴', '한낮의 해', '방 안을 밝히는 등불', '움직이지 않는 산', '무엇이든 기르는 밭', '벼리지 않은 쇠', '다듬어진 보석', '멀리 가는 큰 강', '스며드는 봄비'];
  const TODO = {
    go: ['오늘 안에 첫 한 걸음(전화, 신청, 약속)을 하세요.', '그만둘 조건 하나를 미리 적어 두세요.', '열나흘 뒤에 계속할지 다시 보세요.'],
    'go-check': ['되돌릴 수 없는 조건을 글로 받으세요.', '가장 나쁜 경우에 드는 돈을 적으세요.', '믿는 사람 한 분에게 보이고 나서 하세요.'],
    'go-slow': ['꼭 필요한 만큼만 먼저 하세요.', '남은 것은 석 달 뒤에 다시 정하세요.', '그만둘 조건 하나를 미리 적어 두세요.'],
    'even-heavy': ['가장 무거운 기준 하나를 고르세요.', '그 기준의 실제 숫자를 알아보세요.', '알게 된 것을 말씀해 주세요.'],
    'go-small': ['가장 작은 크기로 시작할 방법 하나를 고르세요.', '쓸 돈과 날의 끝을 먼저 정하세요.', '끝나는 날에 키울지 접을지 정하세요.'],
    wait: ['지금 할 수 있는 준비 하나를 고르세요.', '기다리는 동안 드는 값을 적으세요.', '그해 첫 달에 다시 물으세요.'],
    no: ['왜 하고 싶었는지 한 줄로 적으세요.', '그 마음을 채울 더 작은 길을 하나 찾으세요.', '사정이 바뀌면 그 조건만 다시 말씀하세요.'],
    'no-try': ['하루나 한 번만 해 볼 길을 찾으세요.', '쓸 돈의 끝을 정하세요.', '해 본 뒤에 다시 물으세요.'],
    'bet-small': ['잃어도 사는 데 지장 없는 금액을 먼저 적으세요.', '언제 팔지를 사기 전에 적으세요.', '왜 사는지 남에게 한 줄로 말해 보세요.'],
    hold: ['틀어지면 얼마나 아픈지 적으세요.', '되돌릴 길이 있는지 알아보세요.', '그 둘을 말씀해 주세요.'],
    pick: ['고른 쪽의 첫 한 걸음을 오늘 하세요.', '버린 쪽이 아까운 까닭을 한 줄 적으세요.', '열나흘 뒤에 다시 보세요.']
  };
  return { blank, understand, verb, topicOf, weigh, useCost, share, judge, headline, readDate, readTime, nextAsk, answerAsk, flip, hear, speak, ipanLine, moment, star, themeOf, STEP, guessed, sturdy, sureText, shaky, LIKE, NOW, startYear, relYear, josa };
});
