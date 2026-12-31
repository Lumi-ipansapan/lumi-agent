#!/usr/bin/env python3
"""경기 승패: 점 일곱, 지난 점수 차이, 동전, 그리고 공개된 배당률로 본 예상을 나란히 놓는다.
game.py lock 나갈파일 해시즌 주,주 [뺄경기,..]  |  game.py grade 잠근파일
점: 홈 쿼터백의 그달 점에서 원정 쿼터백의 점을 뺀 부호. 배당률 예상은 채점할 때 자료에 적힌 마지막 배당률에서 뒷돈을 뺀 값(규칙만 잠근다)."""
import sys,os,csv,collections,json,hashlib
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import build as Q, methods as Z
G=lambda:list(csv.DictReader(open('data/games_now.csv')))
def diff(R,s,upto):
    d=collections.defaultdict(list)
    for r in R:
        if r['season']==str(s) and r['game_type']=='REG' and int(r['week'])<=upto and r['home_score']:
            x=int(r['home_score'])-int(r['away_score']); d[r['home_team']].append(x); d[r['away_team']].append(-x)
    return {t:sum(v)/(len(v)+4) for t,v in d.items()}
def fair(r):
    p=lambda m:(-m/(100-m)) if m<0 else 100/(100+m)
    if not r['home_moneyline'] or not r['away_moneyline']: return None
    a,b=p(float(r['home_moneyline'])),p(float(r['away_moneyline'])); return a/(a+b)
if sys.argv[1]=='lock':
    out,s,wk=sys.argv[2],int(sys.argv[3]),[int(x) for x in sys.argv[4].split(',')]; ex=set(sys.argv[5].split(',')) if len(sys.argv)>5 else set()
    R=G(); B=Q.nflb(); X=[];Y=[]
    for t in range(s-6,s):
        d=diff(R,t,16)
        for r in R:
            if r['season']==str(t) and r['game_type']=='REG' and int(r['week'])>16 and r['result'] not in('','0'): X.append([1,(d[r['home_team']]-d[r['away_team']])/10]); Y.append(int(float(r['result'])>0))
    w=Q.fit(X,Y); d=diff(R,s,16); qb={}
    for r in sorted(R,key=lambda r:r['gameday']):
        if r['season']==str(s): 
            for k in('home','away'):
                if r[k+'_qb_id'] and int(r['week'])<=17: qb[r[k+'_team']]=(r[k+'_qb_id'],r[k+'_qb_name'])
    with open(out,'w',newline='',encoding='utf-8') as h:
        c=csv.writer(h); c.writerow(['경기','날짜','홈쿼터백','원정쿼터백']+Z.NAMES+['동전','지난점수p','잠근때배당p'])
        for r in R:
            if r['season']!=str(s) or int(r['week']) not in wk or r['game_id'] in ex: continue
            assert not r['home_score']; y,m=int(r['gameday'][:4]),int(r['gameday'][5:7]); a,b=qb[r['home_team']],qb[r['away_team']]
            S=[Z.sgn(i-j) for i,j in zip(Z.signs(B[a[0]],a[0],y,m),Z.signs(B[b[0]],b[0],y,m))]
            coin=1 if int(hashlib.sha256(f"{Z.SEED}|coin|{r['game_id']}".encode()).hexdigest(),16)%2 else -1
            p=1/(1+np.exp(-np.dot(w,[1,(d[r['home_team']]-d[r['away_team']])/10]))); f=fair(r)
            c.writerow([r['game_id'],r['gameday'],a[1],b[1]]+S+[coin,f'{p:.4f}','' if f is None else f'{f:.4f}'])
    print('맞춤',w,len(Y))
else:
    g={r['game_id']:r for r in G()}; H=collections.defaultdict(lambda:[0,0]); br=collections.defaultdict(list)
    for r in csv.DictReader(open(sys.argv[2],encoding='utf-8')):
        x=g[r['경기']]
        if x['result'] in('','0'): continue
        o=int(float(x['result'])>0)
        for n in Z.NAMES+['동전']:
            if int(r[n]): H[n][0]+=(int(r[n])>0)==o; H[n][1]+=1
        for n,p in(('지난점수',float(r['지난점수p'])),('공개된배당률',fair(x))):
            if p is not None: H[n][0]+=(p>.5)==o; H[n][1]+=1; br[n].append((p-o)**2)
    print(json.dumps(dict(맞힘=H,오차={k:round(float(np.mean(v)),4) for k,v in br.items()}),ensure_ascii=False))
