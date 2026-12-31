/* 바로 여는 낱말의 모든 짝(누구한테 × 무엇을 × 할까)을 돌려, 이판이 이겨 「하세요」가 나올 수 있는 말을 모두 적는다. 쓰는 법: node tests/light.js [몇째 몫] [몫 수] */
const fs = require('fs'), path = require('path'), P = require('../app/pan.js'), src = fs.readFileSync(path.join(__dirname, '../app/pan.js'), 'utf8'), S = +(process.argv[2] || 0), N = +(process.argv[3] || 1);
const W = src.match(/const W1 = '([^']+)'/)[1].split('|').filter(x => !/\\/.test(x)), V = src.match(/const V1 =\s*'([^']+)'/)[1].split('|').filter(x => /까$/.test(x) && x !== '말까'), t = new Date(2026, 11, 31, 12);
let i = 0, all = 0; for (const pre of (process.argv[4] || ',친구한테 ').split(',')) for (const w of W) for (const v of V) { if (i++ % N !== S) continue; all++; const q = `${pre}${w}${(w.charCodeAt(w.length - 1) - 0xac00) % 28 ? '을' : '를'} ${v}?`, a = P.ask(q, t, null); if (a.kind === 'ok' && !a.hold && !a.fixed && (!a.heavy || a.go > 0)) console.log(a.id, pre + w, v, a.heavy ? '무거움 ' + a.so : ''); }
console.error(all + '개를 돌림');
