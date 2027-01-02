# Rules of the second 2027 lock (fixed on 2027-01-01)

> English translation of [RULES2.md](RULES2.md). If the two differ, the Korean original is authoritative.

Not one character of the files in the first lock (2027-01-01, 08:09 to 08:16 Korean time) is changed.

## 1. Methods that the person must draw for themselves do not compete
Decided at 11:57 on 2027-01-01 (Korean time). No outcomes were known yet, so this was not chosen by looking at results.
- In the first lock, the I Ching and tarot draws were made by a random seed on the person's behalf, so they are not a fair test. They are removed from the contest. They stay in the locked files as they are, and the program prints their numbers for checking only.
- Runes and geomancy were left out from the start for the same reason.
- Plum Blossom numerology (Meihua Yishu) and Purple Star astrology (Zi Wei Dou Shu) need a time of birth if they are to be cast from a person's birthday. Putting some other number in place of the time would make it a method we invented, so they were left out.

## 2. What was added: Indian astrology
It answers the same questions about the same people as the first lock. The questions and the base probabilities are taken unchanged from the first lock's q.csv. Rows are joined to the first lock's table on three columns, (d, id, m). If even one row is missing, scoring stops.

Count from the sign the Moon was in on the day of birth (Lahiri). Jupiter in the 2nd, 5th, 7th, 9th or 11th place gives +1. Saturn in the 12th, 1st or 2nd gives -1, and in the 3rd, 6th or 11th gives +1. For monthly questions, the Sun in the 3rd, 6th, 10th or 11th adds +0.5, and otherwise -0.5. The sign of the total is the answer (+1 good month, 0 neutral, -1 bad month). The sky is read on the 15th of the month, and on July 15 for full-year questions. The place numbers come from widely used gochara (transit) rules. The 0.5 and the 15th are our own choices.

Because the time of birth is unknown, the method answers only when the Moon stays in one sign from 00:00 to 24:00 on that date in every time zone of the country of birth. Otherwise it abstains. Abstaining and neutral are both 0, so they are told apart using the moon table, and the share of questions answered is reported next to every result. If the country is unknown, all the world's time zones are used. There was no country data for American football players, so they were treated as born in the United States.

## 3. How the winner is decided
- Six methods compete: Saju (Four Pillars), East Asian zodiac animal, Western zodiac sign, numerology, biorhythm and Indian astrology (using the table's column names as they are).
- Score = what the method said × (outcome − base probability), with the sign flipped for bad events. For each category of question, a standard score is computed from the mean and spread of the fakes. The categories are then added up and divided by the square root of the number of categories.
- Fake birthdays: a person's whole set of readings is swapped with another person's, within the same field and the same age group (for baseball, pitchers and batters are also kept apart), and only among people for whom Indian astrology answered or only among people for whom it abstained. All six methods use the same swap. Questions whose outcome is unknown stay where they are with that person.
- p = (1 + the number of fakes in which the best of the six is at least as high as the real one) / (number of fakes + 1). A tie counts as a win for the fake. There are 10,000 fakes, seed 2027 (numpy default_rng). The programs are grade2.py and score.py. *(Translator's note: the mark for one year is p below 0.05. See section 4.)*
- The first lock's correction for seven methods (grade.py) is reported alongside. The first five methods are held to the stricter of the two. Indian astrology was not in the first lock, so even if it wins, the result is separately marked "won in the second lock only".
- The verdict is given once, in January 2028. What is published each month is an interim score.
- Questions whose result was already out at the time of the lock are not counted as predicted in advance. They are left as "unknown".

## 4. How not to be fooled by chance over 30 years
- A method whose p for one year is below 0.05 is a "candidate". Even if six powerless methods are run for 30 years, at least one year with a winner turns up about eight times in ten.
- To say that a method "has power", the same method must win again in the very next year under the same version of the rules. The chance that a powerless method wins two years in a row at some point in 30 years is about 1.3%.
- So that a weak effect is not missed, there is also a verdict over several years combined. It is made only five times, in January of 2032, 2037, 2042, 2047 and 2057, and each time the corrected p must be below 0.007.
- Even a win shows only that "there is something in birthdays". Athletes develop differently depending on the month they were born, so birthdays can show up in performance without any fortune-telling. We write "that method is right" only if it also beats fakes in which the people stay the same and the interpretation tables are shuffled among themselves.
- If a method is added or removed in any year, that is written down before that year's lock. The correction uses the full number of methods that competed. A losing method is never dropped silently.

## 5. The stand-in birthday (the fake table)
For each person, one fixed assignment says whose readings are used in place of their own. Within the same groups used for the fakes, people are lined up in order of sha256('lumi-2027-v1|fake|field|number'), and each person receives the readings of the next person in line. This row lets a reader see at a glance whether real birthdays do better than someone else's. The verdict itself uses the 10,000 fakes.

## 6. What was tried and fixed before the lock
- Practice on 2026 outcomes: Indian astrology did not beat the fake birthdays either (p corrected for six, 0.96 or higher).
- The practice run exposed one hole, which was fixed. When the amount of abstaining was tied up with the outcomes, a score appeared even without any fortune-telling (at that point the uncorrected p was 0.02). After swaps were limited to abstainers with abstainers and the country data was filled in, it became 0.42. The method's own rules were not changed after seeing results.
- The Moon's position agrees to within 0.08 degrees with a separately built astronomy program (PyEphem) on 3,000 birthdays.

This is not made for betting money. We do not claim that any of these methods is right.
