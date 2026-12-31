#!/usr/bin/env python3
"""예측 겨루기 판. 접수(receipt), 순위(board), 양식 만들기(form). 바깥 꾸러미를 쓰지 않는다.
낸 사람의 글은 정해진 보기만 읽고, 나머지 글자는 어디에도 다시 쓰지 않는다."""
import json,os,re,sys,random,hashlib,urllib.request,datetime as D,pathlib
ROOT=pathlib.Path(__file__).resolve().parents[1]; DATA=ROOT/'data'/'arena'
CH=[(10,'거의 아니다 / Very unlikely'),(30,'아닐 듯 / Unlikely'),(50,'반반 / Toss-up'),(70,'그럴 듯 / Likely'),(90,'거의 그렇다 / Very likely')]
MARK='<!-- lumi-arena-v1 '; BOT='github-actions[bot]'
load=lambda n:json.loads((DATA/n).read_text(encoding='utf-8'))
ts=lambda s:D.datetime.fromisoformat(s.replace('Z','+00:00'))
def parse(body,qs):
    ok={q['q'] for q in qs}; val={f'{p}% {t}':p for p,t in CH}; o={}
    for n,v in re.findall(r'^### Q(\d{1,3})\.[^\n]*\n+([^\n]*)',(body or '').replace('\r',''),re.M):
        n=int(n); v=v.strip()
        if n in ok and v in val:
            if n in o: return {}                     # 같은 물음이 두 번이면 손댄 글
            o[n]=val[v]
    return o
def judge(ev,cfg,qs,created):
    """(받음?, 알림 글). 시각은 깃허브가 찍은 updated_at만 믿는다"""
    i=ev['issue']; t=i['updated_at']
    if not cfg['open']: return 0,'아직 문을 열지 않았습니다. / Not open yet.'
    if ev['sender']['id']!=i['user']['id']: return 0,None      # 남이 고친 것은 안 받는다
    if ts(t)>=ts(cfg['closes']): return 0,'마감이 지나 받지 않았습니다. 마감 전에 받은 것이 있으면 그것으로 채점합니다. / Closed. Your last entry before the deadline still counts.'
    if (ts(t)-ts(created)).days<cfg['min_account_days']: return 0,f"만든 지 {cfg['min_account_days']}일이 안 된 계정은 받지 않습니다. / Accounts must be at least {cfg['min_account_days']} days old."
    if i.get('title','')!=f"[FORECAST] {cfg['pack']}": return 0,'제목을 양식 그대로 두고 내 주세요. / Please keep the title from the form.'
    if '- [x]' not in (i['body'] or '').lower(): return 0,'맨 아래 확인 칸을 눌러 주세요. / Please tick the confirmation box.'
    a=parse(i['body'],qs)
    if len(a)<cfg['min_answers']: return 0,f"{cfg['min_answers']}개 이상 골라 주세요. / Please answer at least {cfg['min_answers']} questions."
    r=json.dumps(dict(pack=cfg['pack'],uid=i['user']['id'],login=i['user']['login'],t=t,a=a),separators=(',',':'))
    return 1,f"{MARK}{r} -->\n받았습니다. {len(a)}개를 고르셨습니다. 마감 전까지는 글을 고치면 새로 받습니다. / Entry saved: {len(a)} answers. Edit your issue any time before the deadline to update it.\n\n마감 / Deadline: {cfg['closes']}"
def entries(comments,cfg):
    """봇이 남긴 접수증만 읽는다. 한 계정에 하나, 마감 전 마지막 것"""
    o={}
    for c in comments:
        b=c.get('body') or ''
        if (c.get('user') or {}).get('login')!=BOT or not b.startswith(MARK): continue
        r=json.loads(b[len(MARK):b.index(' -->')])
        if r['pack']!=cfg['pack'] or ts(r['t'])>=ts(cfg['closes']): continue
        if r['uid'] not in o or r['t']>o[r['uid']]['t']: o[r['uid']]=r
    return o
def points(p,o): return round(25-100*(p/100-o)**2,1)         # 반반은 0점, 90%로 맞히면 +24, 90%로 틀리면 -56
def total(a,ans):
    s=[points(p,ans[str(q)]['o']) for q,p in a.items() if ans.get(str(q),{}).get('o') in(0,1)]
    return round(sum(s),1),len(s)
def lucky(n,k,runs=200):   # n명이 모두 동전(10%나 90%)으로 k개를 골랐을 때 1등의 평균 점수
    if not n or not k: return 0
    r=random.Random(7); hi,lo=points(90,1),points(90,0)
    return round(sum(max(sum(hi if r.random()<.5 else lo for _ in range(k)) for _ in range(n)) for _ in range(runs))/runs,1)
def house_ok(cfg,raw):   # 우리 쪽 답은 문 열 때 올린 지문과 같아야만 순위에 넣는다
    return bool(cfg.get('house_sha256')) and hashlib.sha256(raw).hexdigest()==cfg['house_sha256']
def board(comments,cfg,ans,house=None):
    R=[(*total(r['a'],ans),0,r['login']) for r in entries(comments,cfg).values()]
    n=len(R); R+=[(*total(a,ans),1,nm) for nm,a in (house or {}).items()]
    done=sum(1 for v in ans.values() if v.get('o') in(0,1)); void=sum(1 for v in ans.values() if v.get('o') is None)
    L=[f"## {cfg['pack']}",f"채점한 물음 {done}개, 빠진 물음 {void}개, 참가 {n}명 / {done} scored, {void} void, {n} entrants",'','| 순위 Rank | 이름 Name | 점수 Score | 채점 Scored |','|---|---|---|---|']
    R.sort(key=lambda x:(-x[0],x[3].lower())); k=0; last=None
    for j,(s,c,h,nm) in enumerate(R,1):
        if s!=last: k,last=j,s
        if j<=100 or h: L.append(f"| {k} | {'**'+nm+'**' if h else '['+nm+'](https://github.com/'+nm+')'} | {s:+} | {c} |")
    L+=['',f"고르지 않은 물음은 반반(0점)으로 봅니다. 모두가 10%와 90%를 동전으로 골랐어도 1등은 평균 {lucky(n,done):+}점쯤 나옵니다. 이보다 높아야 실력을 의심해 볼 만합니다. / Skipped questions count as 50% (0 points). If every entrant had flipped coins between 10% and 90%, the winner would still score about {lucky(n,done):+}."]
    L+=['','| 물음 Question | 답 Result | 근거 Source |','|---|---|---|']+[f"| Q{q} | {'O' if v.get('o')==1 else 'X' if v.get('o')==0 else '뺌 void'} | {v.get('url','')} |" for q,v in sorted(ans.items(),key=lambda x:int(x[0]))]
    return '\n'.join(L)
def form(qs,cfg):
    d=ts(cfg['closes'])+D.timedelta(hours=9); j=lambda s:json.dumps(s,ensure_ascii=False)
    L=['name: "예측 내기 / Make your forecast (1 min)"','description: "물음 열 개에 확률을 고르세요. 무료, 상금 없음. / Pick a probability for 10 questions. Free, no prizes."','title: "[FORECAST] '+cfg['pack']+'"','body:','  - type: markdown','    attributes:','      value: |',
     f"        **마감 {d:%Y년 %m월 %d일 %H시} (한국 시각) / Deadline {cfg['closes'][:16].replace('T',' ')} UTC**",'        5개 이상 고르면 됩니다. 반반은 0점, 자신 있게 맞히면 크게 얻고 자신 있게 틀리면 크게 잃습니다.','        Answer at least 5. A toss-up scores 0. Confident and right wins big, confident and wrong loses big.','        생일이나 이름, 연락처는 적지 마세요. / Do not post birthdays, names or contact details.']
    for q in qs:
        L+=['  - type: dropdown',f"    id: q{q['q']}",'    attributes:','      label: '+j(f"Q{q['q']}. {q['ko']} / {q['en']}"),'      options:']+['        - '+j(f'{p}% {t}') for p,t in CH]
    L+=['  - type: checkboxes','    id: agree','    attributes:','      label: "확인 / Confirm"','      options:','        - label: "깃허브 아이디가 순위에 보이는 것을 압니다. / My GitHub username may appear on the public leaderboard."','          required: true']
    return '\n'.join(L)+'\n'
def api(path,data=None):
    r=urllib.request.Request('https://api.github.com'+path,data=json.dumps(data).encode() if data else None,headers={'Authorization':'Bearer '+os.environ['GH_TOKEN'],'Accept':'application/vnd.github+json','User-Agent':'lumi-arena'},method='POST' if data else 'GET')
    with urllib.request.urlopen(r,timeout=20) as x: return json.load(x)
def pages(path):
    o,n=[],1
    while True:
        a=api(f"{path}{'&' if '?' in path else '?'}per_page=100&page={n}"); o+=a; n+=1
        if len(a)<100: return o
if __name__=='__main__':
    cfg,qs=load('config.json'),load('questions.json'); c=sys.argv[1]
    if c=='form': (ROOT/'arena/forecast.yml').write_text(form(qs,cfg),encoding='utf-8'); sys.exit()
    repo='/repos/'+os.environ['GITHUB_REPOSITORY']
    if c=='receipt':
        ev=json.load(open(os.environ['GITHUB_EVENT_PATH'],encoding='utf-8')); n=int(ev['issue']['number'])
        ok,msg=judge(ev,cfg,qs,api('/user/'+str(int(ev['issue']['user']['id'])))['created_at'])
        if msg: api(f'{repo}/issues/{n}/comments',{'body':msg})
        print('received' if ok else 'not received')
    if c=='board':
        if D.datetime.now(D.timezone.utc)<ts(cfg['closes']): print('마감 전 / not closed yet'); sys.exit()
        cs=pages(repo+'/issues/comments?sort=created'); h=DATA/'house.json'; raw=h.read_bytes() if h.exists() else b''
        if raw and not house_ok(cfg,raw): sys.exit('우리 쪽 답의 지문이 다릅니다. 순위를 내지 않습니다.')
        t=board(cs,cfg,load('answers.json'),json.loads(raw) if raw else None); print(t)
        if cfg['board_issue'] and load('answers.json'): api(f"{repo}/issues/{int(cfg['board_issue'])}/comments",{'body':t})
