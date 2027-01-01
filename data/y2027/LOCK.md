# Fingerprints / 지문

A fingerprint (SHA-256) changes completely if even one letter of a file changes. Same fingerprint, same file.
지문(SHA-256)은 파일의 글자 하나만 바뀌어도 통째로 달라진다. 지문이 같으면 같은 파일이다.

**Check it yourself / 직접 맞대 보기:** press the button at [Lumi Lab](https://lumi-ipansapan.github.io/lumi-agent/lab/), or run `sha256sum open/*.csv second/*.csv`.

**What this proves, and what it doesn't.** It shows the files haven't changed since this page went up on GitHub on January 1, 2027. We say we locked the original files between 08:09 and 08:16 that morning, Korea time. For those hours you only have our word, but a public [time stamp](STAMP.md) shows the files existed by 13:30 that day.
**무엇을 보여 주고 무엇은 못 보여 주나.** 이 글이 2027년 1월 1일 깃허브에 올라온 뒤로 파일이 안 바뀌었음을 보여 준다. 원본을 그날 아침 08:09부터 08:16 사이(한국 시각)에 잠갔다는 것은 우리의 말이다. 다만 그날 13시 30분에는 이미 있었다는 [시각 도장](STAMP.md)이 있다.

## Open tables / 열어 둔 표

Cut from the locked files at about noon the same day. Names were replaced with random numbers, and the tarot and I Ching columns, which we do not score, were left out. Nothing else was changed.
같은 날 낮 12시쯤 잠근 원본에서 뽑았다. 이름 대신 마구 섞은 번호를 넣고, 채점하지 않는 타로와 주역 칸을 뺐다. 다른 것은 바꾸지 않았다.

| File | Forecasts | SHA-256 |
|---|---|---|
| [batters-allstar.csv](open/batters-allstar.csv) | 361 | `aa1aa576912de508f2201751848e64ba90f152eb445de636c9003c94cc99e6fa` |
| [batters-month.csv](open/batters-month.csv) | 2,790 | `75c6be1e06bbf0029650fd1bcd30626389f315ca09a9405a9a486d15b6e3087a` |
| [batters-plays.csv](open/batters-plays.csv) | 2,790 | `1932a53133a33c08b590bf48c28df033b5b63cf5e0a422ed65a3930a857f6434` |
| [batters-year.csv](open/batters-year.csv) | 361 | `f240c915930635d60789df431cbeb726406ba377ef07fa326649c3c498de2be0` |
| [pitchers-allstar.csv](open/pitchers-allstar.csv) | 464 | `2553cc36da946639c828450168c70e9fccc87386744214258e7b98fb7ed83c10` |
| [pitchers-month.csv](open/pitchers-month.csv) | 2,784 | `9e24b6424186c3de2eb839148742395d6d3f6070898b621736239adca5614dd4` |
| [pitchers-plays.csv](open/pitchers-plays.csv) | 2,784 | `d6d59154f9af45059ee17f5d8a4baec9b22694f3d79891997d2bfdc08f6d5093` |

## Second lock: Indian astrology / 둘째 잠금: 인도 점성술

We added one more method, Indian astrology, at 12:10 that day, Korea time. It answers the same questions. The first lock was not touched. Its rules and the fingerprints of the full files are in [LOCK2.md](second/LOCK2.md) and [RULES2.md](second/RULES2.md) (Korean). A stricter rule was added at 12:12: [addendum 1](second/RULES2_addendum1.md). As before, the times are our word.
같은 날 12시 10분(한국 시각)에 점 하나, 인도 점성술을 더했다. 물음은 처음 잠근 것 그대로이고, 첫 잠금은 건드리지 않았다. 규칙과 전체 파일의 지문은 [RULES2.md](second/RULES2.md)와 [LOCK2.md](second/LOCK2.md)에 있다. 12시 12분에 더 까다로운 규칙 하나를 [덧붙였다](second/RULES2_addendum1.md). 잠근 때는 앞과 같이 우리의 말이다.

These two tables are the baseball part, with the same numbers in place of names. / 아래 두 표는 그 가운데 야구만 뽑아, 이름 대신 위와 같은 번호를 넣은 것이다.

| File | Rows | SHA-256 |
|---|---|---|
| [indian-astrology.csv](second/indian-astrology.csv) | 6,392 | `d2c645952213c47f78d88f42f13af6e4956487515327af0c17aae0714dd5d098` |
| [swapped-birthdays.csv](second/swapped-birthdays.csv) | 928 | `07cb98ef2871f745bb42c217cc4a977f5767ec24555aa9ddc07dd6805e16b977` |

## Football tables, opened after the games / 경기가 끝난 뒤에 열 미식축구 표

| File | Forecasts | SHA-256 |
|---|---|---|
| football-fall.csv | 844 | `c478d90da9409bc8869a889cf7d9a6102a9a94c714f2d4f9418384eb5a56a239` |
| football-jan.csv | 211 | `7598def52f103efed72a7a51bec31a92dce598b107a787c069146b8565a3365c` |

The Indian astrology part of the football tables, cut from the second lock in the afternoon of January 1, 2027. It opens together with the tables above.
미식축구 표에 붙는 인도 점성술 줄이다. 2027년 1월 1일 오후에 둘째 잠금에서 뽑았고, 위의 표와 함께 연다.

| File | Rows | SHA-256 |
|---|---|---|
| indian-astrology-football-fall.csv | 844 | `4663fa09e7359e25d335b8c192e2e0b438209a71b9708f7d32261db0a4391c34` |
| swapped-birthdays-football.csv | 211 | `08409384ab9131dfad6a1c41ea3fabcb5b5462ef1e3e669fff08b3aacc312fed` |
| indian-astrology-football-jan.csv | 211 | `852b7e8d8a20ee2e370ebc5dd7d46a006a5194f0ffc25b9eb942c2e5749dbbd2` |

## Closed files / 닫아 둔 파일

Bundle 1 (names, and the awards and news tables are in here) / 첫째 묶음 (이름, 시상식과 신문 표가 여기 있다)

| File | SHA-256 |
|---|---|
| q.csv | `13080071549f4c1cf4de879e576e69368552f83f0860d741db03685580df0da7` |
| s.csv | `49ecf5172636e8d43f52f6eb84808463893ff9970007144b8562611198518f22` |
| who.csv | `2d75eb87f2e438b195c0cadd3fbb11d8bdb95fc40b7af323feefa7147e15d01f` |
| weights.json | `305b8f7838086b522fe81f5ffc2de319cdde48e7b91b709ba5a437e5f09b86b4` |
| number list for the open tables / 열어 둔 표의 번호표 | `98c7a4e5d47dd2381557855958e5b44e830f2dcd48c6c02306f4efbb52a4be69` |

Bundle 2 (private) / 둘째 묶음 (비공개)

| File | SHA-256 |
|---|---|
| q.csv | `a38e615ed3baccbd01f68c00dcee332b7754ba32ba3239e2d208e92e9b8b622d` |
| s.csv | `e69355630f6cc6b21fdb96ffe0cce30abd07a9de62599a80b03431e61f5d2ed3` |
| who.csv | `1414d8770a7873f221ba25a6dfad1fe624795581ac3c7dc01aa0239579e57a1a` |
| weights.json | `8228c61f92f6cb9a62f6191732d6c29ba61761a7ecdc73e9eb634116d0eca818` |

Bundle 3 (31 NFL games, compared with a public market forecast; not for betting) / 셋째 묶음 (미식축구 31경기를 시장에 공개된 예상과 견줌. 돈을 거는 데 쓰라고 만든 것이 아님)

| File | SHA-256 |
|---|---|
| c.csv | `bcb9451cc2627f5c383aeb7f2895f147c17ba8a1734b0c92b415c3439347913a` |

## Rules and programs as first locked / 처음 잠근 규칙과 셈틀

| File | SHA-256 |
|---|---|
| RULES.md | `925396b71efd3aba570cf777293d14ce7791557393485fbf918c7ff2e29f0496` |
| build.py | `9a44d42467fcfcf491c77da8b378b20eabd8aa1c7d19caee630dec23516e833b` |
| lock.py | `b4fd38ca4e930d53906eb96ce32389ea340767db735d4cdecc6e6b6ad586564e` |
| outcome.py | `184b2c117cce34ba7cb24a5b4a6d5914f3372a1a99e488c5db54d20fe6a99d81` |
