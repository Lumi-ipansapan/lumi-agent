/* 사람 수 세기. 손님 기기가 스스로 가려 「처음 썼다」와 「다른 날 다시 썼다」를 한 번씩만 +1 한다.
   생일, 물음, 답, 이름표는 보내지 않는다. 공개 주소에서만 돈다. #nocount로 열면 그 기기는 빠진다. */
(function (root, make) { if (typeof module !== "undefined" && module.exports) module.exports = make; else root.Count = make(root); })(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';
  const KEY = 'lumi.count', HOST = 'lumi-ipansapan.github.io', AT = 'https://abacus.jasoncameron.dev/hit/lumi-agent/', FROM = ['share', 'kakao', 'cafe', 'blind', 'threads', 'github'];
  const read = () => { try { return JSON.parse(root.localStorage.getItem(KEY)) || {}; } catch (e) { return null; } }, write = x => { try { root.localStorage.setItem(KEY, JSON.stringify(x)); return true; } catch (e) { return false; } };
  const here = root.location.hostname === HOST;
  if (root.location.hash === '#nocount') write({ ...(read() || {}), off: 1 });
  const from = FROM.find(x => new RegExp('[?&]from=' + x + '(?:&|$)').test(root.location.search)) || '';
  const ping = name => root.fetch(AT + name, { credentials: 'omit', keepalive: true, referrerPolicy: 'no-referrer', cache: 'no-store' }).then(r => r.ok, () => false);
  const dayOf = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; let busy = false;
  /* 답이나 날을 끝까지 받았을 때 부른다. 적어 두지 못하는 창에서는 세지 않는다(두 번 세게 되므로) */
  async function used(now = new Date()) {
    const x = read(); if (!here || busy || !x || x.off || x.back) return ''; const d = dayOf(now), name = !x.first ? 'first' : x.first !== d ? 'back' : ''; if (!name) return '';
    busy = true; try { if (!write({ ...x, [name]: d })) return ''; if (!(await ping(name))) { const y = read() || {}; delete y[name]; write(y); return ''; } if (x.arm) await ping(`${name}-${x.arm}`); if (name === 'first' && from) await ping('first-' + from); return name; } finally { busy = false; }
  }
  /* 「내 AI로 열기」 화면만 따로 센다: go-open 처음 열어 봄, go-first 처음 누름, go-back 다른 날 또 누름. 100명 셈과 섞지 않는다 */
  async function go(press, now = new Date()) {
    const x = read(); if (!here || !x || x.off) return ''; const d = dayOf(now), k = !press ? (x.gopen ? '' : 'gopen') : !x.gfirst ? 'gfirst' : x.gfirst !== d && !x.gback ? 'gback' : ''; if (!k) return '';
    if (!write({ ...x, [k]: d })) return ''; const name = 'go-' + k.slice(1); if (!(await ping(name))) { const y = read() || {}; delete y[k]; write(y); return ''; } return name;
  }
  /* 이판사판 화면(pan/)만 따로 센다: pan-first, pan-back. 기기 수이지 사람 수가 아니다 */
  async function pan(now = new Date()) { const x = read(); if (!here || !x || x.off || x.pback) return ''; const d = dayOf(now), k = !x.pfirst ? 'pfirst' : x.pfirst !== d ? 'pback' : ''; if (!k || !write({ ...x, [k]: d })) return ''; const name = 'pan-' + k.slice(1); if (!(await ping(name))) { const y = read() || {}; delete y[k]; write(y); return ''; } return name; }
  /* 되묻는 꼴 둘을 손님에게 반반 보여 드리고, 어느 쪽 분이 더 다시 오시는지 센다. 세지 않는 자리에서는 늘 w */
  function arm() { const x = read(); if (!here || !x || x.off) return 'w'; if (!x.arm) { x.arm = (root.Math || Math).random() < 0.5 ? 'w' : 'q'; if (!write(x)) return 'w'; } return x.arm; }
  const set = on => { const x = read() || {}; if (on) delete x.off; else x.off = 1; write(x); };
  return { used, go, pan, set, arm, here, on: () => here && !!read() && !read().off };
});
