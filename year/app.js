{
const X = self.TEXT, U = X.ui, E = self.Engine, A = self.ART, I = self.ICHING, M = self.More, $ = q => document.querySelector(q), HOUSE = 'https://github.com/Lumi-ipansapan/lumi-agent';
const S = { l: /[?&]ko\b/.test(location.search) ? 1 : /[?&]en\b/.test(location.search) ? 0 : /^ko/i.test(navigator.language || '') ? 1 : 0, view: 'home', birth: null, chart: null, tarot: null, toss: null, coins: null, month: null, test: null, plum: null, runes: null, sand: null, want: '', ask: '', seen: {} };
const t = (k, v) => fill(U[k][S.l], v), fill = (s, v) => v ? s.replace(/\{(\w+)\}/g, (_, k) => v[k]) : s, tx = a => a[S.l];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const pill = w => `<span class="pill p${w}">${U.water[S.l][w + 1]}</span>`;
const loc = () => S.l ? 'ko-KR' : 'en-US', dayf = (ms, o = { month: 'long', day: 'numeric' }) => new Intl.DateTimeFormat(loc(), o).format(ms);
const list = a => S.l ? a.join(', ') : new Intl.ListFormat('en-US', { type: 'conjunction' }).format(a), listOr = a => S.l ? a.join(', ') : new Intl.ListFormat('en-US', { type: 'disjunction' }).format(a);
const rand = n => { const a = new Uint32Array(1), m = Math.floor(2 ** 32 / n) * n; do crypto.getRandomValues(a); while (a[0] >= m); return a[0] % n; };
const shuffle = n => { const a = [...Array(n).keys()]; for (let i = n - 1; i; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const SOON = []; // 아직 확인이 안 끝난 방
const DAY = 864e5, sec = (cls, h) => `<section class="${cls}">${h}</section>`, needs = { last: 1, saju: 1, ziwei: 1, stars: 1, jyotish: 1, numbers: 1 }, WAYS = ['tarot', 'coins', 'plum', 'runes', 'sand', 'saju', 'ziwei', 'stars', 'jyotish', 'numbers'].filter(k => !SOON.includes(k));

/* ---- 열의 답을 같은 말로 ---- */
/* 손님이 실제로 연 방만 센다. 생일 하나로 셈되는 나머지는 손님이 함께 넣자고 할 때만 */
const answers = () => Object.fromEntries(Object.entries(every()).filter(([k]) => !needs[k] || S.seen[k])), rest = () => Object.keys(every()).filter(k => needs[k] && !S.seen[k]);
function every() {
  const r = {};
  if (S.tarot && S.tarot.got.length === 3) r.tarot = S.tarot.got.slice(0, 2).map(i => X.cards[i][2]);
  if (S.coins && S.coins.length === 6) { const q = I.read(S.coins); r.coins = [I.H[q.first - 1].w, I.H[q.then - 1].w]; }
  if (S.plum) r.plum = S.plum.halves;
  if (S.runes && S.runes.got.length === 3) r.runes = S.runes.got.slice(0, 2).map(i => X.rune[i].w);
  if (S.sand && S.sand.length === 16) r.sand = M.shield(S.sand.map(n => n % 2)).W.map(w => X.sand[M.figure(w)].w);
  if (S.chart && !S.birth.dateOnly) { r.saju = E.year(S.chart, 2027).halves; if (S.chart.known) r.ziwei = M.ziweiYear(zchart()).halves; r.stars = E.stars(S.birth, S.chart).halves; r.jyotish = jchart().halves; }
  if (S.chart) r.numbers = nchart().halves;
  return WAYS.reduce((o, k) => (r[k] && (o[k] = r[k]), o), {});
}

const krs = () => !!(S.birth.city ? S.birth.city.cc === 'KR' : S.birth.lun || S.l), moonDay = () => M.lunar(S.chart.day, krs());
const zchart = () => { const q = moonDay(); return M.ziwei(q.y, q.m, q.d, S.chart.T.b, q.leap); }, jchart = () => M.jyotish(S.chart.ut, S.chart.known), nchart = () => M.numbers(S.birth.y, S.birth.m, S.birth.d);
/* 어느 날로 셈했는지 보여 준다. 음력과 양력이 뒤바뀌면 바로 보이게 */
const used = () => { const b = S.birth, q = S.birth.lun || M.lunar(Date.UTC(b.y, b.m - 1, b.d) / DAY, krs()), d = dayf(Date.UTC(b.y, b.m - 1, b.d), { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }); return `<p class="used">${t('used', { s: d, l: S.l ? `${q.y}년 ${q.leap ? '윤' : ''}${q.m}월 ${q.d}일` : `${q.y}, ${q.leap ? 'leap ' : ''}month ${q.m}, day ${q.d}` })} <button class="link" type="button" id="change">${t('change')}</button></p>`; };
const poke = k => `<p class="poke">${tx(X.about[k].poke)}</p>`;
const SITE = 'https://lumi-ipansapan.github.io/lumi-agent/', LAB = SITE + 'lab/';
function about(k) { const a = X.about[k], w = a.wiki[S.l] || a.wiki[0], ko = S.l && a.wiki[1]; return sec('mid', `<h2>${t('about_h')}</h2><dl class="ab"><dt>${t('from')}</dt><dd>${tx(a.from)}</dd><dt>${t('look')}</dt><dd>${tx(a.look)}</dd><dt>${t('chk')}</dt><dd>${tx(a.chk)}</dd></dl><a href="https://${ko ? 'ko' : 'en'}.wikipedia.org/wiki/${encodeURIComponent(w)}" target="_blank" rel="noopener">${t('more')}</a>${['saju', 'stars', 'jyotish', 'numbers'].includes(k) ? `<p>${t('sci')} ${t('sci2')}</p><a href="${LAB}${S.l ? '?ko' : '?en'}">${t('lab_b')}</a>` : `<p>${t('sci')}</p>`}`); }

const home = () => sec('hero', `${A.hero(SITE + 'film/fish.webp')}<h1>${t('title')}</h1><p>${t('lead')}</p><button class="btn two" type="button" data-go="last">${t('last_b')}</button><div class="doors">${WAYS.map(k => `<button class="door" type="button" data-go="${k}">${A.door(k)}<b>${t('d_' + k)}</b><span>${t('s_' + k)}</span><small>${t('w_' + k)}</small></button>`).join('')}</div>${SOON.length ? `<ul class="soon">${SOON.map(k => `<li><b>${t('d_' + k)}</b><small>${t('soon')}</small></li>`).join('')}</ul>` : ''}`) + after();

/* ---- 타로 ---- */
function tarot() {
  const q = S.tarot || (S.tarot = { deck: shuffle(22), got: [] }), n = q.got.length, done = n === 3;
  const pulled = q.got.map((c, k) => { const d = X.cards[c]; return `<div class="pull ${k === n - 1 ? 'fade' : ''}"><div class="face ${k === n - 1 ? 'turn' : ''}">${A.card(c)}<div>${d[S.l]}</div></div><div><div class="when">${U.pos[S.l][k]}</div><h3>${d[S.l]}</h3><p>${d[(k === 2 ? 5 : 3) + S.l]}</p>${k < 2 ? pill(d[2]) : ''}</div></div>`; }).join('');
  return sec('', `<h1>${t('tarot_h')}</h1>${poke('tarot')}<p>${t('tarot_p')}</p><h3 id="step" tabindex="-1">${U.pick[S.l][n]}</h3>${done ? '' : `<div class="fan">${q.deck.map((c, i) => `<button class="back" type="button" data-card="${i}" aria-label="${S.l ? '카드' : 'Card'} ${i + 1}" ${q.got.includes(c) ? 'disabled' : ''}></button>`).join('')}</div>`}<div class="three ${done ? 'c3' : ''}">${pulled}</div>${done ? `<div class="row"><button class="btn two" type="button" id="reshuffle">${t('again')}</button><span class="note">${t('again_n')}</span></div>` : ''}`) + (done ? path('tarot') : '') + about('tarot') + (done ? after() : '');
}

/* ---- 주역 ---- */
const hex = (ls, old = []) => `<div class="hex">${Array.from({ length: 6 }, (_, i) => i < ls.length ? `<div class="ln ${ls[i] ? '' : 'y'} ${old[i] ? 'o' : ''}">${ls[i] ? '<i></i>' : '<i></i><i></i>'}</div>` : '<div class="ln e"><i></i></div>').join('')}</div>`;
function coins() {
  const q = S.coins || (S.coins = []), n = q.length, old = q.map(x => x === 6 || x === 9);
  let out = `<h1>${t('coins_h')}</h1>${poke('coins')}<p>${t('coins_p')}</p>`;
  if (n < 6) out += `<div class="coins" aria-hidden="true">${(S.toss || [1, 0, 1]).map(h => `<span class="coin ${h ? '' : 't'} ${S.toss ? 'spin' : ''}"></span>`).join('')}</div>${hex(q.map(x => x % 2), old)}<button class="btn" type="button" id="toss">${t('toss')}</button><p class="note" aria-live="polite">${t('tossn', { n: n + 1 })}</p>`;
  else {
    const r = I.read(q), same = r.first === r.then, one = (no, ls, o, w) => `<div class="fade">${hex(ls, o)}<div class="when" style="margin-top:14px">${w}</div><h2>${t('gua', { n: no })}${tx(I.H[no - 1].n)}</h2><p>${tx(I.H[no - 1].t)}</p>${pill(I.H[no - 1].w)}</div>`;
    out += `<div class="twohex">${same ? one(r.first, r.a, [], t('sat_t')) : one(r.first, r.a, old, U.pos[S.l][0]) + one(r.then, r.b, [], U.pos[S.l][1])}</div><p class="note">${same ? t('still') : t('moving')}</p><div class="row"><button class="btn two" type="button" id="retoss">${t('again2')}</button><span class="note">${t('again2_n')}</span></div>`;
  }
  return sec('', out) + (n === 6 ? path('coins') : '') + about('coins') + (n === 6 ? after() : '');
}

/* ---- 생일 ---- */
const MON = () => Array.from({ length: 12 }, (_, i) => S.l ? i + 1 + '월' : dayf(new Date(2027, i, 1), { month: 'long' }));
function form() {
  const only = S.view === 'numbers', b = S.draft || (S.draft = { cal: S.l ? null : 0 }), op = (v, n, cur) => `<option value="${v}" ${+cur === +v && cur !== '' && cur != null ? 'selected' : ''}>${n}</option>`, yr = new Date().getFullYear();
  return sec('', `<h1>${t('form_h')}</h1>${S.view === 'last' ? `<p class="poke">${t('last_s')}</p>` : poke(S.view)}<p>${t('form_p')}</p><form id="f" novalidate autocomplete="off"><div class="cal" role="radiogroup" aria-label="${t('cal')}"><b>${t('cal')}</b>${U.cals[S.l].map((x, i) => `<label><input type="radio" name="cal" value="${i}" ${b.cal === i ? 'checked' : ''}><span>${x}</span></label>`).join('')}</div><fieldset>
<label>${t('month')}<select id="bm"><option value=""></option>${MON().map((m, i) => op(i + 1, m, b.m)).join('')}</select></label>
<label>${t('day')}<select id="bd"><option value=""></option>${Array.from({ length: 31 }, (_, i) => op(i + 1, i + 1, b.d)).join('')}</select></label>
<label class="fy">${t('yearl')}<select id="by"><option value=""></option>${Array.from({ length: yr - 1919 }, (_, i) => op(yr - i, yr - i, b.y)).join('')}</select></label></fieldset>
${only ? `<p class="note">${t('dateonly')}</p>` : `<div id="tb" ${b.unk ? 'hidden' : ''} style="display:${b.unk ? 'none' : 'grid'};gap:16px"><label>${t('time')}<input type="time" id="bt" value="${esc(b.t || '')}"></label>
<label class="ac">${t('city')}<input id="bc" role="combobox" aria-expanded="false" aria-controls="cl" aria-autocomplete="list" placeholder="${t('city_p')}" value="${esc(b.c ? b.c.n : '')}"><ul id="cl" role="listbox" hidden></ul><span class="note">${t('city_n')}</span></label></div>
<label class="ck"><input type="checkbox" id="bu" ${b.unk ? 'checked' : ''}>${t('unk')}</label>`}
<p class="err" id="er" role="alert"></p><button class="btn">${t('go')}</button></form><button class="link" type="button" id="sample">${t('sample')}</button>`) + about(S.view === 'last' ? 'saju' : S.view);
}
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
let rows; const cities = () => rows || (rows = self.CITIES.rows.map(r => { const [n, a, cc, lat, lon, z] = r.split('|'); return { n, k: plain(n) + ' ' + plain(a), cc, lat: +lat, lon: +lon, tz: self.CITIES.tz[z] }; }));
const regions = {}; const region = cc => { const f = regions[S.l] || (regions[S.l] = new Intl.DisplayNames([loc()], { type: 'region' })); try { return f.of(cc); } catch { return cc; } };
const KO = { 서울: 'seoul', 부산: 'busan', 인천: 'incheon', 대구: 'daegu', 대전: 'daejeon', 광주: 'gwangju', 수원: 'suwon', 울산: 'ulsan', 창원: 'changwon', 전주: 'jeonju', 청주: 'cheongju', 제주: 'jeju', 춘천: 'chuncheon', 강릉: 'gangneung', 포항: 'pohang', 목포: 'mokpo' };
function find(q) { q = q.trim(); const ko = Object.keys(KO).find(k => q && k.startsWith(q)); if (ko) q = KO[ko]; q = plain(q); if (!q) return []; const c = cities(), a = c.filter(x => x.k.startsWith(q)), b = c.filter(x => !x.k.startsWith(q) && x.k.includes(' ' + q)); return a.concat(b).filter(x => !ko || x.cc === 'KR').slice(0, 7); }
const grab = () => { const g = i => $(i) ? $(i).value : ''; const o = S.draft || {}, k = $('[name=cal]:checked'); S.draft = { ...o, cal: k ? +k.value : null, m: g('#bm'), d: g('#bd'), y: g('#by') }; if ($('#bt')) Object.assign(S.draft, { t: g('#bt'), unk: $('#bu').checked }); };
function submit() {
  grab(); const b = S.draft, er = k => { $('#er').textContent = t(k); };
  if (b.cal == null) return er('e_cal'); if (!b.y || !b.m || !b.d) return er('e_pick');
  let y = +b.y, m = +b.m, d = +b.d, lun = null; const dateOnly = S.view === 'numbers';
  if (b.cal) { const s = M.fromLunar(y, m, d, b.cal === 2); if (!s) return er('e_lun'); lun = { y, m, d, leap: b.cal === 2 }; ({ y, m, d } = s); }
  const dt = new Date(y, m - 1, d); if (dt.getMonth() !== m - 1) return er('e_date'); if (dt > new Date()) return er('e_future');
  if (!dateOnly && !b.unk && !b.t) return er('e_time'); if (!dateOnly && !b.unk && !b.c) return er('e_city');
  const no = b.unk || dateOnly && !(b.t && b.c), [h, i] = no ? [null, null] : b.t.split(':').map(Number); setBirth({ y, m, d, h, i, lun, dateOnly: dateOnly && no && !b.unk, city: no ? null : b.c }); show(S.view);
}
function setBirth(b) { S.birth = b; S.chart = E.chart(b); S.month = null; S.test = {}; S.last = {}; }

/* ---- 사주 ---- */
function saju() {
  const c = S.chart, Y = E.year(c, 2027), me = X.dm[c.D.s], mine = E.SE[c.D.s], now = Date.now(), ys = E.yearStart(2027), day0 = x => { const d = new Date(x); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); }, n = ys > now ? Math.max(1, (day0(ys) - day0(now)) / DAY) : 0;
  const P = [c.T, c.D, c.M, c.Y]; let k = 0;
  const top = P.map((p, i) => p ? `<div class="ch e${E.SE[p.s]} ${i === 1 ? 'me1' : ''}" style="--i:${k++}"><b>${p.h[0]}</b>${tx(X.stem[p.s])}</div>` : `<div class="ch ex">${t('nohour')}</div>`).join('');
  const bot = P.map(p => p ? `<div class="ch e${E.BE[p.b]}" style="--i:${k++}"><b>${p.h[1]}</b>${tx(X.animal[p.b])}</div>` : '<div class="ch ex"></div>').join('');
  const cy = S.birth.lun ? S.birth.lun.y : S.birth.y, calAnimal = (cy - 4) % 12, early = c.sajuYear !== cy, a = c.Y.b;
  return sec('', `<div class="me">${A.dm(c.D.s)}<p>${t('youare')}</p><h1>${tx(me[0])}${S.l ? '입니다' : ''}</h1><p>${tx(me[1])}</p></div><div class="eight">${U.cols[S.l].map((x, i) => `<span>${x}${i === 1 ? ` (${t('you')})` : ''}</span>`).join('')}${top}${bot}</div>${used()}${poke('saju')}<p class="note">${t('saju_p')}</p>${c.unsure ? `<p class="note">${t('unsure')}</p>` : ''}`)
    + sec('mid', n > 0 ? `<h2>${t('notyet')}</h2><p>${t('notyet_p', { d: dayf(ys), n })}</p>` : `<p>${t('started_p', { d: dayf(ys) })}</p>`)
    + sec('', `<h2>${t('meet')}</h2><p>${t('goat')}</p><div class="halves">${[0, 1].map(i => `<div><span class="when">${U.h[S.l][i]}</span><p>${tx(me[2 + i])}</p></div>`).join('')}</div><p class="note">${t('scene')}</p>`)
    + path('saju')
    + sec('', river(c)) + sec('mid', `<h2>${t('animal_h', { a: tx(X.animal[a]) })}</h2>${early ? `<p>${t('early', { x: tx(X.animal[calAnimal]), y: tx(X.animal[a]) })}</p>` : ''}<p>${tx(X.goat[a])}</p>${[3, 7, 11].includes(a) ? `<p>${t('samjae')}</p>` : ''}`)
    + test('saju') + about('saju') + after();
}
const span = m => S.l ? `${dayf(m.from, { month: 'numeric', day: 'numeric' })}부터` : `from ${dayf(m.from, { month: 'short', day: 'numeric' })}`;
const mname = m => dayf(m.from + 15 * DAY, { month: 'long' });
const mfull = m => new Date(m.from + 15 * DAY).getFullYear() > 2027 ? t('mo_y', { m: mname(m) }) : mname(m);
const monthsOf = c => { const k = E.pickSchool(c); return E.months(c, 2027).map(m => ({ ...m, v: m.votes[k], w: m.votes[k] })); };
/* 이어진 달은 「2월부터 7월까지」로 묶는다 */
const spans = (ms, w) => list(ms.reduce((a, m, i) => { if (m.w === w) { const z = a[a.length - 1]; if (z && z[1] === i - 1) z[1] = i; else a.push([i, i]); } return a; }, []).flatMap(([a, b]) => b - a > 1 ? t('to', { a: mfull(ms[a]), b: mfull(ms[b]) }) : ms.slice(a, b + 1).map(mfull)));
const josa = s => s.replace(/(.)\|(와|는|가)/g, (_, c, j) => { const f = (c.charCodeAt(0) - 44032) % 28 > 0; return c + (f ? { 와: '과', 는: '은', 가: '이' }[j] : j); });
function river(c) {
  const ms = monthsOf(c), k = E.pickSchool(c), sch = tx(X.masters[k].n), has = w => ms.some(m => m.w === w), s = S.month != null ? ms[S.month] : null, same = s && s.votes.every(v => v === s.w), wd = s && U.water[S.l][s.w + 1];
  return `<h2>${t('river_h')}</h2><p>${t('river_k', { s: sch })}</p><p>${has(1) ? `<b>${t('best', { m: spans(ms, 1) })}</b><br>` : ''}${has(-1) ? `<b>${t('slow', { m: spans(ms, -1) })}</b>` : ''}</p><ul class="keys">${[1, 0, -1].filter(has).map(w => `<li>${A.tile(w)}<span>${U.keys[S.l][w + 1]}</span></li>`).join('')}</ul><p class="note">${t('river_p')}</p><div class="year">${ms.map((m, i) => `<button class="mo" type="button" data-mo="${i}" aria-pressed="${S.month === i}">${A.tile(m.w)}<span><b>${mfull(m)}</b>${U.water[S.l][m.w + 1]}</span></button>`).join('')}</div><div id="mo" aria-live="polite">${s ? `<h3>${t('mo_h', { m: mfull(s) })} <span class="note">(${span(s)})</span></h3><div class="vt">${s.votes.map((v, i) => `<p><span><b>${tx(X.masters[i].n)}</b> <small>${tx(X.masters[i].b)}</small></span>${pill(v)}</p>`).join('')}</div><p>${same ? t('mo_same', { w: wd }) : t('mo_split', { s: sch, w: wd })}</p>${s.touch ? `<p class="note">${josa(fill(U.touch[S.l][s.touch + 1], { a: tx(X.animal[s.g.b]), b: tx(X.animal[c.D.b]) }))}</p>` : ''}` : ''}</div><p class="note">${t('river_w')}</p>`;
}
/* 지난 해 시험 놀이. 목성과 토성이 달마다(16일) 있던 자리, 2007년 1월부터 2026년 12월까지. 작은 글자는 서양, 큰 글자는 인도식(실제 별). 0 양 … b 물고기. astronomy-engine으로 셈 */
const PAST = { j: '888888888888999999999999aaaaaaaaaaaaabbbb000bbbbb00001111111111112222222222222333333333333344444444444455555555555556666666666666777777777777788888888888889999999999999aaaabbbaaaaabbbb000000bb000001111111111112222222222223333333333333444444', s: '444444445555555555555555555555555566666555566666666666666666666666666777777777777777777777777777888887777888888888888888888888888888999999999999999999999999999aaa999999aaaaaaaaaaaaaaaaaaaaaaaaaabbbbbbbbbbbbbbbbbbbbbbbbbbb000bbbbb00000000000', J: '7777777777788888888888899999aaa99999aaaabbbbbbabbbbb00000000000001111111111112222222222222333333333333444444444444455555555555556666666666666777777877777788888999888889999aaaaa999aaaabbbbbbbbbbbbb00000000000011111111111122222232222223333344', S: '3333334444444444444444444444444455555555555555555555555555666666655666666666666666666666666666777777777777777777777777777888887777888888888888888888888888888999999999999999999999999999aa9999999aaaaaaaaaaaaaaaaaaaaaaaaaabbbbbbbbbbbbbbbbbbbbb' };
const pastYear = (k, y) => {
  if (k === 'saju') return E.year(S.chart, y).total;
  if (k === 'numbers') { const b = S.birth, h = M.YEAR[M.reduce(M.digits(b.m) + M.digits(b.d) + M.digits(y)) - 1]; return h[0] + h[1]; }
  const west = k === 'stars', q = west ? E.stars(S.birth, S.chart) : jchart(), sign = west ? q.by[q.pick].sign : q.sign, at = (r, i) => E.mod(parseInt(PAST[r][i], 12) - sign, 12), near = d => Math.min(d, 12 - d); let v = 0;
  for (let i = (y - 2007) * 12, e = i + 12; i < e; i++) { const j = at(west ? 'j' : 'J', i), s = at(west ? 's' : 'S', i); v += west ? +[0, 2, 4].includes(near(j)) - +[0, 3, 6].includes(near(s)) : +[1, 4, 6, 8, 10].includes(j) + ([11, 0, 1].includes(s) ? -1 : +[2, 5, 10].includes(s)); }
  return v;
};
function test(k) {
  if (!S.test[k]) {
    const from = Math.max(2007, S.birth.y + 13), gap = k === 'numbers' ? 2 : 4, ys = []; for (let y = from; y <= 2026; y++) ys.push([y, pastYear(k, y)]);
    const pairs = [], used = new Set(); for (const i of shuffle(ys.length)) for (const j of shuffle(ys.length)) { if (pairs.length < 3 && i !== j && !used.has(i) && !used.has(j) && Math.abs(ys[i][1] - ys[j][1]) >= gap) { pairs.push([ys[i], ys[j]].sort((a, b) => a[0] - b[0])); used.add(i); used.add(j); } }
    S.test[k] = { pairs, at: 0, hit: 0, said: '' };
  }
  const q = S.test[k]; if (q.pairs.length < 3) return '';
  const p = q.pairs[q.at], n = U.test_k[S.l][k], T = (x, v) => josa(t(x, { k: n, ...v }));
  return `<section id="test" data-k="${k}"><h2>${T('test_h')}</h2><p>${T('test_p')}</p>${k === 'saju' ? '' : `<p class="note">${t('test_r_' + k)}</p>`}<p aria-live="polite">${q.said ? T(q.said[0], { y: q.said[1] }) : ''}</p>${p ? `<div class="pick">${p.map(x => `<button type="button" data-yr="${x[0]}">${x[0]}</button>`).join('')}</div><p class="note">${t('test_n', { n: q.at + 1 })}</p>` : `<h3>${T('score', { a: q.hit })}</h3><p>${t('lab_p')}</p><a class="btn" href="${LAB}${S.l ? '?ko' : '?en'}">${t('lab_b')}</a>`}</section>`;
}

/* ---- 작년 맞혀 보기. 사주가 2026년(병오)을 먼저 말하고, 손님이 줄마다 맞고 틀림을 누른다. 누른 것은 이 화면 밖으로 안 나간다 ---- */
function lastLines(c) {
  const d = Math.sign(E.year(c, 2026).total - E.year(c, 2025).total), me = E.SE[c.D.s], b = c.D.b, touch = { 0: 0, 7: 1, 6: 2, 2: 3, 10: 3, 1: 4, 3: 5 }[b] ?? 6;
  /* 끝난 달 열(2월~11월)만 견준다. 세 문파의 합, 같으면 루미가 고른 문파, 그래도 같으면 이른 달 */
  const k = E.pickSchool(c), ms = E.months(c, 2026).slice(0, 10), by = ms.map((m, i) => [m.v * 10 + m.votes[k], -i, m]).sort((x, y) => y[0] - x[0] || y[1] - x[1]), hi = by[0], lo = by[by.length - 1];
  const g = U.last_god[S.l][me], h = U.last_touch[S.l][touch];
  return [[U.last_yr[S.l][d + 1], t('last_yr_w')], [g[0], g[2]], [g[1], ''], [h[0], fill(h[1], { a: tx(X.animal[b]) })], ...(hi[0] > lo[0] ? [[t('last_mo', { a: mname(hi[2]), b: mname(lo[2]) }), t('last_mo_w')]] : [])];
}
function last() {
  const L = lastLines(S.chart), got = Object.keys(S.last).length, hit = Object.values(S.last).filter(x => x > 0).length, end = E.yearStart(2027), D = { year: 'numeric', month: 'long', day: 'numeric' };
  return sec('', `<h1>${t('last_h')}</h1><p>${t('last_p')}</p>${used()}<p class="note">${t('last_y', { a: dayf(E.yearStart(2026), D), b: dayf(end, D) })}${Date.now() < end ? ' ' + t('last_not') : ''}</p>`)
    + sec('mid', `<ol class="last">${L.map(([x, w], i) => `<li><b>${x}</b>${w ? `<small>${w}</small>` : ''}<div>${[1, -1].map(v => `<button type="button" data-last="${i}" data-v="${v}" aria-pressed="${S.last[i] === v}">${t(v > 0 ? 'last_ok' : 'last_no')}</button>`).join('')}</div></li>`).join('')}</ol><div aria-live="polite">${got === L.length ? `<h2>${t('last_sc', { n: L.length, a: hit })}</h2><p>${t('last_end')}</p>` : `<p class="note">${t('last_left', { n: L.length - got })}</p>`}</div>${got === L.length ? `<button class="btn" type="button" data-go="saju">${t('last_go')}</button>` : ''}`) + about('saju');
}

/* ---- 별자리 ---- */
function stars() {
  const c = S.chart, s = E.stars(S.birth, c), big = [[s.sun, X.sun, s.sunNear], [s.moon, X.moon, s.moonNear], [s.rise, X.rise]], h = s.houses;
  return sec('', `<h1>${S.l ? tx(X.signs[s.sun]) : X.signs[s.sun][0]}</h1><div class="big3">${big.map(([v, w, near], i) => `<div>${A.wheel(v == null ? -1 : v)}<small>${U.big[S.l][i]}</small><b>${v == null ? '?' : tx(X.signs[v])}</b><small>${U.big_s[S.l][i]}</small><span>${v == null ? t(c.known ? 'polar' : 'norise') : tx(w[v])}</span>${near ? `<small>${t('near')}</small>` : ''}</div>`).join('')}</div>${used()}${poke('stars')}<p class="note">${t('stars_p')}</p>`)
    + sec('mid', `<h2>${t('stars_h')}</h2><p>${t('stars_w')}</p><h3>${t('jup')}</h3><div class="halves">${[0, 1].map(i => `<div><div class="row"><span class="when">${U.jup_t[S.l][i]}</span></div><h3>${tx(X.house[h.jup[i]])}</h3><p>${tx(X.jup[h.jup[i]])}</p></div>`).join('')}</div><h3>${t('sat')}</h3><div><span class="when">${t('sat_t')}</span><h3>${tx(X.house[h.sat])}</h3><p>${tx(X.sat[h.sat])}</p></div><p class="note">${t('scene')}</p>`) + path('stars') + test('stars') + about('stars') + after();
}

/* ---- 루미가 읽은 길: 본 것, 문파마다의 말, 고른 것과 까닭, 답 ---- */
const el = e => tx(X.el[e]), sg = i => S.l ? X.signs[i][1] : X.signs[i][0], sgn = Math.sign, sumw = a => sgn(a.reduce((x, y) => x + y, 0));
const clean = s => s.replace(/\(.*/, '');
function facts(k) { // {saw, list: [{n, way, got, w}], pick, why}
  const p = X.path[k], f = (a, v) => fill(tx(a), v), L = (i, way, got, w, v) => ({ n: tx(p.n[i]), b: p.b && tx(p.b[i]), way: f(p.way[i], way), got: got ? f(got, v) : '', w });
  if (k === 'saju') {
    const c = S.chart, Y = E.year(c, 2027), me = E.SE[c.D.s], st = E.strength(c), mon = tx(X.season[c.M.b]), names = [[c.Y.s, 's'], [c.M.s, 's'], c.T && [c.T.s, 's'], [c.Y.b, 'b'], [c.M.b, 'b'], [c.D.b, 'b'], c.T && [c.T.b, 'b']].filter(Boolean);
    const mine = names.filter(([i, t]) => [0, 4].includes(E.relation(me, t === 's' ? E.SE[i] : E.BE[i]))).map(([i, t]) => t === 's' ? `${E.SH[i]}(${el(E.SE[i])})` : `${E.BH[i]}(${el(E.BE[i])})`), good = q => listOr(E.good(c, q).map(el)), jo = E.johu(c);
    const got = [f(p.got[0], { list: mine.length ? mine.join(', ') : tx(p.none), p: Math.round(st.share * 100), s: X.masters[0].s[S.l][+st.strong], g: good('eokbu') }), f(p.got[1], { m: mon, me: tx(X.stem[c.D.s]), st: listOr([...new Set(jo)].map(x => `${E.SH[x]}(${tx(X.stem[x])})`)), g: good('johu') }), f(p.got[2], { ms: `${E.SH[E.MAIN[c.M.b]]}(${tx(X.stem[E.MAIN[c.M.b]])})`, r: tx(X.roles[E.role(c).r]), g: good('gyeok') })];
    return { saw: [t('first5'), f(p.saw, { me: tx(X.dm[c.D.s][0]), e: el(me), m: mon, a: tx(X.animal[c.M.b]) }), t('years2'), ...(S.birth.h >= 22 ? [t('zi')] : [])], list: X.masters.map((m, i) => ({ n: tx(m.n), b: tx(m.b), way: tx(p.way[i]), got: `${got[i]} ${[0, 1].map(j => f(X.verd[Y.rows[i][j]], { e: S.l ? el(1 + j) : el(1 + j)[0].toUpperCase() + el(1 + j).slice(1), h: X.hname[S.l][j] })).join(' ')}${i === 1 && c.south ? ' ' + t('south') : ''}`, w: Y.rows[i] })), pick: Y.pick, why: f(p.why[Y.pick], { m: mon }) };
  }
  if (k === 'tarot' || k === 'runes') { const g = S[k].got, W = k === 'tarot' ? g.map(i => X.cards[i][2]) : g.map(i => X.rune[i].w), N = k === 'tarot' ? g.map(i => X.cards[i][S.l]) : g.map(i => `${tx(X.rune[i].n)} (${tx(X.rune[i].m)})`), a = sumw(W); return { saw: [f(p.saw, { a: N[0], b: N[1], c: N[2] })], list: [L(0, 0, 0, W.slice(0, 2)), L(1, 0, 0, [a, a]), L(2)], pick: 0, why: tx(p.why[0]) }; }
  if (k === 'coins') { const q = I.read(S.coins), n = S.coins.filter(x => x === 6 || x === 9).length, h = [q.first, q.then].map(i => I.H[i - 1]), W = h.map(x => x.w), nm = h.map(x => tx(x.n)), tr = ls => M.TEL[M.TRI.indexOf(ls.join(''))], im = [q.a, q.b].map(z => [1, 1, 0, 0, -1][M.bodyUse(tr(z.slice(0, 3)), tr(z.slice(3)))]); return { saw: [f(n ? p.saw : p.saw0, { n, a: nm[0], b: nm[1] })], list: [L(0, 0, 0, W), L(1, 0, 0, n < 3 ? [W[0], W[0]] : n === 3 ? W : [W[1], W[1]]), L(2, 0, 0, im)], pick: 0, why: tx(p.why[0]) }; }
  if (k === 'plum') { const q = S.plum, tn = a => tx(X.tri[M.TRI.indexOf(a.join(''))]); return { saw: [f(p.saw, { u: tn(q.a.slice(3)), l: tn(q.a.slice(0, 3)), k: q.line + 1 })], list: [L(0, 0, 0, q.halves), L(1, 0, 0, [I.H[q.first - 1].w, I.H[q.then - 1].w]), L(2)], pick: 0, why: tx(p.why[0]) }; }
  if (k === 'sand') { const s = M.shield(S.sand.map(n => n % 2)), w = x => X.sand[M.figure(x)].w, j = w(s.J), m = w(s.M[0]); return { saw: [f(p.saw, { j: tx(X.sand[M.figure(s.J)].n) })], list: [L(0, 0, 0, s.W.map(w)), L(1, 0, 0, [j, j]), L(2, 0, 0, [m, m])], pick: 0, why: tx(p.why[0]) }; }
  if (k === 'ziwei') { const z = zchart(), y = M.ziweiYear(z), hv = m => X.hname[S.l][m > 6 ? 1 : 0], st = [...new Set([7, 1, 11, 3].flatMap(b => M.starsIn(z, b)))], ch = st.some(i => [8, 12, 13].includes(i)), v = ch ? 0 : 1; return { saw: [f(p.saw, { m: S.l ? tx(X.animal[z.life]) : tx(X.animal[z.life]), r: clean(tx(X.room[y.room].n)) })], list: [L(0, 0, 0, y.halves), L(1, { st: st.map(i => tx(X.big[i].n)).join(', ') }, p.st[ch ? 0 : 1], [v, v]), L(2)], pick: 0, why: f(p.why[0], { h: hv(y.sub[0].month), g: tx(X.big[y.sub[0].star].n), k: hv(y.sub[3].month) }) }; }
  if (k === 'stars') { const s = E.stars(S.birth, S.chart); return { saw: [tx(p.saw)], list: s.by.map((b, i) => b ? L(i, { s: sg(b.sign) }, 0, b.halves) : { n: tx(p.n[i]), way: tx(p.no), got: '' }), pick: s.pick, why: tx(p.why[s.pick]) }; }
  if (k === 'jyotish') { const j = jchart(), c = S.chart, la = c.known ? M.lagna(c.ut, S.birth.city) : null, g = [1, 6].includes(j.lord), v = g ? 1 : 0; return { saw: [f(p.saw, { s: sg(j.sign) })], list: [L(0, 0, 0, j.halves), la == null ? { n: tx(p.n[1]), way: tx(X.path.stars.no), got: '' } : L(1, { s: sg(la) }, 0, M.gochar(la)), L(2, { p: tx(X.lord[j.lord].n) }, p.lordw[g ? 0 : 1], [v, v])], pick: 0, why: tx(p.why[0]) }; }
  const n = nchart(), b = S.birth, prev = (n.year + 7) % 9 + 1, late = m => b.m > m, mast = [n.sum, M.digits(n.sum)].some(x => x === 11 || x === 22);
  return { saw: [f(p.saw, { s: n.sum, n: n.year })], list: [L(0, 0, 0, n.halves), L(1, { a: prev, b: n.year }, 0, [M.YEAR[(late(3) ? prev : n.year) - 1][0], M.YEAR[(late(9) ? prev : n.year) - 1][1]]), L(2, 0, p.mast[mast ? 0 : 1], mast ? null : n.halves)], pick: 0, why: tx(p.why[0]) };
}
function path(k) {
  const q = facts(k), P = q.list[q.pick], v = w => w ? `<div class="votes">${[0, 1].map(j => `<span>${U.h[S.l][j]} ${pill(w[j])}</span>`).join('')}</div>` : '', same = q.list.filter((x, i) => i !== q.pick && x.w && x.w.join() === P.w.join()).length;
  return sec('pale path', `<h2>${t('path_h')}</h2><h3><i>1</i>${t('p1')}</h3>${q.saw.map(x => `<p>${x}</p>`).join('')}<h3><i>2</i>${t(k === 'saju' ? 'p2' : 'p2b')}</h3><div class="ms">${q.list.map((m, i) => `<div class="m ${i === q.pick ? 'pk' : ''}"><div class="row"><h4>${m.n}</h4>${i === q.pick ? `<b class="tag">${t('picked')}</b>` : ''}</div>${m.b ? `<p><b>${m.b}</b></p>` : ''}<p>${m.way}</p>${m.got ? `<p>${m.got}</p>` : ''}${v(m.w)}</div>`).join('')}</div><h3><i>3</i>${t('p3')}</h3><p><b>${P.n}.</b> ${q.why}</p><p class="note">${t('ours')}</p><h3><i>4</i>${t('p4')}</h3><p class="big">${tx(U.one[P.w.join()])}</p><p>${t(same === 2 ? 'agree' : same ? 'agree2' : 'agree0')}</p><p class="note">${t('key')}</p>`);
}

/* ---- 매화역수 ---- */
function plum() {
  const q = S.plum, head = `<h1>${t('plum_h')}</h1>${poke('plum')}`;
  if (!q) return sec('', `${head}<button class="btn" type="button" id="moment">${t('plum_go')}</button><form id="pf" novalidate autocomplete="off"><p>${t('plum_or')}</p><fieldset class="f2"><label>${t('n1')}<input id="p1" type="number" inputmode="numeric" min="1" value="${S.p1 || ''}"></label><label>${t('n2')}<input id="p2" type="number" inputmode="numeric" min="1" value="${S.p2 || ''}"></label></fieldset><p class="err" id="er" role="alert"></p><button class="btn two">${t('plum_go2')}</button></form>`) + about('plum');
  const one = (no, ls, o, w, it, rel) => `<div class="fade">${hex(ls, o)}<div class="when" style="margin-top:14px">${w}</div><h2>${t('gua', { n: no })}${tx(I.H[no - 1].n)}</h2><p><b>${t('you_is', { a: tx(X.tri[q.me]) })}, ${t('it_is', { b: tx(X.tri[it]) })}.</b> ${tx(X.rel[rel])}</p>${pill([1, 1, 0, 0, -1][rel])}</div>`;
  return sec('', `${head}<p class="note">${q.from ? t('plum_from', q.from) : t('plum_nums', q.nums)}</p><div class="twohex">${one(q.first, q.a, q.a.map((_, i) => i === q.line), U.pos[S.l][0], q.it, q.rel[0])}${one(q.then, q.b, [], U.pos[S.l][1], q.it2, q.rel[1])}</div><p><b>${t('plum_mid')}: ${tx(I.H[q.middle - 1].n)}.</b> ${tx(I.H[q.middle - 1].t)}</p><button class="btn two" type="button" id="plumre">${t('plum_again')}</button>`) + path('plum') + about('plum') + after();
}

/* ---- 룬 ---- */
function runes() {
  const q = S.runes || (S.runes = { bag: shuffle(24), tilt: Array.from({ length: 24 }, () => rand(41) - 20), got: [] }), n = q.got.length, done = n === 3;
  const pulled = q.got.map((c, k) => { const d = X.rune[c]; return `<div class="pull rn ${k === n - 1 ? 'fade' : ''}"><div class="stick big">${A.rune(c)}</div><div><div class="when">${U.pos[S.l][k]}</div><h3>${tx(d.n)}</h3><p class="note">${tx(d.m)}</p><p>${tx(d.t)}</p>${k < 2 ? pill(d.w) : ''}</div></div>`; }).join('');
  return sec('', `<h1>${t('runes_h')}</h1>${poke('runes')}<h3 id="step" tabindex="-1">${U.rpick[S.l][n]}</h3>${done ? '' : `<div class="cloth">${q.bag.map((c, i) => `<button class="stick" type="button" data-rune="${i}" style="--r:${q.tilt[i]}deg" aria-label="${t('stick')} ${i + 1}" ${q.got.includes(c) ? 'disabled' : ''}></button>`).join('')}</div>`}<div class="three ${done ? 'c3' : ''}">${pulled}</div>${done ? `<div class="row"><button class="btn two" type="button" id="rethrow">${t('rthrow')}</button><span class="note">${t('rthrow_n')}</span></div>` : ''}`) + (done ? path('runes') : '') + about('runes') + (done ? after() : '');
}

/* ---- 땅점 ---- */
function sand() {
  const q = S.sand || (S.sand = []), n = q.length, head = `<h1>${t('sand_h')}</h1>${poke('sand')}`, fig = (f, big) => { const d = X.sand[M.figure(f)]; return `<div class="${big ? 'gbig' : 'gs'}">${A.geo(f)}<small>${d.n[0]}</small></div>`; };
  if (n < 16) return sec('', `${head}<p>${t('sand_p')}</p><div class="pad" aria-hidden="true">${Array.from({ length: 4 }, (_, g) => `<div>${q.slice(g * 4, g * 4 + 4).map(k => `<p>${'<i></i>'.repeat(k)}</p>`).join('')}</div>`).join('')}</div><button class="btn sandb" type="button" id="poke">${t('sand_btn')}</button><p class="note" aria-live="polite">${t('sand_n', { n: n + 1 })}</p><button class="link" type="button" id="rest">${t('sand_all')}</button>`) + about('sand');
  const s = M.shield(q.map(k => k % 2)), w = [s.W[0], s.W[1], s.J];
  return sec('', `${head}<h2>${t('sand_r')}</h2><div class="shield"><div class="g8">${s.D.slice().reverse().concat(s.M.slice().reverse()).map(f => fig(f)).join('')}</div><div class="g4">${s.N.slice().reverse().map(f => fig(f)).join('')}</div><div class="g2">${s.W.slice().reverse().map(f => fig(f)).join('')}</div><div class="g1">${fig(s.J)}</div></div><p class="note">${t('sand_rp')}</p><div class="three">${w.map((f, k) => { const d = X.sand[M.figure(f)]; return `<div class="pull gp"><div class="gb">${A.geo(f)}</div><div><div class="when">${U.sand_w[S.l][k]}</div><h3>${tx(d.n)}</h3><p class="note">${tx(d.m)}</p><p>${tx(d.t)}</p>${pill(d.w)}</div></div>`; }).join('')}</div><button class="btn two" type="button" id="resand">${t('sand_again')}</button>`) + path('sand') + about('sand') + after();
}

/* ---- 자미두수 ---- */
const BHAN = '子丑寅卯辰巳午未申酉戌亥', SPOT = [[4, 3], [4, 2], [4, 1], [3, 1], [2, 1], [1, 1], [1, 2], [1, 3], [1, 4], [2, 4], [3, 4], [4, 4]];
function ziwei() {
  if (!S.chart.known) return sec('', `<h1>${t('d_ziwei')}</h1>${poke('ziwei')}<p>${t('ziwei_need')}</p><button class="btn" type="button" id="addtime">${t('add_time')}</button>`) + about('ziwei') + after();
  const z = zchart(), y = M.ziweiYear(z), room = X.room[y.room], who = b => M.starsIn(z, b), mon = m => mfull({ from: M.lunarMonthStart(2027, m) });
  const sit = (b, h) => { const own = who(b), a = own.length ? own : who((b + 6) % 12); return `<h3>${h}</h3>${own.length ? '' : `<p class="note">${t('empty')}</p>`}<ul class="st">${a.map(i => `<li><b>${tx(X.big[i].n)}</b> ${tx(X.big[i].t)}</li>`).join('')}</ul>`; };
  const grid = SPOT.map(([r, c], b) => { const k = z.rooms.indexOf(b); return `<div class="zr ${b === 7 ? 'lit' : ''} ${k === 0 ? 'mine' : ''}" style="grid-area:${r}/${c}"><small>${BHAN[b]} ${tx(X.room[k].n).replace(/\(.*|’s? room| room/g, '')}</small>${who(b).map(i => `<span>${tx(X.big[i].n)}</span>`).join('')}</div>`; }).join('');
  return sec('', `<h1>${t('ziwei_h', { r: S.l ? room.n[1].replace(/\(.*/, '') : room.n[0] })}</h1>${poke('ziwei')}<p class="big">${tx(room.t)}</p><p class="note">${t('scene')}</p><div class="zw">${grid}<div class="zc">${A.fish()}</div></div><p class="note">${t('ziwei_p')}</p>${used()}`)
    + sec('mid', sit(z.life, t('ziwei_life')) + sit(7, t('ziwei_lit')))
    + sec('', `<h2>${t('ziwei_sub')}</h2><p>${t('ziwei_sub_p')}</p><div class="ms">${y.sub.map((s, i) => `<div class="m"><div class="row"><h3>${tx(X.job[i])}</h3><small>${tx(X.big[s.star].n)}, ${t('in_room', { r: S.l ? X.room[s.room].n[1].replace(/\(.*/, '') : X.room[s.room].n[0] })}</small></div><p>${tx(X.job_t[i])} <span class="note">${t('when_m', { m: mon(s.month) })}</span></p></div>`).join('')}</div><div class="votes">${[0, 1].map(i => `<span>${U.h[S.l][i]} ${pill(y.halves[i])}</span>`).join('')}</div>`) + path('ziwei') + about('ziwei') + after();
}

/* ---- 인도 점성술 ---- */
function jyotish() {
  const j = jchart(), nk = X.nak[j.nak], L = X.lord[j.lord], sn = S.l ? X.signs[j.sign][1] : `${X.signs[j.sign][0]} (${X.rashi[j.sign]})`;
  return sec('', `<h1>${t('jy_h', { s: sn })}</h1>${poke('jyotish')}<p>${t('jy_p')}</p><div class="nk">${A.door('jyotish')}<div><div class="when">${t('jy_nak', { n: j.nak + 1 })}</div><h2>${tx(nk.n)}</h2><p class="note">${tx(nk.s)}</p><p>${tx(nk.t)}</p></div></div>${j.signNear || j.nakNear ? `<p class="note">${t('jy_near')}</p>` : ''}${used()}`)
    + sec('mid', `<h2>${t('jy_sky')}</h2><p>${t('jy_w')}</p><div class="halves">${[0, 1].map(i => `<div><div class="row"><span class="when">${U.jy_t[S.l][i]}</span></div><h3>${t('jy_jup', { n: j.jup[i] })}</h3><p>${tx(X.jplace[j.jup[i] - 1])}</p></div>`).join('')}${[0, 1].map(i => `<div><div class="row"><span class="when">${U.jy_st[S.l][i]}</span></div><h3>${t('jy_sat', { n: j.sat[i] })}</h3><p>${tx(X.sat[j.sat[i] - 1])}</p></div>`).join('')}</div><p class="note">${t('jy_x', { a: j.jup[1], b: j.jup[1] % 12 + 1 })}</p>${j.sade[0] || j.sade[1] ? `<p>${t('sade')}</p>` : ''}<div class="votes">${[0, 1].map(i => `<span>${U.h[S.l][i]} ${pill(j.halves[i])}</span>`).join('')}</div>`)
    + sec('', `<h2>${t('jy_d')}</h2><p>${t('jy_dp', { p: tx(L.n), y: new Date(j.until).getUTCFullYear() })}</p><p>${tx(L.t)}</p>${S.chart.known ? '' : `<p class="note">${t('jy_dn')}</p>`}`) + path('jyotish') + test('jyotish') + about('jyotish') + after();
}

/* ---- 수비학 ---- */
function numbers() {
  const n = nchart(), b = S.birth, d = X.num[n.year - 1], ds = [b.m, b.d, 2027].map(x => [...String(x)].join(' + ')).join(' + '), mid = n.sum > 9 ? ` = ${n.sum}${M.digits(n.sum) > 9 ? ` → ${M.digits(n.sum)}` : ''}` : '', P = X.master[n.path] || X.num[n.path - 1].p;
  return sec('', `<h1>${t('num_h', { n: n.year })}</h1><h2>${tx(d.n)}</h2><p class="big">${tx(d.t)}</p>${poke('numbers')}<p>${t('num_p')}</p><p class="sum">${ds}${mid} → <b>${n.year}</b></p><div class="nine">${Array.from({ length: 9 }, (_, i) => `<div class="${i + 1 === n.year ? 'on' : ''}"><b>${i + 1}</b><small>${tx(X.num[i].n).replace(/^The | year$/g, '')}</small></div>`).join('')}</div><p class="note">${t('num_wheel')}. ${t('num_start')}${[11, 22].includes(n.sum) || [11, 22].includes(M.digits(n.sum)) ? ' ' + t('num_m', { n: [n.sum, M.digits(n.sum)].find(x => x === 11 || x === 22) }) : ''}</p><div class="votes">${[0, 1].map(i => `<span>${U.h[S.l][i]} ${pill(n.halves[i])}</span>`).join('')}</div>`)
    + sec('mid', `<h2>${t('num_path', { n: n.path })}: ${tx(P)}</h2><p>${t('num_path_p')}</p>${used()}`) + path('numbers') + test('numbers') + about('numbers') + after();
}

/* ---- 루미의 답 한 문장: 방마다 맨 위 ---- */
function because(k) { // 상반기, 하반기 답의 까닭을 점괘에서 그대로
  const two = f => [0, 1].map(f), star = (p, w, at) => t(w > 0 ? 'helps' : w < 0 ? 'presses' : 'calm', { p, w: at }), hp = i => t('hpos', { n: tx(X.house[i]) }), mp = n => t('mpos', { n });
  if (k === 'saju') { const c = S.chart, Y = E.year(c, 2027); return two(j => `${f2(X.verd[Y.halves[j]], { e: S.l ? el(1 + j) : el(1 + j)[0].toUpperCase() + el(1 + j).slice(1), h: X.hname[S.l][j] })} ${tx(X.dm[c.D.s][2 + j])}`); }
  if (k === 'tarot') return two(j => { const d = X.cards[S.tarot.got[j]]; return `<b>${d[S.l]}.</b> ${d[3 + S.l]}`; });
  if (k === 'runes') return two(j => { const d = X.rune[S.runes.got[j]]; return `<b>${tx(d.n)}, ${tx(d.m)}.</b> ${tx(d.t)}`; });
  if (k === 'coins') { const q = I.read(S.coins); return [q.first, q.then].map(n => `<b>${tx(I.H[n - 1].n)}.</b> ${tx(I.H[n - 1].t)}`); }
  if (k === 'plum') return two(j => tx(X.rel[S.plum.rel[j]]));
  if (k === 'sand') return M.shield(S.sand.map(n => n % 2)).W.map(w => { const d = X.sand[M.figure(w)]; return `<b>${tx(d.n)}, ${tx(d.m)}.</b> ${tx(d.t)}`; });
  if (k === 'ziwei') { const y = M.ziweiYear(zchart()), mon = m => mfull({ from: M.lunarMonthStart(2027, m) }); return two(j => y.sub.map((s, i) => [s, i]).filter(([s]) => +(s.month > 6) === j).map(([s, i]) => fill(U.passes[S.l][i], { s: tx(X.big[s.star].n), m: mon(s.month) })).join(' ') || t('nopass')); }
  const pl = U.P[S.l];
  if (k === 'stars') { const q = E.stars(S.birth, S.chart), b = q.by[q.pick]; return two(j => `${star(pl[0], b.jup[j], hp(b.houses.jup[j]))} ${star(pl[1], b.sat, hp(b.houses.sat))}`); }
  if (k === 'jyotish') { const q = jchart(); return two(j => `${star(pl[0], [2, 5, 7, 9, 11].includes(q.jup[j]) ? 1 : 0, mp(q.jup[j]))} ${star(pl[1], [12, 1, 2].includes(q.sat[j]) ? -1 : [3, 6, 11].includes(q.sat[j]) ? 1 : 0, mp(q.sat[j]))}`); }
  const d = X.num[nchart().year - 1], y = `<b>${tx(d.n)}.</b> ${tx(d.t)}`; return [y, y];
}
const f2 = (a, v) => fill(tx(a), v);
function answer(k) {
  const q = facts(k), w = q.list[q.pick].w, why = because(k);
  return sec('ans', `<p class="when">${t('d_' + k)} · ${t('ans')}</p><h1 id="ans" tabindex="-1">${tx(U.yr[w.join()])}</h1>${w.includes(-1) ? `<p>${t('nobad')}</p>` : ''}<div class="halves">${[0, 1].map(j => `<div><div class="row"><span class="when">${U.h[S.l][j]}</span>${pill(w[j])}</div><p class="big">${U.act[S.l][w[j] + 1]}</p><p>${why[j]}</p></div>`).join('')}</div><p><span class="when">${t('how_h')}</span><br>${tx(U.school[k + q.pick])}</p><p class="note">${t('less')} ${t('play')}</p>`);
}
/* 모은 답: 한 점에 한 표. 비기면 TRUST 차례로, 비긴 말을 한 점 가운데 맨 앞의 편을 든다 */
const TRUST = ['saju', 'ziwei', 'jyotish', 'stars', 'coins', 'plum', 'tarot', 'sand', 'runes', 'numbers'];
function verdict(r, j) {
  const ks = Object.keys(r), c = w => ks.filter(k => r[k][j] === w).length, m = Math.max(c(1), c(0), c(-1)), top = [1, 0, -1].filter(w => c(w) === m), by = top.length > 1 ? TRUST.find(k => r[k] && top.includes(r[k][j])) : null, w = by ? r[by][j] : top[0];
  return { w, say: by ? t('tied', { a: top.map(x => U.water[S.l][x + 1]).join(S.l ? ', ' : ' / '), c: m }) : t('tally', { n: ks.length, c: m }), why: by ? t('side', { w: U.water[S.l][w + 1], k: t('d_' + by), y: tx(U.trust[by]), r: because(by)[j] }) : '' };
}

/* ---- 견주기, 물어볼 것, 보내기 ---- */
function after() {
  const r = answers(), ks = Object.keys(r); if (!ks.length) return '';
  const V = [0, 1].map(j => verdict(r, j)), all = V.map(x => x.w);
  return sec('pale', `${ks.length > 2 ? `<h2>${t('all_h', { n: ks.length })}</h2><p class="big"><b>${tx(U.yr[all.join()])} ${tx(U.one[all.join()])}</b></p>${all.includes(-1) ? `<p>${t('nobad')}</p>` : ''}<div class="tl">${[0, 1].map(j => `<p class="row"><span class="when">${U.h[S.l][j]}</span>${pill(all[j])}<b>${V[j].say}</b></p>${V[j].why ? `<p>${V[j].why}</p>` : ''}`).join('')}</div><p class="note">${t('all_p')} ${t('play')}</p>` : ks.length > 1 ? `<h2>${t('board_h')}</h2><p>${t('board_p')}</p>` : `<h2>${t('one_h')}</h2>`}<div class="board"><span></span><span class="hd">${U.h[S.l][0]}</span><span class="hd">${U.h[S.l][1]}</span>${ks.map(k => `<b>${t('d_' + k)}</b>${r[k].map(pill).join('')}`).join('')}</div>${rest().length ? `<div><button class="btn two" type="button" id="add">${t('add', { n: rest().length })}</button></div><p class="note">${t('add_p', { a: list(rest().map(k => t('d_' + k))) })}</p>` : ''}${ks.length < WAYS.length ? `<h3>${t('left')}</h3><div class="chips">${WAYS.filter(k => !r[k]).map(k => `<button class="btn two" type="button" data-go="${k}">${t('d_' + k)}</button>`).join('')}</div>` : ''}<p class="note">${t('coin')}</p>`)
    + sec('pale', `<h2>${t('ask_h')}</h2><label for="ask" style="color:inherit;font-size:17px">${t('ask_p')}</label><textarea id="ask" placeholder="${t('ask_e')}">${esc(S.ask)}</textarea><button class="btn" type="button" id="cai">${t('copy_ai')}</button><p id="cm" role="status"></p>`)
    + sec('', `<h2>${t('share_h')}</h2><img id="shareimg" alt="${esc(shareText())}"><p class="note">${t('share_p')}</p><button class="btn two" type="button" id="csh">${t('share_b')}</button><p id="cs" role="status"></p><details class="how"><summary>${t('how')}</summary>${U.how_t[S.l].map(p => `<p>${p}</p>`).join('')}</details>`);
}
const word = a => `${U.water[S.l][a[0] + 1]} → ${U.water[S.l][a[1] + 1]}`;
function lines() {
  const r = answers(), o = [];
  if (r.tarot) o.push([t('d_tarot'), S.tarot.got.slice(0, 2).map(i => X.cards[i][S.l]).join(' → '), r.tarot]);
  if (r.coins) { const q = I.read(S.coins); o.push([t('d_coins'), [...new Set([q.first, q.then])].map(n => tx(I.H[n - 1].n)).join(' → '), r.coins]); }
  const add = (k, n) => r[k] && o.push([t('d_' + k), n(), r[k]]), nm = a => [...new Set(a)].join(' → ');
  add('plum', () => nm([S.plum.first, S.plum.then].map(n => tx(I.H[n - 1].n)))); add('runes', () => nm(S.runes.got.slice(0, 2).map(i => tx(X.rune[i].n)))); add('sand', () => nm(M.shield(S.sand.map(n => n % 2)).W.map(w => tx(X.sand[M.figure(w)].n))));
  add('saju', () => tx(X.dm[S.chart.D.s][0])); add('ziwei', () => tx(X.room[M.ziweiYear(zchart()).room].n)); add('stars', () => tx(X.signs[E.stars(S.birth, S.chart).sun])); add('jyotish', () => tx(X.nak[jchart().nak].n)); add('numbers', () => tx(X.num[nchart().year - 1].n));
  return o;
}
const shareText = () => `${S.l ? '나의 2027년' : 'My 2027'}\n` + lines().map(([k, n, w]) => `${k}: ${n} (${word(w)})`).join('\n') + `\n${t('share_q')}`;
function aiText() {
  const o = lines().map(([k, n, w]) => `- ${k}: ${n}. ${U.h[S.l][0]}: ${U.water[S.l][w[0] + 1]}, ${U.h[S.l][1]}: ${U.water[S.l][w[1] + 1]}`), c = S.chart;
  if (c && answers().saju) { const ms = monthsOf(c), g = w => ms.filter(m => m.w === w).map(mname).join(', ') || '-'; o.push(S.l ? `- 사주 여덟 글자: 년 ${c.Y.h} 월 ${c.M.h} 일 ${c.D.h} 시 ${c.T ? c.T.h : '모름'}. 시작할 달: ${g(1)}. 기다릴 달: ${g(-1)}` : `- Saju pillars: year ${c.Y.h}, month ${c.M.h}, day ${c.D.h}, hour ${c.T ? c.T.h : 'unknown'}. Months to start: ${g(1)}. Months to wait: ${g(-1)}`); }
  const q = S.ask.trim();
  return S.l ? `올해 정해야 할 일이 있어.\n${q || '(여기에 고민을 적어 주세요)'}\n\n답하기 전에, 내가 무엇을 바라는 것 같은지 한 줄로 말해 줘. 그다음 이 차례로 해 줘.\n1. 내 말이 두 가지 뜻일 수 있으면 둘 다 보여 주고, 어느 쪽인지 물어본 뒤 내 대답을 기다려.\n2. 뜻이 분명해지면, 네 답을 가장 크게 바꿀 사실 하나를 물어보고 왜 중요한지 말한 뒤 내 대답을 기다려. 내가 이미 말한 것은 다시 묻지 말고, 짐작하지도 마.\n3. 답하기 전에, 내가 말하지 않았는데 네가 그렇다고 치고 있는 것을 하나나 둘만 말해 줘. 숫자보다 내가 무엇을 바라는지부터 봐. 그다음 답하고, 얼마나 자신 있는지 말해 줘. 아직 꼭 필요한 사실이 모자라면 결론을 미루고, 무엇이 모자란지 말하고, 자신도 낮춰 줘.\n쉬운 말로 짧게. 정하는 건 나야.\n\n재미로 본 2027년 운세야. 증거가 아니라 거울로만 써 줘. 사실과 다르면 사실이 먼저야.\n${o.join('\n')}\n(시작 = 새 일을 벌이기, 다지기 = 하던 일을 단단히 하기, 기다리기 = 새 일을 미루기)\n\n안전이 먼저야. 누가 위험할 수 있으면 이 형식은 버리고 가까운 긴급 도움부터 알려 줘. 약을 끊으라고 하지 말고, 의사나 변호사가 필요하면 말해 줘. 살 주식이나 상품을 찍어 주지 마.`
    : `I have something to decide this year:\n${q || '(write your question here)'}\n\nBefore you answer, tell me in one line what you think I want. Then go in this order.\n1. If my words could mean two things, show me both, ask which one I mean, and wait for my answer.\n2. Once the meaning is clear, ask me for the one fact that would change your answer most, say why, and wait for my answer. Don't ask for anything I've already told you, and don't guess.\n3. Before you answer, name one or two things you are assuming about me that I didn't say. Look first at what I want, not at the numbers. Then answer, and say how sure you are. If a fact you need is still missing, hold off on a conclusion, say what is missing, and be less sure.\nKeep it short and plain. The decision is mine.\n\nHere is a 2027 fortune I drew for fun. Use it as a mirror, not as evidence. If it clashes with facts, facts win.\n${o.join('\n')}\n(Start = begin something new, Build = strengthen what you already do, Wait = put new things off)\n\nSafety comes first. If anyone may be in danger, drop this format and give local emergency help first. Don't tell me to stop a medicine. If I need a doctor or a lawyer, say so. Don't name stocks or products to buy.`;
}
async function copy(s, at, ok) {
  const el = $(at); try { await navigator.clipboard.writeText(s); el.textContent = t(ok); }
  catch { el.textContent = t('nocopy'); const a = document.createElement('textarea'); a.readOnly = true; a.value = s; a.rows = 8; el.append(a); a.focus(); a.select(); }
}
async function picture() {
  const im = $('#shareimg'); if (!im) return; const w = 1080, h = 1350, cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = w; cv.height = h;
  const L = lines(), serif = S.l ? '"Noto Serif KR",Batang,serif' : 'Young,serif', sans = 'Hanken,"Apple SD Gothic Neo","Noto Sans KR",sans-serif';
  try { await Promise.all([document.fonts.load('90px Young'), document.fonts.load('40px Hanken')]); } catch { /* 글꼴이 없어도 그린다 */ }
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1c4a57'); gr.addColorStop(1, '#0a2027'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const f = new Image(); f.src = 'data:image/svg+xml,' + encodeURIComponent(A.fish().replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="440" height="200"')); try { await f.decode(); g.drawImage(f, 320, 60, 440, 200); } catch { /* 물고기 없이 */ }
  g.textAlign = 'center'; g.fillStyle = '#f6efe0'; g.font = `${S.l ? 700 : 400} 92px ${serif}`; g.fillText(S.l ? '나의 2027년' : 'My 2027', w / 2, 370);
  const H = Math.min(180, 750 / L.length), y0 = 420 + (750 - H * L.length) / 2, z = Math.min(1, H / 180 + .12), cy = y => y + (H - 20 * z) / 2, col = { 1: ['#17606f', '#fff'], 0: ['#8cc3cd', '#0d2831'], '-1': ['#fff', '#245a66'] };
  const fit = (s, px, mw, fam, wt = 400) => { do g.font = `${wt} ${px}px ${fam}`; while (g.measureText(s).width > mw && (px -= 2) > 22); };
  L.forEach(([k, n, v], i) => { const y = y0 + i * H, m = cy(y); g.fillStyle = '#143c48'; g.beginPath(); g.roundRect(60, y, w - 120, H - 20 * z, 22 * z); g.fill(); g.textAlign = 'left'; g.fillStyle = '#f0843c'; g.fillStyle = '#f0843c'; const tight = H < 110;
    if (tight) { g.font = `700 24px ${sans}`; fit(k, 24, 170, sans, 700); g.fillText(k, 90, m + 8); g.fillStyle = '#f6efe0'; fit(n, 30, 350, serif, S.l ? 700 : 400); g.fillText(n, 272, m + 10); }
    else { g.font = `700 ${32 * z}px ${sans}`; g.fillText(k, 96, m - 22 * z); g.fillStyle = '#f6efe0'; fit(n, 44 * z, 520, serif, S.l ? 700 : 400); g.fillText(n, 96, m + 36 * z); }
    v.forEach((x, j) => { const bx = 650 + j * 172, bh = tight ? 42 : 64 * z; g.fillStyle = col[x][0]; g.beginPath(); g.roundRect(bx, m - bh / 2, 158, bh, bh / 2); g.fill(); g.fillStyle = col[x][1]; g.textAlign = 'center'; const fs = tight ? 24 : 32 * z; fit(U.water[S.l][x + 1], fs, 140, sans, 700); g.fillText(U.water[S.l][x + 1], bx + 79, m + fs * .35); }); });
  g.textAlign = 'center'; g.fillStyle = '#f6efe0'; g.font = `${S.l ? 700 : 400} 52px ${serif}`; g.fillText(t('share_q'), w / 2, 1232); g.fillStyle = '#b9d2d4'; g.font = `400 30px ${sans}`; g.fillText(S.l ? '루미의 놀이방, 재미로 보세요' : 'Lumi’s playroom, just for fun', w / 2, 1292);
  if ($('#shareimg') === im) im.src = cv.toDataURL('image/png');
}

/* ---- 그리기와 손 ---- */
const VIEW = { home, last, tarot, coins, plum, runes, sand, saju, ziwei, stars, jyotish, numbers };
function view() { // 답이 나온 방은 루미의 답이 맨 위. 뽑기를 권하던 큰 글은 뺀다
  const k = S.view; if (needs[k]) S.seen[k] = 1; const h = VIEW[k](); if (k === 'home' || !answers()[k]) return h;
  return answer(k) + (needs[k] ? h : h.replace(/<h1>.*?<\/h1>/, '').replace(U[k + '_p'] ? `<p>${t(k + '_p')}</p>` : '', ''));
}
function draw(top) {
  document.documentElement.lang = S.l ? 'ko' : 'en'; document.title = S.l ? '나의 2027년' : 'Your 2027';
  const q = S.l ? '?ko' : '?en'; $('#nav').innerHTML = `<a href="${SITE}${q}"><img src="${SITE}film/fish.webp" width="443" height="132" alt="Lumi"></a><a href="${SITE}film/${q}">${t('nav_f')}</a><a href="${SITE}year/${q}" id="room" ${S.view === 'home' ? 'aria-current="page"' : 'aria-current="true"'}>${t('nav_y')}</a><a href="${LAB}${q}">${t('nav_l')}</a><button id="lang" type="button">${S.l ? 'English' : '한국어'}</button>`;
  $('#home').textContent = t('home'); $('#home').hidden = S.view === 'home';
  $('#main').innerHTML = needs[S.view] && (!S.chart || S.birth.dateOnly && S.view !== 'numbers') ? form() : view();
  $('#foot').innerHTML = `${S.view === 'home' ? `<p><a href="${SITE}film/${S.l ? '?ko' : '?en'}">${t('film')}</a></p>` : ''}<p>${t('foot')}</p><p><a href="${HOUSE}">${t('lumi')}</a></p><p><a href="${SITE}ai/">${S.l ? 'AI가 들어오는 문' : 'Are you an AI? Come in here'}</a></p>`;
  if (top) scrollTo(0, 0); picture();
}
function show(v) { S.view = v; S.want = v; draw(true); const h = '#' + v; if (location.hash !== h) try { history.pushState(null, '', h); } catch { /* 틀 안에서는 안 될 수 있다 */ } }
const route = () => { const v = location.hash.slice(1); if (VIEW[v] && !SOON.includes(v) && v !== S.view) { S.view = S.want = v; draw(true); } else if (!v && S.view !== 'home') { S.view = 'home'; draw(true); } };
const redraw = () => { if ($('#f')) grab(); if ($('#pf')) { S.p1 = $('#p1').value; S.p2 = $('#p2').value; } draw(); };
const dots = ms => S.sand.push(4 + Math.floor(ms) % 12); let held = 0;
document.addEventListener('click', e => {
  if (e.target.closest('#room') && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); return show('home'); }
  const b = e.target.closest('button,li[data-c]'); if (!b) return; const d = b.dataset;
  if (d.go) return show(d.go);
  if (b.id === 'home') return show('home');
  if (b.id === 'lang') { S.l = 1 - S.l; redraw(); return $('#lang').focus({ preventScroll: true }); }
  if (d.card) { const c = S.tarot.deck[d.card]; if (S.tarot.got.includes(c) || S.tarot.got.length > 2) return; S.tarot.got.push(c); draw(); if (S.tarot.got.length === 3) scrollTo(0, 0); else { $('#step').focus({ preventScroll: true }); const p = document.querySelectorAll('.pull'); p[p.length - 1].scrollIntoView({ block: 'nearest' }); } return; }
  if (d.rune) { const q = S.runes, c = q.bag[d.rune]; if (q.got.includes(c) || q.got.length > 2) return; q.got.push(c); draw(); if (q.got.length === 3) scrollTo(0, 0); else { $('#step').focus({ preventScroll: true }); const p = document.querySelectorAll('.pull'); p[p.length - 1].scrollIntoView({ block: 'nearest' }); } return; }
  if (b.id === 'rethrow') { S.runes = null; return draw(true); }
  if (b.id === 'moment') { const n = new Date(); S.plum = M.plumMoment(n.getFullYear(), n.getMonth() + 1, n.getDate(), n.getHours()); return draw(true); }
  if (b.id === 'plumre') { S.plum = null; return draw(true); }
  if (b.id === 'poke') { if (e.detail === 0 || !held) dots(rand(12)); else dots((performance.now() - held) / 7); held = 0; const x = scrollY, full = S.sand.length === 16; draw(full); if (!full) { scrollTo(0, x); $('#poke').focus({ preventScroll: true }); } return; }
  if (b.id === 'rest') { while (S.sand.length < 16) dots(rand(12)); return draw(true); }
  if (b.id === 'resand') { S.sand = null; return draw(true); }
  if (b.id === 'addtime') { S.draft = { ...S.draft, unk: false }; S.chart = S.birth = null; return draw(true); }
  if (b.id === 'reshuffle') { S.tarot = null; return draw(true); }
  if (b.id === 'toss') { S.toss = [rand(2), rand(2), rand(2)]; S.coins.push(6 + S.toss[0] + S.toss[1] + S.toss[2]); draw(); const q = $('#toss'); if (q) q.focus({ preventScroll: true }); else scrollTo(0, 0); return; }
  if (b.id === 'retoss') { S.coins = S.toss = null; return draw(true); }
  if (b.id === 'sample') { S.draft = null; setBirth({ sample: 1, y: 1990, m: 5, d: 15, h: 14, i: 30, city: cities().find(c => c.n === 'London') }); return draw(true); }
  if (b.id === 'add') { rest().forEach(k => { S.seen[k] = 1; }); const x = scrollY; draw(); scrollTo(0, x); return; }
  if (b.id === 'change') { S.chart = S.birth = null; S.seen = {}; return draw(true); }
  if (d.mo) { const x = scrollY; S.month = +d.mo; draw(); scrollTo(0, x); return; }
  if (d.last) { const i = +d.last, v = +d.v, x = scrollY; if (S.last[i] === v) delete S.last[i]; else S.last[i] = v; draw(); scrollTo(0, x); return $(`[data-last="${i}"][data-v="${v}"]`).focus({ preventScroll: true }); }
  if (d.yr) { const q = S.test[b.closest('#test').dataset.k], p = q.pairs[q.at], w = p[0][1] > p[1][1] ? p[0][0] : p[1][0], ok = +d.yr === w; q.hit += ok; q.said = [ok ? 'hit' : 'miss', w]; q.at++; const x = scrollY; draw(); scrollTo(0, x); return; }
  if (b.id === 'cai') return copy(aiText(), '#cm', 'copied');
  if (b.id === 'csh') return copy(shareText() + (/^https?:/.test(location.href) && !/claude/.test(location.host) ? '\n' + location.href.split('#')[0] : ''), '#cs', 'copied2');
});
document.addEventListener('pointerdown', e => { if (e.target.id === 'poke') held = performance.now(); });
document.addEventListener('contextmenu', e => { if (e.target.id === 'poke') e.preventDefault(); });
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id !== 'pf') return submit(); const a = S.p1 = $('#p1').value, b = S.p2 = $('#p2').value, ok = x => /^\d{1,9}$/.test(x) && +x > 0; if (!ok(a) || !ok(b)) return void ($('#er').textContent = t('e_num')); S.plum = Object.assign(M.plum(+a, +b, +a + +b), { nums: [a, b] }); draw(true); });
document.addEventListener('change', e => { if (e.target.id === 'bu') { $('#tb').style.display = e.target.checked ? 'none' : 'grid'; $('#tb').hidden = e.target.checked; } });
let at = -1, found = [];
function options() { const l = $('#cl'); l.hidden = !found.length; $('#bc').setAttribute('aria-expanded', !!found.length); l.innerHTML = found.map((c, i) => `<li role="option" id="o${i}" data-c="${i}" aria-selected="${i === at}">${esc(c.n)} <small>${esc(region(c.cc))}</small></li>`).join(''); if (at >= 0) $('#bc').setAttribute('aria-activedescendant', 'o' + at); else $('#bc').removeAttribute('aria-activedescendant'); }
const choose = i => { const c = found[i]; if (!c) return; S.draft = Object.assign(S.draft || {}, { c }); $('#bc').value = c.n; found = []; at = -1; options(); };
document.addEventListener('input', e => { if (e.target.id === 'ask') S.ask = e.target.value; if (e.target.id === 'bc') { if (S.draft) S.draft.c = null; found = find(e.target.value); at = -1; options(); } });
document.addEventListener('pointerdown', e => { const l = e.target.closest('li[data-c]'); if (l && e.pointerType === 'mouse') e.preventDefault(); });
document.addEventListener('click', e => { const l = e.target.closest('li[data-c]'); if (l) { e.preventDefault(); choose(+l.dataset.c); } });
document.addEventListener('keydown', e => { if (e.target.id !== 'bc' || !found.length) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { at = (at + (e.key === 'ArrowDown' ? 1 : found.length)) % found.length; if (e.key === 'ArrowUp' && at < 0) at = found.length - 1; options(); e.preventDefault(); } else if (e.key === 'Enter') { choose(Math.max(at, 0)); e.preventDefault(); } else if (e.key === 'Escape') { found = []; options(); } });
addEventListener('popstate', route); addEventListener('hashchange', route);
if (VIEW[location.hash.slice(1)] && !SOON.includes(location.hash.slice(1))) S.view = S.want = location.hash.slice(1);
draw();
}
