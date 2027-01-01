// 절기 표 만들기: 6tail lunar-javascript(MIT)에서 1919~2029년 12절의 순간을 세계시 분으로 뽑는다.
const { Solar } = require(process.argv[2]);
const MIN = 6e4, U = Date.UTC, out = [];
let t = U(1919, 0, 1);
const end = U(2029, 1, 20);
while (t < end) {
  const c = new Date(t + 480 * MIN);
  const s = Solar.fromYmdHms(c.getUTCFullYear(), c.getUTCMonth() + 1, c.getUTCDate(), c.getUTCHours(), c.getUTCMinutes(), 0).getLunar().getNextJie(false).getSolar();
  const ut = U(s.getYear(), s.getMonth() - 1, s.getDay(), s.getHour(), s.getMinute(), s.getSecond()) - 480 * MIN;
  out.push(Math.round(ut / MIN)); t = ut + 20 * 864e5;
}
// 첫 값은 소한(1919-01). 앞 값과의 차이에서 30일을 빼서 적는다
const d = out.map((x, i) => i ? x - out[i - 1] - 43200 : x);
console.log(JSON.stringify(d));
