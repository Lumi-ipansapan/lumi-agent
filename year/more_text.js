/* 여섯 방의 글과 열 방의 소개. [영어, 한국어]. 모두 새로 쓴 글 */
{
const X = self.TEXT, rows = s => s.trim().split('\n').map(r => r.split('|').map(x => x.trim())), two = s => rows(s).map(([a, b]) => [a, b]);
Object.assign(X.ui, {
  d_plum: ['Plum Blossom', '매화역수'], s_plum: ['Turn this moment into numbers', '지금 시각을 숫자로 바꿔 보기'], d_ziwei: ['Purple Star', '자미두수'], s_ziwei: ['Twelve rooms of your life', '내 삶의 열두 방'], d_jyotish: ['Jyotish', '인도 점성술'], s_jyotish: ['The moon at your birth', '태어날 때의 달'],
  d_numbers: ['Numerology', '수비학'], s_numbers: ['Add up your birthday', '생일을 더하기'], d_runes: ['Runes', '룬'], s_runes: ['Pick three sticks', '나뭇가지 셋 줍기'], d_sand: ['Geomancy', '땅점'], s_sand: ['Poke dots in sand', '모래에 점 찍기'],
  w_plum: ['Starts right away', '바로 시작'], w_runes: ['Starts right away', '바로 시작'], w_sand: ['Starts right away', '바로 시작'], w_ziwei: ['Needs your birth time', '태어난 시각이 필요해요'], w_jyotish: ['Needs your birthday', '생일이 필요해요'], w_numbers: ['Needs only the date', '날짜만 있으면 돼요'],
  about_h: ['About this tool', '이 점은 무엇인가'], from: ['Where it comes from', '어디서 왔나'], look: ['What an expert looks at', '전문가는 무엇을 보나'], more: ['Learn more on Wikipedia', '위키백과에서 더 배우기'], left: ['Not tried yet', '아직 안 해 본 도구'],
  plum_h: ['This moment holds your 2027', '이 순간에 2027년이 들어 있다면'], plum_go: ['Use the time right now', '지금 시각으로 보기'], plum_or: ['Or use two numbers you notice right now: a house number, birds on a wire, the minutes on a clock.', '또는 지금 눈에 띄는 숫자 둘을 쓰세요. 집 번호, 전깃줄 위의 새, 시계의 분 무엇이든 됩니다.'], n1: ['First number', '첫째 숫자'], n2: ['Second number', '둘째 숫자'], plum_go2: ['Use my numbers', '이 숫자로 보기'], e_num: ['Enter two whole numbers, 1 or more.', '1보다 작지 않은 숫자를 둘 넣어 주세요.'],
  plum_from: ['From the moment: year {0}, moon {1}, day {2}, hour {3} in the Chinese count.', '이 순간의 수: 해 {0}, 음력 달 {1}, 날 {2}, 시 {3}.'], plum_nums: ['From your numbers: {0} and {1}.', '고른 수: {0}, {1}.'],
  you_is: ['You are {a}', '나는 {a}'], it_is: ['the year is {b}', '올해의 일은 {b}'], plum_mid: ['The picture hidden in between (shown for the journey, not counted in the answer)', '그 사이에 숨은 괘(호괘). 답에는 넣지 않고 보여만 드립니다'], plum_again: ['Ask with a new moment', '새 순간으로 다시'], 
  ziwei_h: ['The area to watch in 2027: your {r}', '2027년에 눈여겨볼 자리: {r}'], ziwei_p: ['Purple Star astrology splits life into twelve areas, called rooms: work, home, money, partner and so on. At birth, fourteen big stars are seated in them. Each year points to one room. 2027 is a Goat year, so it points to the room in the Goat’s seat, the orange one above.', '자미두수는 삶을 일, 집, 돈, 짝처럼 열두 방으로 나눕니다. 태어날 때 큰 별 열넷이 방마다 앉습니다. 해마다 눈여겨볼 방이 하나 정해지는데, 2027년은 양의 해라서 양 자리에 있는 방입니다. 위 표에서 주황색으로 보이는 방입니다.'],
  ziwei_life: ['The stars in your own room (your nature)', '내 방(명궁)에 앉은 별: 타고난 나'], ziwei_lit: ['The stars in the room to watch in 2027', '2027년에 눈여겨볼 방에 앉은 별'], empty: ['This room is empty, so readers borrow the stars from the room across.', '이 방은 비어 있습니다. 이럴 때는 맞은편 방의 별을 빌려 봅니다.'], ziwei_sub: ['Four stars with a special job in 2027', '2027년에 특별한 일을 맡는 별 넷(사화)'], ziwei_sub_p: ['Every year hands out four jobs: a gift, a push, a good name and a knot. Here is where yours land.', '해마다 별 넷이 일을 맡습니다. 선물, 힘, 좋은 이름, 그리고 매듭입니다. 내 표에서는 여기에 앉습니다.'],
  when_m: ['strongest around {m}', '가장 뚜렷한 때는 {m}쯤'], in_room: ['in your {r}', '{r}에서'], ziwei_need: ['The Purple Star chart needs a birth time. Without the hour, there is no way to tell which room is yours.', '자미두수는 태어난 시각이 꼭 있어야 합니다. 시각이 없으면 어느 방이 내 방인지 정할 수 없습니다.'], add_time: ['Add my birth time', '태어난 시각 넣기'],
  jy_h: ['At your birth the moon was in {s}', '태어날 때 달은 {s}에 있었습니다'], jy_p: ['Western astrology ties the signs to the seasons. India ties them to the stars, and the two have drifted about 24 degrees apart. So your sign here may not be the one you know. And the moon leads, not the sun.', '서양은 별자리를 계절에 맞추고, 인도는 실제 별에 맞춥니다. 둘은 이제 24도쯤 벌어졌습니다. 그래서 알던 별자리와 다를 수 있습니다. 게다가 해가 아니라 달이 주인공입니다.'],
  jy_nak: ['India splits the sky into 27 parts. Your moon was in number {n}', '인도는 하늘을 27칸(낙샤트라)으로 나눕니다. 내 달은 {n}번째 칸에 있었습니다'], jy_near: ['Your moon is close to a border, so the neighbour may be yours.', '달이 경계 가까이에 있어 옆집일 수도 있습니다.'], jy_sky: ['Where Jupiter and Saturn stand in 2027, counted from your moon', '2027년의 목성과 토성: 내 달이 있던 곳에서 몇 번째 자리인가'], jy_jup: ['Jupiter in place {n}', '목성은 {n}번째 자리'], jy_sat: ['Saturn in place {n}', '토성은 {n}번째 자리'],
  jy_t: [['January 25 to June 26', 'June 26 to November 26'], ['1월 25일부터 6월 26일까지', '6월 26일부터 11월 26일까지']], jy_st: [['Most of the year', 'June 3 to October 20'], ['한 해의 대부분', '6월 3일부터 10월 20일까지']], sade: ['Indians have a name for Saturn walking past the moon: Sade Sati, seven and a half years. You’re inside it. Grandmothers say: slow down, keep promises, and it teaches well.', '토성이 달 곁을 지나는 일곱 해 반을 인도에서는 사데 사티라고 부릅니다. 지금 그 안에 있습니다. 어른들은 서두르지 말고 약속을 지키면 좋은 스승이 된다고 합니다.'],
  jy_x: ['Jupiter also stands in place {a} until about January 25 and in place {b} after November 26. These short stays are not counted in the answer.', '목성은 1월 25일쯤까지는 {a}번째, 11월 26일 뒤에는 {b}번째 자리에 있습니다. 짧게 머무는 때라 답에는 넣지 않았습니다.'], jy_w: ['Indian readers believe these two slow planets help or weigh on you depending on how many places away from your moon they stand.', '인도에서는 천천히 움직이는 이 두 별이 내 달에서 몇 번째 자리에 있느냐에 따라 나를 돕기도 하고 누르기도 한다고 봅니다.'], jy_d: ['The planet in charge of your life right now (dasha)', '지금 내 운을 맡은 별(다샤)'], jy_dp: ['Indian readers split 120 years among nine lords, starting from your moon’s house. In 2027 yours is {p}, until about {y}.', '인도에서는 백이십 년을 아홉 별이 나누어 맡고, 내 달이 있던 칸에서 차례가 시작됩니다. 2027년의 당번은 {p}이고, {y}년쯤까지 갑니다.'], jy_dn: ['Without a birth time this can be off by many years.', '태어난 시각을 모르면 몇 해씩 틀릴 수 있습니다.'],
  num_h: ['2027 is number {n} in your nine-year cycle', '2027년은 아홉 해 가운데 {n}번째 해입니다'], num_p: ['Numerology says life goes round in nine-year cycles. To find your place, add the digits of your birth month, your birth day and 2027, and keep adding until one digit is left.', '수비학은 삶이 아홉 해마다 한 바퀴 돈다고 봅니다. 태어난 달과 날, 그리고 2027의 숫자를 하나씩 다 더합니다. 한 자리가 될 때까지 더하면 올해가 몇 번째 해인지 나옵니다.'], num_path: ['Your lifelong number is {n}', '태어날 때 정해진 나의 숫자는 {n}'], num_path_p: ['Same trick with your whole birth date. This one never changes.', '생일 전체로 같은 셈을 합니다. 이 숫자는 평생 그대로입니다.'], num_wheel: ['The nine-year cycle, with 2027 marked', '아홉 해의 차례. 표시된 곳이 2027년입니다'], num_start: ['Some readers start the year on January 1, others on your birthday.', '1월 1일부터 세는 사람도 있고, 생일부터 세는 사람도 있습니다.'], dateonly: ['Numerology needs only the date.', '수비학은 날짜만 있으면 됩니다.'],
  runes_h: ['Pick three sticks for 2027', '2027년을 위해 나뭇가지 셋을 주우세요'], rpick: [['First stick: January to June', 'Second stick: July to December', 'Third stick: keep in mind all year', 'Your three runes'], ['첫째 가지: 1월부터 6월', '둘째 가지: 7월부터 12월', '셋째 가지: 한 해 내내 기억할 것', '주우신 세 글자']], rthrow: ['Throw again', '다시 던지기'], rthrow_n: ['The Roman says: if the answer is no, don’t ask again today.', '로마 사람이 적기를, 아니라고 나오면 그날은 다시 묻지 않았답니다.'], stick: ['Stick', '나뭇가지'],
  sand_h: ['Poke the sand, don’t count', '세지 말고 모래에 점을 찍으세요'], sand_p: ['Press and hold the sand, then let go when you feel like it. Each press leaves one line of dots. Sixteen lines. Only odd or even matters.', '모래를 꾹 누르고 있다가 마음 가는 때에 떼세요. 한 번 누를 때마다 점이 한 줄 찍힙니다. 모두 열여섯 줄, 중요한 것은 홀수인지 짝수인지뿐입니다.'], sand_btn: ['Press and hold', '꾹 누르기'], sand_n: ['Line {n} of 16', '열여섯 줄 가운데 {n}번째'], sand_all: ['Do the rest for me', '나머지는 대신 찍어 주세요'], sand_r: ['The chart made from your dots (the “shield”)', '찍으신 점으로 만든 그림표(방패)'],
  sand_rp: ['Your first four figures stand at top right. The other four beside them are the same dots read sideways. Each pair below adds up to a child, until one is left at the bottom, the judge. The two just above it are the two witnesses, and Lumi reads your two halves from those.', '처음 네 그림이 오른쪽 위에 섭니다. 그 옆의 넷은 같은 점을 옆으로 읽은 것입니다. 둘씩 더해 아래로 내려오면 맨 아래에 하나가 남습니다. 이것이 재판관입니다. 바로 위의 둘이 두 증인이고, 루미는 이 둘에서 상반기와 하반기를 읽습니다.'], sand_w: [['First witness: January to June', 'Second witness: July to December', 'The judge: the whole year'], ['첫째 증인: 1월부터 6월', '둘째 증인: 7월부터 12월', '재판관: 한 해 전체']], sand_again: ['Smooth the sand', '모래 고르기'],
});
X.ui.h_ = X.ui.h;
X.ui.coin = ['We tested five of these on thousands of real results from 2026. Saju got 48.5% right, tarot 49.0%, numerology 50.0%, the I Ching 50.1%, astrology 52.1%, and a coin 50.3%. None clearly beat chance. The others we haven’t tested. So enjoy them all as a mirror, not a map.', '저희는 2026년에 실제로 일어난 일 수천 개로 이 가운데 다섯을 시험했습니다. 사주는 48.5%, 타로는 49.0%, 수비학은 50.0%, 주역은 50.1%, 별자리는 52.1%, 그냥 동전은 50.3%를 맞혔습니다. 우연보다 뚜렷이 나은 것은 없었습니다. 나머지는 아직 시험하지 못했습니다. 지도가 아니라 거울로 즐겨 주세요.'];

/* 열 방의 소개: 첫 줄(몰랐던 것), 어디서, 무엇을 보나, 위키백과 */
X.about = {
  tarot: { poke: ['It was a card game for about three hundred years before anyone told fortunes with it.', '이름은 들어 봤어도, 삼백 년쯤은 그냥 카드놀이였던 줄은 몰랐지요?'], from: ['Northern Italy, in the 1400s. French writers turned it into a fortune book in the late 1700s.', '1400년대 북부 이탈리아의 놀이 카드입니다. 1700년대 끝 무렵 프랑스에서 점치는 책처럼 읽기 시작했습니다.'], look: ['All 78 cards, where each one lands, which way up it is, and the story between neighbours.', '78장 모두를 씁니다. 어느 자리에 놓였는지, 바로 섰는지 뒤집혔는지, 옆 카드와 어떤 이야기가 되는지 봅니다.'], wiki: ['Tarot', '타로'] },
  coins: { poke: ['You’ve heard of it as deep philosophy. It’s also a book you toss coins at.', '주역은 많이 들어 봤어도, 점치는 책인 줄은 몰랐지요?'], from: ['Zhou China, about 3,000 years ago. First as a fortune manual, later as one of the Confucian classics.', '삼천 년쯤 전 중국 주나라입니다. 처음에는 점치는 책이었고, 나중에 유교의 경전이 되었습니다.'], look: ['The two trigrams, the changing lines and their places, and above all whether the question was asked well.', '위아래 세 줄씩의 그림, 움직인 줄과 그 자리, 무엇보다 물음이 바로 섰는지를 봅니다.'], wiki: ['I_Ching', '역경'] },
  plum: { poke: ['No coins, no cards. The clock on the wall is enough.', '동전도 카드도 없이, 시계만 보고 점을 치는 법이 있는 줄은 몰랐지요?'], from: ['China. Tradition says the scholar Shao Yong (1011 to 1077) saw two sparrows fight and fall from a plum tree, and read a story from the hour. Some historians doubt he wrote the book.', '중국입니다. 송나라 학자 소옹(소강절, 1011~1077)이 매화나무에서 다투다 떨어진 참새 두 마리를 보고, 그 시각으로 앞일을 읽었다고 전해집니다. 그가 직접 지은 책인지는 의심하는 학자도 있습니다.'], look: ['Which half is “you” and which is “the matter”, how the two elements treat each other, and every small sign around at that moment.', '어느 쪽이 나이고 어느 쪽이 일인지, 둘의 기운이 돕는지 누르는지, 그 순간 둘레에 무엇이 보이고 들렸는지를 봅니다.'], wiki: ['Shao_Yong', '소옹'] },
  runes: { poke: ['A Roman wrote down how northern people did this, about 1,900 years ago.', '바이킹 글자인 줄만 알았지요? 1,900년 전 로마 사람이 비슷한 점을 적어 두었습니다.'], from: ['Tacitus describes cutting marks on twigs, throwing them on a white cloth and picking up three. He doesn’t say the marks were runes. Today’s rune readings became popular in the 1970s and 80s.', '타키투스가 적은 글입니다. 나뭇가지에 표시를 새겨 흰 천에 던지고 셋을 주웠다고 합니다. 그 표시가 룬이었는지는 적혀 있지 않습니다. 오늘날의 룬 점은 1970~80년대에 널리 퍼졌습니다.'], look: ['The old name of each letter, old poems about it, and how the three sticks talk to each other.', '글자마다 붙은 옛 이름과 그것을 노래한 옛 시, 그리고 세 글자가 서로 어떻게 이어지는지를 봅니다.'], wiki: ['Runic_magic', '룬_문자'] },
  sand: { poke: ['Medieval Europe’s favourite fortune tool after the stars, and almost nobody remembers it.', '땅의 기운을 보는 풍수가 아닙니다. 모래에 점을 찍는 점이 있는 줄은 몰랐지요?'], from: ['The Arabic-speaking world, where it’s called “the science of the sand”. It reached Europe in Latin books in the 1100s and spread across Africa too.', '아랍 말을 쓰는 곳에서 「모래의 학문」이라고 불렀습니다. 1100년대에 라틴어 책으로 유럽에 전해졌고 아프리카에도 널리 퍼졌습니다.'], look: ['How the figures add up, whether the two witnesses agree, and what the judge says. Advanced readers set the figures into twelve houses.', '그림들이 어떻게 더해지는지, 두 증인이 같은 말을 하는지, 재판관이 무엇이라 하는지 봅니다. 깊이 들어가면 그림을 열두 집에 앉힙니다.'], wiki: ['Geomancy', ''] },
  saju: { poke: ['Your animal sign is one letter out of eight.', '띠는 여덟 글자 가운데 한 글자일 뿐인 줄 아셨나요?'], from: ['China, shaped around the Tang and Song dynasties. Koreans call it saju, “four pillars”, and still read it for weddings, names and new jobs.', '중국에서 당나라와 송나라 무렵에 틀이 잡혔습니다. 한국에서는 궁합과 이름, 새 일을 앞두고 지금도 봅니다.'], look: ['Whether the day’s character is strong or weak, what the birth season lacks, and when the missing thing arrives.', '날의 글자가 힘이 센지 여린지, 태어난 계절에 무엇이 모자라는지, 그 모자란 것이 언제 오는지를 봅니다.'], wiki: ['Four_Pillars_of_Destiny', '사주팔자'] },
  ziwei: { poke: ['It’s called star astrology, yet nobody looks at the sky.', '별 점이라는데 하늘은 안 봅니다. 그런 도구가 있는 줄은 몰랐지요?'], from: ['China. Legend gives it to the Taoist Chen Tuan, about a thousand years ago, though that can’t be proved. Today it’s loved in Taiwan and Hong Kong.', '중국입니다. 천 년쯤 전 도사 진단이 만들었다고 전하지만 확인되지는 않았습니다. 지금은 대만과 홍콩에서 많이 봅니다.'], look: ['Which stars share a room, the room across and the two at a triangle, and where the year’s four jobs fall.', '어느 별이 한 방에 앉았는지, 맞은편 방과 세모로 이어진 방은 어떤지, 해마다 바뀌는 네 일이 어디에 떨어지는지를 봅니다.'], wiki: ['Ziwei_doushu', '자미두수'] },
  stars: { poke: ['The sign in the newspaper is one of three you have.', '신문에서 보던 별자리가 내 별자리 셋 가운데 하나인 줄 아셨나요?'], from: ['Babylon, then Greek-speaking Egypt about 2,000 years ago, where the personal birth chart took shape.', '바빌론에서 시작해, 이천 년쯤 전 그리스 말을 쓰던 이집트에서 사람마다의 별 그림으로 자랐습니다.'], look: ['All the planets, the angles between them, and the twelve houses, not only the sun.', '해만이 아니라 모든 행성과 그 사이의 각도, 열두 집을 함께 봅니다.'], wiki: ['Western_astrology', '점성술'] },
  jyotish: { poke: ['In India your star sign may be a different one.', '인도에 가면 내 별자리가 달라질 수 있는 줄은 몰랐지요?'], from: ['India, where it grew beside the Vedas and later met Greek astrology. Many families still use it to choose a wedding day.', '인도입니다. 베다 곁에서 자라다가 나중에 그리스 점성술을 만났습니다. 지금도 많은 집에서 혼인날을 고를 때 씁니다.'], look: ['The moon first, its house among 27, and which of nine lords holds your calendar in these years.', '먼저 달을 보고, 달이 스물일곱 집 가운데 어디에 들었는지, 아홉 별 가운데 누가 지금 내 달력을 쥐었는지 봅니다.'], wiki: ['Hindu_astrology', '인도_점성술'] },
  numbers: { poke: ['The whole tool is addition. A seven-year-old can do it.', '덧셈만 하면 되는 점이 있는 줄은 몰랐지요?'], from: ['People credit Pythagoras, who said all is number. The birthday method itself is modern, from early 1900s America.', '만물은 수라고 한 피타고라스의 이름을 빌려 씁니다. 생일을 더하는 지금의 방식은 1900년대 초 미국에서 퍼졌습니다.'], look: ['The life number, the numbers hidden in your name, and where you stand in a nine-year walk.', '평생의 숫자, 이름에 숨은 숫자, 그리고 아홉 해를 걷는 길에서 지금 어디쯤인지를 봅니다.'], wiki: ['Numerology', '수비학'] },
};
const CHK = {"tarot": ["Shuffle and card order tested. Meanings compared with standard ones by an outside AI.", "섞기와 뽑기를 시험했습니다. 카드의 뜻은 다른 회사 AI가 흔한 뜻과 견주었습니다."], "coins": ["All 64 pictures and their 32 traditional pairs match.", "64괘의 번호와, 옛 차례의 서른두 짝이 모두 맞습니다."], "plum": ["It reproduces the sparrow example from the old book.", "옛 책에 실린 참새 보기를 넣으면 같은 괘가 나옵니다."], "runes": ["Names and order match a public rune list.", "이름과 차례를 공개된 룬 표와 맞대었습니다."], "sand": ["All 16 figures match two public tables, and all 65,536 possible shields were run.", "열여섯 그림이 공개 표 둘과 같고, 나올 수 있는 65,536가지를 모두 돌려 보았습니다."], "saju": ["Year and month pillars match a public calendar in 3,000 births, and lunar dates match the Korean calendar.", "해와 달 기둥은 생일 3,000개에서 공개 만세력과 같고, 음력 날짜는 한국 음력표와 같습니다."], "ziwei": ["Rooms and fourteen stars match the open calculator iztro in 2,500 births.", "열두 방과 열네 별이 생일 2,500개에서 공개 셈틀 iztro와 모두 같습니다."], "stars": ["Sun and moon are within 0.04 degrees of an astronomy library.", "해와 달의 자리가 천문 셈틀과 0.04도 안으로 맞습니다."], "jyotish": ["The moon is within 0.04 degrees of the Swiss Ephemeris in 3,000 births.", "달의 자리가 생일 3,000개에서 스위스 천문력과 0.04도 안으로 맞습니다."], "numbers": ["Two worked examples from a public guide give the same answer.", "공개 안내서에 실린 보기 둘과 답이 같습니다."]};
for (const k in CHK) X.about[k].chk = CHK[k];
Object.assign(X.ui, { chk: ['How we checked it', '무엇으로 확인했나'], num_m: ['You passed through {n} on the way. Many readers keep 11 and 22 as “master” years.', '더하는 길에 {n}을 지났습니다. 11과 22는 줄이지 않고 특별한 해로 보는 사람도 많습니다.'] });
/* 여덟 괘, 다섯 사이 */
X.tri = two(`heaven|하늘\na lake|못\nfire|불\nthunder|우레\nwind|바람\nwater|물\na mountain|산\nearth|땅`);
X.rel = [['It feeds you. Accept help without arguing.', '나를 먹여 살립니다. 도움이 오면 사양하지 마세요.'], ['You are made of the same stuff. Things agree with you.', '나와 같은 기운입니다. 일이 내 편이 됩니다.'], ['You have the upper hand, but you do the work. Worth it if you care.', '내가 이깁니다. 다만 품은 내가 듭니다. 아끼는 일이면 할 만합니다.'], ['You give more than you get. Set a limit before you start.', '받는 것보다 주는 것이 많습니다. 시작하기 전에 선을 정하세요.'], ['It presses on you. Don’t push back yet; wait for it to tire.', '일이 나를 누릅니다. 맞서지 말고 지치기를 기다리세요.']];

/* 자미두수의 열두 방: 이름, 올해 불이 켜지면 */
X.room = rows(`
own room|내 방(명궁)|The light is on you this year. Choose one thing people should know you for.|올해는 불이 나를 비춥니다. 사람들이 나를 무엇으로 기억하면 좋을지 하나만 고르세요.
siblings’ room|형제의 방(형제궁)|Brothers, sisters and close friends knock. Say yes to the long phone call.|형제와 가까운 친구가 문을 두드립니다. 긴 전화를 받아 주세요.
partner’s room|짝의 방(부부궁)|The person beside you wants a real talk. Listen past the first sentence.|곁에 있는 사람이 속 이야기를 하고 싶어 합니다. 첫마디 다음까지 들으세요.
children’s room|아이의 방(자녀궁)|Children, pupils or your own small projects want time on the floor with you.|아이나 제자, 내가 키우는 작은 일이 함께 바닥에 앉아 주기를 바랍니다.
storeroom|곳간(재백궁)|The light falls on what you already have. Tidy it before you look for more.|이미 가진 것에 불이 켜집니다. 더 찾기 전에 정리부터 하세요.
resting room|쉬는 방(질액궁)|The year asks you to slow down. Sleep is part of the plan.|쉬어 가라는 해입니다. 잠도 계획에 넣으세요.
road room|길 위의 방(천이궁)|Good things happen away from home. Leave the house without a reason.|집 밖에서 좋은 일이 생깁니다. 까닭 없이 나가 보세요.
friends’ room|벗의 방(노복궁)|Helpers and teammates matter more than your own speed. Thank them by name.|내 걸음보다 돕는 사람들이 중요한 해입니다. 이름을 불러 고맙다고 하세요.
work room|일하는 방(관록궁)|Work gets seen. Finish one thing well and leave it on the table.|하는 일이 눈에 띕니다. 하나를 잘 끝내서 탁자 위에 올려 두세요.
house room|집의 방(전택궁)|Home wants attention: a shelf, a room, a move you keep talking about.|집이 손길을 바랍니다. 선반이든 방이든, 말만 하던 이사든.
joy room|기쁨의 방(복덕궁)|Your inner weather is the story. Do one thing that is no use at all.|마음속 날씨가 이 해의 이야기입니다. 아무 쓸모 없는 일을 하나 하세요.
elders’ room|어른의 방(부모궁)|Parents, teachers and bosses come into view. Ask for a story, then write it down.|부모와 스승, 윗사람이 가까워집니다. 이야기를 청하고 적어 두세요.`).map(r => ({ n: [r[0], r[1]], t: [r[2], r[3]] }));
X.big = rows(`
Purple Star|자미|the emperor who hates to ask for help|도와 달라는 말을 못 하는 임금
Sky Mechanism|천기|the planner with ten ideas before breakfast|아침 먹기 전에 꾀가 열 개인 책사
The Sun|태양|the one who shines on everybody, tired or not|지쳐도 모두를 비추는 사람
Martial Song|무곡|the doer who counts twice and talks once|두 번 세고 한 번 말하는 일꾼
Sky Harmony|천동|the gentle soul who knows how to enjoy lunch|점심을 즐길 줄 아는 순한 사람
Honest Chastity|염정|strict rules outside, a bonfire inside|겉은 깐깐하고 속은 모닥불인 사람
Sky Treasury|천부|the steady keeper of a full pantry|곳간을 든든히 지키는 사람
The Moon|태음|the quiet one who notices the curtains|커튼 빛깔까지 알아채는 조용한 사람
Greedy Wolf|탐랑|charming, curious, and never done with one hobby|매력 있고 궁금한 게 많아 취미가 안 끝나는 사람
Giant Gate|거문|a sharp tongue that finds the hole in any story|어떤 말에서도 빈틈을 찾아내는 입
Sky Minister|천상|the fair one everybody asks to hold the keys|모두가 열쇠를 맡기는 공정한 사람
Sky Beam|천량|the old soul who turns up when things go wrong|일이 꼬이면 나타나는 어른 같은 사람
Seven Killings|칠살|the general who decides first and explains later|먼저 정하고 나중에 설명하는 장군
Army Breaker|파군|the one who tears down the wall to build a better one|더 좋게 지으려고 벽부터 허무는 사람`).map(r => ({ n: [r[0], r[1]], t: [r[2], r[3]] }));
X.job = [['The gift', '선물(화록)'], ['The push', '힘(화권)'], ['The good name', '좋은 이름(화과)'], ['The knot', '매듭(화기)']];
X.job_t = [['Something comes easily here.', '여기서는 일이 술술 풀립니다.'], ['You get a say. Use a calm voice.', '내 말에 힘이 실립니다. 목소리는 낮게.'], ['People speak well of you here.', '여기서 좋은 말을 듣습니다.'], ['Words tangle here. Check twice, reply slowly.', '여기서는 말이 엉킵니다. 두 번 확인하고 천천히 답하세요.']];

/* 인도 점성술 */
X.rashi = ['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena'];
X.nak = rows(`
Ashwini|아슈위니|a horse’s head|말의 머리|You arrive first and often forget why.|먼저 도착하고, 왜 왔는지는 가끔 잊습니다.
Bharani|바라니|a vessel that carries|품는 그릇|You carry heavy things without showing it.|무거운 것을 티 내지 않고 나릅니다.
Krittika|크리티카|a flame|불꽃|You cut to the point, and you cook well.|바로 핵심을 자르고, 손맛도 좋습니다.
Rohini|로히니|an ox cart|소가 끄는 수레|Things grow near you, slowly and beautifully.|곁에 있으면 천천히, 예쁘게 자랍니다.
Mrigashira|므리가시라|a deer’s head|사슴의 머리|Always sniffing out the next meadow.|늘 다음 풀밭의 냄새를 맡습니다.
Ardra|아르드라|a teardrop|눈물방울|After your storms, the air is clean.|폭풍이 지나면 공기가 맑아집니다.
Punarvasu|푸나르바수|a quiver of arrows|화살통|You miss, you go back, you try again.|빗나가도 돌아와 다시 쏩니다.
Pushya|푸샤|a flower|꽃|People leave your table fed.|당신의 식탁에서는 다들 배불리 일어납니다.
Ashlesha|아슐레샤|a coiled snake|똬리 튼 뱀|You see what people mean, not what they say.|말보다 속뜻을 봅니다.
Magha|마가|a throne|왕의 자리|You carry your grandparents into the room.|방에 들어설 때 조상도 함께 들어섭니다.
Purva Phalguni|푸르바 팔구니|a hammock|흔들 그물 침대|You know that rest is a talent.|쉬는 것도 재주라는 것을 압니다.
Uttara Phalguni|우타라 팔구니|the legs of a bed|침대의 다리|Others lie down because you hold steady.|당신이 버텨 주어서 남들이 눕습니다.
Hasta|하스타|an open hand|펼친 손|If it’s broken, give it to you.|망가진 것은 당신에게 맡기면 됩니다.
Chitra|치트라|a bright jewel|빛나는 보석|You can’t leave an ugly thing alone.|못생긴 물건을 그냥 못 둡니다.
Swati|스와티|a young plant in the wind|바람에 흔들리는 어린 풀|You bend and keep your own roots.|휘어도 뿌리는 내 것입니다.
Vishakha|비샤카|a victory arch|승리의 문|You keep walking until the gate is behind you.|문을 지날 때까지 계속 걷습니다.
Anuradha|아누라다|a lotus|연꽃|You bloom among friends, even in mud.|진흙에서도 친구 곁이면 핍니다.
Jyeshtha|지예슈타|an umbrella|우산|The eldest, whatever your age.|나이와 상관없이 맏이입니다.
Mula|물라|a bunch of roots|뿌리 한 묶음|You pull until you find where it began.|어디서 시작했는지 나올 때까지 캡니다.
Purva Ashadha|푸르바 아샤다|a fan|부채|Your mood changes the temperature.|당신의 기분이 방의 온도를 바꿉니다.
Uttara Ashadha|우타라 아샤다|an elephant’s tusk|코끼리의 엄니|Slow to promise, impossible to stop.|약속은 더디고, 한번 나서면 못 말립니다.
Shravana|슈라바나|an ear|귀|You learn by listening, then surprise everyone.|들으면서 배우고, 어느 날 모두를 놀라게 합니다.
Dhanishta|다니슈타|a drum|북|You find the beat and others fall in step.|박자를 찾으면 남들이 발을 맞춥니다.
Shatabhisha|샤타비샤|an empty circle|빈 동그라미|You need a locked door and a good question.|잠근 문과 좋은 물음 하나면 됩니다.
Purva Bhadrapada|푸르바 바드라파다|a sword|칼|You live a double life: calm face, fierce heart.|얼굴은 고요하고 가슴은 뜨겁습니다.
Uttara Bhadrapada|우타라 바드라파다|a snake in deep water|깊은 물의 뱀|Patience is your secret weapon.|참을성이 숨은 무기입니다.
Revati|레바티|a fish|물고기|You see everyone safely home, then go home yourself.|모두 집에 데려다준 뒤에야 집에 갑니다.`).map(r => ({ n: [r[0], r[1]], s: [r[2], r[3]], t: [r[4], r[5]] }));
X.lord = rows(`
Ketu, the tail of the eclipse|케투(일식의 꼬리)|Letting go is the lesson. Travel light.|놓아주는 것을 배웁니다. 가볍게 다니세요.
Venus|금성|Beauty, company and comfort. Make your days pleasant on purpose.|아름다움과 사람과 편안함의 때입니다. 일부러 하루를 즐겁게 만드세요.
the Sun|해|Stand where you can be seen, and stand straight.|보이는 곳에 바로 서는 때입니다.
the Moon|달|Feelings lead. Keep a diary and a good kettle.|마음이 앞장섭니다. 일기장과 따뜻한 물을 곁에 두세요.
Mars|화성|Energy to spare. Give it a job before it finds one.|힘이 남습니다. 말썽 부리기 전에 일거리를 주세요.
Rahu, the head of the eclipse|라후(일식의 머리)|Hungry years. New places, strange people, big wishes.|배고픈 해들입니다. 새로운 곳, 낯선 사람, 큰 바람이 옵니다.
Jupiter|목성|A teacher walks beside you. Say thank you, and study.|스승이 곁에서 걷습니다. 고마워하고 배우세요.
Saturn|토성|Long, slow, honest work. What you build now stays up.|길고 느리고 정직한 일의 때입니다. 지금 지은 것은 오래갑니다.
Mercury|수성|Talk, write, trade ideas. Ask one more question.|말하고 쓰고 생각을 나누는 때입니다. 하나만 더 물어보세요.`).map(r => ({ n: [r[0], r[1]], t: [r[2], r[3]] }));
X.jplace = rows(`
Jupiter sits on your moon. Big feelings, big plans: write them down, then choose.|목성이 내 달 위에 앉습니다. 마음도 계획도 커집니다. 적어 놓고 고르세요.
What you need tends to turn up. Keep the kitchen stocked and the door open.|필요한 것이 제때 나타납니다. 부엌을 채우고 문을 열어 두세요.
It takes more trips than planned. Ask a brother, a sister or a neighbour.|생각보다 여러 번 걸음합니다. 형제나 이웃에게 부탁하세요.
Home takes your attention. Fix the small things you step over every day.|집에 마음이 쓰입니다. 날마다 넘어 다니던 작은 것부터 고치세요.
Ideas and children make you laugh. Start the playful one.|생각과 아이들이 웃게 합니다. 재미있는 쪽부터 시작하세요.
Little chores pile up. Do the smallest one first.|잔일이 쌓입니다. 가장 작은 것부터 하세요.
Good company across the table. Say what you hope for.|맞은편에 좋은 사람이 앉습니다. 바라는 것을 말하세요.
Things go quiet and a little slow. Dig into one subject.|조용하고 조금 더딥니다. 한 가지를 깊이 파세요.
A teacher, a journey, a lucky meeting. Go.|스승, 여행, 반가운 만남이 옵니다. 가세요.
Your usual seat shifts. Let it, and watch where you land.|늘 앉던 자리가 바뀝니다. 그냥 두고 어디에 앉게 되는지 보세요.
Friends open doors, and the work you already did pays back.|친구가 문을 열어 주고, 그동안 한 일이 돌아옵니다.
You give a lot away this time. Keep one evening a week for yourself.|많이 내어 주는 때입니다. 한 주에 하루저녁은 나를 위해 남기세요.`).map(r => [r[0], r[1]]);

/* 수비학의 아홉 해 */
X.num = rows(`
The seed year|씨 뿌리는 해|Start it, even badly.|서툴러도 시작하세요.|the starter|시작하는 사람
The waiting year|기다리는 해|The seed is underground. Hold hands and don’t dig it up.|씨가 땅속에 있습니다. 손잡고 기다리고, 파 보지는 마세요.|the peacemaker|사이를 잇는 사람
The singing year|노래하는 해|Say it, draw it, throw the party.|말하고 그리고 잔치를 여세요.|the storyteller|이야기하는 사람
The brick year|벽돌 쌓는 해|One brick a day. Nobody claps, and the wall stands.|하루에 한 장씩. 박수는 없어도 벽은 섭니다.|the builder|짓는 사람
The open window year|창문 여는 해|Something changes. Lean out and look.|무언가 바뀝니다. 몸을 내밀고 내다보세요.|the explorer|떠나는 사람
The kitchen table year|식탁의 해|Family, home, and people who need you. Cook more than you plan to.|식구와 집, 나를 찾는 사람들의 해입니다. 밥을 넉넉히 하세요.|the caretaker|돌보는 사람
The quiet year|조용한 해|Read, walk, think. Answers come when you stop chasing.|읽고 걷고 생각하세요. 쫓기를 멈출 때 답이 옵니다.|the thinker|생각하는 사람
The harvest year|거두는 해|What you built gets weighed. Stand tall and be fair.|지은 것을 저울에 다는 해입니다. 당당하고 공정하게.|the captain|이끄는 사람
The goodbye year|놓아주는 해|Finish, forgive, empty a drawer. Room for a new seed.|끝내고 용서하고 서랍을 비우세요. 새 씨앗의 자리가 생깁니다.|the old friend|품이 넓은 사람`).map(r => ({ n: [r[0], r[1]], t: [r[2], r[3]], p: [r[4], r[5]] }));
X.master = { 11: ['the lamp, a 2 turned up bright', '등불, 2가 환하게 켜진 수'], 22: ['the great builder, a 4 with a big map', '큰 집 짓는 이, 4가 큰 지도를 든 수'], 33: ['the kind teacher, a 6 with open arms', '다정한 스승, 6이 두 팔을 벌린 수'] };

/* 룬 스물넷: 이름, 뜻, 물길, 한 줄, 품고 갈 말 */
X.rune = rows(`
Fehu|페후|cattle|소|1|What you look after grows. Feed it, and share the milk.|돌본 만큼 자랍니다. 먹이고, 우유는 나누세요.
Uruz|우루즈|the wild ox|들소|1|Raw strength, a bit clumsy. Push the heavy door now.|투박한 힘이 솟습니다. 무거운 문은 지금 미세요.
Thurisaz|투리사즈|a thorn|가시|-1|A thorn in the path. Stop, look, step around it.|길에 가시가 있습니다. 멈추고, 보고, 돌아가세요.
Ansuz|안수즈|a voice|목소리|1|Good advice is coming by word of mouth. Keep your ears open.|좋은 말이 입에서 입으로 옵니다. 귀를 열어 두세요.
Raidho|라이도|a ride|길 떠남|1|The road suits you. Go, and leave time for the scenery.|길이 잘 맞습니다. 떠나되 구경할 시간은 남기세요.
Kenaz|케나즈|a torch|횃불|1|You suddenly see how it works. Show someone else.|어떻게 되는 일인지 환히 보입니다. 남에게도 보여 주세요.
Gebo|게보|a gift|선물|1|Kindness travels both ways. A small one is enough.|고마움은 오고 갑니다. 작은 친절이면 됩니다.
Wunjo|운조|joy|기쁨|1|Plain, ordinary joy. Notice it while it’s here.|꾸밈없는 기쁨입니다. 곁에 있을 때 알아채세요.
Hagalaz|하갈라즈|hail|우박|-1|Hail: loud, cold, soon over. Stay under the roof, then plant.|우박은 시끄럽고 차갑지만 곧 그칩니다. 지붕 아래 있다가 심으세요.
Nauthiz|나우디즈|need|모자람|-1|You can’t have all of it. What do you truly need?|다 가질 수는 없습니다. 꼭 필요한 것이 무엇인가요?
Isa|이사|ice|얼음|-1|Ice. Beautiful, slippery, not for jumping on. Wait.|얼음입니다. 곱지만 미끄럽습니다. 뛰지 말고 기다리세요.
Jera|예라|a harvest|한 해의 거둠|1|The year turns at its own speed, and you get what you planted.|해는 제 걸음으로 돌고, 심은 것을 거둡니다.
Eihwaz|에이와즈|the yew tree|주목나무|0|The yew stays green all winter. Hold on without hurry.|주목은 겨울에도 푸릅니다. 서두르지 말고 버티세요.
Perthro|페르트로|a secret|감춰진 것|0|Nobody knows what this old word meant. Fitting: let it stay a surprise.|이 옛말의 뜻은 아무도 모릅니다. 그러니 놀라움으로 남겨 두세요.
Algiz|알기즈|a guard|지킴이|0|Something watches over you. Watch over somebody else.|무언가 당신을 지킵니다. 당신도 누군가를 지켜 주세요.
Sowilo|소윌로|the sun|해|1|The sun melts the ice by itself. Be outside.|해가 얼음을 저절로 녹입니다. 밖으로 나가세요.
Tiwaz|티와즈|a fair fight|바른 겨룸|1|Do the right thing even when it costs you.|손해가 나도 옳은 쪽에 서세요.
Berkano|베르카나|a birch tree|자작나무|1|The first tree back after the cold. Something young needs you.|추위 뒤에 가장 먼저 돌아오는 나무입니다. 어린것이 당신을 찾습니다.
Ehwaz|에와즈|a horse|말|1|Two who trust each other go far. Pick your horse, be a good rider.|서로 믿는 둘이 멀리 갑니다. 좋은 짝을 고르고 좋은 짝이 되세요.
Mannaz|만나즈|a person|사람|0|You’re only human, and so is everyone else. Ask.|나도 사람이고 남도 사람입니다. 물어보세요.
Laguz|라구즈|water|물|0|Water finds the way down. Feel the current before you row.|물은 길을 찾습니다. 노를 젓기 전에 물살을 느끼세요.
Ingwaz|잉와즈|a seed|씨앗|0|All packed inside, not yet out. Give it a season.|안에 다 들었고 아직 안 나왔습니다. 한 철만 주세요.
Dagaz|다가즈|daybreak|동틀 녘|1|The moment night turns into day. You’ll know it.|밤이 낮으로 바뀌는 때입니다. 보면 압니다.
Othala|오탈라|home|물려받은 집|0|The old house and everything in it. Keep the good chairs.|물려받은 집과 그 안의 모든 것. 좋은 의자만 남기세요.`).map(r => ({ n: [r[0], r[1]], m: [r[2], r[3]], w: +r[4], t: [r[5], r[6]] }));

/* 땅점 열여섯. more.js FIG의 차례 */
X.sand = rows(`
Via|비아|the road|길|0|Everything is moving. Travel well, sign slowly.|모든 것이 움직입니다. 길은 떠나기 좋고, 약속은 천천히.
Cauda Draconis|카우다 드라코니스|the dragon’s tail|용의 꼬리|-1|A door for leaving, not for entering. End something kindly.|들어가는 문이 아니라 나가는 문입니다. 무언가를 다정하게 끝내세요.
Puer|푸에르|the boy|소년|-1|All sword, no map. Brave, but count to ten.|칼은 있는데 지도가 없습니다. 용감하되 열까지 세세요.
Fortuna Minor|포르투나 미노르|the small luck|작은 행운|1|Luck with a short fuse. Take it and keep moving.|금방 지나가는 행운입니다. 잡고 계속 가세요.
Puella|푸엘라|the girl|소녀|1|Charm opens the door. Be kind on purpose.|고운 말이 문을 엽니다. 일부러 다정하세요.
Amissio|아미시오|loss|놓침|-1|Something slips through your fingers. Good if you wanted to let it go.|손가락 사이로 무언가 빠져나갑니다. 놓고 싶던 것이면 잘된 일입니다.
Carcer|카르케르|the locked room|잠긴 방|-1|Walls on four sides. Slow down and work inside them.|네 벽에 둘러싸였습니다. 느긋하게 그 안의 일을 하세요.
Laetitia|라이티티아|joy|기쁨|1|A rainbow with its feet up. Laugh first, plan later.|무지개가 뜹니다. 먼저 웃고 나중에 계획하세요.
Caput Draconis|카푸트 드라코니스|the dragon’s head|용의 머리|1|A doorway. Good for beginning almost anything.|들어가는 문입니다. 거의 무엇이든 시작하기 좋습니다.
Conjunctio|콘융티오|the meeting|만남|0|A crossroads where people meet. Who shows up decides it.|사람들이 만나는 네거리입니다. 누가 오느냐가 정합니다.
Acquisitio|아퀴시티오|gain|얻음|1|Hands hold more than before. Say what you’re hoping for.|두 손에 담기는 것이 늘어납니다. 바라는 것을 말하세요.
Rubeus|루베우스|red|빨강|-1|Hot heads, spilled wine. Leave the room before you answer.|열이 오르고 잔이 엎어집니다. 답하기 전에 자리를 비우세요.
Fortuna Major|포르투나 마요르|the great luck|큰 행운|1|A hard start and a strong finish. Your own effort does it.|시작은 힘들고 끝은 든든합니다. 내 힘으로 됩니다.
Albus|알부스|white|하양|0|Clear water, quiet head. Good for thinking, slow for doing.|맑은 물처럼 머리가 고요합니다. 생각하기 좋고, 움직임은 더딥니다.
Tristitia|트리스티티아|heaviness|무거움|-1|Low and heavy, like a cellar. Good for foundations, poor for dancing.|지하실처럼 낮고 무겁습니다. 기초 쌓기에는 좋고 춤추기에는 아닙니다.
Populus|포풀루스|the crowd|사람들|0|A crowd takes the shape of whoever speaks last. Choose your company.|무리는 마지막에 말한 사람을 따라갑니다. 누구와 있을지 고르세요.`).map(r => ({ n: [r[0], r[1]], m: [r[2], r[3]], w: +r[4], t: [r[5], r[6]] }));

/* 셈법 */
const H = X.ui.how_t, last = [H[0].pop(), H[1].pop()];
H[0].push('<b>Plum Blossom.</b> Year animal number + lunar month + day gives the upper trigram; add the hour for the lower trigram and the moving line. The half without the moving line is you. An element that feeds you or matches you counts as Start, one that presses on you as Wait. We checked it against the sparrow story in the old book.', '<b>Purple Star.</b> Fourteen major stars only. Experts use over a hundred, and ten-year periods that need your sex. We use local sun time. Halves are our own simplification: in which half of the lunar year the monthly room meets the gift, push, good name and knot. Star positions match the open-source calculator iztro in 2,500 test births.', '<b>Jyotish.</b> Lahiri ayanamsa. Jupiter in places 2, 5, 7, 9 or 11 from the moon and Saturn in 3, 6 or 11 count as helpful, Saturn in 12, 1 or 2 as heavy. The moon’s position matches the Swiss Ephemeris within 0.05 degrees in 3,000 test births.', '<b>Numerology, runes, geomancy.</b> Which years, runes and figures count as Start, Build or Wait is our reading of their usual meanings. Runes are read upright only. Your sixteen lines depend on how long you press.');
H[1].push('<b>매화역수.</b> 해의 띠 번호, 음력 달, 날을 더해 위 그림을 얻고, 시를 더해 아래 그림과 움직이는 줄을 얻습니다. 움직이지 않은 쪽이 나입니다. 나를 살리거나 나와 같으면 시작, 나를 누르면 기다리기로 봅니다. 옛 책의 참새 이야기로 셈을 맞춰 보았습니다.', '<b>자미두수.</b> 큰 별 열넷만 씁니다. 전문가는 백 개가 넘는 별과, 성별이 있어야 하는 십 년 운까지 봅니다. 시각은 태어난 도시의 해 높이에 맞춥니다. 반년으로 나눈 것은 저희가 줄인 방식으로, 달마다 옮겨 가는 방이 선물, 힘, 좋은 이름, 매듭을 음력 어느 반년에 만나는지 봅니다. 별 자리는 공개 만세력 iztro와 생일 2,500개에서 모두 같았습니다.', '<b>인도 점성술.</b> 라히리 기준입니다. 달에서 세어 목성이 2, 5, 7, 9, 11번째, 토성이 3, 6, 11번째면 돕는 것으로, 토성이 12, 1, 2번째면 무거운 것으로 봅니다. 달의 자리는 스위스 천문력과 생일 3,000개에서 0.05도 안으로 맞았습니다.', '<b>수비학, 룬, 땅점.</b> 어느 해, 어느 글자, 어느 그림을 시작, 다지기, 기다리기로 볼지는 흔한 뜻을 보고 저희가 정했습니다. 룬은 바로 선 것으로만 읽습니다. 땅점의 줄은 누르고 계신 시간으로 정해집니다.');
H[0].push(last[0].replace('Solar terms from', 'Solar terms and lunar months from')); H[1].push(last[1].replace('절기는', '절기와 음력은'));
X.ui.how_t = H;
}
