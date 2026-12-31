# Lumi Agent | 루미에이전트
**Free experimental dual-track assistant / 무료 공개 연구용 시제품**

> **지금 화면은 준비 중으로 닫혀 있습니다 (2026-12-31).** 옛 판이 약, 도박, 아이 혼자 가는 여행처럼 셈하면 안 되는 물음에도 답을 골라서 닫았습니다. 닫기 전 화면은 커밋 `d0afb0a`에 그대로 있습니다.

**[루미 열기](https://lumi-ipansapan.github.io/lumi-agent/)**: 할까 말까를 물으면 한 줄로 답합니다. 「그게 아니라 이거」라고 고쳐 말하면 바로 다시 셈하고, 무엇이 바뀌었는지 보여 줍니다.

**루미의 중심**은 [이슈 15](CORE.md)에, **어디에 무엇을 두고 누가 어떻게 짓나**는 [CONTRIBUTING.md](CONTRIBUTING.md)에 있습니다.

## 내 AI에 넣어 쓰기
**[lumi.zip 받기](https://lumi-ipansapan.github.io/lumi-agent/brain/lumi.zip)**: 챗지피티, 클로드, 제미나이처럼 쓰시던 AI에 두 파일을 넣으면 루미로 답합니다. 공짜이고 가입이 없습니다. 넣는 법은 [brain/README.md](brain/README.md)에 있습니다.

## 루미가 하는 일
- **사판 (Sapan)**: 셈으로 닫히는 것. 쓸 일, 돈, 판돈, 되돌릴 수 있는지를 점수로 셈합니다.
- **이판 (Ipan)**: 셈으로 안 닫히는 것. 때와 내 길을 사주로 읽습니다. 1900년부터의 출생, 음력과 윤달, 태어난 시각 모름, 옛 서머타임과 옛 표준시, 난 곳의 해 높이를 셈에 넣습니다.
- **두 판을 섞는 법**: 작고 되돌릴 수 있는 일은 때에 반을 맡기고, 크고 못 되돌리는 일은 셈이 정하며 이판은 참고로 봅니다. 거두는 일(접기, 쉬기)은 내리막을 맞는 때로 봅니다. 몫은 우리가 정한 규칙이며 실험으로 증명한 값이 아닙니다.
- **이판은 언제나 답합니다**: 「내 운」과 「인연」처럼 그 사람의 사주라야 답이 되는 물음에만 그 자리에서 태어난 날을 묻습니다. 이직이나 큰돈 같은 물음은 묻지 않고 답하고, 이때의 이판은 누구에게나 같은 그해 이야기라고 밝힙니다. 태어난 날이 없으면 여덟 글자와 해 표는 보이지 않습니다. 병과 위기에는 이판을 말하지 않습니다.
- **운 풀이**: 타고난 바탕, 지금 열 해, 그해, 돈과 일과 사람, 좋은 달과 조심할 달, 할 일 셋을 풉니다. 글자와 해와 달은 코드가 셈하고, AI는 그 표만 보고 씁니다. 표에 없는 해, 거꾸로 된 오르막, 병과 죽음의 말은 코드가 버립니다. 맞는 비율은 잰 적이 없습니다.
- **대화 쌓기**: 묻고 답한 것이 한 줄로 쌓이고 다시 열어도 남습니다. 공개 주소에서는 손님 기기에만 최근 300개를 두며 서버로 모으지 않습니다. 「새 주제」는 지우지 않고 새로 묻는 단추이고, 지우기는 따로 있으며 한 번 더 묻습니다. AI를 이으면 앞의 말 가운데 가까운 것만 줄여서 함께 넘깁니다.
- **태어난 날 기억**: 손님의 브라우저에만 적고 「지우기」로 지웁니다.
- **AI**: 물음을 가르고 말을 쓰는 데만 씁니다. 네 기둥, 점수, 결론은 코드가 셈하고, AI의 답이 셈과 어긋나면 셈 쪽 말을 보입니다. 열쇠 없이도 정해 둔 규칙으로 끝까지 답합니다. 손님이 자기 Gemini 열쇠를 넣으면 AI가 답하며, 열쇠는 그 창에만 남습니다.

| 자리 | 하는 일 |
|---|---|
| `app/saju.js` | 만세력, 대운과 세운, 합충, 읽는 눈 셋(억부, 조후, 격국) |
| `app/decide.js` | 물음 가르기, 점수, 두 판 맞대기, 「그게 아니라」 알아듣기 |
| `app/counsel.js` | AI 없이도 자주 묻는 갈림길에 바로 답하기, 물음의 숫자로 셈하기 |
| `app/wish.js` | 답을 먼저 드린 뒤 「그게 되면 무엇이 달라지세요?」를 한 번 묻고, 고른 바람에 맞춘 답과 목표 하나를 낸다 |
| `app/goal.js` | 손님이 정한 목표를 그 기기에만 적어 두고, 다시 오면 어떻게 됐는지 묻는다 |
| `go/` | 카톡으로 보내는 링크 하나. 챗지피티, 제미나이, 클로드 앱을 열어 루미로 답하게 한다. 사주는 이 화면이 셈해 글자만 넘긴다 |
| `pan/` | 이판과 사판이 한 줄씩 맞서 답하는 첫 화면. AI 없이 돈다. 사판은 `app/pan.js`, 이판의 사주는 `app/ipan.js` |
| `app/days.js`, `app/dayview.js` | 날 잡기: 식구 생일과 달력을 함께 셈해 날 셋, 할 일, 달력 파일, 보내기 주소 |
| `app/count.js` | 사람 수 세기. 처음 쓴 날과 다른 날 다시 쓴 날에 +1만 보낸다. 생일과 물음은 안 보낸다 |
| `app/brain.js` | AI에게 주는 상담하는 법, AI가 낸 값과 답 검사 |
| `app/ai.js`, `app/main.js` | AI 잇기, 화면 |
| `brain/LUMI.md` | 다른 AI에 넣는 루미의 글 |
| `brain/lumi_saju.py` | 그 AI가 돌리는 사주 셈틀. 파일 하나로 돌고 인터넷에 붙지 않는다 |
| `tools/bundle.py` | 한 장짜리 HTML로 묶기 |

## 1-minute demo
```sh
printf '%s\n' '{"method":"list"}' | python3 lumi.py
printf '%s\n' '{"method":"call","tool":"decision.compare","arguments":{"example":"fictional-device"}}' | python3 lumi.py
printf '%s\n' '{"method":"call","tool":"myeongri.sample","arguments":{"id":"LUMI-DEMO-001"}}' | python3 lumi.py
python3 -m unittest discover -s tests
node tests/engine.test.js
node tests/days.test.js
```
`lumi.py` needs no API key, network or fee and uses the Python 3 standard library only. The web page needs no build step; its two calendar libraries (MIT) are in the repository.

## For external AI agents
Read [service-manifest.json](service-manifest.json) to discover capabilities and limits; use the local JSON entrypoint as above. [DEMO.md](DEMO.md) explains the public synthetic issue path. A live A2A/MCP server and real customer consultation are **not yet provided**. No automatic model-to-model consultation or actual search ranking is claimed.

## Contribute a specialist
See [CONTRIBUTING.md](CONTRIBUTING.md) and [specialists.json](specialists.json). Each specialist needs a documented input/output contract, evidence limits, failure tests and an independent reproduction. No personal records or private agent brain may be committed.

## 라이선스 (License)
프로그램과 글은 [MIT](LICENSE)입니다. 누구나 쓰고, 고치고, 나눌 수 있습니다. **`data/`에 쌓는 예측 기록은 MIT에 들지 않고** 조건을 따로 정합니다([data/README.md](data/README.md)). 함께 든 달력 셈틀은 저마다의 MIT 이름표를 그대로 둡니다.

Code and text: MIT, except everything under `data/`, which is not covered.

## Safety
No public issue may contain personal birth data, client information, credentials or attachments. The web page keeps what you type in your own browser and sends it to an AI only after you connect one. Decision comparison does not predict the future or make medical, investment, tax or legal decisions. The public project is not an accounting office, professional advice service, or a promise of fortune-telling accuracy.
