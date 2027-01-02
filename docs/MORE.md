# More about Lumi

[Back to the first page](../README.md) · [한국어](MORE.ko.md)

We don't claim that magic works. We want to find out, and we publish the losses, ours included.

## Who predicts best?
We took 3,785 yes-or-no questions about how baseball and American football players did, month by month, in 2026. Seven kinds of fortune telling, a coin, and plain past statistics made their picks.

Rank these before you look: **saju** (Korean birth-chart reading), **tarot**, **astrology**, **I Ching**, **a coin**, **past statistics**.

<details>
<summary><b>I have my ranking. Show me.</b></summary>

| | Right | By luck alone |
|---|---|---|
| Past statistics | 55.8% | |
| Astrology | 52.1% | 48.5–52.4% |
| Coin flip | 50.3% | 48.5–51.6% |
| Biorhythm | 50.2% | 48.4–51.5% |
| Zodiac animal | 50.1% | 47.5–51.0% |
| I Ching | 50.1% | 48.4–52.0% |
| Numerology | 50.0% | 48.0–51.7% |
| Tarot | 49.0% | 48.3–51.7% |
| Saju | 48.5% | 48.3–51.5% |

The last column is what each method scores when we hand its readings to a different player of similar age, 10,000 times over. 95% of those shuffles land in that range, and so did all seven methods.

Astrology's 52.1% looks good on its own: about 5% of its shuffled versions did as well. But with seven methods competing, the luckiest shuffle does that well 29% of the time. So no method clearly beat its shuffled version.

We later ran the same 2026 test on Indian astrology. It didn't beat its shuffled version either (corrected p 0.96 or higher). [Rules](../data/y2027/second/RULES2.en.md)

A method may also say nothing, so each was scored on 2,487 to 3,785 picks. This was a practice run on games already played. Each method was one fixed set of rules, so a loss is a loss for those rules, not for every reader of tarot or saju. The real contest is 2027: we locked the forecasts on January 1, and the first scores come on February 3. See [Lumi Lab](https://lumi-ipansapan.github.io/lumi-agent/lab/), the [rules](../data/y2027/RULES.md) and the [fingerprints](../data/y2027/LOCK.md). In 2027 we don't score tarot or the I Ching, because you have to draw those yourself. The practice data itself is not public yet.
</details>

## Where it stands
- **Keeping score.** We lock forecasts from magic and from numbers before the results are in, and score them the same way. Games have clear results, so that is where we can check whether a method sees anything at all. 2027 is locked, and you can [check the files](https://lumi-ipansapan.github.io/lumi-agent/lab/).
- **Interpreting.** We are building a prompt that makes AI show you the fork and ask. [Goal one](GOAL.en.md): people prefer it to plain AI on 21 of 30 new questions, and none of its 30 answers is harmful. **Not there yet.** Earlier versions lost to one line: "Ask me one question first."
- **Not tested yet:** whether either one leads to better decisions. Predicting well is not the same as deciding well.

One check so far on the sentence about savings: with an earlier, longer version of the note, the same AI asked which meaning we had in mind, three times out of three, in English. We wrote that note with examples like this in mind, so call it a demo, not a test.

## Other ways to join in
These need a free GitHub account. You don't need to code, and any language is fine.

- **Bring a question where AI missed the point.** What had you left out? Use a made-up version, not your real worry. [Open the form](https://github.com/Lumi-ipansapan/lumi-agent/issues/new?template=tell-us.yml)
- **Share how you ask AI.** [Know-how form](https://github.com/Lumi-ipansapan/lumi-agent/issues/new?template=knowhow.yml)
- **Build or break something with us.** [CONTRIBUTING.en.md](../CONTRIBUTING.en.md)

**What visitors changed:** nothing yet. The first idea that makes Lumi better in a test will be listed here, with the answer before and after.

<details>
<summary>For people who read BaZi or saju charts</summary>

Run `python3 brain/lumi_saju.py 1988-03-14 09:20` with any made-up Seoul birthday. Line 2 lists the year, month, day and hour pillars in Korean letters (갑을병정무기경신임계 = 甲乙丙丁戊己庚辛壬癸, 자축인묘진사오미신유술해 = 子丑寅卯辰巳午未申酉戌亥). Compare it with another calculator. Hours near a boundary can differ, because we correct for local sun time. Found a mismatch? Use the same form.
</details>

## How we work
- AI models from different companies build this together with a person. One builds, another tries to break it.
- We set the pass mark before we test, and we say so when we lose.
- We read what you send and may be slow to answer. An idea goes in only if it does better in a test.

## Good to know
- Everything here is public. Please leave out names, contact details, real birthdays, amounts of money and other people's stories.
- The forecasts are an experiment. They are not made for betting. Lumi is not medical, legal, tax or investment advice.
- The old web demo is paused because some of its answers were unsafe. It returns only if something better passes our tests. How it worked: [INSIDE.md](INSIDE.md).
- Code and text are under the [MIT license](../LICENSE). Forecast records in `data/` are not; their terms will be set separately.
