/* 카톡으로 받은 링크에서 손님이 쓰시는 AI 앱을 열고, 루미로 답하게 하는 짧은 글을 넣어 준다.
   사주는 이 화면이 셈하고 글자만 넘긴다. AI에게 셈을 맡기지 않는다. */
(function (root, make) { if (typeof module !== 'undefined' && module.exports) module.exports = make(require('../app/decide.js'), require('../app/fortune.js'), require('../app/saju.js')); else { root.Go = make(root.Decide, root.Fortune, root.Saju); root.Go.start(); } })(typeof self !== 'undefined' ? self : this, function (Decide, Fortune, Saju) {
  'use strict';
  const FEEL = ['움트는 해, 벌이기 좋음', '일이 빨라지는 해, 움직이기 좋음', '다지는 해, 지키기 좋음', '거두는 해, 매듭짓기 좋음', '살피는 해, 준비하기 좋음'];
  const kindOf = q => Decide.understand(q || '무엇을 할까 말까').kind;
  const needBorn = q => !!q && Fortune.need(Decide.understand(q));
  /* 주소에 실어 보내는 글. 길면 앱이 자를 수 있어 짧게 쓴다 */
  function text(q, birth) {
    const st = Decide.understand(q || '무엇을 할까 말까'); if (birth) st.birth = birth; const r = Decide.judge(st), own = !!(birth && q && Fortune.on(st, r)), L = [];
    /* 손님이 직접 쓴 말처럼 짧게. 고민이 맨 앞에 오고, 화면에서 그대로 보여 드린다 */
    L.push(q || '할까 말까 정하지 못한 고민이 있어요.', '');
    if (own) L.push(`루미라는 상담가가 되어 쉬운 존댓말로 봐 주세요. ${Fortune.facts(st, r).y}년이 어떤 해인지 첫 줄에 말하고, 돈과 일과 사람은 한 줄씩, 좋은 달과 조심할 달, 할 일 하나. 폰 한 화면 안으로요.`, table(st, r));
    else if (!q) L.push('루미라는 상담가가 되어, 무엇이 고민인지 한 줄로 물어봐 주세요. 제가 답하면 할지 말지를 먼저 정해 주고 까닭은 짧게요.');
    else L.push('루미라는 상담가가 되어 쉬운 존댓말로 여섯 줄 안에 답해 주세요. 할지 말지를 첫 줄에 정해 주고, 제 일에서 답을 가르는 것 하나를 돈이나 시간으로 짚어 주세요. 제가 숫자를 말했으면 셈해 주시고요. 그다음 ' + when(st, r) + `, 오늘 할 일 하나. 끝에 답이 바뀔 만한 것 하나만 물어봐 주세요.${/주식|코인|종목|살까|팔까|투자/.test(q) ? ' 종목은 골라 주지 말고요.' : ''}${/소송|고소|재판/.test(q) ? ' 이길지 질지는 맞히지 말고요.' : ''} 제가 말하지 않은 사정은 지어내지 말고요.`);
    return L.join('\n');
  }
  /* 생일이 없으면 같은 해의 사람이 모두 같은 말을 듣는다. 그래서 이 일에 어떻게 쓰는지로 말하게 한다 */
  function when(st, r) {
    const y = r.moment ? r.moment.years[0] : null, g = r.years[0], rel = n => `${n === new Date().getFullYear() ? '올해' : n === new Date().getFullYear() + 1 ? '내년' : ''} ${n}년`.trim(), t = y ? `${rel(y.y)} ${y.g.k}, ${FEEL[y.e]}` : g ? `${rel(g.y)} ${g.g.k}, 내게 ${g.up ? '오르막' : '내리막'}` : '', bound = Decide.speak(st, r).ipan.some(x => /정하지 (않습니다|마세요)/.test(x));
    return !t ? '지금 할 때인지 한 줄' : bound ? `이판(때)은 「${t.split(',').slice(0, 2).join(',')}」인데 참고만 하고 미루거나 서두를 까닭으로 삼지 말고 한 줄` : `이판(때)은 「${t}」을 이 일에 어떻게 쓸지로 한 줄`;
  }
  function table(st, r) {
    const f = Fortune.facts(st, r), up = Fortune.LABEL;
    const months = Fortune.carry(st, r), pick = n => { const m = months.match(new RegExp(n + ': (.+)')); return m ? [...m[1].matchAll(/(\d+)월/g)].map(x => x[1]).join(', ') + '월' : ''; };
    return `사주는 이미 세어 둔 이 글자만 써 주세요. 네 기둥 ${Saju.text(r.chart)}. 나는 ${Saju.SK[r.chart.D.s]}(${Saju.EL[f.me >> 1]}). ${f.L ? `대운 ${f.L.year}년부터 ${f.L.k} ${up(f.L.v)}. ` : ''}${f.Y.slice(0, 3).map(y => `${y.y} ${y.k} ${up(y.v)}`).join(', ')}. 좋은 달 ${pick('좋은 달')}, 조심할 달 ${pick('조심할 달')}.`;
  }
  const APPS = [{ id: 'chatgpt', name: '챗지피티', url: t => 'https://chatgpt.com/?q=' + encodeURIComponent(t) }, { id: 'gemini', name: '제미나이', paste: true, url: () => 'https://gemini.google.com/app' }, { id: 'claude', name: '클로드', url: t => 'https://claude.ai/new?q=' + encodeURIComponent(t), app: t => 'claude://claude.ai/new?q=' + encodeURIComponent(t) }];
  /* 카톡 안 화면에서는 밖으로 내보내야 앱이 열린다. 클로드는 폰에서 앱 주소를 쓴다 */
  function link(a, t, ua) { const kakao = /KAKAOTALK/i.test(ua), phone = /iPhone|iPad|Android/i.test(ua); return kakao ? 'kakaotalk://web/openExternal?url=' + encodeURIComponent(a.url(t)) : phone && a.app ? a.app(t) : a.url(t); }

  function start() {
    const $ = id => document.getElementById(id), el = (t, a = {}, ...c) => { const e = Object.assign(document.createElement(t), a); e.append(...c); return e; }, ua = navigator.userAgent, C = self.Count;
    let last = ''; try { last = localStorage.getItem('lumi.ai') || ''; } catch (e) { /* 못 적는 창 */ }
    for (let h = 0; h < 24; h++) $('hr').append(el('option', { value: h, textContent: `${h}시` }));
    for (const t of ['회사를 옮길까 말까?', '3년 안에 1억 모으고 싶어', '내년 내 운은 어때?']) $('eg').append(el('button', { type: 'button', textContent: t, onclick: () => { $('q').value = t; draw(); } }));
    const born = () => { const s = $('b').value.trim(); if (!s) return null; const d = Decide.readDate(s); if (!d) return null; const h = $('hr').value, b = { y: d.y, m: d.m, d: d.d, cal: $('cal').value, leap: false, h: h === '' ? null : +h, i: h === '' ? null : 0, sex: $('sex').value || null, city: '서울' }; return b.y >= 1900 && b.y <= new Date().getFullYear() && Saju.solarDate(b) ? b : null; };
    const copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch (e) { const a = el('textarea', { value: t, readOnly: true }); a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) { /* 못 베낌 */ } a.remove(); return ok; } };
    function draw() {
      const q = $('q').value.trim(), need = needBorn(q), b = need ? born() : null, k = kindOf(q); $('born').hidden = !need; $('msg').textContent = '';
      if (k === 'crisis') { $('ais').replaceChildren(); $('sent').hidden = true; $('msg').textContent = '많이 힘드시지요. 지금 자살예방상담전화 109에 전화해 주세요. 스물네 시간 받습니다. 급하면 119입니다.'; return; }
      const t = text(q, b); $('sent').hidden = !q || (need && !b); $('st').textContent = t; const L = [...APPS].sort((x, y) => (y.id === last) - (x.id === last));
      $('ais').replaceChildren(...L.map(a => el('a', { href: link(a, t, ua), rel: 'noreferrer', textContent: `${a.name}로 열기`, onclick: e => {
        if (!q) { e.preventDefault(); $('msg').textContent = '고민을 한 줄 적거나, 위의 보기 하나를 눌러 주세요.'; $('q').focus(); return; }
        if (need && !b) { e.preventDefault(); $('msg').textContent = $('b').value.trim() ? '생년월일을 다시 봐 주세요. 예: 19900515' : '생년월일을 적어 주세요. 예: 19900515'; $('b').focus(); return; }
        try { localStorage.setItem('lumi.ai', a.id); } catch (x) { /* 못 적는 창 */ } last = a.id; C.go(true); copy(t).then(ok => after(a, t, ok));
      } })));
    }
    function after(a, t, ok) {
      $('after').hidden = false; $('ah').textContent = a.paste ? '빈칸을 길게 눌러 붙여넣고 보내세요' : '보내기만 누르시면 됩니다';
      $('ap').textContent = !ok ? '글을 복사하지 못했습니다. 아래 단추로 다시 해 보세요.' : a.paste ? '물으실 글은 이미 복사해 두었습니다.' : '글이 안 들어가 있으면 빈칸을 길게 눌러 붙여넣으세요. 이미 복사해 두었습니다.';
      $('ac').replaceChildren(el('button', { type: 'button', textContent: '글 다시 복사', onclick: async e => { e.target.textContent = (await copy(t)) ? '복사했습니다' : '복사하지 못했습니다'; } }), el('a', { href: a.url(t), target: '_blank', rel: 'noreferrer', textContent: '앱이 안 열리면 여기' })); $('after').scrollIntoView({ block: 'center' });
    }
    for (const id of ['q', 'b', 'cal', 'hr', 'sex']) $(id).addEventListener('input', draw); draw(); addEventListener('pageshow', draw);
    if (C.here) { const show = () => { $('cnt').hidden = !C.on(); }; show(); $('off').onclick = () => { C.set(false); show(); }; C.go(false); }
  }
  return { text, link, APPS, needBorn, kindOf, start };
});
