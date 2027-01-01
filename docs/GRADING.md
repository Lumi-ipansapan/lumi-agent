# Score it yourself / 직접 채점하기

[Lumi Lab](https://lumi-ipansapan.github.io/lumi-agent/lab/) · [Rules](../data/y2027/RULES.md) · [규칙](../data/y2027/RULES.ko.md) · [Fingerprints / 지문](../data/y2027/LOCK.md)

We score last month on the 3rd of each month, Korea time. The first time is February 3, 2027. You can redo the math for every open table. You need Python and nothing else.
매달 3일(한국 시각)에 지난달을 채점합니다. 처음은 2027년 2월 3일입니다. 열어 둔 표의 셈은 누구나 다시 해 볼 수 있습니다. 파이썬만 있으면 됩니다.

```bash
git clone https://github.com/Lumi-ipansapan/lumi-agent && cd lumi-agent
python3 y2027/open_score.py data/y2027/scores/2027-01.csv
```

The second line works once the first scores are up. It stops if any table has changed since it was locked.
둘째 줄은 첫 성적이 올라온 뒤부터 됩니다. 표가 잠근 뒤에 바뀌었으면 멈춥니다.

| Column / 칸 | Meaning / 뜻 |
|---|---|
| asked, answered | How many questions there were, and how many we found an answer for / 물은 수와 답을 찾은 수 |
| spoke, right | How often the method said "good" or "bad", and how often that was right / 점이 좋다, 나쁘다고 말한 수와 맞은 수 |
| points | Higher is better. Zero is what you'd expect from luck / 높을수록 좋습니다. 운이라면 0 언저리입니다 |
| points_with_borrowed_birthday | The same points when each person gets someone else's birthday / 남의 생일을 넣었을 때의 같은 점수 |
| error_… | Lower is better. Does adding the method make the plain statistics any better? / 낮을수록 좋습니다. 점을 더하면 보통 예측이 나아지나를 봅니다 |

One month proves nothing. The verdict comes once, in January 2028, against 10,000 sets of borrowed birthdays.
한 달 성적으로는 아무것도 말할 수 없습니다. 판정은 2028년 1월에 한 번, 남의 생일 만 벌과 견주어 합니다.

## What you can't check yet / 직접 못 해 보는 것

- **Who is who.** The tables use numbers, not names. So you can redo our math, but you can't look up each answer. / **누가 누구인지.** 표에는 이름 대신 번호가 있습니다. 그래서 셈은 다시 할 수 있지만, 답 하나하나를 찾아볼 수는 없습니다.
- **Awards and news.** Those tables stay closed because they have names. We publish totals only. / **시상식과 신문.** 이름이 있어 닫아 둡니다. 모두 더한 성적만 냅니다.

So someone outside the scoring team checks 60 answers against the original records. To keep us from choosing the 60, we lock the answer file and post its fingerprint by 17:00, and a public random number that comes out at 18:00 picks them. The program is [`y2027/draw60.py`](../y2027/draw60.py). For January it is drand quicknet round 36280612.
그래서 채점하지 않은 쪽이 답 60개를 원래 기록과 맞대 봅니다. 우리가 60개를 고르지 못하게, 답 파일을 먼저 잠그고 17시까지 지문을 올린 뒤, 18시에 나오는 공공 난수로 뽑습니다. 셈틀은 [`y2027/draw60.py`](../y2027/draw60.py)입니다. 1월 몫은 drand quicknet 36280612회입니다.

Not made for betting. / 돈을 거는 데 쓰라고 만든 것이 아닙니다.
