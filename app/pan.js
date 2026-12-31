/* 이판과 사판을 맞세운다. 사판은 counsel.js의 갈림길을 한 줄로 줄인 것, 이판은 ipan.js의 사주.
   생일이 없으면 이판은 비워 두고 사판만 답한다.
   못 되돌리는 일은 사판이 이기고, 되돌릴 수 있는 일은 이판이 이긴다. */
(function (root, make) { if (typeof module !== 'undefined' && module.exports) module.exports = make(require('./decide.js'), require('./counsel.js'), require('./ipan.js'), require('./order.js')); else root.Pan = make(root.Decide, root.Counsel, root.Ipan, root.Order); })(typeof self !== 'undefined' ? self : this, function (Decide, Counsel, Ipan, Order) {
  'use strict';
  const won = Counsel.won;
  /* 갈림길: [사판의 쪽(1 민다, -1 말린다), 한 줄, 되돌리기 어려운 일인가] */
  const S = {
    lend: [-1, n => n.money[0] ? `${won(n.money[0])}은 한 달 ${won(n.money[0] / 20)}씩 갚아도 스무 달입니다. 못 받아도 되는 만큼만요.` : '못 받아도 괜찮은 돈이 아니면 빌려주지 마세요.', 1],
    commute: [-1, n => n.hours ? `왕복 ${n.hours}시간이면 한 해 ${n.hours * 240}시간을 길에서 씁니다. 그 돈만 보고는 아닙니다.` : '길에서 쓰는 시간은 돈으로 안 돌아옵니다.', 1],
    transfer: [-1, '돌아올 날이 글로 안 적혀 있으면 받지 마세요. 두 집 살림이 오른 월급을 먹습니다.', 1], offer: [1, '배울 것 없는 자리는 해마다 내 값을 깎습니다. 여섯 달 생활비가 있으면 가도 됩니다.', 1],
    rest: [-1, '자리 찾는 데도 몇 달이 듭니다. 쉴 달의 두 배만큼 돈이 있어야 합니다.', 1], side: [-1, '부업이 월급의 반을 여섯 달 이어서 넘길 때까지는 본업을 놓지 마세요.', 1],
    partner: [-1, '누가 얼마 내고 어떻게 헤어질지 글로 없으면 돈과 친구를 함께 잃습니다.', 1], shop: [-1, '달에 600만 원 나가는 가게는 2,000원 남는 것을 하루 120개 팔아야 본전입니다.', 1],
    learn: [1, '한 주 열 시간이면 여섯 달 만에 맞는지 압니다. 잃는 것은 저녁뿐입니다.', 0], retry: [-1, '남은 점수 차이가 지난 한 해 오른 점수보다 크면 같은 방법으로는 또 떨어집니다.', 1],
    grad: [-1, '학비에 두 해 치 월급까지 쓰는 셈입니다. 학위를 꼭 달라는 자리인지부터 보세요.', 1], debt: [1, '빚을 갚으면 그 이자만큼은 틀림없이 법니다. 생활비 석 달 치만 남기세요.', 1],
    commuteHome: [1, '하루 한 시간을 벌면 한 달에 스무 시간입니다. 월세 차이를 그 시간으로 나눠 보세요.', 1], presale: [-1, '잔금 치를 길이 숫자로 안 보이면 계약금을 잃습니다.', 1],
    jeonse: [-1, '일곱 해 살 집이고, 갚는 돈이 월급의 셋에 하나 안쪽일 때만 사는 쪽이 이깁니다.', 1], noise: [-1, '이사는 수백만 원이고 새 윗집도 모릅니다. 말 한 번은 공짜입니다.', 1],
    carfix: [1, '새 차는 첫해에 떨어지는 값이 수리비보다 큰 때가 많습니다. 한 해 더 탈 수 있으면 고치세요.', 0], wait: [-1, '기다리면 새것을 사거나 옛것을 싸게 삽니다. 잃는 것은 답답함뿐입니다.', 0],
    pass: [-1, '낸 돈을 실제로 갈 횟수로 나누세요. 긴 것이 더 비쌀 때가 많습니다.', 0], pet: [-1, '열 해가 넘는 일입니다. 하루 여덟 시간 혼자 두는 날이 많으면 아닙니다.', 1],
    ex: [-1, '헤어진 까닭이 그대로면 같은 자리로 돌아갑니다.', 0], confess: [1, '밥 한 번 먹자는 말은 값이 쌉니다. 두 번 미루면 거기서 멈추면 됩니다.', 0],
    oppose: [-1, '고칠 수 있는 걱정인지 못 고치는 싫음인지부터 들으세요.', 1], avoid: [-1, '때를 못 말하면 그것이 답입니다. 한 번 묻고 한 달만 주세요.', 1], date2: [1, '저녁 한 번 값입니다. 싫은 데가 없었으면 한 번 더 볼 만합니다.', 0],
    inlaw: [1, '안 가면 한 해 내내 이야기가 됩니다. 하룻밤을 반나절로 줄이세요.', 0], parent: [-1, '합치기는 쉬워도 다시 나누기는 어렵습니다. 가까이 사는 것부터입니다.', 1], kid: [-1, '다 끊으면 다시 시작하기 어렵습니다. 아이가 고른 하나는 남기세요.', 0],
    credit: [1, '참으면 다음에도 같은 일이 생깁니다. 둘만 있을 때 다음 일부터 바꾸자고 하세요.', 0], friend: [1, '말하는 값은 어색한 하루이고, 안 하는 값은 사이 전부입니다.', 0],
    skip: [1, '가기 싫은 채로 가면 돈과 쉬는 날을 함께 씁니다. 빠지는 값은 하루의 눈치입니다.', 0], invest: [-1, '다섯 해 안에 쓸 돈이면 넣지 마세요. 무엇을 살지는 고르지 않습니다.', 1],
    say: [1, '말해서 잃을 것은 하루의 어색함이고, 안 한 말은 혼자 커집니다.', 0], buy: [-1, n => n.money[0] ? `${won(n.money[0])}을 한 달 네 번씩 두 해 쓰면 한 번에 ${won(n.money[0] / 96)}입니다. 그보다 덜 쓰면 비쌉니다.` : '한 달에 네 번 못 쓸 것이면 빌리는 편이 쌉니다.', 0],
    rural: [-1, '집부터 사면 못 돌아옵니다. 한 철 빌려 살아 보고 정하세요.', 1, '빈집이나 한 달 살기 자리를 하나 찾아 날짜를 잡으세요.'], home: [-1, '복비와 이삿짐 값이 먼저 나갑니다. 달마다 줄어드는 돈이 두 해 안에 그것을 갚나 보세요.', 1, '이사 값을 한 곳에만 물어보세요.'],
    law: [0, '받을 돈에서 인지대와 변호사 값을 빼고도 남는지부터 보세요. 이길지는 저도 모릅니다.', 1, '언제까지 걸 수 있는 일인지 기한부터 확인하세요. 무료 법률 상담은 132번입니다.'],
    lead: [1, '오른 월급보다 이력이 남습니다. 대신 사람 챙기는 시간이 늘어나니 넘길 일부터 정하세요.', 1, '맡으면 내려놓을 일 하나를 회사에 먼저 말해 보세요.'],
    school: [-1, n => n.money[0] ? `한 달 ${won(n.money[0])}은 한 해 ${won(n.money[0] * 12)}입니다. 두 해 뒤에도 낼 수 있는 돈인지부터요.` : '한 달 값에 열둘을 곱해 두 해 뒤에도 낼 수 있는지 보세요.', 1, '하루 맛보기 수업이 있는지 물어보세요.'],
    big: [0, '한 번 정하면 몇 해를 가는 일입니다. 돈, 집, 식구 뜻 셋이 맞는지부터 보세요.', 1, '셋 가운데 아직 말로 못 맞춘 것 하나를 오늘 꺼내 보세요.'],
    car: [-1, '새 차는 사는 날부터 값이 떨어집니다. 한 해 고치는 값이 그보다 싸면 더 타세요.', 1, '지난 한 해 고친 값을 더해 보세요.'], any: [1, '해 보고 아니면 돌아올 수 있습니다. 오래 고민하는 값이 더 비쌉니다.', 0]
  };
  /* 해 본 사람들: 출처가 있는 조사만. 물음이 다르면 다르다고 적는다 */
  const DID = {
    offer: ['이직을 시도한 직장인 36.6%가 후회한다고 했고, 미룬 직장인은 73.8%가 후회한다고 했습니다.', '잡코리아 2020년, 직장인 682명', 'https://www.jobkorea.co.kr/goodjob/tip/View?News_No=18277'],
    rest: ['퇴사를 후회한 적이 있다는 답이 47.4%였습니다.', '벼룩시장 2025년 발표', 'https://www.newswire.co.kr/newsRead.php?no=1005472'],
    lend: ['직장 동료에게 빌려준 사람 57.4%가 못 돌려받은 적이 있다고 했습니다.', '벼룩시장구인구직 2015년, 직장인 575명', 'https://www.newswire.co.kr/newsRead.php?no=805055'],
    rural: ['시골로 내려간 집 72.0%가 만족한다고 했습니다.', '귀농귀촌 실태조사 2025년, 매일신문', 'https://www.imaeil.com/page/view/2026022512023764385']
  };
  const BIG = /이사|시골|귀촌|귀농|결혼|이혼|아이|둘째|낳|유학|이민|집|땅|문신|대출|퇴직/;
  const idOf = (q, st) => /(팀장|승진|보직).*(제안|할까|맡|받)/.test(q) ? 'lead' : /유치원|사립|국제학교/.test(q) ? 'school' : /소송|고소|재판|합의/.test(q) || /^법/.test(st.noip) ? 'law' : /시골|귀촌|귀농/.test(q) ? 'rural' : /(^|\s)차(를|를?\s|\s)/.test(q) && /바꿀|바꿔|살까|뽑/.test(q) ? 'car' : /이사/.test(q) && !/윗집|층간|소음/.test(q) ? 'home' : null;
  function ask(q, now = new Date(), birth = null) {
    if ((String(q).match(/[가-힣]/g) || []).length < 3) return { kind: 'blank' };
    const st = Decide.understand(q); st.mode = 'n'; if (st.kind === 'crisis') return { kind: 'crisis' }; if (st.kind === 'danger') return { kind: 'danger' }; if (st.kind === 'reading') return { kind: 'reading' };
    const r = Decide.judge(st), a = Counsel.on(st) ? Counsel.answer(st, r) : null; let id = idOf(q, st) || (a && S[a.id] ? a.id : 'any'); if (id === 'any' && BIG.test(q)) id = 'big';
    const goal = !!a && ['save', 'earn', 'body', 'pass1', 'want'].includes(a.id), row = goal ? [1, a.line, 1, a.todo] : S[id], n = Counsel.nums(q), g = Ipan.read(birth, id === 'any' && goal ? 'job' : id, !!row[2], now), shut = id === 'law' || id === 'invest';
    const sap = { lean: row[0], say: typeof row[1] === 'function' ? row[1](n) : row[1], did: goal ? null : DID[id] || null }, ip = g ? { lean: shut ? 0 : g.lean, say: g.say + (shut ? ' 때만 보시고, 이 일은 이판으로 정하지 마세요.' : ''), g } : { lean: 0, none: true, say: '' };
    /* 「짜장면이냐 짬뽕이냐」처럼 둘 중 하나를 고르는 물음 */
    const two = id === 'any' && !/말까|말지/.test(q) && st.options.length === 2 && st.options.every(o => o && !/^안 /.test(o)) ? st.options : null;
    if (two && !g) return { kind: 'ok', q, id, two, sap: { lean: 0, did: null, say: '어느 쪽이든 잃을 것이 적습니다. 오래 고민하는 값이 더 비쌉니다.' }, ip, same: false, win: '', go: 0, so: '아무 쪽이나 빨리 고르세요.', todo: '먼저 떠오른 쪽으로 바로 정하세요.' };
    if (two) { sap.lean = 0; sap.say = '어느 쪽이든 잃을 것이 적습니다. 오래 고민하는 값이 더 비쌉니다.'; const w = two[ip.lean > 0 ? 0 : 1]; ip.pick = w; ip.say = `${g.who}. ${g.line2} ${ip.lean > 0 ? '때가 밀 때는 먼저 떠오른 쪽입니다.' : '때가 거스를 때는 나중에 떠오른 쪽입니다.'}`; return { kind: 'ok', q, id, two, sap, ip, same: false, win: 'ip', go: 1, so: `${w}. 되돌릴 수 있는 일은 이판이 이깁니다.`, todo: '정하셨으면 바로 하세요.' }; }
    const o = goal ? null : Order.order(q), yes = o ? o.yesP : '하세요', no = o ? o.noP : '하지 마세요'; for (const v of [sap, ip]) if (o && v.lean) v.pick = v.lean > 0 ? o.yes : o.no;
    const heavy = !!row[2], same = !!g && !shut && sap.lean === ip.lean, win = same || !g ? '' : heavy || shut ? 'sap' : 'ip', go = heavy || same || !g || shut ? sap.lean : ip.lean;
    const rule = !g ? '' : id === 'law' || id === 'invest' ? '이 일은 이판으로 정하지 않습니다.' : goal ? '숫자가 있는 일은 사판이 이깁니다.' : heavy ? '되돌리기 어려운 일은 사판이 이깁니다.' : '되돌릴 수 있는 일은 이판이 이깁니다.';
    const so = same ? (go > 0 ? `둘이 같은 말입니다. ${yes}.` : `둘이 같은 말입니다. 지금은 ${no}.`) : `${go > 0 ? yes : go < 0 ? `${heavy ? '지금은' : '오늘은'} ${no}` : id === 'law' ? '기한부터 확인하세요' : '급히 정하지 마세요'}. ${rule}`.trim();
    const later = /오늘|지금|점심|저녁/.test(q) ? '한 시간 뒤에도 마음이 같은지 보세요.' : '하루 재우고 내일 다시 물어보세요.';
    const own = row[3] || (id === 'any' ? '' : a && a.todo), todo = id === 'skip' && go ? (go > 0 ? '못 간다는 한 줄을 지금 미리 보내세요.' : '한 시간만 있다가 나온다고 미리 말해 두세요.') : win === 'ip' ? (go > 0 ? '가장 작게 한 번만 해 보세요.' : later) : own || (go > 0 ? '오늘 안에 첫 한 걸음만 떼세요.' : later);
    return { kind: 'ok', q, id, sap, ip, same, win, go, so, todo };
  }
  const word = v => v.pick || (v.lean > 0 ? '해라' : v.lean < 0 ? '말아라' : v.g ? '때만 본다' : '따져 봐라');
  const card = x => `${x.q}\n\n사판: ${word(x.sap)}. ${x.sap.say}\n${x.ip.none ? '' : `이판(내 사주): ${word(x.ip)}. ${x.two || !x.ip.g.w ? x.ip.g.line2 : x.ip.g.seatLine + '.'}\n`}\n그래서: ${x.so}\n오늘 할 일: ${x.todo}`;
  return { ask, word, card, DID, S };
});
