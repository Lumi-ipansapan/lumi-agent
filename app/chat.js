/* 대화 쌓아 두기. 클로드 안에서는 그 사람만 읽는 자리(data/users/<id>/lists/chat)에, 공개 주소에서는 손님 기기에만 둔다. */
(function (root, make) { if (typeof module !== 'undefined' && module.exports) module.exports = make(); else root.Chat = make(root); })(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';
  const KEY = 'lumi.chat', CAP = 300, PAGE = 30; let box = null, col = null, chain = Promise.resolve();
  const slim = r => { const { s, p, ...x } = r; return x; }, ok = r => r && typeof r === 'object' && typeof r.id === 'string' && /^[\w-]+$/.test(r.id) && Number.isFinite(r.t) && typeof r.q === 'string' && Array.isArray(r.parts);
  const readL = () => { if (box) return box; try { box = (JSON.parse(root.localStorage.getItem(KEY)) || []).filter(ok); } catch (e) { box = []; } return box; };
  function saveL() { box.sort((a, b) => a.t - b.t); if (box.length > CAP) box = box.slice(-CAP); for (let n = box.length; n > 0; n = n >> 1) { try { root.localStorage.setItem(KEY, JSON.stringify(box.slice(-n).map((r, i, a) => (i === a.length - 1 ? r : { ...slim(r), ...(r.p ? { p: 1 } : {}) })))); return true; } catch (e) { /* 자리가 모자라면 옛것부터 줄인다 */ } } try { root.localStorage.removeItem(KEY); } catch (e) { /* 저장이 막힌 창 */ } return !box.length; }
  const line = f => { const p = chain.then(f); chain = p.catch(() => {}); return p; };
  const push = r => line(async () => { if (!col) return; const now = readL().find(x => x.id === r.id); if (!now) return; const { p, ...body } = now; const at = JSON.stringify(body); await col.doc(r.id).set(JSON.parse(at)); const z = readL().find(x => x.id === r.id); if (z && JSON.stringify((({ p, ...q }) => q)(z)) === at) { delete z.p; saveL(); } });
  /* 하나를 적는다. 못 올린 것은 기기에 표시해 두었다가 다음에 올린다 */
  function put(r) { const L = readL(), i = L.findIndex(x => x.id === r.id), n = { ...JSON.parse(JSON.stringify(r)), p: 1 }; if (i < 0) L.push(n); else L[i] = n; const here = saveL(); return col ? push(n).then(() => true, () => here) : Promise.resolve(here); }
  /* 자리를 잇고 지난 대화를 읽는다. 읽지 못하면 null. 빈 것과 못 읽은 것을 가른다 */
  async function open(db, id) {
    const c = db.collection(`data/users/${id}/lists/chat`), s = await c.orderBy('t', 'desc').limit(PAGE).get(); col = c;
    const got = s.docs.map(d => d.data()).filter(ok), have = new Set(got.map(x => x.id)), wait = readL().filter(x => x.p); wait.forEach(r => push(r).catch(() => {}));
    if (!(s.metadata && s.metadata.fromCache)) { box = [...got.map(x => JSON.parse(JSON.stringify(x))).filter(x => !wait.some(w => w.id === x.id)), ...wait]; saveL(); }
    return { list: [...got.filter(x => !wait.some(w => w.id === x.id)), ...wait].sort((a, b) => a.t - b.t), more: got.length === PAGE && have.size === PAGE };
  }
  async function older(t) { if (!col) return { list: [], more: false }; const s = await col.where('t', '<', t).orderBy('t', 'desc').limit(PAGE).get(), L = s.docs.map(d => d.data()).filter(ok); return { list: L.sort((a, b) => a.t - b.t), more: L.length === PAGE }; }
  const del = id => line(async () => { if (col) await col.doc(id).delete(); box = readL().filter(x => x.id !== id); saveL(); });
  const clear = () => line(async () => { if (col) for (let k = 0; k < 900; k++) { const s = await col.orderBy('t', 'desc').limit(PAGE).get(); if (!s.docs.length) break; for (const d of s.docs) await col.doc(d.id).delete(); } box = []; saveL(); });
  /* 루미에게 넘길 앞 이야기. 가까운 셋은 알맹이까지, 그 앞은 한 줄씩, 길면 옛것부터 뺀다 */
  function recall(list, who, max = 2200) {
    const L = list.filter(r => r.line && !r.sad && (!r.who || !who || r.who === who)).slice(-14), out = []; let n = 0;
    for (let i = L.length - 1; i >= 0; i--) { const r = L[i], near = L.length - i <= 3, day = new Date(r.t), t = `(${day.getMonth() + 1}월 ${day.getDate()}일) 물음: ${r.q.slice(0, near ? 200 : 60)} / 답: ${r.line.slice(0, 80)}${near ? ' ' + r.parts.filter(p => !/바탕|열 해/.test(p[0])).slice(0, 2).map(p => p[1]).join(' ').slice(0, 260) : ''}`; if (n + t.length > max) break; n += t.length; out.unshift(t); }
    return out.join('\n');
  }
  return { put, open, older, del, clear, recall, local: () => readL().map(slim2), KEY };
  function slim2(r) { const { p, ...x } = r; return x; }
});
