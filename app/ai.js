/* AI 잇기. claude.ai 안에서 열리면 그 Claude에게 묻고, 아니면 손님이 넣은 Gemini 열쇠로 묻는다. 둘 다 없으면 null. */
(function (root) {
  'use strict';
  const KEY = 'lumi.key'; let sample = null, mem = '';
  const store = { get() { try { return sessionStorage.getItem(KEY) || mem; } catch (e) { return mem; } }, set(v) { mem = v; try { v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY); } catch (e) { /* 저장이 막힌 창 */ } } };
  const MODELS = ['gemini-4-helium', 'gemini-flash-latest', 'gemini-3.5-flash', 'gemini-3.5-flash-lite'], rest = {};
  const ready = (async () => { try { if (root.claude && root.claude.use) sample = await root.claude.use('sample'); } catch (e) { sample = null; } })();
  const pull = t => { const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b < a) throw new Error('bad-json'); return JSON.parse(t.slice(a, b + 1)); };
  async function one(m, prompt, signal) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', signal, headers: { 'content-type': 'application/json', 'x-goog-api-key': store.get() }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', thinkingConfig: { thinkingLevel: 'low' } } }) });
    if (r.status === 401 || r.status === 403 || (r.status === 400 && /API.?key/i.test(await r.clone().text()))) throw Object.assign(new Error('key'), { code: 'key' });
    if (!r.ok) { rest[m] = Date.now() + 60000; throw Object.assign(new Error('http ' + r.status), { code: r.status === 429 ? 'rate_limited' : '' }); }
    const d = await r.json(); return pull(d.candidates[0].content.parts.map(p => p.text || '').join(''));
  }
  /* 앞 모델이 실패하거나 12초 안에 답이 없으면 다음 모델도 부른다. 먼저 온 바른 답을 쓴다 */
  function gemini(prompt, signal) {
    const list = [...MODELS].sort((a, b) => (rest[a] > Date.now()) - (rest[b] > Date.now())), c = new AbortController(); let next = 0, open = 0, over = false, timer;
    return new Promise((ok, no) => {
      const end = (f, v) => { if (over) return; over = true; clearTimeout(timer); clearTimeout(cap); signal.removeEventListener('abort', stop); f(v); c.abort(); };
      const stop = () => end(no, new Error('aborted')), cap = setTimeout(() => end(no, new Error('timeout')), 75000);
      const go = () => { clearTimeout(timer); if (over || next >= list.length) return; const m = list[next++]; open++; timer = setTimeout(go, 12000); one(m, prompt, c.signal).then(v => end(ok, v), e => { open--; if (e.code === 'key') return end(no, e); if (next < list.length) go(); else if (!open) end(no, e); }); };
      signal.addEventListener('abort', stop); if (signal.aborted) stop(); else go();
    });
  }
  async function ask(prompt, signal, o = {}) {
    await Promise.race([ready, new Promise(r => setTimeout(r, window.claude ? 6000 : 300))]);
    if (sample) { const r = await sample(prompt, { signal, cache: false, ...(o.deep ? { modelTier: 'complex' } : {}), ...(o.onText ? { onText: x => o.onText(x.text) } : {}) }); return pull(r.text); }
    if (store.get()) return gemini(prompt, signal);
    return null;
  }
  root.AI = { ask, ready, kind: () => (sample ? 'claude' : store.get() ? 'gemini' : ''), setKey: v => store.set(v.trim()), hasKey: () => !!store.get() };
})(self);
