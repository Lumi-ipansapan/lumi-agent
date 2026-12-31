/* 손님이 「이걸로 할게요」 한 목표를 이 기기에만 적어 두고, 다시 오시면 첫 화면에서 어떻게 됐는지 묻는다. 어디에도 보내지 않는다. */
(function (root) {
  'use strict';
  const KEY = 'lumi.goals', $ = id => document.getElementById(id), el = (t, a = {}, ...c) => { const e = Object.assign(document.createElement(t), a); e.append(...c); return e; };
  const load = () => { try { const x = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(x) ? x.filter(g => g && /^\d{8}$/.test(g.d) && typeof g.t === 'string') : []; } catch (e) { return []; } }, save = L => { try { localStorage.setItem(KEY, JSON.stringify(L.slice(0, 5))); return true; } catch (e) { return false; } };
  let again = () => {};
  const same = (a, b) => a.d === b.d && a.t === b.t;
  function offer(box, g, q) {
    box.hidden = !g; if (!g) return; const have = load().some(x => same(x, g)), p = el('p', {}, el('b', { textContent: '이렇게 잡을까요? ' }), `${g.by}까지 ${g.t}.`);
    const msg = t => box.replaceChildren(p, el('span', { className: 'soft', role: 'status', textContent: t })), OK = '적어 두었습니다. 다시 오시면 첫 화면에서 어떻게 됐는지 여쭙겠습니다. 이 기기에만 남습니다.';
    if (have) return msg(OK);
    box.replaceChildren(p, el('button', { type: 'button', className: 'go', textContent: '네, 이걸로 할게요', onclick: () => { const ok = save([{ ...g, q }, ...load()]); msg(ok ? OK : '이 창에서는 적어 둘 수 없습니다. 달력에 직접 적어 주세요.'); if (ok) mine(); } }));
  }
  function mine() {
    const L = load().slice(0, 2); $('mygoal').hidden = !L.length;
    $('mygoal').replaceChildren(...L.map(g => { const n = root.Wish.left(g.d), drop = () => save(load().filter(x => !same(x, g))), box = el('div', { className: 'goal' });
      box.append(el('p', {}, el('b', { textContent: n > 0 ? `${n}일 남은 목표 ` : n === 0 ? '오늘까지인 목표 ' : '날이 지난 목표 ' }), g.t + '. 어떻게 됐습니까?'), el('div', { className: 'chips' },
        el('button', { type: 'button', textContent: '됐어요', onclick: () => { drop(); box.replaceChildren(el('p', { role: 'status', textContent: '해내셨습니다. 다음 고민도 적어 보세요.' })); } }),
        el('button', { type: 'button', textContent: '모자라요', onclick: () => { box.replaceChildren(el('p', { textContent: '무엇이 모자랐습니까? 목표가 틀린 것이 아니라 크기가 안 맞은 것일 수 있습니다.' }), el('div', { className: 'chips' }, ...[['반으로 줄여 이레 더', 0], ['이 고민을 다시 묻기', 1], ['그만두기', 2]].map(([t, k]) => el('button', { type: 'button', textContent: t, onclick: () => { drop(); if (k === 0) save([{ ...root.Wish.goal(7, '지난 목표의 반만 한다: ' + g.t.replace(/^지난 목표의 반만 한다: /, '')), q: g.q }, ...load()]); mine(); if (k === 1) again(g.q); } })))); } })));
      return box; }));
  }
  root.Goal = { offer, mine, start: f => { again = f; mine(); } };
})(self);
