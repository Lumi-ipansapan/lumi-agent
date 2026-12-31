/* 물음의 말을 따라 시키는 말을 만든다: 「빠질까」 → 빠져라, 빠지지 마라. 못 알아들으면 null */
(function (root, make) { if (typeof module !== 'undefined' && module.exports) module.exports = make(); else root.Order = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const L = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', code = c => c.charCodeAt(0) - 44032, vow = c => L[Math.floor(code(c) % 588 / 28)], tail = c => code(c) % 28, make = (c, v, t = 0) => String.fromCharCode(44032 + Math.floor(code(c) / 588) * 588 + L.indexOf(v) * 28 + t);
  /* 소리가 바뀌는 말 */
  const ODD = { 자르: '잘라라', 고르: '골라라', 부르: '불러라', 기르: '길러라', 오르: '올라라', 누르: '눌러라', 미루: '미뤄라', 서두르: '서둘러라', 도우: '도와라', 누우: '누워라', 모으: '모아라', 치르: '치러라', 들르: '들러라', 따르: '따라라' };
  const STATE = /(될|좋을|있을|없을|괜찮을|맞을|늦을|나을|같을|싶을|아닐|일|했을|았을|었을|낫을)까/, LIVE = [[/시골|귀촌|귀농/, '내려가라', '내려가지 마라', '내려가세요', '내려가지 마세요'], [/모시|부모|같이|함께|합쳐/, '같이 살아라', '같이 살지 마라', '같이 사세요', '같이 살지 마세요'], [/혼자|따로|독립/, '따로 살아라', '따로 살지 마라', '따로 사세요', '따로 살지 마세요']];
  const soft = s => { const c = s.slice(-1), a = s.slice(0, -1), v = vow(c);   // 받침 없는 줄기
    for (const k in ODD) if (s.endsWith(k)) return s.slice(0, -k.length) + ODD[k];
    if (c === '하') return a + '해라'; if ('ㅏㅐㅓㅔㅕ'.includes(v)) return s + '라'; if (v === 'ㅗ') return a + make(c, 'ㅘ') + '라'; if (v === 'ㅜ') return a + make(c, 'ㅝ') + '라'; if (v === 'ㅣ') return a + make(c, 'ㅕ') + '라'; if (v === 'ㅡ') return a + make(c, /[ㅏㅗ]/.test(a ? vow(a.slice(-1)) : '') ? 'ㅏ' : 'ㅓ') + '라'; if (v === 'ㅚ') return a + make(c, 'ㅙ') + '라'; return s + '어라'; };
  const hard = s => s + (/[ㅏㅗㅑ]/.test(vow(s.slice(-1))) ? '아라' : '어라');
  function order(q) {
    q = String(q).replace(/\s*말까.*/, '').replace(/해도\s*(될|되|괜찮)[가-힣]*까?.*/, '할까'); if (/(^|\s)(안|못)\s+[가-힣]+까/.test(q) || STATE.test(q)) return null;
    const m = /((?:[가-힣]+[해아어여와워겨려져]\s+)?)([가-힣]*)([가-힣])까(?![가-힣])/.exec(q); if (!m || tail(m[3]) !== 8) return null;
    if (/(^|\s)살까/.test(q)) for (const x of LIVE) if (x[0].test(q)) return { yes: x[1], no: x[2], yesP: x[3], noP: x[4] };
    const aux = /^(볼|줄|버릴|놓을|둘)$/.test(m[2] + m[3]) ? m[1].replace(/\s+/, ' ') : '';
    let s, yes, no, p;
    if (m[3] === '을' && m[2]) { s = m[2]; if (!tail(s.slice(-1))) { yes = s === '모' ? '모아라' : s === '지' ? '지어라' : null; if (!yes) return null; no = (s === '모' ? '모으' : '짓') + '지 마'; p = s + '으세요'; } else { yes = /[들걸물]$/.test(s) ? s + '어라' : hard(s); no = s.replace(/들$/, '듣').replace(/물$/, '묻').replace(/걸$/, '걷') + '지 마'; p = s + '으세요'; } }
    else { const bare = m[2] + String.fromCharCode(44032 + code(m[3]) - 8), keep = /(팔|열|만들|놀|걸|풀|끌|밀|벌|줄일듯)$/.test(m[2] + m[3]) && !/(꺼|나)낼$/.test(m[2] + m[3]); p = bare + '세요'; if (keep) { yes = hard(m[2] + m[3]); no = m[2] + m[3] + '지 마'; } else { yes = soft(bare); no = bare.replace(/도우$/, '돕').replace(/누우$/, '눕') + '지 마'; } }
    const out = { yes: aux + yes, no: aux + no + '라', yesP: aux + p, noP: aux + no + '세요' };
    if (/빠질까/.test(q)) { out.no = '가라'; out.noP = '가세요'; } return out;
  }
  return { order };
});
