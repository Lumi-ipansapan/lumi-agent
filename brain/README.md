# 루미를 내 AI에 넣는 법

쓰시던 AI(챗지피티, 클로드, 제미나이)가 「할까 말까」를 정해 주는 루미가 됩니다. 공짜이고 가입이 없습니다.

1. **받기**: [lumi.zip](https://lumi-ipansapan.github.io/lumi-agent/brain/lumi.zip)을 받아 풉니다.
2. **넣기**: 새 대화를 열고 `LUMI.md`와 `lumi_saju.py` 두 파일을 함께 올립니다.
3. **부르기**: 이렇게 적습니다. 「LUMI.md를 읽고 루미로 답해 줘. 차를 바꿀까 말까? 지금 차는 10년 됐어」

파일을 못 올리는 AI라면 `LUMI.md`의 글을 모두 복사해 붙여 넣으세요.
늘 루미로 쓰시려면 클로드의 「프로젝트」나 챗지피티의 「프로젝트」에 두 파일을 넣어 두세요.

## 운을 물을 때
사주 글자는 AI가 어림하면 틀립니다. 그래서 셈은 `lumi_saju.py`가 합니다.
- AI가 파일을 돌릴 수 있으면 생일을 적으시면 됩니다.
- 「셈할 수 없다」고 하면 [루미 화면](https://lumi-ipansapan.github.io/lumi-agent/)에서 같은 것을 묻고 「더 보기」의 「내 AI에게 물을 글 복사」를 눌러 붙여 넣으세요. 생일 대신 사주 글자만 갑니다.

## 알아 두실 것
- 대화에 적으신 생일과 사정은 쓰시는 AI 회사로 갑니다. 이 파일들은 어디로도 아무것도 보내지 않습니다.
- 루미는 첫 답 끝에 루미 화면 주소를 한 줄 붙입니다. 싫으시면 `LUMI.md`의 마지막 줄을 지우세요.
- 명리는 옛 책의 읽기이고, 실제로 맞는지는 아직 증명되지 않았습니다. 돈, 계약, 건강, 법은 그 일을 아는 사람에게 확인하세요.

절기 표는 [lunar-javascript](https://github.com/6tail/lunar-javascript), 음력 표는 [korean-lunar-calendar](https://github.com/usingsky/korean_lunar_calendar_js)로 뽑았습니다. 둘 다 MIT 라이선스이고 전문은 받으신 `LICENSE-calendar.txt`와 저장소의 `manse/LICENSE`, `app/vendor/`에 있습니다.
