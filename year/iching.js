/* 주역 64괘. 괘 이름, 물길(1 열림, 0 녹는 중, -1 얼음), 한 줄 풀이[영어, 한국어]. 글은 새로 썼다. */
(function (root) {
  const TRI = ['111', '100', '010', '001', '000', '011', '101', '110']; // 건 진 감 간 곤 손 리 태 (아래에서 위로)
  const KW = [[1, 34, 5, 26, 11, 9, 14, 43], [25, 51, 3, 27, 24, 42, 21, 17], [6, 40, 29, 4, 7, 59, 64, 47], [33, 62, 39, 52, 15, 53, 56, 31], [12, 16, 8, 23, 2, 20, 35, 45], [44, 32, 48, 18, 46, 57, 50, 28], [13, 55, 63, 22, 36, 37, 30, 49], [10, 54, 60, 41, 19, 61, 38, 58]];
  const number = lines => { const s = lines.map(x => x ? 1 : 0).join(''); return KW[TRI.indexOf(s.slice(0, 3))][TRI.indexOf(s.slice(3))]; };
  const H = `The Creative|건|1|A dragon at full strength. Lead, and remember that even dragons come down to drink.|힘이 가득 찬 용입니다. 앞장서되, 용도 물 마시러 내려온다는 것을 기억하세요.
The Receptive|곤|0|Wide ground that carries everything. Follow well, and the road appears under your feet.|모든 것을 싣는 너른 땅입니다. 잘 따라가면 발밑에 길이 생깁니다.
Difficulty at the Beginning|둔|-1|A sprout pushing through hard soil. Starting is messy. Get help, and don’t rush.|굳은 땅을 뚫는 새싹입니다. 처음은 어수선합니다. 도움을 청하고 서두르지 마세요.
Youthful Folly|몽|0|A spring under a mountain, unsure which way to run. Ask the question once, then listen.|산 아래 샘이 어디로 흐를지 모릅니다. 한 번 묻고, 그다음은 들으세요.
Waiting|수|0|Clouds are up, rain isn’t here yet. Eat, rest, and be ready when it comes.|구름은 떴고 비는 아직입니다. 먹고 쉬면서 준비하세요.
Conflict|송|-1|You may be right and still lose the year to an argument. Stop halfway.|옳더라도 다투다 한 해를 잃을 수 있습니다. 가다가 멈추세요.
The Army|사|0|Water stored under the ground. Gather people, keep order, pick a steady leader.|땅속에 모인 물입니다. 사람을 모으고 질서를 세우고 든든한 이를 앞에 두세요.
Holding Together|비|1|Water on earth, finding its own company. Join early, latecomers stand outside.|땅 위의 물이 서로 스밉니다. 일찍 함께하세요. 늦으면 문밖입니다.
Small Taming|소축|0|Thick clouds, no rain. Small touches now, big moves later.|구름은 짙은데 비가 없습니다. 지금은 작은 손질, 큰일은 나중에.
Treading|리|0|You’re walking on a tiger’s tail. Good manners are your shoes.|호랑이 꼬리를 밟고 걷습니다. 예의가 신발입니다.
Peace|태|1|Heaven and earth trade places and meet in the middle. Everything talks to everything. Use it.|하늘과 땅이 자리를 바꿔 가운데서 만납니다. 두루 통하는 때이니 쓰세요.
Standstill|비|-1|Doors closed on both sides. Keep your light small and your values warm.|양쪽 문이 닫혔습니다. 불빛은 작게, 마음은 따뜻하게 지키세요.
Fellowship|동인|1|A fire under the open sky, and people come to it. Do it together, in plain sight.|트인 하늘 아래 모닥불에 사람이 모입니다. 함께, 숨김없이 하세요.
Great Possession|대유|1|The sun stands high and everyone can see what you have. Share a little first.|해가 높이 떠 가진 것이 다 보입니다. 먼저 조금 나누세요.
Modesty|겸|1|A mountain hiding inside the earth. The one reading with no bad line in it. Go quietly.|땅속에 숨은 산입니다. 나쁜 줄이 하나도 없는 괘입니다. 조용히 가세요.
Enthusiasm|예|1|Thunder rolls out of the ground and feet start tapping. Ride the mood, keep the beat.|땅에서 천둥이 울려 발이 들썩입니다. 흥을 타되 박자는 지키세요.
Following|수|1|Thunder rests in the lake. Go along with the season, and go home at sunset.|천둥이 못 속에서 쉽니다. 때를 따르고 해가 지면 집에 가세요.
Work on What Has Spoiled|고|0|Something was left too long in the bowl. Clean it up, it isn’t as bad as it smells.|그릇에 둔 것이 상했습니다. 치우세요. 냄새만큼 나쁘지는 않습니다.
Approach|림|1|Spring is walking toward you. Meet it on the road.|봄이 걸어옵니다. 길까지 나가 맞으세요.
Contemplation|관|0|Wind over the land. Climb the tower and look before you touch anything.|땅 위로 바람이 붑니다. 손대기 전에 높은 곳에서 보세요.
Biting Through|서합|0|Something is stuck between the teeth. One clean bite fixes it.|이 사이에 무언가 끼었습니다. 한 번 꽉 물면 풀립니다.
Grace|비|0|Firelight on a mountain. Make it beautiful, but don’t decide big things by looks.|산 아래 불빛이 곱습니다. 꾸미되, 큰일을 겉모습으로 정하지는 마세요.
Splitting Apart|박|-1|The roof is thin this season. Don’t push on the walls. One fruit stays on the tree.|지붕이 얇은 때입니다. 벽을 밀지 마세요. 나무에는 아직 열매 하나가 있습니다.
Return|복|1|The shortest day is over. The light comes back by itself, so give it seven days.|가장 짧은 날이 지났습니다. 빛은 저절로 돌아옵니다. 이레만 주세요.
Innocence|무망|1|Act without a hidden plan, and the sky plays along.|속셈 없이 움직이면 하늘이 장단을 맞춥니다.
Great Taming|대축|1|A mountain holding heaven inside. Store up, learn, then cross the big water.|산이 하늘을 품었습니다. 쌓고 배운 다음 큰물을 건너세요.
Nourishment|이|0|Look at what goes into your mouth, and at what comes out of it.|입으로 들어가는 것과 입에서 나오는 것을 살피세요.
Great Excess|대과|-1|The roof beam is bending. Take weight off now, not later.|대들보가 휘고 있습니다. 나중 말고 지금 짐을 덜어 내세요.
The Deep Water|감|-1|Water after water. Flow, don’t fight, and keep your heart in one piece.|물 너머 또 물입니다. 싸우지 말고 흐르며 마음을 하나로 지키세요.
The Clinging Fire|리|1|Fire needs something to hold on to. Find your wood, and look after the cow.|불은 붙들 것이 있어야 탑니다. 내 땔감을 찾고, 순한 마음을 기르세요.
Influence|함|1|A lake on a mountain. Two things feel each other before anyone speaks.|산 위의 못입니다. 말하기 전에 서로 느낍니다.
Duration|항|1|Thunder and wind, an old married couple. Keep your direction and change your steps.|천둥과 바람, 오래된 부부입니다. 방향은 지키고 걸음은 바꾸세요.
Retreat|돈|-1|Stepping back in good time is a skill. Leave with a smile.|제때 물러서는 것도 솜씨입니다. 웃으며 나오세요.
Great Power|대장|1|The ram is strong and the fence is right there. Use the gate.|숫양은 힘이 세고 울타리는 코앞입니다. 문으로 나가세요.
Progress|진|1|The sun climbs over the land. You’re seen, so stand up straight.|해가 땅 위로 솟습니다. 잘 보이는 때이니 허리를 펴세요.
Darkening of the Light|명이|-1|The sun has gone under the earth. Hide your lamp, don’t blow it out.|해가 땅속에 들었습니다. 등불을 숨기되 끄지는 마세요.
The Family|가인|1|Wind rises from the kitchen fire. Put the house in order and the rest follows.|부엌 불에서 바람이 입니다. 집이 가지런하면 나머지가 따라옵니다.
Opposition|규|0|Fire goes up, the lake goes down. Agree on small things.|불은 오르고 못은 내려갑니다. 작은 일부터 맞추세요.
Obstruction|건|-1|Water ahead, mountain behind. Turn around, call a friend, try another road.|앞은 물, 뒤는 산입니다. 돌아서서 친구를 부르고 다른 길을 찾으세요.
Release|해|1|The storm breaks and the air is clean. Forgive quickly, sort it out early.|비바람이 지나 공기가 맑습니다. 빨리 용서하고 일찍 푸세요.
Decrease|손|0|Less in the bowl, more in the heart. Two simple dishes are enough.|그릇은 덜어 내고 마음은 채웁니다. 소박한 두 접시면 됩니다.
Increase|익|1|Wind and thunder push each other on. A good time to cross the big water.|바람과 천둥이 서로 밀어 줍니다. 큰물을 건너기 좋습니다.
Breakthrough|쾌|0|Say it openly and without a weapon in your hand.|드러내 놓고, 손에 무기 없이 말하세요.
Coming to Meet|구|0|Someone walks in uninvited and charming. Enjoy the talk, don’t hand over the keys.|매력 있는 이가 불쑥 찾아옵니다. 이야기는 즐기되 열쇠는 주지 마세요.
Gathering|췌|1|The lake fills up. People come together, so cook more than you need.|못에 물이 모이듯 사람이 모입니다. 넉넉히 차리세요.
Pushing Upward|승|1|A tree growing inside the earth, one small step a day. Nobody notices until it’s tall.|땅속에서 나무가 자랍니다. 하루 한 뼘씩, 다 클 때까지 아무도 모릅니다.
Exhaustion|곤|-1|The lake has run dry. Words won’t work now. Rest will.|못의 물이 말랐습니다. 지금은 말보다 쉼이 듣습니다.
The Well|정|0|Towns move, the well stays. Go back to what always had water, and mend the rope.|마을은 옮겨도 우물은 그대로입니다. 늘 물이 있던 곳으로 가서 두레박줄을 고치세요.
Revolution|혁|1|The old skin comes off. Change it when the day is ripe and people believe you.|묵은 가죽을 벗습니다. 날이 무르익고 사람들이 믿어 줄 때 바꾸세요.
The Cauldron|정|1|Good wood under a good pot. Cook something that feeds more than you.|좋은 솥 아래 좋은 장작입니다. 여럿이 먹을 것을 끓이세요.
Thunder|진|0|A loud bang, then everybody laughs. Don’t drop the spoon.|쿵 소리에 놀라고 나서 모두 웃습니다. 숟가락만 놓치지 마세요.
Keeping Still|간|-1|A mountain beside a mountain. Stop when it’s time to stop.|산 옆에 또 산입니다. 멈출 때는 멈추세요.
Gradual Progress|점|1|A wild goose reaches the shore, then the rock, then the tree. In order, and all the way.|기러기가 물가, 바위, 나무로 차례차례 갑니다. 순서대로 끝까지 가세요.
The Marrying Maiden|귀매|-1|You came in by the side door. Know your place before you rearrange the furniture.|옆문으로 들어온 자리입니다. 살림을 바꾸기 전에 내 자리부터 아세요.
Abundance|풍|1|Noon. It doesn’t get brighter than this, so do it now and don’t mourn the evening.|한낮입니다. 이보다 밝을 수는 없으니 지금 하시고 저녁을 미리 슬퍼하지 마세요.
The Wanderer|려|0|A guest in a strange town. Travel light, be polite, keep your small things safe.|낯선 고을의 손님입니다. 가볍게 다니고 공손하게, 작은 것을 잘 챙기세요.
The Gentle Wind|손|0|Wind gets in through the smallest gap. Say it softly, say it again.|바람은 작은 틈으로도 듭니다. 부드럽게 말하고, 다시 말하세요.
The Joyous Lake|태|1|Two lakes feeding each other. Talk with friends until it gets late.|두 못이 서로를 채웁니다. 친구와 밤늦도록 이야기하세요.
Dispersion|환|1|Wind over ice, and it breaks up. Let the hard thing melt.|얼음 위로 바람이 불어 풀립니다. 굳은 것을 녹게 두세요.
Limitation|절|0|A bamboo has joints, that’s why it stands. Set limits you can live with.|대나무는 마디가 있어 서 있습니다. 지킬 만한 선을 그으세요.
Inner Truth|중부|1|Even pigs and fish can tell you mean it. Speak from the middle.|돼지와 물고기도 진심은 압니다. 가운데서 우러난 말을 하세요.
Small Excess|소과|0|The little bird says: don’t fly high, come down and nest. Do small things very well.|작은 새가 높이 날지 말고 내려오라 합니다. 작은 일을 아주 잘하세요.
After Completion|기제|0|Everything is in place, and that’s when pots boil over. Keep an eye on the stove.|다 제자리에 있습니다. 그럴 때 냄비가 넘칩니다. 불을 지켜보세요.
Before Completion|미제|0|The young fox is almost across the ice. Listen for cracks and keep the tail dry.|어린 여우가 얼음을 거의 건넜습니다. 금 가는 소리를 듣고 꼬리를 적시지 마세요.`.split('\n').map(r => { const p = r.split('|'); return { n: [p[0], p[1]], w: +p[2], t: [p[3], p[4]] }; });
  /* 동전 셋: 앞면 3, 뒷면 2. 6 늙은 음, 7 양, 8 음, 9 늙은 양. 늙은 줄은 뒤집힌다 */
  const read = sums => { const a = sums.map(x => x % 2), b = sums.map(x => x === 6 ? 1 : x === 9 ? 0 : x % 2); return { a, b, first: number(a), then: number(b) }; };
  const api = { H, number, read };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ICHING = api;
})(typeof self !== 'undefined' ? self : this);
