/* 격(格): 난 달이 준 자리. 자평진전(청 심효첨)의 취격 규칙만 옮겼다.
   달의 가운데 기운이 하늘 글자로 드러나면 그것, 아니면 곁 기운이 드러난 것, 다 안 드러나면 가운데 기운(이 끝의 규칙은 한국 실무).
   진술축미월은 음양이 다른 글자가 드러난 것도 친다.
   세 글자가 모여 격이 바뀌는 것과 겹친 격은 갈리는 데가 많아 셈하지 않고 그렇다고 적는다. */
(function (root, make) { if (typeof module !== 'undefined' && module.exports) module.exports = make(require('./saju.js')); else root.Gyeok = make(root.Saju); })(typeof self !== 'undefined' ? self : this, function (S) {
  'use strict';
  /* 지장간: 가운데 기운, 곁 기운, 남은 기운 (천간 번호) */
  const HID = [[9], [5, 7, 9], [0, 2, 4], [1], [4, 9, 1], [2, 6, 4], [3], [5, 1, 3], [6, 8, 4], [7], [4, 3, 7], [8, 0]];
  const T = {
    정관격: ['정해진 자리를 지키며 크는 사람', '재와 인이 받쳐 줄 때', '정관'], 재격: ['돈과 일을 굴려 크는 사람', '식신이 밀고 관이 지켜 줄 때', '재'], 인수격: ['배우고 도움받아 크는 사람', '관이 밀어 줄 때', '인수'], 식신격: ['손재주와 먹을 복으로 크는 사람', '재로 이어질 때', '식신'],
    칠살격: ['센 일을 다스려 크는 사람', '식신이 눌러 줄 때', '편관칠살'], 상관격: ['남다른 말과 재주로 크는 사람', '재로 풀거나 인이 잡아 줄 때', '상관'], 양인격: ['센 힘을 자리에 써서 크는 사람', '관살이 눌러 줄 때', '양인'], 건록월겁격: ['제 힘으로 일어서는 사람', '재나 관이 드러날 때', '건록월겁']
  };
  const NAME = { 정관: '정관격', 편관: '칠살격', 정재: '재격', 편재: '재격', 정인: '인수격', 편인: '인수격', 식신: '식신격', 상관: '상관격' }, BLADE = { 0: 3, 2: 6, 4: 6, 6: 9, 8: 0 };
  function of(c) {
    const me = c.D.s, b = c.M.b, sky = [c.Y.s, c.M.s, c.T && c.T.s].filter(x => x != null), hid = HID[b]; let name, seen = false, more = [];
    if (BLADE[me] === b) name = '양인격';
    else {
      const mix = [1, 4, 7, 10].includes(b), out = hid.map(s => (sky.includes(s) ? s : mix ? sky.find(x => S.SE[x] === S.SE[s]) : null)).filter(s => s != null && NAME[S.god(me, s).name]), s = out.length ? out[0] : hid[0]; seen = out.length > 0; name = NAME[S.god(me, s).name] || '건록월겁격';
      if (S.SE[hid[0]] === S.SE[me] && !mix) name = '건록월겁격'; else more = out.slice(1).map(x => NAME[S.god(me, x).name]).filter(x => x !== name);
    }
    return { name, seen, more: [...new Set(more)], good: ['정관격', '재격', '인수격', '식신격'].includes(name), like: T[name][0], need: T[name][1], src: `자평진전 「논${T[name][2]}」` };
  }
  return { of, HID };
});
