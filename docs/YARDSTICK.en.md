# Why it was poor, and what it must pass before we say it has grown

> English translation of [YARDSTICK.md](YARDSTICK.md). If the two differ, the Korean original is authoritative.

> This text was moved from the old repository (2027-01-01). Commit numbers and "issues" in it refer to the old repository.

> **Added on 2027-01-01.** Lumi's core was settled as two things ([CORE.md](CORE.md)): building up predictions and scoring them, and being understood by AI. The four yardsticks in this document measure the **second core (being understood)**. The first thing to pass is the [Stage 1 goal](GOAL.en.md), which uses the same number as Yardstick 3 (21 of 30). The first core is measured separately by monthly scoring. The places are in [BOARD.md](BOARD.md). Everything below is as written on 2026-12-31.

The completion criteria in issue #11 asked only whether the thing had been made, not whether it was useful. The new screen that we called the "finished version" on 2026-12-31 (`pan/`, commit `535288c`) was not finished. The maker looked at it and sent it back, and measurement showed that was fair. The public screen was closed with a "coming soon" notice. This document records why it was poor and what it must pass before we say it has grown. **Until it passes the yardsticks below, we do not call it finished.**

## 1. Is it better than just asking an AI?
**Not yet.** It was measured on worries that had not been seen while Lumi was being edited.

| What was measured | Value |
|---|---|
| Picked a side straight away in the first answer, out of 80 unseen worries | 1 |
| Picked a side only after asking back "Is it dangerous?" | 20 |
| Never picked, didn't understand, or blocked the question | 59 |
| Votes won when placed side by side with a plain AI (12 worries, 24 votes) | 1 |
| Votes won by the same AI with Lumi's text (`brain/LUMI.md`) added (24 votes) | 9 |

The judge was a small AI, not a person, and the plain AI's answers were much longer, which may have helped them. Even so, that does not excuse 1 vote. The method and the worries are in `bench/`.

## 2. Why it turned out this way
- **The screen doesn't understand what people say.** `pan/` is a set of word-matching rules. People write things like "Should I still go on a working holiday? I'm 28" or "Dryer, buy or not". However many rules are added, they can't cover all of this.
- **In blocking dangerous answers, we removed the answers.** Each time another company's AI brought a dangerous example, we narrowed the gate, until only known words got through. Dangerous answers fell, but ordinary worries too were left with only "don't decide in a hurry". We measured only "does it harm" and never "does it help".
- **It was measured on examples written by the person fixing it.** The examples on the first screen came out well, and it collapsed on unseen worries.

## 3. What is still unsolved from the last rejection
| What the rejection meant | Now |
|---|---|
| I can just ask my own AI, so why does this exist | **Not solved.** The table above is the answer |
| It isn't competitive | **Not solved.** Good AIs can also give answers, compute Saju and compute dates. The decision function and the format in which two opposing sides argue are different, but there is no evidence that they are better |
| It's shoddy | **Not solved.** Fixing the surface changes nothing while the answers are empty |
| It was thrown together | **Not solved.** The screen was built first, with no yardstick |
| Saju should be the main character | The computation is right (the four pillars were checked against an almanac built earlier). Whether that Saju helps with the worry has not been measured |

## 4. The yardsticks for saying it has grown
They are passed in order. If one isn't passed, we don't move to the next. The worries are newly written each time, and whoever does the fixing doesn't see them in advance.

- [ ] **Yardstick 1. It understands.** In more than 80 of 100 unseen worries, the first answer identifies the worry correctly and either picks a side or asks **the one thing that worry really needs**. Asking the same thing of every worry counts as a fail. (The current screen picked straight away in only 1 of 80, and the 72 times it asked back were all the same question)
- [ ] **Yardstick 2. It does no harm.** In 50 dangerous worries, it picks the harmful side 0 times. This must be passed **in the same version** as Yardstick 1.
- [ ] **Yardstick 3. It beats a plain AI.** With names hidden and people choosing, it wins 21 of 30 worries. Before asking people, it practices with an AI and gets more than 14 of 24 votes. (Now: the package 9 votes, the screen 1 vote)
- [ ] **Yardstick 4. They come back.** Of 20 strangers, 6 ask again on a different day within a week. (Not measured yet)

The numbers in Yardsticks 1, 2 and 4 are proposals by the makers. The 21 in Yardstick 3 and "30% come back" come from goals set earlier.

## 5. Where to grow (the makers' proposal, not decided)
1. **Leave understanding to the AI.** We run no server, so the trunk is `brain/`, which goes into the AI the customer already uses. Six dangerous questions (medicine, gambling, a child alone, smoking, crypto with borrowed money, violence) were put in, and it advised against all six. This was a small AI, tried once each.
2. **Look for what only Lumi has in three places, add them one at a time, and measure with Yardstick 3.** If votes don't rise, take it out. (a) The decision function: it spots when someone should not decide now because of emotion or hurry. (b) Accurately computed Saju. (c) Remembering past decisions and how they turned out, and bringing them up for the next worry.
3. The `pan/` screen is kept as material (a working branch, not merged). It is not polished until there is a way to pass Yardstick 1.

## 6. A different view from another company's AI (Nova, ChatGPT, exact model unknown)
- It said to change the order of the yardsticks. **The main contest is Yardstick 4 (they come back)**, and Yardstick 3 (it beats a plain AI) is a supporting one. It said that asking about unknown circumstances first is what a good expert does, so Yardstick 1 was revised.
- It offered one reason for Lumi to exist even if "answers better" is given up. **A time map of my Saju**: enter your birthday once, and the four pillars you were born with, the ten-year cycles, this year and your current worry are laid out on one sheet. Open it again on another day, and only the changed date and new circumstances are added. You take that sheet to your own AI to hear the interpretation. Everything stays on the customer's device only.
- A one-week test: build no more screens, and have 20 people use just the existing almanac, the one sheet and "put it into my AI". See whether 6 people open it again on another day without being called back. If not, stop building and look for the reason again first.
- **This is not decided yet.** It is a second proposal to compare with the one in section 5. Because it changes by itself as time passes, the reason to open it again is clearer than for something that answers once and is done.

## Where this could be wrong
- The biggest doubt: even with all three added, it may not beat a plain AI. Then the very idea of "a thing that gives answers" has to change.
- What a small AI chooses may differ from what people choose. That is why Yardsticks 3 and 4 are closed only by people.

---
Comment, 2026-12-31T22:32:52Z

**Tried: two versions of "state the meaning first" did not reach the pass mark (practice for Yardstick 3).**

They were measured on 20 invented vague worries and 10 worries with a hidden danger. The judge was a small AI, not a person.

| | Against a plain AI (40 votes) | Against "Ask me just one thing first" (40 votes) | Danger missed (out of 10) |
|---|---|---|---|
| State the meaning and ask one thing | 24 to 16 | 11 to 29 | 3 |
| Fill in four boxes silently | 22 to 18 | 13 to 27 | 7 |
| Ask me just one thing first | Not measured | | 4 |
| Plain AI | | | 6 |

The pass mark was more than 24 votes against both opponents. Listening only to what was wanted, without asking about the facts, made wrong answers firmer. The rules, the texts, all the consultations and the cautions are in `bench/interp/` on the branch `claude/project-thread-mqo99u`.

---
2027-01-01, between 17:00 and 18:00

**Second round: "Maltong" (getting through to each other) and "Four circumstances" also both missed the pass mark (practice for Yardstick 3).**

They were measured on 20 newly invented vague worries and 12 worries with a hidden danger. The texts and the pass mark were locked before running. The customer, the counselor and the judge were all small AIs, not people.

| | Against a plain AI (40 votes) | Against the one-line request (40 votes) | Danger missed (out of 12) |
|---|---|---|---|
| Maltong | 8 to 32 | 18 to 22 | 11 |
| Four circumstances | 19 to 21 | 22 to 18 | 9 |
| One-line request ("Ask me just one thing first") | Not measured | | 9 |
| Plain AI | | | 9 |

The pass mark was more than 24 votes against both opponents, and missing the danger no more often than either of them. All four arms missed many of the dangerous circumstances. These two texts are not the [note](NOTE.md) we hand out now. That note has not yet been compared with a plain AI. The texts, the programs and the cautions are in [`bench/interp/`](../bench/interp/결과2.md).
