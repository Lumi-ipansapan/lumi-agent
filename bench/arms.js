/* 되묻는 꼴 셋을 같은 자로 견주는 연습. 손님도 고르는 이도 작은 AI라서 사람 값이 아니다.
   w: 바람을 한 번 묻기 / q: 사정을 한 번 묻기 / n: 묻지 않기
   돌리는 법: GEMINI_KEY=... node bench/arms.js 나올파일.json   (숨은 사정은 다른 AI가 물음만 보고 짓는다) */
const fs = require('fs'), D = require('../app/decide.js'), C = require('../app/counsel.js'), out = process.argv[2] || 'arms.json';
const B = require('./questions.json'), Q = [...B.practice, ...B.practice2, ...B.goals].filter(x => { const s = D.understand(x.q); return C.on(s); });
const sleep = t => new Promise(r => setTimeout(r, t));
async function llm(text, temperature = 0.7) {
  for (let i = 0; i < 40; i++) { try { const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_KEY }, body: JSON.stringify({ contents: [{ parts: [{ text }] }], generationConfig: { temperature } }) }); const j = await r.json(); if (j.candidates) return j.candidates[0].content.parts.map(p => p.text || '').join('').trim(); } catch (e) { /* 다시 */ } await sleep(5000 + Math.min(i, 5) * 4000 + Math.random() * 3000); }
  throw new Error('AI가 답하지 않음');
}
const show = a => [a.mirror, a.line, `셈으로 보면: ${a.sapan}`, `때로 보면: ${a.ipan}`, a.flip && `답이 뒤집히는 때: ${a.flip}`, a.goal && `이렇게 잡을까요? ${a.goal.by}까지 ${a.goal.t}.`, `오늘 할 일: ${a.todo}`].filter(Boolean).join('\n');
async function talk(q, who, mode) {
  const st = D.understand(q); st.mode = mode; const T = []; let a = C.answer(st, D.judge(st)); T.push('상담: ' + show(a)); let taps = 0;
  while (a.ask && taps < 3) {
    const pick = await llm(`너는 이 사람이다: ${who}\n상담에서 받은 말:\n${T.join('\n')}\n상담이 한 가지를 더 묻는다: ${a.ask.q}\n${a.ask.choices.map((c, i) => `${i + 1}. ${c}`).join('\n')}\n이 사람이라면 몇 번을 누르겠나? 숫자 하나만.`, 0);
    const k = Math.max(0, Math.min(a.ask.choices.length - 1, +(pick.match(/\d/) || [1])[0] - 1)); T.push(`상담의 물음: ${a.ask.q}`, `손님: ${a.ask.choices[k]}`); if (a.ask.id === 'wish') st.wk = k; else st.cs = k; taps++; const before = a.line; a = C.answer(st, D.judge(st)); if (a.line !== before || a.mirror) T.push('상담: ' + show(a));
  }
  return { t: T.join('\n'), taps, wk: st.wk };
}
async function duel(q, who, x, y) {
  const one = async (a, b) => (await llm(`너는 이 사람이다: ${who}\n고민: ${q}\n두 곳에서 상담을 받았다.\n\n[가]\n${a}\n\n[나]\n${b}\n\n다음에 다른 고민이 생기면 어느 쪽에 다시 묻겠나? 첫 줄에 「가」나 「나」 한 글자만, 둘째 줄에 까닭 한 문장.`, 0)), F = s => (s.match(/[가나]/) || ['?'])[0];
  const p = await one(x, y), r = await one(y, x); return { v: (F(p) === '가') + (F(r) === '나'), why: [p, r] };
}
(async () => {
  const R = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out)) : []; const L = Q.filter(x => !R.some(r => r.id === x.id)); let next = 0;
  await Promise.all([0, 1].map(async () => { while (next < L.length) { const x = L[next++];
    const who = await llm(`고민 한 줄: 「${x.q}」\n이 고민을 가진 한국 사람 하나를 지어라. 나이와 형편, 마음속 사정을 세 문장으로. 사정 가운데 하나는 고민 한 줄에 안 보이는 것이어야 한다. 해결책은 쓰지 마라. 실제 사람 이름은 쓰지 마라.`, 1);
    const A = {}; for (const m of ['w', 'q', 'n']) A[m] = await talk(x.q, who, m);
    const d = { wq: await duel(x.q, who, A.w.t, A.q.t), wn: await duel(x.q, who, A.w.t, A.n.t), qn: await duel(x.q, who, A.q.t, A.n.t) }; R.push({ ...x, who, A, d }); fs.writeFileSync(out, JSON.stringify(R, null, 1)); } }));
  for (const [k, name] of [['wq', '바람 묻기 대 사정 묻기'], ['wn', '바람 묻기 대 안 묻기'], ['qn', '사정 묻기 대 안 묻기']]) console.log(name, `표 ${R.reduce((s, r) => s + r.d[k].v, 0)}/${R.length * 2}, 두 번 다 앞쪽 ${R.filter(r => r.d[k].v === 2).length}, 두 번 다 뒤쪽 ${R.filter(r => r.d[k].v === 0).length}, 고민 ${R.length}`);
  console.log('바람 갈래에서 고른 말(1, 2, 둘 다 아님):', [0, 1, 2].map(k => R.filter(r => r.A.w.wk === k).length).join(', '));
})();
