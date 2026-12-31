# 2027년, 누가 제일 잘 맞힐까? / Who will predict 2027 best?

**사주, 타로, 별자리, AI, 동전. 그리고 당신.**
**Saju, tarot, astrology, AI, a coin flip. And you.**

> 아직 문을 열지 않은 초안입니다. / Draft. Not open yet.

![2026년 연습 경기 / 2026 practice run](../data/arena/practice_2026.png)

## 1분이면 됩니다 / It takes a minute
1. 깃허브에 들어와 「New issue」에서 「예측 내기」를 누릅니다. / Sign in to GitHub, press **New issue**, pick **Make your forecast**.
2. 물음 열 개에 10%, 30%, 50%, 70%, 90% 가운데 하나를 고릅니다. 다섯 개만 골라도 됩니다. / Pick 10%, 30%, 50%, 70% or 90% for each question. Five answers are enough.
3. 봇이 접수증을 답니다. **접수증이 달려야 낸 것입니다.** 마감 전에는 글을 고쳐 다시 낼 수 있습니다. / A bot replies with a receipt. **No receipt, no entry.** Edit any time before the deadline.

첫 물음 열 개 / First ten questions: [`data/arena/questions.json`](../data/arena/questions.json). 마감은 3월 19일 자정(한국 시각), 한국 프로야구 개막(3월 20일) 바로 앞입니다. / Closes March 19, 15:00 UTC, just before Korean baseball opens.

## 점수 / Scoring
`25 - 100 x (고른 확률 - 결과)²`. 반반(50%)은 0점, 90%로 맞히면 +24, 90%로 틀리면 -56, 70%로 맞히면 +16, 70%로 틀리면 -24. 솔직한 확률을 적는 것이 가장 유리합니다. / A toss-up scores 0. Honest probabilities score best on average.

순위에는 「모두가 동전을 던졌어도 1등이 받을 점수」를 함께 적습니다. 진 것도 그대로 보입니다. / The board also shows what the luckiest coin flipper would score. Losses stay visible.

## 약속 / Ground rules
- 무료이고 상금과 돈 걸기가 없습니다. / Free. No prizes, no betting.
- 물음은 우리가 냅니다. 공개 기록으로 채점되는 것만 냅니다. 누구의 사고, 병, 죽음, 이혼, 범죄는 묻지 않고, 미성년자는 넣지 않습니다. / We write the questions. Public records only. Nothing about accidents, illness, death, divorce or crime. No minors.
- 생일, 이름, 연락처를 받지 않습니다. 깃허브 아이디만 순위에 보입니다. / No birthdays, names or contact details. Only your GitHub username is shown.
- **돈을 거는 데 쓰라고 만든 것이 아닙니다.** 건강을 정하는 데도 쓰지 마세요. / **Not made for betting**, or for health decisions. For fun and research only.

- 낸 답은 마감 전에도 누구나 볼 수 있습니다. 그래서 남의 답을 보지 않은 예측이라고 말하지 않습니다. / Entries are public before the deadline, so we do not claim they are independent.

## 장난과 여러 이름을 거르는 법 / Keeping it fair
- 한 계정에 하나, 마감 전 마지막 것만 셉니다. 만든 지 30일이 안 된 계정은 안 받습니다. / One entry per account, latest before the deadline. Accounts must be 30+ days old.
- 채점은 낸 사람의 글이 아니라 봇이 남긴 접수증으로 합니다. 마감 뒤에 글을 고쳐도 소용없습니다. / We score the bot's receipt, not the editable issue.
- 정해진 보기 말고는 읽지 않고, 다시 쓰지도 않습니다. / Anything outside the fixed choices is ignored and never repeated.
- 한 사람이 오래된 계정 여럿으로 내는 것까지는 다 못 막습니다. 그래서 상금을 걸지 않습니다. / We cannot stop someone using several old accounts. That is one reason there are no prizes.

## 물음을 가르는 법 / How questions resolve
경기가 취소되거나 자료가 없으면 그 물음은 뺍니다. 4월에 40타석이 안 되는 타자의 물음도 뺍니다. 메이저리그는 2026년 12월부터 직장폐쇄 중이라 선수 물음(5~9번)이 빠질 수 있습니다. 5월 4일쯤 채점합니다. / Cancelled or unavailable means void. Batters under 40 plate appearances in April are void. MLB has been in a lockout since December 2026, so the player questions may be voided. Scored around May 4.

## 열기 전에 풀어야 할 것 / Before opening
노바(ChatGPT, 자세한 모델 이름은 확인 못 함)의 검토에서 남은 것이다.
- **깃허브 가입 없이 맛보는 화면.** 처음 온 사람은 가입과 30일 조건 때문에 1분 안에 못 낀다. 한 물음을 30초에 골라 보고 자기 기기에만 남기는 화면을 따로 만든다.
- **매주 결과가 나는 짧은 물음.** 3월에 내고 5월에 채점하면 다시 올 까닭이 약하다.
- 짧은 사이에 여러 번 고치면 깃허브가 가운데 것을 건너뛸 수 있다. 마감 바로 뒤에 모든 이슈를 다시 훑는 일을 넣는다.
- 시험 계정으로 내기, 고치기, 마감, 채점을 끝까지 해 본다.

## 여는 차례 (관리하는 이) / Opening checklist
1. 물음 열 개와 기준값을 다시 확인하고 `python3 arena/arena.py form`.
2. 점, AI, 동전의 답을 만들어 비공개로 두고 지문만 `config.json`의 `house_sha256`에 적는다. 마감 뒤 `data/arena/house.json`으로 연다. 지문이 다르면 순위가 안 나온다.
3. `arena/forecast.yml`을 `.github/ISSUE_TEMPLATE/`로 옮기고, 순위판 이슈를 하나 만들어 번호를 `config.json`의 `board_issue`에 적고 `open`을 `true`로 바꾼다.
4. 시험 계정으로 하나 내 보고 접수증이 달리는지 본다.
5. 달마다 `data/arena/answers.json`에 `{"1":{"o":1,"url":"근거 주소"}}` 꼴로 답을 적는다. 빠진 물음은 `"o":null`. 순위는 매달 4일에 저절로 달린다.
