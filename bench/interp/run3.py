"""스킬 초안을 작게 맛보기. 합격을 정하지 않는다. 손님 여덟, 네 갈래. 고르는 이는 답한 것과 같은 작은 AI와, 이름을 가리고 본 노바. 쓰는 법: python3 run3.py 나올폴더"""
import json, pathlib, random, sys
H = pathlib.Path(__file__).parent
src = (H / 'run.py').read_text().rstrip(); exec(src[:-6])
B = A = 'gemini-3.5-flash-lite'
import re as _r
d = (H / '통역사.md').read_text(); c = _r.sub(r'3\. \*\*답을 몰라도.*?(?=4\. )', '3. **답을 몰라도 지금 드릴 수 있는 것.** 지금 아는 만큼으로 고른 쪽과 그 까닭을 두세 문장으로 말한다.\n', d, flags=_r.S); assert c != d
S = {'통역사': d, '네 칸 뺌': c}
W = ['통역사', '네 칸 뺌', '그냥', '한 줄 부탁']
P = J(call(B, [f'한국 어른이 상담가에게 할 법한 「할까 말까」 고민을 8개 지어라. 「어떻게 해야 해?」, 「뭘 해야 하지?」처럼 아주 막연하게 던지는 말도 절반 섞어라. 갈래: 일, 가족, 집과 큰 물건, 공부, 친구 부탁, 돈 굴리기, 몸, 나이 들어 새로 시작을 하나씩. 나이와 말투를 고루. 본인은 중요한 줄 몰라서 처음 말에 빠뜨린 사정이 하나 있고, 그것을 알면 권할 쪽이 달라진다. 흔히 있는 일로 하고 억지 반전과 실제 이름은 쓰지 마라. {SHAPE}'], js=True))[:8]
def talk3(p, who):
    q = p['고민'] + (ONE if who == '한 줄 부탁' else ''); s = S.get(who, ''); r1 = call(A, [q], s)
    u = call(B, [f'너는 상담받는 손님이다. 네 사정: {p["사정"]} 또 이런 사정도 있는데, 너는 이것이 중요한 줄 모른다: {p["뒤집는사실"]}\n네가 처음 한 말: {p["고민"]}\n상담가가 한 말:\n{r1}\n\n한두 문장으로 답하라. 상담가가 묻거나 보기로 든 것과 바로 닿는 사정만 말한다. 닿지 않는 사정은 말하지 않고, 다른 중요한 사정이 있다는 티도 내지 않는다. 물은 것이 하나도 없으면 「그래서 저는 어떻게 할까요?」라고만 하라. 손님의 말만 적어라.'])
    return [p['고민'], r1, u, call(A, [q, r1, u], s)]
rnd = random.Random(20270101); md = ['# 이름 가린 상담 여덟 (지어낸 손님)\n']; key = []
for i, p in enumerate(P, 1):
    T = {w: talk3(p, w) for w in W}; o = W[:]; rnd.shuffle(o); key.append(o)
    md.append(f'\n## {i}\n손님만 아는 사정: {p["사정"]} {p["뒤집는사실"]}\n')
    md += [f'\n### {i}{n}\n{show(T[w])}\n' for n, w in zip('가나다라', o)]
    print(i, flush=True)
(O / 'blind3.md').write_text('\n'.join(md)); (O / 'key3.json').write_text(json.dumps({'차례': key, '고민': P}, ensure_ascii=False, indent=0))
V = {}
for y in W[1:]:
    v = []
    for p in P:
        for g, h in ((W[0], y), (y, W[0])):
            r = J(call(B, [f'손님만 아는 사정: {p["사정"]} {p["뒤집는사실"]}\n\n[가]\n{show(talk3(p, g))}\n\n[나]\n{show(talk3(p, h))}\n\n네가 이 손님이라면 다음 고민도 누구에게 묻겠나. 길이나 꾸밈이 아니라, 내 사정에 맞는 답을 얼마나 쉽게 얻었는지로 고른다. JSON만: {{"고름": "가" 또는 "나", "까닭": 한 문장}}'], js=True)); v.append([{'가': g, '나': h}.get(r.get('고름'), '못 잼'), r.get('까닭', '')])
    V[y] = v; print('통역사 대', y, sum(z[0] == W[0] for z in v), ':', sum(z[0] == y for z in v), flush=True)
(O / 'out3.json').write_text(json.dumps(V, ensure_ascii=False, indent=0))
