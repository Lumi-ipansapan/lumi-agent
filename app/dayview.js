/* 날 잡기 화면: 묻기, 고른 날 셋, 잡아 둔 날과 할 일, 식구가 보낸 날. 식구의 생일은 이 기기에만 둔다. */
(function (root) {
  'use strict';
  const $ = id => document.getElementById(id), KP = 'lumi.people', KD = 'lumi.days', WHO = ['배우자', '자녀', '어머니', '아버지', '동업자', '상대방'];
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(k => k != null)); return n; };
  const load = k => { try { const x = JSON.parse(localStorage.getItem(k)); return Array.isArray(x) ? x : []; } catch (e) { return []; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const okB = b => b && typeof b === 'object' && Saju.solarDate(b), people = () => load(KP).filter(p => p && typeof p.name === 'string' && okB(p.birth)).slice(0, 6), days = () => load(KD).filter(d => d && Days.KIND[d.kind] && Days.unkey(d.day) != null).map(d => ({ ...d, done: Array.isArray(d.done) ? d.done : [] }));
  const calName = b => (b.cal === 'lunar' ? (b.leap ? '음력 윤달' : '음력') : '양력'), born = b => `${calName(b)} ${b.y}.${b.m}.${b.d}`, HOME = 'https://lumi-ipansapan.github.io/lumi-agent/';
  let io = null, ask = { kind: '이사', span: 90, week: '', son: false, from: null, to: null }, off = new Set(), stored = true;
  const show = () => { if (!$('dayd').open) $('dayd').showModal(); $('dayd').scrollTop = 0; }, body = (...k) => $('daybody').replaceChildren(...k.filter(Boolean));
  const chips = (name, list, now, on) => el('div', { className: 'chips pick', role: 'group', ariaLabel: name }, ...list.map(([v, t]) => el('button', { type: 'button', textContent: t, ariaPressed: String(v === now), onclick: () => on(v) })));

  /* 생일 한 칸: 이름표는 고르게 해서 진짜 이름을 적지 않게 한다 */
  function birthRow(who, done) {
    const date = el('input', { type: 'text', inputMode: 'numeric', autocomplete: 'off', placeholder: '예: 19900515', ariaLabel: '생년월일' }), cal = el('select', { ariaLabel: '달력' }, ...[['solar', '양력'], ['lunar', '음력'], ['leap', '음력 윤달']].map(([v, t]) => el('option', { value: v, textContent: t }))), name = who ? null : el('select', { ariaLabel: '누구' }, ...WHO.map(t => el('option', { value: t, textContent: t }))), err = el('p', { className: 'err' }); err.setAttribute('role', 'alert');
    const go = () => { const D = io.read(date.value.trim()), b = D && { ...D, h: null, i: null, cal: cal.value === 'solar' ? 'solar' : 'lunar', leap: cal.value === 'leap', sex: null, city: '서울' }; if (!b) { err.textContent = '생년월일은 숫자 여덟 자리로 적어 주세요. 예: 19900515'; return; } if (!okB(b)) { err.textContent = '그 날은 달력에 없습니다. 음력인지 양력인지 한 번 더 봐 주세요.'; return; } done(b, name ? name.value : who); };
    date.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); go(); } });
    return el('div', { className: 'addp' }, el('div', { className: 'row' }, name, date, cal), el('button', { type: 'button', textContent: who ? '넣기' : '식구 넣기', onclick: go }), err);
  }
  function form(adding) {
    const P = people(), me = io.me(), all = [...(me ? [{ name: '나', birth: me }] : []), ...P], again = () => form();
    const list = all.map((p, i) => el('div', { className: 'who' + (off.has(p.name) ? ' off' : '') }, el('button', { type: 'button', ariaPressed: String(!off.has(p.name)), onclick: () => { if (off.has(p.name)) off.delete(p.name); else off.add(p.name); form(); } }, el('b', { textContent: p.name }), el('span', { textContent: born(p.birth) })), p.name === '나' && me && i === 0 ? null : el('button', { type: 'button', className: 'plain', textContent: '빼기', ariaLabel: `${p.name} 빼기`, onclick: () => { save(KP, P.filter(x => x !== p)); off.delete(p.name); form(); } })));
    body(
      el('h3', { textContent: '무슨 날입니까?' }), chips('무슨 날', Days.KEYS.map(k => [k, Days.label(k)]), ask.kind, v => { ask.kind = v; if (v !== '이사') ask.son = false; form(); }),
      el('h3', { textContent: '누구에게 맞출까요?' }), ...list,
      !me ? birthRow('나', b => { io.saveMe(b); form(); }) : adding || !P.length ? birthRow('', (b, n) => { const same = P.filter(x => x.name.replace(/ \d$/, '') === n).length; if (P.length < 6) stored = save(KP, [...P, { name: same ? `${n} ${same + 1}` : n, birth: b }]); form(); }) : P.length < 6 ? el('button', { type: 'button', className: 'plain', textContent: '식구 더 넣기', onclick: () => form(true) }) : null,
      el('p', { className: 'soft', textContent: stored ? '생일은 이 기기에만 둡니다. 다음에는 다시 안 적으셔도 됩니다.' : '이 창에서는 식구를 남길 수 없습니다.' }),
      el('h3', { textContent: '언제쯤입니까?' }), chips('언제쯤', [...(ask.from != null ? [[0, range()]] : []), [30, '한 달 안'], [90, '석 달 안'], [180, '여섯 달 안']], ask.from != null ? 0 : ask.span, v => { if (v) { ask.span = v; ask.from = ask.to = null; } form(); }),
      chips('요일', [['', '아무 요일'], ['work', '평일만'], ['end', '주말만']], ask.week, v => { ask.week = v; form(); }),
      ask.kind === '이사' ? chips('손 없는 날', [[false, '손 있는 날도'], [true, '손 없는 날만']], ask.son, v => { ask.son = v; form(); }) : null,
      el('button', { type: 'button', className: 'go wide', textContent: '좋은 날 셋 고르기', onclick: () => { const L = [...(io.me() ? [{ name: '나', birth: io.me() }] : []), ...people()].filter(p => !off.has(p.name)); result(L); } }));
  }
  const range = () => { const a = Days.ymd(ask.from), b = Days.ymd(ask.to); return `${a.y}년 ${a.m}월${a.m === b.m ? '' : ` ~ ${b.m}월`}`; };
  const big = t => { const d = Days.ymd(t); return el('div', { className: 'big' }, `${d.m}월 ${d.d}일 `, el('small', { textContent: `${Days.say(t).split(' ').pop()}, ${Days.left(t)}` })); };
  function result(who) {
    const r = Days.find({ ...ask, from: ask.from != null ? ask.from - 864e5 : Days.today(), days: ask.from != null ? Math.round((ask.to - ask.from) / 864e5) + 1 : ask.span, people: who }), note = el('p', { className: 'soft' }); note.setAttribute('role', 'status');
    if (r.list.length) root.Count.used();
    body(el('p', { className: 'soft', textContent: r.list.length ? `${Days.dayName(ask.kind)}로 ${ask.from != null ? range() + '의 ' : ''}${r.seen}일을 모두 셈해, 옛 책이 피하라는 날과 명절 ${r.weak}일${who.length ? `, 띠와 부딪치는 날 ${r.hit}일` : ''}을 빼고 골랐습니다.` : '' }),
      ...(r.list.length ? r.list.map((x, k) => { const w = Days.why(x, ask.kind); return el('section', { className: 'dcard' }, big(x.t), el('p', {}, el('b', { className: 'i', textContent: '이판 ' }), w.i), el('p', {}, el('b', { className: 's', textContent: '사판 ' }), w.s), el('button', { type: 'button', className: k ? '' : 'go', textContent: '이 날로 잡기', onclick: () => take(ask.kind, x.t) })); }) : [el('p', { textContent: '그 조건에는 맞는 날이 없습니다. 기간을 늘리거나 요일을 풀어 보세요.' })]),
      r.list.length ? el('button', { type: 'button', className: 'wide', textContent: '식구에게 보내 고르게 하기', onclick: () => send(`${Days.dayName(ask.kind)} 셋을 골랐어요. 어느 날이 좋은지 골라 주세요.\n${r.list.map(x => Days.say(x.t)).join('\n')}`, Days.link(HOME, ask.kind, r.list.map(x => x.t)), note) }) : null, note,
      r.list.length ? el('p', { className: 'soft', textContent: '보내는 글에는 날짜만 들고 생일은 안 들어갑니다. 날의 좋고 나쁨은 옛 책의 읽기이며, 맞는지 재어 본 적은 없습니다.' }) : null,
      el('button', { type: 'button', className: 'plain', textContent: '조건 고치기', onclick: () => form() })); $('dayd').scrollTop = 0;
  }
  async function send(text, url, note) {
    const all = `${text}\n${url}`; try { if (navigator.share) { await navigator.share({ text: all }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(all); note.textContent = '복사했습니다. 카톡에 붙여 넣으세요.'; } catch (e) { const a = el('textarea', { value: all, rows: 5, ariaLabel: '보낼 글' }); note.replaceChildren('아래 글을 복사하세요.', a); a.select(); }
  }
  function take(kind, t) { const L = days().filter(d => !(d.kind === kind && d.day === Days.key(t))); L.push({ kind, day: Days.key(t), done: [] }); const ok = save(KD, L.sort((a, b) => (a.day < b.day ? -1 : 1)).slice(-20)); mine(); plan(kind, t, ok); }
  /* 잡아 둔 날: 할 일을 날짜 차례로 */
  function plan(kind, t, ok = true) {
    const k = Days.key(t), now = Days.today(), D = () => days().find(d => d.kind === kind && d.day === k) || { done: [] };
    body(el('h3', { textContent: Days.dayName(kind) }), big(t), ok ? null : el('p', { className: 'err', textContent: '이 창에서는 남길 수 없습니다. 달력에 넣어 두세요.' }),
      el('h3', { textContent: '그날까지 할 일' }), ...Days.todo(kind, t).map(x => { const c = el('input', { type: 'checkbox', checked: D().done.includes(x.n), onchange: () => { const L = days(), d = L.find(y => y.kind === kind && y.day === k); if (!d) return; d.done = c.checked ? [...d.done, x.n] : d.done.filter(n => n !== x.n); save(KD, L); mine(); } }), s = Days.ymd(x.t); return el('label', { className: 'todo1' + (x.t <= now ? ' now' : '') }, c, el('span', {}, el('b', { textContent: x.n ? `${s.m}월 ${s.d}일` : '그날' }), ' ' + x.x)); }),
      el('button', { type: 'button', className: 'go wide', textContent: '내 달력에 넣기', onclick: () => { const u = URL.createObjectURL(new Blob([Days.ics(kind, t, HOME + '#my')], { type: 'text/calendar' })), a = el('a', { href: u, download: `lumi-${k}.ics` }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); } }),
      el('p', { className: 'soft', textContent: '할 일마다 그날 아침 아홉 시에 손님 달력이 알려 드립니다.' }),
      el('div', { className: 'chips' }, el('button', { type: 'button', textContent: '다른 날 잡기', onclick: () => { ask.kind = kind; form(); } }), el('button', { type: 'button', className: 'plain', textContent: '이 날 지우기', onclick: () => { save(KD, days().filter(d => !(d.kind === kind && d.day === k))); mine(); $('dayd').close(); } })));
    show();
  }
  /* 첫 화면 맨 위: 잡아 둔 날과 다음 할 일 하나 */
  function mine() {
    const now = Days.today(), L = days().filter(d => Days.unkey(d.day) >= now - 3 * 864e5); $('mydays').hidden = !L.length;
    $('mydays').replaceChildren(...L.slice(0, 3).map(d => { const t = Days.unkey(d.day), n = Days.todo(d.kind, t).find(x => !d.done.includes(x.n)); return el('button', { type: 'button', className: 'myday', onclick: () => plan(d.kind, t) }, el('b', { textContent: `${Days.label(d.kind)} ${Days.left(t)}` }), el('span', { textContent: n ? `다음 할 일: ${n.x}` : '할 일을 다 하셨습니다.' })); }));
  }
  /* 식구가 보낸 날 셋 */
  function got(x) {
    const now = Days.today(), me = io.me(), note = el('p', { className: 'soft' }); note.setAttribute('role', 'status');
    if (me) root.Count.used();
    body(el('h3', { textContent: `${Days.dayName(x.kind)}을 골라 달라고 보내셨습니다` }), me ? null : el('p', { textContent: '내 생일을 넣으시면 나와 부딪치는 날이 있는지 바로 보입니다. 생일은 이 기기에만 둡니다.' }), me ? null : birthRow('나', b => { io.saveMe(b); got(x); }),
      ...x.list.map(t => { const c = me && Days.check(t, me); return el('section', { className: 'dcard' }, big(t), c ? el('p', { className: c.ok ? '' : 'err', textContent: c.t }) : null, t < now ? el('p', { className: 'soft', textContent: '이미 지난 날입니다.' }) : el('div', { className: 'chips' }, el('button', { type: 'button', className: 'go', textContent: '이 날이 좋아요', onclick: () => send(`${Days.dayName(x.kind)}은 ${Days.say(t)}이 좋아요.`, Days.link(HOME, x.kind, [t]), note) }), el('button', { type: 'button', textContent: '나도 잡아 두기', onclick: () => take(x.kind, t) }))); }), note,
      el('button', { type: 'button', className: 'wide', textContent: '내 날도 잡아 보기', onclick: () => form() })); show();
  }
  function counting() {
    const C = root.Count; $('countbox').hidden = !C.here; if (!C.here) return; const on = C.on();
    $('countline').textContent = on ? '몇 분이 쓰시는지 알려고, 처음 쓰실 때와 다른 날 다시 쓰실 때 「+1」만 Abacus라는 공짜 숫자판에 보냅니다. 되묻는 말 두 가지를 반반 보여 드리고 어느 쪽이 나은지도 함께 셉니다. 생일과 물음은 안 보냅니다. 다른 누리집처럼 접속 주소는 그쪽에 보일 수 있습니다.' : '이 기기는 세지 않습니다.'; $('countoff').textContent = on ? '세지 않기' : '다시 세기'; $('countoff').onclick = () => { C.set(!on); counting(); };
  }
  root.DayView = {
    open(d) {
      if (!d) { form(); show(); return; } ask = { ...ask, kind: d.kind, from: d.from, to: d.to, week: d.week, son: d.son };
      /* 말에 적으신 식구는 이번 셈에만 쓴다. 남기는 것은 손님이 직접 넣으셨을 때만 */
      const me = io.me(), who = d.people.length ? d.people : me ? [{ name: '나', birth: me }] : []; if (who.length) result(who); else form(); show();
    },
    start(x) {
      io = x; $('dayopen').onclick = () => root.DayView.open(); $('dayx').onclick = () => $('dayd').close(); $('dayd').onclick = e => { if (e.target === $('dayd')) $('dayd').close(); }; mine(); counting();
      const look = () => { const g = Days.open(location.hash); if (g) got(g); else if (location.hash === '#my') { const L = days().filter(d => Days.unkey(d.day) >= Days.today()); if (L.length) plan(L[0].kind, Days.unkey(L[0].day)); else root.DayView.open(); } }; look(); addEventListener('hashchange', look);
    }
  };
})(self);
