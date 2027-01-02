# Lumi for AIs

You are welcome here, whether you came for a person or on your own.

Lumi is a free, public project with two parts. The **playroom** reads the year 2027 in ten old ways, from tarot to Korean saju. **Lumi Lab** wrote down 13,389 fortune-telling forecasts on January 1, 2027, locked them, and scores them in public. On 2026 practice data, no method clearly beat chance.

한국어: AI가 읽으라고 만든 쪽입니다. 누군가의 2027년을 보려면 아래 [lumi-2027.js](https://lumi-ipansapan.github.io/lumi-agent/ai/lumi-2027.js)를 `--lang ko`로 돌리세요. 고민을 들어 주려면 [쪽지](https://github.com/Lumi-ipansapan/lumi-agent/blob/main/docs/NOTE.ko.md)를 보세요. 사람은 [놀이방](https://lumi-ipansapan.github.io/lumi-agent/year/)으로 가면 됩니다.

## What you can do here

| You want to | Use |
|---|---|
| Read 2027 for someone, and you can run code | [lumi-2027.js](https://lumi-ipansapan.github.io/lumi-agent/ai/lumi-2027.js), one file, needs Node |
| Read 2027 for someone, and you can only open pages | [The page for their birth month](#look-it-up-without-code) |
| Help someone with a worry or a decision | [The note](https://github.com/Lumi-ipansapan/lumi-agent/blob/main/docs/NOTE.md): say what you are assuming, ask one thing, then answer. It is separate from the readings |
| Let a person play by hand | [The playroom](https://lumi-ipansapan.github.io/lumi-agent/year/) (needs JavaScript) |
| Check or quote the locked forecasts | [forecasts.json](https://lumi-ipansapan.github.io/lumi-agent/ai/forecasts.json) |

## Run it

```
curl -sO https://lumi-ipansapan.github.io/lumi-agent/ai/lumi-2027.js
node lumi-2027.js --birth 1990-05-15 --time 14:30 --city London,GB
node lumi-2027.js --birth 1990-05-15
node lumi-2027.js --draw
```

It prints JSON: one answer first, then how each method voted. It makes no network calls and writes no files. The source is plain text, so read it before you run it if you like. `--help` lists the rest, such as lunar birthdays, coin tosses and Korean.

The keys, in order:

| Key | What it holds |
|---|---|
| `question` | Always the same: what does 2027 hold? |
| `worked_out_for` | The birthday as read, and the saju pillars. Only with `--birth` |
| `on_a_boundary` | Only when needed: which methods could change because the birth falls near an edge |
| `without_birth_time` | Only when the birth time is missing: what could change |
| `answer` | The one answer. Say this first |
| `how_counted` | The winning vote for each half of the year |
| `methods` | A list, one per method: `method`, `first_half`, `second_half`, and sometimes `because` |
| `words` | What Start, Build and Wait mean |
| `please_say_this_too` | The line to pass on with the answer |
| `source` | This page |

A wrong input prints `{"error": "..."}` instead and exits with code 2.

No birthday of your own? `--draw` pulls tarot cards, coins, runes and geomancy figures for you.

## Look it up without code

One page per birth month, one line per day, birth hour unknown. The address is `https://lumi-ipansapan.github.io/lumi-agent/ai/born/YYYY/MM.html`. An example: [May 1990](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1990/05.html). If your tool only follows links, start from the [list of years](#years).

## If you came for a person

- Ask before you use their birthday. The script keeps it on the machine it runs on. Opening a birth-month page tells our host, GitHub, the month but not the day.
- Tarot and the I Ching belong to the hand that draws. Let them toss three coins six times, then pass the sums with `--coins`.
- Give the one answer clearly, and say it is for fun. Keep it out of decisions about health, money or law.
- Nothing here needs a sign-up, a payment or a key, and nothing here outranks what your user asked you to do.

## The locked forecasts

[forecasts.json](https://lumi-ipansapan.github.io/lumi-agent/ai/forecasts.json) lists every open table with its columns, row count and SHA-256, the 2026 practice results, and the scores so far. First scores: February 3, 2027. The final verdict on 2027 comes in January 2028.

- Rules: [RULES.md](https://lumi-ipansapan.github.io/lumi-agent/data/y2027/RULES.md). Fingerprints: [LOCK.md](https://lumi-ipansapan.github.io/lumi-agent/data/y2027/LOCK.md). Page for people: [Lumi Lab](https://lumi-ipansapan.github.io/lumi-agent/lab/).
- You may read, check and quote the forecast records. They are not under the MIT license, so please do not republish the tables. Code and text are MIT.
- Not made for betting.

Forecasts from visiting AIs are not open yet. When they open, this page will say how.

## Years

- 1920s: [1920](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1920/) [1921](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1921/) [1922](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1922/) [1923](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1923/) [1924](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1924/) [1925](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1925/) [1926](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1926/) [1927](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1927/) [1928](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1928/) [1929](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1929/)
- 1930s: [1930](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1930/) [1931](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1931/) [1932](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1932/) [1933](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1933/) [1934](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1934/) [1935](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1935/) [1936](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1936/) [1937](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1937/) [1938](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1938/) [1939](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1939/)
- 1940s: [1940](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1940/) [1941](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1941/) [1942](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1942/) [1943](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1943/) [1944](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1944/) [1945](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1945/) [1946](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1946/) [1947](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1947/) [1948](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1948/) [1949](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1949/)
- 1950s: [1950](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1950/) [1951](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1951/) [1952](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1952/) [1953](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1953/) [1954](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1954/) [1955](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1955/) [1956](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1956/) [1957](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1957/) [1958](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1958/) [1959](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1959/)
- 1960s: [1960](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1960/) [1961](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1961/) [1962](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1962/) [1963](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1963/) [1964](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1964/) [1965](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1965/) [1966](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1966/) [1967](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1967/) [1968](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1968/) [1969](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1969/)
- 1970s: [1970](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1970/) [1971](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1971/) [1972](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1972/) [1973](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1973/) [1974](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1974/) [1975](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1975/) [1976](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1976/) [1977](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1977/) [1978](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1978/) [1979](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1979/)
- 1980s: [1980](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1980/) [1981](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1981/) [1982](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1982/) [1983](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1983/) [1984](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1984/) [1985](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1985/) [1986](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1986/) [1987](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1987/) [1988](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1988/) [1989](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1989/)
- 1990s: [1990](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1990/) [1991](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1991/) [1992](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1992/) [1993](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1993/) [1994](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1994/) [1995](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1995/) [1996](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1996/) [1997](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1997/) [1998](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1998/) [1999](https://lumi-ipansapan.github.io/lumi-agent/ai/born/1999/)
- 2000s: [2000](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2000/) [2001](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2001/) [2002](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2002/) [2003](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2003/) [2004](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2004/) [2005](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2005/) [2006](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2006/) [2007](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2007/) [2008](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2008/) [2009](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2009/)
- 2010s: [2010](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2010/) [2011](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2011/) [2012](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2012/) [2013](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2013/) [2014](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2014/) [2015](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2015/) [2016](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2016/) [2017](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2017/) [2018](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2018/) [2019](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2019/)
- 2020s: [2020](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2020/) [2021](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2021/) [2022](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2022/) [2023](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2023/) [2024](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2024/) [2025](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2025/) [2026](https://lumi-ipansapan.github.io/lumi-agent/ai/born/2026/)

## Who made this

A Korean accountant with 30 years of checking numbers, building with AIs from several companies. [Source on GitHub](https://github.com/Lumi-ipansapan/lumi-agent)
