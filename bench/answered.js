/* 사람들이 쓸 법한 고민을 넣어, 루미 화면이 첫 답에서 쪽을 골라 주는지 센다. 쓰는 법: node bench/answered.js [고민 파일] */
const P = require('../app/pan.js'), fs = require('fs'), path = require('path'), t = new Date(2026, 11, 31, 18), b = { y: 1984, m: 9, d: 3, h: null, cal: 'solar' }, c = {};
for (const q of fs.readFileSync(process.argv[2] || path.join(__dirname, 'real80.txt'), 'utf8').split('\n').map(x => x.trim()).filter(Boolean)) {
  let x = P.ask(q, t, b); const first = x.kind !== 'ok' ? '못 알아들음이나 막음' : x.hold ? '되물음' : '바로'; if (x.hold) x = P.ask(q, t, b, { safe: 0 });
  const end = x.kind !== 'ok' ? '답 없음' : x.go ? '쪽을 고름' : '쪽을 안 고름', k = first + ', 그 뒤 ' + end; c[k] = (c[k] || 0) + 1; if (process.argv[3]) console.log(k, '|', q, '|', x.so || '');
}
console.log(c);
