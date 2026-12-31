#!/usr/bin/env python3
"""잠그기. lock.py 폴더 → q.csv(물음과 확률), s.csv(사람별 점 표), who.csv(번호와 이름과 생일), weights.json. 비공개 자료다."""
import csv,json,os,sys,hashlib,collections,datetime as D
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import build as Q, methods as Z
try: import closed          # 비공개 묶음의 셈. 저장소에는 없다
except ImportError: closed=None
DOM={'미식축구1월':'nfl','미식축구가을':'nfl','시상식':'award','신문달':'news'}
def coin(d,i,m): return 1 if int(hashlib.sha256(f'{Z.SEED}|coin|{d}|{i}|{m:02d}'.encode()).hexdigest(),16)%2 else -1
def small():
    R=[]
    for e in json.load(open('data/events.json')): R.append(dict(f='시상식',id=e['id'],name=e['name'],b=e['b'],y=2027,m=e['m'],k=e['ev']+' '+e['cat'],p=1/e['n'],good=1))
    for e in json.load(open('data/news_people.json')):
        for m in range(1,13): R.append(dict(f='신문달',id=e['id'],name=e['name'],b=e['b'],y=2027,m=m,k='',p=.2,good=1))
    return R
def rows(y,parts,known):
    F=dict(mlb=[Q.mlb],nfl=[Q.nfl_jan,Q.nfl_fall]);
    if closed: F.update(closed.PARTS); DOM.update(closed.DOM)
    return [r for k in parts for g in F[k] for r in g(y,known)]
def predict(train,test):
    W={}
    for f in sorted({r['f'] for r in train}):
        a=[r for r in train if r['f']==f and r['o'] is not None]; X=np.array([r['x'] for r in a],float); Y=[r['o'] for r in a]
        W[f]=dict(w=Q.fit(X,Y).tolist(),p0=float(np.mean(Y)),n=len(a))
    for r in test:
        w=W[r['f']]; r['p']=1/(1+np.exp(-np.dot(r['x'],w['w']))); r['p0']=w['p0']
    return W
def write(R,out,year):
    os.makedirs(out,exist_ok=True); P={}; dup=set()
    pitch={r['id'] for r in R if r['f'].startswith('투수')}
    with open(f'{out}/q.csv','w',newline='',encoding='utf-8') as h:
        w=csv.writer(h); w.writerow('d f id m k good p p0'.split())
        for r in R:
            d=DOM.get(r['f'],'mlb'); i=str(r['id']); key=(r['f'],i,r['m'],r['k']); assert key not in dup,key; dup.add(key)
            assert r['b']<=f'{year-18}-01-01',(i,r['b'])                      # 만 18세 이상만
            p=min(max(float(r['p']),1e-6),1-1e-6); assert p==p
            w.writerow([d,r['f'],i,r['m'],'' if r['k'] is None else r['k'],r['good'],f'{p:.6f}',f"{r.get('p0',r['p']):.6f}"])
            n=20 if d in('award','news') else 4; P[d,i]=(r['name'],r['b'],f"{int(r['b'][:4])//n*n}{'투' if d=='mlb' and r['id'] in pitch else ''}",i)
    with open(f'{out}/s.csv','w',newline='',encoding='utf-8') as h, open(f'{out}/who.csv','w',newline='',encoding='utf-8') as g:
        w=csv.writer(h); w.writerow(['d','id','묶음','m']+Z.NAMES+['동전']); v=csv.writer(g); v.writerow('d id name b'.split())
        for (d,i),(nm,b,s,pid) in sorted(P.items()):
            v.writerow([d,i,nm,b])
            for m in range(13): w.writerow([d,i,s,m]+Z.signs(b,pid,year,m)+[coin(d,pid,m)])
    return P
if __name__=='__main__':
    out,year=sys.argv[1],int(sys.argv[2]); parts=sys.argv[3].split(','); real=year==2027
    tr=[r for y in((2025,2026) if real else (2025,)) for r in rows(y,parts,1)]; te=rows(year,parts,0 if real else 1)
    W=predict(tr,te); R=te+(small() if real and 'mlb' in parts else [])
    P=write(R,out,year); json.dump(W,open(f'{out}/weights.json','w'),ensure_ascii=False,indent=1)
    if not real: json.dump([[r['f'],str(r['id']),r['m'],'' if r['k'] is None else str(r['k']),r['o']] for r in te],open(f'{out}/o.json','w'))
    c=collections.Counter(r['f'] for r in R); print(dict(c),'물음',len(R),'사람칸',len(P)); print({f:round(np.mean([r['p'] for r in R if r['f']==f]),4) for f in c},{f:round(w['p0'],4) for f,w in W.items()})
