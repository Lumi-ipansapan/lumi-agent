(function () {
  'use strict';
  const $ = id => document.getElementById(id), copy = x => JSON.parse(JSON.stringify(x));
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(k => k != null)); return n; };
  const fill = (id, ...kids) => $(id).replaceChildren(...kids);
  let st = Decide.blank(), r = null, out = null, prev = null, asked = [], curAsk = null, seal = null, ticket = 0, ctl = null, drag = null;

  /* AI 없이 내는 답. 자주 묻는 갈림길이면 그 갈림길의 답을 쓴다 */
  function plainOut() { const o = Brain.check(null, st, r); if (Counsel.on(st)) { if (!st.mode) st.mode = Count.arm(); o.cs = Counsel.answer(st, r); o.line = o.cs.line; o.todo = [o.cs.todo]; o.mirror = o.cs.mirror; o.goal = o.cs.goal; } return o; }

  /* ---- 태어난 날 칸 ---- */
  let draft = {};                                          // 치던 글은 화면을 다시 그려도 남긴다
  const p2 = x => String(x).padStart(2, '0');
  function birthForm(box, id, b, onSet) {
    if (box.contains(document.activeElement)) return;
    const v = { date: b ? `${b.y}.${b.m}.${b.d}` : '', cal: b ? (b.cal === 'lunar' ? (b.leap ? 'leap' : 'lunar') : 'solar') : 'solar', time: b && b.h != null ? `${p2(b.h)}:${p2(b.i || 0)}` : '', sex: (b && b.sex) || '', city: (b && b.city) || '서울', ...draft };
    const note = el('p', { id: id + 'note', className: 'bnote' }); note.setAttribute('aria-live', 'polite');
    const tell = () => { for (const k of ['date', 'cal', 'time', 'sex', 'city']) draft[k] = $(id + k).value; const x = readBirth(id); note.className = 'bnote' + (x.err ? ' soft' : ' ok'); note.textContent = x.err || (x.b ? `읽은 날: ${born(x.b)}` : ''); };
    const text = (k, label, ph, mode) => el('label', { htmlFor: id + k }, label, el('input', { id: id + k, type: 'text', inputMode: mode, autocomplete: 'off', placeholder: ph, value: v[k], oninput: tell, onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); if (onSet) onSet(); else e.target.blur(); } } }));
    const sel = (k, label, opts) => el('label', { htmlFor: id + k }, label, el('select', { id: id + k, onchange: tell }, ...opts.map(([a, t]) => el('option', { value: a, textContent: t, selected: a === v[k] }))));
    const g = el('div', { className: 'birth' }, text('date', '생년월일', '예: 19900515', 'numeric'), sel('cal', '달력', [['solar', '양력'], ['lunar', '음력'], ['leap', '음력 윤달']]),
      text('time', '태어난 시각', '모르면 비워 두세요. 예: 1430', 'text'), sel('sex', '성별', [['', '안 고름'], ['남', '남'], ['여', '여']]), sel('city', '난 곳', Object.keys(Saju.CITY).map(c => [c, c])), note);
    if (onSet) g.append(el('button', { type: 'button', className: 'go', textContent: '내 사주로 보기', onclick: onSet }));
    box.replaceChildren(...[...box.querySelectorAll(':scope>legend')], g); if (v.date) { const d = draft; tell(); if (!Object.keys(d).length) draft = {}; }
  }
  function readBirth(id) {
    const date = $(id + 'date').value.trim(), time = $(id + 'time').value.trim(), cal = $(id + 'cal').value, now = new Date().getFullYear();
    if (!date) return time ? { err: '생년월일도 적어 주세요.' } : { b: null };
    const D = Decide.readDate(date), T = Decide.readTime(time);
    if (!D) return { err: '생년월일은 숫자 여덟 자리로 적어 주세요. 예: 19900515' };
    if (D.y < 1900 || D.y > now) return { err: `1900년부터 ${now}년까지 볼 수 있습니다.` };
    if (!T) return { err: '태어난 시각은 1430이나 오후 2시 30분처럼 적어 주세요. 모르면 비워 두세요.' };
    const b = { ...D, ...T, cal: cal === 'solar' ? 'solar' : 'lunar', leap: cal === 'leap', sex: $(id + 'sex').value || null, city: $(id + 'city').value };
    return Saju.solarDate(b) ? { b } : { err: b.leap ? '그 해 그 달은 윤달이 아닙니다.' : '그 날은 달력에 없습니다. 음력인지 양력인지 한 번 더 봐 주세요.' };
  }

  /* ---- 한 번 묻고 답하기. 새 말이 오면 앞의 일은 버린다 ---- */
  function step(text, on) { [...$('steps').children].forEach(x => x.classList.remove('on')); if (text) $('steps').append(el('li', { textContent: text, className: on ? 'on' : '' })); }
  function begin() { if (ctl) ctl.abort(); ctl = new AbortController(); fill('steps'); $('notice').textContent = ''; $('talk').classList.add('busy'); document.body.classList.add('busy'); document.body.classList.remove('done'); return [++ticket, ctl.signal]; }
  function done() { $('talk').classList.remove('busy'); document.body.classList.remove('busy'); document.body.classList.add('done'); fill('steps'); }
  const failed = e => (e && e.code === 'key' ? 'Gemini 열쇠가 맞지 않습니다. 정해 둔 규칙으로 답했습니다.' : e && e.code === 'rate_limited' ? 'AI를 잠시 많이 써서 막혔습니다. 정해 둔 규칙으로 답했습니다.' : 'AI가 답하지 않아 정해 둔 규칙으로 답했습니다. 다시 말씀하시면 한 번 더 부릅니다.');

  /* 사주 풀이에서 이어지는 말: 생일을 고치면 같은 물음을 다시 풀고, 고르는 물음이면 새 물음으로, 나머지는 더 깊이 푼다 */
  function more(text) {
    if (/^(고마|감사|응|네|넵|알겠|오케이|좋아|그래)[^?？]{0,10}$/.test(text)) { $('notice').textContent = '또 궁금한 것이 생기면 편하게 물어보세요.'; bring(); return true; }
    const h = Decide.hear(text, st); if (h.bad) return false; if (h.n.birth && !same(h.n.birth, st.birth)) { const n = copy(st); n.birth = h.n.birth; turn(text); st = n; remember(st.birth); const [me, signal] = begin(); finish(me, signal, st.q, '', true); return true; }
    const u = Decide.understand(text); if (u.kind === 'crisis' || u.kind === 'danger' || (u.kind === 'decide' && /까(요)?\s*[?？]*$|말까|아니면/.test(text.trim()))) { hearSay(text, true); return true; }
    const y = Fortune.target(st, r), birth = st.birth; st = u; st.kind = 'reading'; st.birth = birth; st.yr = y; st.past = true; turn(text); prev = null; tab = '';
    const [me, signal] = begin(); finish(me, signal, text, '', true); return true;
  }
  /* 고르던 일과 다른 물음인가 */
  function another(text) {
    const u = Decide.understand(text); if (u.kind === 'crisis' || u.kind === 'danger') return true; if (needs()) { const h = Decide.hear(text, st); return !h.n.birth; }
    if (['save', 'earn', 'body', 'pass1'].includes(Counsel.pick(text)) && !(curAsk && curAsk.id === 'wish')) return true;
    { const a = Counsel.pick(text); if (a && a !== Counsel.pick(st.q) && /까(요)?\s*[?？.]*$|말까/.test(text.trim())) return true; }
    if (u.kind === 'reading') return true; if (u.kind === 'when') return text.length > 8;
    return u.topic !== 'general' && u.topic !== st.topic && /까(요)?\s*[?？.]*$|말까|아니면/.test(text.trim());
  }
  async function hearSay(text, fresh) {
    { const d = Days.read(text); if (d) { done(); DayView.open(d); return; } }
    if (!fresh && Fortune.on(st, r) && more(text)) return;
    /* 바람을 물었는데 고르지 않고 직접 적으신 때 */
    if (!fresh && curAsk && curAsk.id === 'wish' && !AI.kind() && text.length < 80 && !/[?？]|까(요)?[.\s]*$/.test(text.trim()) && Decide.understand(text).kind === 'decide') { asked.push(curAsk.q); return change(n => { n.wk = 0; n.own = text.trim(); }, text); }
    if (!fresh && another(text)) fresh = true;
    if (fresh) st.birth = st.birth || mem;
    const [me, signal] = begin(), before = fresh ? null : { st: copy(st), r, line: out && out.line }, lastAsk = curAsk && curAsk.q; if (!fresh && curAsk) { asked.push(curAsk.q); } let n, note = '', local = []; if (fresh) tab = '';
    if (fresh) { n = Decide.understand(text, { ...Decide.blank(), birth: st.birth, school: null }); prev = null; asked = []; seal = null; if (/생일|태어|생년|년생|일생|음력|양력/.test(text)) { const h = Decide.hear(text, { ...n, birth: null }); if (h.n.birth) n.birth = h.n.birth; } }
    else { const h = Decide.hear(text, st); if (h.bad) { done(); $('say').value = text; $('notice').textContent = h.bad; return; } n = h.n; local = h.did;
      if (!n.options.length) { const o = text.split(/\s*(?:,|\/|아니면|vs|VS)\s*/).map(x => x.trim().slice(0, 24)).filter(Boolean).slice(0, 4); if (o.length > 1) { n.options = o; n.go = null; n.crit.forEach(c => (c.s = o.map(() => 50))); local.push('고를 것'); } } }
    turn(text); st = n; r = Decide.judge(st); show('talk'); bring();
    if (needs()) { done(); out = plainOut(); render(); keep(); return; }
    if (Fortune.on(st, r)) return finish(me, signal, text, '', true);
    let used = false;
    await Promise.race([AI.ready, new Promise(q => setTimeout(q, window.claude ? 6000 : 300))]); if (me !== ticket) return;
    if (AI.kind()) {
      step('물음을 셈할 것과 때로 가릅니다', true);
      try { const p = await AI.ask(Brain.splitPrompt(text, st, fresh, lastAsk, Chat.recall(log, born(st.birth))), signal); if (me !== ticket) return; const birthHere = st.birth; st = Brain.merge(st, p, fresh); if (local.some(x => /생일|시각|음력|양력|윤달|성별/.test(x)) || (fresh && birthHere)) st.birth = birthHere; used = true; }
      catch (e) { if (me !== ticket) return; note = failed(e); }
    }
    if (!fresh && !local.length && !used) { back(); done(); render(); bring(); if (note) $('say').value = text; $('notice').textContent = note ? 'AI가 잠시 막혀 이 말씀은 아직 셈에 못 넣었습니다. 말씀은 칸에 그대로 두었으니 조금 뒤에 「다시」를 눌러 주세요.' : `아직 알아듣지 못했습니다. ${st.crit.length ? st.crit.map(c => c.name).join(', ') + ' 가운데 무엇이 더 중요한지, ' : ''}되돌릴 수 있는지 말씀해 주세요. AI를 이으시면 어떤 말이든 알아듣습니다.`; return; }
    if (before) prev = before; await finish(me, signal, text, note, used);
  }
  async function finish(me, signal, text, note, useAI) {
    if (needs()) { r = Decide.judge(st); out = plainOut(); done(); render(); keep(); return; }
    if (st.birth && Fortune.on(st, r = Decide.judge(st))) {
      const put = w => { const { f, ...read } = w; out = { ...plainOut(), line: read.line, read }; }; seal = null; out = null; put(Fortune.write(st, r)); render(true); step('네 기둥을 세웠습니다', true);
      await Promise.race([AI.ready, new Promise(q => setTimeout(q, window.claude ? 6000 : 300))]); if (me !== ticket) return;
      if (AI.kind()) { const KEYS = { base: '타고난 바탕을 읽고 있습니다', luck: '지금 열 해를 보고 있습니다', year: `${out.read.y}년을 풀고 있습니다`, money: '돈과 일을 보고 있습니다', people: '사람과 인연을 보고 있습니다', good: '좋은 달을 고르고 있습니다', todo: '할 일을 적고 있습니다' }, seen = new Set(); step(KEYS.base, true); seen.add('base');
        try { const a = await AI.ask(Fortune.prompt(st, r, Chat.recall(log, born(st.birth))), signal, { deep: true, onText: t => { if (me !== ticket) return; for (const k in KEYS) if (!seen.has(k) && t.includes(`"${k}"`)) { seen.add(k); step(KEYS[k], true); } } }); if (me !== ticket) return; put(Fortune.check(a, st, r)); } catch (e) { if (me !== ticket) return; note = failed(e); } }
      done(); render(); $('notice').textContent = note; keep(); land(); return;
    }
    r = Decide.judge(st); makeSeal(); out = plainOut(); step('네 기둥과 점수를 셈했습니다'); render(true);
    if (useAI && AI.kind() && st.kind !== 'crisis') {
      step('두 판을 맞대어 답을 씁니다', true);
      try { const a = await AI.ask(Brain.speakPrompt(text, st, r, prev ? diffText() : '', asked, Chat.recall(log, born(st.birth))), signal); if (me !== ticket) return; out = Brain.check(a, st, r); } catch (e) { if (me !== ticket) return; note = failed(e); }
    }
    done(); render(); $('notice').textContent = note; keep(); land();
  }
  function change(fn, text) { const n = copy(st); fn(n); if (JSON.stringify(n) === JSON.stringify(st)) return; const [me, signal] = begin(); prev = { st: copy(st), r, line: out && out.line }; st = n; finish(me, signal, text, '', true); }
  function makeSeal() { if (!r.school || !r.chart) return; const k = Saju.text(r.chart) + r.school; if (seal && seal.k === k) return; seal = { k, at: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }), t: r.years.map(y => `${y.y}년 ${y.up ? '오르막' : '내리막'}`).join(', ') }; }

  /* ---- 화면 ---- */
  const pt = x => Math.round(x) + '점', weights = s => { const t = s.crit.reduce((a, c) => a + c.w, 0) || 1; return s.crit.filter(c => c.w).map(c => `${c.name} ${Math.round(c.w / t * 100)}`).join(', '); };
  const calName = b => (b.cal === 'lunar' ? (b.leap ? '음력 윤달' : '음력') : '양력'), born = b => (b ? `${calName(b)} ${b.y}년 ${b.m}월 ${b.d}일${b.h == null ? ', 시각 모름' : ` ${b.h}시${b.i ? ' ' + b.i + '분' : ''}`}` : '모름');
  function rows() {
    const a = prev, S = (s, x) => (s.kind === 'decide' ? x.W.rows.map(w => `${w.name} ${pt(w.score)}`).join(', ') : ''), T = x => (x.chart ? Saju.text(x.chart) : '모름'), U = x => (x.years.length ? x.years.filter(y => y.up).map(y => y.y).join(', ') || '없음' : '안 봄');
    const D = s => [s.stake == null ? '' : '판돈 ' + ['작음', '보통', '큼'][s.stake], s.door == null ? '' : '되돌리기 ' + ['쉬움', '손해 보고', '못 함'][s.door]].filter(Boolean).join(', ') || '모름';
    return [['태어난 때', born(a.st.birth), born(st.birth)], ['네 기둥', T(a.r), T(r)], ['무게', weights(a.st), weights(st)], ['판돈과 문', D(a.st), D(st)], ['점수', S(a.st, a.r), S(st, r)], ['오르막 해', U(a.r), U(r)]].filter(x => x[1] !== x[2]).concat([['답', a.line || '', out.line]]);
  }
  const diffText = () => rows().map(x => `${x[0]}: ${x[1]} 에서 ${x[2]}`).join('; ');
  function show(x) { $('start').hidden = x !== 'start'; $('talk').hidden = x !== 'talk'; document.body.classList.toggle('home', x === 'start'); if (x === 'start') $('start').prepend($('back')); if (x === 'start') $('start').querySelector('.hello').after($('ways'), $('etc').parentElement); $('live').hidden = !cur; $('newt').hidden = !!cur; if (x === 'talk' && !cur) { $('newt').append($('ways'), $('etc').parentElement); $('say').placeholder = '고민을 적어 보세요'; } if (x === 'start') ledger(); }
  const para = list => list.map(t => el('p', { textContent: t }));

  const glue = t => t.replace(/\(/g, '\u2060(').replace(/\)(?=[가-힣])/g, ')\u2060');
  function render(mid) {
    const wantB = needs(); $('needbox').hidden = !wantB; birthName();
    if (wantB) { $('line').textContent = '생일을 알려 주시면 손님 사주로 봐 드립니다.'; for (const k of ['mirror', 'goal', 'now1', 'duo', 'together', 'askbox', 'diff', 'tabs', 'ipan', 'sapan', 'todobox', 'more']) $(k).hidden = true; $('say').placeholder = '더 물어보기'; birthForm($('needform'), 'nb', null, () => setBirth('nb')); return; }
    const rd = out.read && Fortune.on(st, r); $('read').hidden = !rd; if (rd) return reading(out.read, mid); $('years').hidden = false; $('ipan').dataset.tab = '이판 풀이'; $('ipanh').lastChild.textContent = '때를 봅니다';
    const plain = st.kind === 'crisis' || st.kind === 'danger', dec = st.kind === 'decide' && st.options.length > 1;
    $('mirror').textContent = out.mirror || ''; $('mirror').hidden = !out.mirror; Goal.mine(); Goal.offer($('goal'), !mid && out.goal, st.q);
    $('line').textContent = glue(out.line); const cs = out.cs; $('together').replaceChildren(...(cs && cs.flip ? [el('b', { textContent: '답이 뒤집히는 때 ' }), cs.flip] : cs ? [] : [out.together || ''])); $('together').hidden = cs ? !cs.flip : !out.together || r.act === 'hold'; $('now1').replaceChildren(...(cs && cs.todo ? [el('b', { textContent: '오늘 할 일 ' }), cs.todo] : [])); $('now1').hidden = !cs || !cs.todo; $('drop').textContent = out.drop; $('drop').hidden = !out.drop;
    $('diff').hidden = !prev || !!out.mirror; if (prev && !out.mirror) fill('diff', ...['', '고치기 전', '고친 뒤'].map(t => el('span', { className: 'h', textContent: t })), ...rows().flatMap(([a, b, c]) => [el('span', { textContent: a }), el('span', { textContent: b }), el('span', { textContent: c, className: b !== c ? 'ch' : '' })]));
    $('say').placeholder = dec ? '그게 아니라면 말씀하세요' : '더 물어보기';
    const il = Decide.ipanLine(st, r); $('duo').hidden = plain; $('duoi').textContent = cs ? cs.ipan : r.act === 'era' ? eraMore(il) : il; $('duoib').textContent = r.years.length ? '손님의 사주로 본 참고' : '누구에게나 같은 그해 이야기';
    $('duosbox').hidden = !dec && !cs; $('duos').textContent = cs ? cs.sapan : dec ? sapanLine() : '';
    ask(mid);
    axis(dec);
    gone.sapan = !(dec || plain || (!r.school && out.sapan.length)); fill('sapantext', ...para(out.sapan)); const sure = dec ? Decide.sureText(st, r) : ''; $('sure').textContent = sure; $('sure').hidden = !sure; $('scores').hidden = $('weights').hidden = !dec; $('sapan').querySelector('details').hidden = !dec; $('sapan').querySelector('.tag2').hidden = plain; $('sapanh').textContent = plain ? '먼저 하실 일' : '셈으로 닫습니다';
    if (dec) { fill('scores', ...r.W.rows.map(x => { const i = el('i'); i.style.width = (x.out ? 0 : x.score) + '%'; return el('div', { className: 'score' + (r.W.best && x.k === r.W.best.k ? ' best' : '') }, el('div', {}, el('span', { textContent: x.name + (x.out ? ` (뺌: ${x.out})` : '') }), el('b', { textContent: x.out ? '' : pt(x.score) })), el('div', { className: 'bar' }, i)); })); sliders(); scoreTable(); }
    gone.ipan = plain || !r.chart; fill('ipantext', ...para(out.ipan.length > 1 ? out.ipan.slice(1) : out.ipan)); pillars(); yearTable();
    $('seal').textContent = seal && r.school ? `사정을 듣기 전에 태어난 날만 보고 ${seal.at}에 잠근 줄: ${seal.t}.` : '';
    const cells = st.cells.length ? st.cells : dec ? [{ name: '쓸 일이 있나, 값은 맞나', pan: '사판', why: '점수로 셈합니다.' }, { name: '틀어지면 얼마나 아프고, 되돌릴 수 있나', pan: '사판', why: '두 판의 몫을 정합니다.' }, { name: '지금이 그때인가', pan: '이판', why: '셈으로 안 닫혀서 때를 봅니다.' }] : [];
    $('cellsbox').hidden = plain || !cells.length; fill('cells', ...cells.map(c => el('div', {}, el('dt', { textContent: c.pan, className: c.pan === '이판' ? 'i' : '' }), el('dd', { textContent: c.name + (c.why ? '. ' + c.why : '') }))));
    gone.todobox = !out.todo.length; fill('todo', ...out.todo.map(t => el('li', { textContent: t }))); $('sign').textContent = out.sign; $('blind').textContent = out.blind; $('blind').parentElement.hidden = !out.blind; tabs();
    $('endmsg').textContent = '';
  }
  /* 사주 풀이 한 장 */
  function reading(w, mid) {
    for (const k of ['mirror', 'goal', 'now1', 'duo', 'together', 'askbox', 'diff', 'drop']) $(k).hidden = true; $('line').textContent = mid ? '사주를 풀고 있습니다.' : glue(w.line); $('read').hidden = !!mid; $('say').placeholder = '더 물어보기';
    if (mid) { $('tabs').hidden = true; TABS.forEach(k => ($(k).hidden = true)); return; }
    const part = (h, t, sm) => (t ? el('section', {}, el('h3', {}, h, sm ? el('small', { textContent: sm }) : null), el('p', { textContent: t })) : null), P = { money: part('돈', w.money), job: part('일', w.work), love: part('사람과 인연', w.people) }, first = P[w.theme] ? [w.theme] : [], order = [...first, ...['money', 'job', 'love'].filter(k => !first.includes(k))].map(k => P[k]);
    const G = new Set(w.good.map(x => x.m)), B = new Set(w.bad.map(x => x.m)), moon = (list, c) => el('ul', { className: 'moons ' + c }, ...list.map(x => el('li', {}, el('b', { textContent: x.m + '월' }), el('span', { textContent: x.why.replace(/\.$/, '') + '.' }))));
    const strip = el('div', { className: 'strip', role: 'img', ariaLabel: `좋은 달 ${[...G].join(', ')}월, 조심할 달 ${[...B].join(', ')}월` }, ...Array.from({ length: 12 }, (_, k) => el('span', { className: G.has(k + 1) ? 'yes' : B.has(k + 1) ? 'no' : '', textContent: k + 1 })));
    const sex = w.sex ? null : el('section', {}, el('h3', { textContent: '지금 열 해' }), el('p', { textContent: '성별을 알려 주시면 열 해마다 바뀌는 큰 길까지 봅니다.' }), el('div', { className: 'chips' }, ...['남', '여'].map(t => el('button', { type: 'button', textContent: t, onclick: () => { st.birth = { ...st.birth, sex: t }; remember(st.birth); const [me, signal] = begin(); finish(me, signal, st.q, '', true); } }))));
    const L = [part('타고난 바탕', w.base), sex || part('지금 열 해', w.luck, w.span), part(`${w.y}년`, w.year, w.label), ...order]; if (first.length) L.unshift(L.splice(3, 1)[0]); const seen = w.sex && log.some(x => x.who === born(st.birth) && x.parts.some(p => p[0] === '타고난 바탕')), yp = part(`${w.y}년`, w.year, w.label);
    if (st.past && first.length) L.splice(1, L.length - 1, yp); else if (seen) { const i = first.length; L.splice(i, 2); }   // 한 번 말씀드린 바탕은 접어 둔다
    if (w.answer) L.unshift(part('물으신 것', w.answer)); const fold = seen || (st.past && first.length) ? el('details', {}, el('summary', { textContent: '타고난 바탕과 지금 열 해 다시 보기' }), el('p', { textContent: w.base }), el('p', { textContent: w.luck })) : null;
    fill('read', ...L.filter(Boolean), el('section', {}, el('h3', { textContent: `${w.y}년 열두 달` }), strip, el('h4', { textContent: '좋은 달' }), moon(w.good, 'yes'), el('h4', { textContent: '조심할 달' }), moon(w.bad, 'no')), el('section', { className: 'do' }, el('h3', { textContent: '이렇게 하세요' }), el('ol', {}, ...w.todo.map(t => el('li', { textContent: t }))), el('p', { className: 'soft', textContent: w.sign })), ...(fold ? [fold] : []));
    gone.sapan = gone.todobox = true; gone.ipan = false; $('ipan').dataset.tab = '내 여덟 글자'; $('ipanh').lastChild.textContent = '여덟 글자'; fill('ipantext', el('p', { textContent: `${Saju.SCHOOL[r.school].book}으로 읽었습니다. ${Saju.SCHOOL[r.school].how}` })); pillars(); $('years').hidden = true; $('seal').textContent = '';
    $('cross').hidden = $('cellsbox').hidden = true; $('blind').textContent = '사주는 맞는 비율을 잰 적이 없는 참고입니다. 손님의 형편과 상대의 마음은 여기에 없으니, 돈과 계약의 날짜는 실제 사정을 보고 정하세요.'; $('blind').parentElement.hidden = false; tabs(); $('endmsg').textContent = '';
  }
  /* 풀이는 눌렀을 때만 하나씩 편다. 위기와 병의 말씀에는 할 일을 바로 편다 */
  let tab = ''; const TABS = ['ipan', 'sapan', 'todobox', 'more'];
  function tabs() {
    const plain = st.kind === 'crisis' || st.kind === 'danger', on = TABS.filter(k => (plain ? k === 'sapan' : !gone[k])); if (plain) tab = 'sapan'; else if (!on.includes(tab)) tab = '';
    $('tabs').hidden = plain; fill('tabs', ...on.map(k => el('button', { type: 'button', textContent: $(k).dataset.tab, ariaExpanded: String(k === tab), onclick: () => { tab = tab === k ? '' : k; tabs(); if (tab) $('tabs').scrollIntoView({ block: 'start', behavior: 'smooth' }); } })));
    TABS.forEach(k => { $(k).hidden = k !== tab; });
  }
  const gone = {};
  /* 큰 줄에 못 담은 이판의 나머지: 어떻게 하나, 그다음 해는 */
  function eraMore(il) {
    const Y = r.moment.years, n = Y.slice(1).find(y => y.e !== Y[0].e), head = Decide.headline(st, r), rest = il.split('. ').slice(1).join('. ');
    return `${out.line === head ? '' : il.split('. ')[0] + '. '}${rest ? rest + ' ' : ''}${Y[0].y}년은 ${Decide.STEP[Y[0].e]} 해${n ? `이고, ${n.y}년부터는 ${Decide.STEP[n.e]} 해` : ''}입니다.`;
  }
  /* 무엇이 점수를 갈랐나 */
  function pull(k) {
    const o = st.options.map((x, i) => i).filter(i => i !== k), d = st.crit.filter(c => c.src !== 'none').map(c => ({ n: c.name, v: c.w * (c.s[k] - Math.max(...o.map(i => c.s[i]))) })).filter(x => x.v).sort((a, b) => b.v - a.v), up = d[0] && d[0].v > 0 ? d[0].n : '', dn = d.length > 1 && d[d.length - 1].v < 0 ? d[d.length - 1].n : '';
    return up ? ` 가장 크게 민 것은 「${up}」${dn ? `, 말린 것은 「${dn}」` : ''}입니다.` : '';
  }
  function sapanLine() {
    const W = r.W, b = W.best; if (!W.known) return r.act === 'hold' ? '아직 까닭을 못 들어서, 나중에 바꾸기 쉬운 쪽을 골랐습니다.' : '아직 까닭을 못 들어 점수는 못 매겼습니다.'; if (!b) return '두 쪽 모두 꼭 지킬 조건에 걸렸습니다.';
    return W.tie ? '점수가 거의 같습니다.' : `「${b.name}」 쪽이 ${Math.max(1, Math.round(W.gap))}점 앞섭니다.${pull(b.k)}`.replace(/「「|」」/g, x => x[0]);
  }
  const idle = () => document.body.classList.contains('home') || !cur;
  const needs = () => !st.birth && !st.skip && Fortune.need(st);
  function setBirth(id) {
    const x = readBirth(id), say = t => { const n = $(id + 'note'); n.className = 'bnote err'; n.textContent = t; };
    if (x.err || !x.b) return say(x.err || '생년월일을 적어 주세요. 예: 19900515'); if (same(x.b, idle() ? mem : st.birth)) { $('sheet').close(); return; }
    draft = {}; remember(x.b); if (document.activeElement) document.activeElement.blur(); if ($('sheet').open) $('sheet').close();
    if (idle()) return; const first = needs(); if (!first) { change(n => { n.birth = x.b; }, '태어난 날을 넣었습니다.'); } else { prev = null; st.birth = x.b; const [me, signal] = begin(); finish(me, signal, st.q, '', true); }
  }
  function ask(mid) {
    const mine = Decide.nextAsk(st, r); curAsk = out.cs ? out.cs.ask : out.ai && out.ask && !asked.length ? out.ask : out.ai && (out.mirror || asked.length > 1) ? null : out.ai && out.ask && !(mine && ['stake', 'door', 'opts'].includes(mine.id)) ? out.ask : mine;
    $('askbox').hidden = mid || !curAsk; if (!curAsk) return;
    $('askq').textContent = curAsk.q; const free = curAsk.q === Wish.Q1 || curAsk.id === 'wish'; $('askwhy').textContent = curAsk.input ? curAsk.why : free ? '아래 칸에 한 줄로 적으셔도 되고, 비슷한 것을 누르셔도 됩니다.' : ''; $('askwhy').hidden = !curAsk.input && !free; fill('askextra');
    fill('askchoices', ...(curAsk.choices || []).map((c, k) => el('button', { type: 'button', textContent: c, onclick: () => { const a = curAsk; asked.push(a.q); if (a.id === 'ai') hearSay(c, false); else if (a.id === 'wish') change(n => { n.wk = k; }, `${a.q} ${c}`); else if (a.id === 'cs') change(n => { n.cs = k; }, `${a.q} ${c}`); else change(n => Object.assign(n, Decide.answerAsk(st, a, k)), `${a.q} ${c}`); $('line').scrollIntoView({ block: 'center' }); } })));
    if (curAsk.input) $('askchoices').append(el('button', { type: 'button', textContent: '적으러 가기', onclick: () => $('say').focus() }));
  }
  function axis(dec) {
    const on = dec && st.go != null; $('cross').hidden = !on; if (!on) return;
    const live = r.W.rows, A = live[st.go], o = live.filter(x => x.k !== st.go).sort((a, b) => b.score - a.score)[0], sp = Math.max(6, Math.min(94, 50 + (A.out ? -44 : o.out ? 44 : (A.score - o.score) * 0.76))), ip = r.lean === 1 ? 88 : r.lean === 0 ? 50 : 12, mix = (sp * (100 - r.ip) + ip * r.ip) / 100;
    const put = (c, left, size, tag) => { const d = el('span', { className: 'dot ' + c }), t = el('span', { className: 'tag ' + c, textContent: tag }); d.style.left = left + '%'; d.style.width = d.style.height = size + 'px'; t.style.left = Math.max(14, Math.min(86, left)) + '%'; return [d, t]; };
    const kids = [el('span', { className: 'mid' }), ...put('s', sp, 16 + (100 - r.ip) / 5, `사판 ${r.ipd ? 100 - r.ip : 100}%`)]; kids.push(...put('i', ip, r.ipd ? 14 + r.ip / 2.5 : 14, r.ipd && r.ip ? `이판 ${r.ip}%` : '이판 (참고)')); if (r.ipd) { const x = el('span', { className: 'mix' }); x.style.left = mix + '%'; kids.push(x); }
    fill('axis', el('div', { className: 'axis' }, ...kids), el('div', { className: 'ends' }, el('span', { textContent: o.name }), el('span', { textContent: A.name })));
    $('axisnote').textContent = r.ipd ? (r.ip === 0 ? '크고 못 되돌리는 일이라 결론은 셈이 정하고, 이판은 참고로 봅니다.' : r.ip >= 50 ? '작고 되돌릴 수 있는 일이라 때와 마음에 반을 맡깁니다.' : '굵은 금이 두 판을 몫대로 더한 자리입니다. 크고 되돌리기 어려운 일일수록 이판의 몫이 줄어듭니다. 몫은 루미가 정한 규칙이며 실험으로 얻은 값이 아닙니다.') : st.noip ? `${st.noip} 이판은 참고로만 보세요.` : r.moment ? '물으신 때로 본 이판이라, 결론에는 셈을 쓰고 이판은 참고로 둡니다.' : '하루로 끝나는 작은 일이라 결론은 셈으로 냈습니다.';
  }
  function sliders() {
    const t = st.crit.reduce((a, c) => a + c.w, 0) || 1; if (drag != null && $('w' + drag) && $('weights').children.length === st.crit.length) { st.crit.forEach((c, i) => { $('w' + i + 'o').textContent = Math.round(c.w / t * 100) + '%'; }); return; }
    fill('weights', ...st.crit.map((c, i) => el('div', { className: 'w' }, el('label', { htmlFor: 'w' + i }, c.name, el('small', { textContent: { said: '손님 말씀', guess: '루미 짐작', none: '아직 모름' }[c.src] })), el('input', { id: 'w' + i, type: 'range', min: 0, max: 100, step: 5, value: c.w, oninput: e => slide(i, +e.target.value), onchange: () => slideEnd(i) }), el('output', { id: 'w' + i + 'o', textContent: Math.round(c.w / t * 100) + '%' }))));
  }
  let base = null;
  function slide(i, v) { if (drag == null) { base = { st: copy(st), r, line: out.line }; drag = i; if (ctl) ctl.abort(); ticket++; done(); } const n = copy(st); n.crit[i].w = v; if (!n.crit.some(c => c.w)) { n.crit[i].w = 5; } st = n; r = Decide.judge(st); prev = base; out = plainOut(); render(); }
  function slideEnd(i) { drag = null; const [me, signal] = begin(); finish(me, signal, `「${st.crit[i].name}」의 무게를 바꿨습니다.`, '', true); }
  function scoreTable() {
    fill('scoretable', el('tr', {}, el('th', { textContent: '100점 만점' }), ...st.options.map(o => el('th', { textContent: o }))), ...st.crit.map((c, i) => el('tr', {}, el('td', { textContent: c.name }), ...st.options.map((o, k) => el('td', {}, el('input', { type: 'number', min: 0, max: 100, value: Math.round(c.s[k]), ariaLabel: `${c.name}, ${o}`, onchange: e => { const v = Math.max(0, Math.min(100, Number(e.target.value) || 0)); change(n => { n.crit[i].s[k] = v; n.crit[i].src = 'said'; }, `${c.name} 점수를 고쳤습니다.`); } }))))));
  }
  function pillars() {
    const c = r.chart; $('pillars').hidden = $('basis').hidden = !c; if (!c) return;
    const box = (h, k, e) => el('div', { className: 'g e' + e }, h, el('i', { textContent: `${k} ${Saju.EL[e]}` })), no = () => el('div', { className: 'g none' }, '?', el('i', { textContent: '모름' }));
    fill('pillars', el('div', { className: 'ps' }, ...[['시', c.T], ['일(나)', c.D], ['월', c.M], ['년', c.Y]].map(([n, p]) => el('div', {}, el('small', { textContent: n }), p ? box(p.h[0], p.k[0], Saju.SE[p.s]) : no(), p ? box(p.h[1], p.k[1], Saju.BE[p.b]) : no()))));
    const o = Decide.judge(st, { basis: 'clock' }), diff = Saju.text(o.chart) !== Saju.text(c), T = [];
    if (st.birth.cal === 'lunar') T.push(`음력을 양력 ${c.solar.y}년 ${c.solar.m}월 ${c.solar.d}일로 바꿨습니다.`);
    T.push(c.T ? `${st.birth.city || '서울'}의 해 높이에 맞춘 시각으로 셈하고, 밤 11시에 날이 바뀐다고 봅니다.` : '시각을 모르셔서 여섯 글자로만 봅니다.');
    if (c.dst) T.push('그때는 서머타임이라 한 시간을 뺐습니다.');
    if (diff) T.push(`시계 시각 그대로 셈하면 ${Saju.text(o.chart)}이 되고, ${Decide.headline(st, o) === Decide.headline(st, r) ? '답은 같습니다.' : `답이 「${Decide.headline(st, o)}」로 바뀝니다. 태어난 시각을 한 번 더 확인해 주세요.`}`);
    if (c.near) T.push('절기가 바뀌는 때와 30분 안쪽이라, 시각이 조금만 달라도 달 기둥이 바뀝니다.'); if (c.termToday) T.push('절기가 바뀐 날에 나셔서, 시각에 따라 달 기둥이 바뀔 수 있습니다.');
    $('basis').textContent = T.join(' ');
  }
  function yearTable() {
    $('years').hidden = !r.school; if ($('years').hidden) return;
    fill('years', el('div', { className: 'scroll' }, el('table', { className: 'yr' }, el('tr', {}, el('th', { textContent: '읽는 눈' }), ...r.years.map(y => el('th', {}, String(y.y), el('br'), el('span', { className: 'soft', textContent: y.g.k })))),
      ...Object.entries(Saju.SCHOOL).map(([k, S]) => el('tr', { className: k === r.school ? 'on' : '' }, el('td', {}, el('button', { type: 'button', ariaPressed: String(k === r.school), textContent: S.name, title: S.book, onclick: () => change(n => { n.school = k; }, `${S.name}으로 다시 봐 주세요.`) })), ...Saju.years(r.chart, k, r.from).map(y => el('td', { className: y.up ? 'up' : 'dn', textContent: y.up ? '오르막' : '내리막' })))))));
  }

  /* ---- 남기기 ---- */
  const LK = 'lumi.ledger', read = () => { try { return JSON.parse(localStorage.getItem(LK)) || []; } catch (e) { return []; } }, write = x => { try { localStorage.setItem(LK, JSON.stringify(x)); return true; } catch (e) { return false; } };
  /* 대화 한 줄: 지금 묻고 답하는 것(cur)과 그 앞에 쌓인 것(log) */
  let log = [], cur = null, moreOld = false, acted = false;
  const join = (list, f) => list.map(f).join('\n');
  function parts() {
    if (needs()) return []; const w = Fortune.on(st, r) && out.read;
    if (w) return [['물으신 것', w.answer], ['타고난 바탕', w.base], ['지금 열 해', w.luck], [`${w.y}년`, w.year], ['돈', w.money], ['일', w.work], ['사람과 인연', w.people], [`${w.y}년 좋은 달`, join(w.good, x => `${x.m}월: ${x.why}`)], ['조심할 달', join(w.bad, x => `${x.m}월: ${x.why}`)], ['이렇게 하세요', join(w.todo, (x, k) => `${k + 1}. ${x}`)]].filter(x => x[1]);
    return [['', out.mirror || ''], ['이판', $('duo').hidden ? '' : $('duoi').textContent], ['사판', $('duo').hidden || $('duosbox').hidden ? '' : $('duos').textContent], ['', $('together').hidden ? '' : $('together').textContent], ['하실 일', st.kind === 'crisis' || st.kind === 'danger' ? out.sapan.join('\n') : join(out.todo, (x, k) => `${k + 1}. ${x}`)]].filter(x => x[1]);
  }
  function keep() {
    if (!cur) return; Object.assign(cur, { line: needs() ? $('line').textContent : out.line, parts: parts(), who: st.birth ? born(st.birth) : '', sad: st.kind === 'crisis', s: JSON.stringify({ st, out, asked, seal }) });
    if (!needs() && st.kind !== 'crisis' && cur.line) Count.used(); const c = cur; Chat.put(c).then(ok => { if (!ok && c === cur) $('notice').textContent = '이 창에서는 대화를 남길 수 없습니다. 닫으시면 사라집니다.'; });
  }
  const dayOf = t => new Date(t).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' });
  function oldTurn(c, i) {
    const first = c.parts.findIndex(p => !/바탕|열 해/.test(p[0])), P = ([h, t]) => el('section', {}, h ? el('h3', { textContent: h }) : null, ...t.split('\n').map(x => el('p', { textContent: x }))), rest = c.parts.filter((x, k) => k !== first);
    const d = i === 0 || dayOf(log[i - 1].t) !== dayOf(c.t) ? el('p', { className: 'day' }, el('span', { textContent: dayOf(c.t) })) : c.topic ? el('p', { className: 'day' }, el('span', { textContent: '새 주제' })) : null;
    return el('div', { className: 'old', id: 't-' + c.id }, d, el('p', { className: 'b you', textContent: c.q }), el('div', { className: 'b lumi first read' }, el('h2', { className: 'oline', textContent: glue(c.line || '답하기 전에 멈췄습니다.') }), first >= 0 ? P(c.parts[first]) : null,
      el('details', {}, el('summary', { textContent: rest.length ? '나머지 풀이 보기' : '더 보기' }), ...rest.map(P), el('button', { type: 'button', className: 'plain', textContent: '이 대화만 지우기', onclick: () => sure2('이 대화를 지울까요?', () => Chat.del(c.id), () => { log = log.filter(x => x.id !== c.id); drawLog(); if (!log.length && !cur) show('start'); }) }))));
  }
  function drawLog() { fill('log', ...log.map(oldTurn)); $('older').hidden = !moreOld; $('chatbox').hidden = !log.length && !cur; $('chatwhere').textContent = window.claude ? '손님의 클로드 계정에만 남습니다. 폰을 바꾸셔도 같은 계정으로 여시면 보입니다.' : '이 기기에만 남습니다. 저희 쪽으로 모으지 않습니다.'; }
  function close() { if (!cur) return; log.push(cur); $('log').append(oldTurn(cur, log.length - 1)); cur = null; $('chatbox').hidden = false; }
  function turn(q) { $('start').prepend($('back')); acted = true; moved = false; const topic = !cur && log.length > 0; close(); const t = Date.now(); cur = { id: 'c' + t.toString(36) + Math.random().toString(36).slice(2, 7), t, q, line: '', parts: [], topic }; $('you').textContent = q; $('line').textContent = '생각하고 있습니다.'; $('duo').hidden = $('together').hidden = true; $('live').querySelectorAll(':scope>section,:scope>#diff,:scope>nav').forEach(x => (x.hidden = true)); show('talk'); bring(); }
  /* 못 알아들은 말은 쌓지 않고 앞의 답으로 돌아간다 */
  function back() { if (!log.length) return; cur = log.pop(); $('log').lastChild.remove(); $('you').textContent = cur.q; }
  /* 새 답이 화면 밑에 깔려 있으면 물음이 위로 오게 올린다. 손으로 옮겨 보고 계시면 건드리지 않는다 */
  let moved = false; for (const k of ['touchmove', 'wheel']) addEventListener(k, () => { moved = true; }, { passive: true }); const land = () => { if (!moved) bring(); };
  const bring = () => $('live').scrollIntoView({ block: 'start' });
  function sure2(q, act, then) { $('sureh').textContent = q; $('sureerr').textContent = ''; $('sureyes').disabled = false; $('sureyes').textContent = '지우기'; $('sureyes').onclick = async () => { $('sureyes').disabled = true; $('sureyes').textContent = '지우는 중'; try { await act(); then(); $('sure2').close(); } catch (e) { $('sureerr').textContent = '아직 못 지웠습니다. 잠시 뒤에 다시 눌러 주세요.'; $('sureyes').disabled = false; $('sureyes').textContent = '지우기'; } }; $('sure2').showModal(); }
  $('sureno').onclick = () => $('sure2').close();
  $('wipe').onclick = () => sure2('지난 대화를 모두 지울까요?', () => { stop(); return Chat.clear(); }, () => { log = []; cur = null; moreOld = false; drawLog(); show('start'); });
  $('older').onclick = async () => { $('older').disabled = true; try { const x = await Chat.older(log.length ? log[0].t : cur.t), h = document.documentElement.scrollHeight, y = scrollY; log = [...x.list, ...log]; moreOld = x.more; drawLog(); scrollTo(0, y + document.documentElement.scrollHeight - h); } catch (e) { $('older').textContent = '못 불러왔습니다. 다시 누르기'; } $('older').disabled = false; };
  /* 지난 대화를 펴고, 마지막 물음은 이어서 물을 수 있게 되살린다 */
  function reopen(list) {
    if (!list.length) return; if (cur || document.body.classList.contains('busy')) { const have = new Set([...log.map(x => x.id), cur && cur.id]); log = [...list.filter(x => !have.has(x.id)), ...log].sort((a, b) => a.t - b.t); drawLog(); return; }
    log = list.slice(); const z = log[log.length - 1]; let s = null; try { s = z.s && JSON.parse(z.s); if (s && s.st && s.st.q && s.out) { const q = Decide.judge(s.st); st = s.st; asked = s.asked || []; seal = s.seal; r = q; out = s.out; prev = null; cur = log.pop(); } } catch (e) { cur = null; }
    drawLog(); if (cur) { $('you').textContent = cur.q; $('live').prepend($('back')); show('talk'); try { render(); } catch (e) { log.push(cur); cur = null; drawLog(); show('talk'); } } else show('talk'); birthName(); requestAnimationFrame(() => (cur ? bring() : scrollTo(0, document.documentElement.scrollHeight)));
  }
  function ledger() {
    const L = read(); $('ledger').hidden = !L.length;
    fill('ledgerlist', ...L.map((x, i) => el('div', { className: 'led' }, el('b', { textContent: x.line }), el('p', { className: 'soft', textContent: `${x.at}, ${x.q}${x.sign ? ' ' + x.sign : ''}` }), el('div', { className: 'row' }, el('select', { ariaLabel: '맞았나', onchange: e => { const l = read(); l[i].mark = e.target.value; write(l); } }, ...['아직 모름', '맞았음', '틀렸음'].map(t => el('option', { textContent: t, selected: t === x.mark }))), el('button', { type: 'button', textContent: '지우기', onclick: () => { const l = read(); l.splice(i, 1); write(l); ledger(); } })))));
  }

  /* ---- 태어난 날 기억하기: 이 기기, 클로드에서는 그 사람만 읽는 자리. 셈에 쓴 뒤에만 적고, 지우기 단추를 둔다 ---- */
  const BK = 'lumi.birth', okB = b => (b && typeof b === 'object' && Saju.solarDate(b) ? b : null); let mem = null, cloud = null, touched = false;
  function local(v) { try { if (v === undefined) return okB(JSON.parse(localStorage.getItem(BK))); if (v) localStorage.setItem(BK, JSON.stringify(v)); else localStorage.removeItem(BK); } catch (e) { /* 저장이 막힌 창 */ } return null; }
  const wait = (p, ms) => Promise.race([p, new Promise(q => setTimeout(() => q(null), ms))]);
  mem = local();
  const memory = !window.claude ? Promise.resolve() : (async () => { try {
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return;
    Chat.open(db, id).then(x => { moreOld = x.more; const now = [...log, ...(cur ? [cur] : [])].map(c => c.id).join(); if (!acted && now !== x.list.map(c => c.id).join()) { log = []; cur = null; if (!x.list.length) show('start'); } if (acted || !cur) reopen(x.list); drawLog(); }).catch(() => {});
    cloud = db.doc(`data/users/${id}/birth`); const s = await cloud.get(), b = s.exists ? okB(s.data().b) : null; if (b && !touched) { mem = b; showMem(); } } catch (e) { /* 기억 없이 간다 */ } })();
  let writing = Promise.resolve();
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function remember(b) { if (!b || same(b, mem)) return; touched = true; mem = b; local(b); writing = writing.then(() => wait(memory, 10000)).then(() => cloud && cloud.set({ b })).catch(() => {}); showMem(); }
  function forget() { touched = true; mem = null; local(null); writing = writing.then(() => wait(memory, 10000)).then(() => cloud && cloud.delete()).catch(() => { $('memline').textContent = '아직 못 지웠습니다. 잠시 뒤에 다시 눌러 주세요.'; }); draft = {}; showMem(); }
  function showMem() {
    $('membox').hidden = !mem; if (mem) $('memline').textContent = `${born(mem)}, 이 생일로 봅니다.`;
    $('bigbirth').classList.toggle('on', !!mem); $('bigbirth').replaceChildren(el('b', { textContent: mem ? `${calName(mem)} ${mem.y}년 ${mem.m}월 ${mem.d}일생` : '내 생일 넣기' }), el('span', { textContent: mem ? '이 생일로 봅니다. 눌러서 고치기' : '한 번만 넣으면 내 사주로 봐 드립니다' })); birthName();
  }
  /* 대화 화면의 생일 단추: 지금 어느 생일로 보고 있는지 늘 보인다 */
  function birthName() { const b = idle() ? mem : st.birth; $('mybirth').replaceChildren(...(b ? [el('small', { textContent: calName(b) }), ' ' + `${b.y}.${b.m}.${b.d}`] : ['내 생일 넣기'])); $('mybirth').classList.toggle('on', !!b); $('mybirth').ariaLabel = b ? `${born(b)} 사주로 보고 있습니다. 눌러서 고치기` : '내 생일 넣기'; }
  function openBirth() { draft = {}; birthForm($('sbform'), 'sb', idle() ? mem : st.birth || mem, () => setBirth('sb')); $('sheet').showModal(); }
  $('bigbirth').onclick = $('mybirth').onclick = openBirth; $('sheetx').onclick = () => $('sheet').close(); $('sheet').onclick = e => { if (e.target === $('sheet')) $('sheet').close(); };
  $('noborn').onclick = () => { st.skip = true; const [me, signal] = begin(); finish(me, signal, st.q, '', true); };
  $('forget').onclick = () => { forget(); $('sheet').close(); };

  /* ---- 처음 ---- */
  for (const [id, L] of [['sampleS', ['연봉은 오르는데 먼 회사로 옮길까 말까?', '차를 바꿀까 말까? 지금 차는 10년 됐어']], ['sampleI', ['내년 내 운은 어때?', '좋은 인연이 들어올까?']]]) L.forEach(t => $(id).append(el('button', { type: 'button', textContent: t, onclick: () => begin1(t) })));
  showMem(); DayView.start({ me: () => mem, read: s => { const D = Decide.readDate(s); return D && D.y >= 1900 && D.y <= new Date().getFullYear() ? D : null; }, saveMe: b => remember(b) });
  const onGo = (id, fn) => { const f = $(id); f.noValidate = true; f.onsubmit = e => e.preventDefault(); const b = f.querySelector('button.go, button[type=submit]'); b.type = 'button'; b.onclick = fn; f.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && !e.defaultPrevented && !e.isComposing) { e.preventDefault(); fn(); } }); };
  async function begin1(q) { if (!mem && window.claude) await wait(memory, 2500); st = Decide.blank(); draft = {}; st.birth = mem; out = null; hearSay(q, true); }
  Goal.start(q => begin1(q));
  onGo('askform', () => { const q = $('q').value.trim(); $('starterr').textContent = q ? '' : '궁금한 것을 한 줄 적어 주세요.'; if (!q) return; $('q').value = ''; begin1(q); });
  onGo('fixform', () => { const t = $('say').value.trim(); if (!t) return; $('say').value = ''; if (cur) hearSay(t, false); else begin1(t); });
  $('q').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('askform').querySelector('.send').click(); } });
  const stop = () => { if (ctl) ctl.abort(); ticket++; done(); };
  $('home').onclick = () => { acted = true; stop(); if (cur && !cur.line) keep(); close(); show('talk'); birthName(); $('say').value = ''; $('newt').scrollIntoView({ block: 'end' }); $('say').focus({ preventScroll: true }); };
  $('save').onclick = () => { const l = read(); l.unshift({ at: new Date().toLocaleDateString('ko-KR'), q: st.q.slice(0, 120), line: out.line, sign: out.sign, mark: '아직 모름' }); $('endmsg').textContent = write(l.slice(0, 50)) ? '이 기기에만 남겼습니다. 첫 화면에서 맞았는지 적으실 수 있습니다.' : '이 창에서는 남길 수 없습니다.'; };
  $('carry').onclick = async () => { const t = Fortune.on(st, r) ? Fortune.carry(st, r) : Brain.carry(st, r); try { await navigator.clipboard.writeText(t); $('endmsg').textContent = '복사했습니다. 쓰시는 AI에 붙여 넣으세요. 태어난 날 대신 사주 글자가 들어 있습니다.'; } catch (e) { const a = el('textarea', { value: t, rows: 6, ariaLabel: '복사할 글' }); $('endmsg').replaceChildren('아래 글을 복사하세요.', a); a.select(); } };
  onGo('keyform', () => { AI.setKey($('key').value); $('key').value = ''; state(); $('keymsg').textContent = AI.hasKey() ? '이었습니다. 이제 물으시면 AI가 답합니다. 빈칸으로 다시 누르면 끊깁니다.' : '끊었습니다.'; });
  function state() { $('aibox').hidden = AI.kind() === 'claude' || document.body.dataset.host === 'claude'; }
  AI.ready.then(state); state(); ledger();
  reopen(Chat.local()); drawLog();
})();
