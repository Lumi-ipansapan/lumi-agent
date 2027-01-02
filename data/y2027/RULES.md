# The rules for the 2027 forecasts (v1, 2027-01-01)

[한국어](RULES.ko.md) · [Lumi Lab](https://lumi-ipansapan.github.io/lumi-agent/lab/)

We ask questions about people, write down what six kinds of fortune telling, plain past statistics and a coin say, lock the files, and score them against public records.
**Not made for betting.**

The baseball tables are open in [`open/`](open/), without names. The football tables open after their games are played. For those, the list of names, and the award and news tables, we publish only fingerprints for now ([LOCK.md](LOCK.md)). This page leaves out the parts about a private bundle; for that bundle too, only fingerprints are public. If this page and the [Korean page](RULES.ko.md) differ, the Korean one counts.

Added 2027-01-02: the `football-fall` table means September to December 2027. [Addendum](RULES_addendum1.md)

Added 2027-01-02: how unclear cases are counted (awards, news, ties, dates). [Addendum 2](RULES_addendum2.md)

## What we ask

| Table | Who | "Yes" means | Left out of the score |
|---|---|---|---|
| batters-month | MLB batters with 100+ plate appearances in 2026, April to September | OPS that month is above `threshold` | under 40 plate appearances that month |
| batters-plays | same | 40+ plate appearances that month | months when less than half the league's games are played |
| batters-year | batters with 200+ plate appearances in 2026 | 2027 OPS is above 2026 OPS | under 200 plate appearances in 2027 |
| pitchers-month | MLB pitchers with 30+ innings in 2026, April to September | ERA that month is below `threshold` | under 8 innings that month |
| pitchers-plays | same | 8+ innings that month | months when less than half the league's games are played |
| batters-allstar, pitchers-allstar | as in batters-year and pitchers-month | picked for the 2027 All-Star team, replacements included | no All-Star Game |
| football-jan | NFL players with 8+ games and 5+ points a game through week 16 of 2026 | average fantasy points (PPR) in weeks 17 and 18 are above `threshold` | no game played |
| football-fall | same people, September to December | average fantasy points that month are above `threshold` | under two games that month |
| awards (closed) | nominees in main Golden Globe and Grammy categories | wins | ceremony cancelled |
| news (closed) | 42 well-known Korean athletes, actors and artists, monthly | a newspaper reports that they won an award, medal or title that month | no news found about them that month |

Everyone is 18 or older. Major League Baseball has been in a lockout since December 2, 2026. If months are not played, we will say so and score nothing for them.

## Reading a table

- `person`: a number we gave at random. Names are left out.
- `month`: 0 means the whole year.
- `stats_says`: the chance of "yes" from age and past results only. `group_average`: one number for everyone, from the past two years.
- `saju` to `biorhythm`, and `coin`: 1 is a good month, -1 a bad month, 0 says nothing.
- Indian astrology was added at 12:10 the same day and has its own table, [`second/indian-astrology.csv`](second/indian-astrology.csv). Match it by `person` and `month`. `answered` is 0 when we can't tell the birth moon's sign without a birth time. It answers for 429 of the 928 baseball players.
- [`second/swapped-birthdays.csv`](second/swapped-birthdays.csv) gives each player someone else's readings (`borrows_from`), so you can see whether the real birthday does any better.
- Each method is one fixed set of rules, written in [`y2027/methods.py`](../../y2027/methods.py) and [`methods2.py`](../../y2027/methods2.py). A loss is a loss for those rules, not for every reader.

## Two methods we dropped

The files we locked that morning also hold tarot and the I Ching. Those need your own hand to draw the cards or throw the coins, and our program drew them for people who never touched them. So we don't score them. We decided this on January 1, 2027, before any of these results were in. The locked files stay as they are.

## How we score

The full rules for the second lock are in [RULES2.en.md](second/RULES2.en.md) ([Korean original](second/RULES2.md)).

1. We read only the locked files. Nobody works out the readings again.
2. To see whether a method beats luck, we hand its readings to a different person of similar age and role, 10,000 times over, and compare.
3. With six methods competing, one will look good by luck. So the real one has to beat the best of the shuffled six (corrected p below 0.05). We first locked a correction for seven methods. For the first five methods we will report both and follow the stricter one. Indian astrology was not in the first lock, so a win there is marked "second lock only". A winner must also hold up among people born in the same month and year.
4. That verdict comes once, in January 2028, on the whole year. Monthly scores are only the score so far.
5. A winner must win again the very next year, with the same rules, before we say it has any power.
6. Beating luck is not the same as being useful. We also report whether a method made the plain statistics any more accurate.
7. Missing data is "unknown", never "no". We always show how many we could score.
8. We never edit a locked file. If we find a mistake, we lock a new version and keep scoring the old one.

On the side, we locked picks for 31 NFL games in weeks 17 and 18, to compare with a public market forecast. They don't count in the verdict.
