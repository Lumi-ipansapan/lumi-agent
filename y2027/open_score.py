#!/usr/bin/env python3
"""Score the open tables yourself. No names, no installs, no internet.
열어 둔 표를 누구나 직접 채점한다. 이름도, 깔 것도, 인터넷도 필요 없다.

  python3 y2027/open_score.py data/y2027/scores/2027-04.csv

The answers file has four columns: table,person,month,result (1 = it happened, 0 = it didn't).
An answer we could not find is left out. It is never written as 0.
답 파일의 칸은 넷이다: 표, 번호, 달, 결과(1 일어남, 0 안 일어남). 못 찾은 답은 줄을 안 넣는다. 0으로 적지 않는다."""
import csv,hashlib,math,pathlib,sys
D=pathlib.Path(__file__).resolve().parents[1]/'data/y2027'
METHODS=['saju','zodiac_animal','astrology','numerology','biorhythm','indian_astrology','coin']
TILT=.25
def read(f):
    with open(f,encoding='utf-8',newline='') as h: return list(csv.DictReader(h))
def locked(f,lock):
    """Stop if a table is not the one we fingerprinted. 지문이 다르면 멈춘다."""
    h=hashlib.sha256(f.read_bytes()).hexdigest()
    if not any(f.name in l and h in l for l in lock.splitlines()): sys.exit(f'STOP: {f.name} does not match LOCK.md / 지문이 다릅니다')
def score(answers,root=D):
    lock=(root/'LOCK.md').read_text(encoding='utf-8'); said={}; q={}
    for f in sorted((root/'open').glob('*.csv')):
        locked(f,lock)
        for r in read(f): q[f.stem,r['person'],r['month']]=r; said.setdefault((r['person'],r['month']),{}).update({m:int(r[m]) for m in METHODS if m in r})
    for f in sorted((root/'second').glob('indian-astrology*.csv')):
        locked(f,lock)
        for r in read(f): said[r['person'],r['month']]['indian_astrology']=int(r['indian_astrology'])
    swap={}
    for f in sorted((root/'second').glob('swapped-birthdays*.csv')): locked(f,lock); swap|={r['person']:r['borrows_from'] for r in read(f)}
    seen=set(); tabs={}
    for a in answers:
        k=(a['table'],a['person'],a['month'])
        if k not in q: sys.exit(f'STOP: no such question / 없는 물음 {k}')
        if k in seen: sys.exit(f'STOP: answered twice / 답이 두 번 {k}')
        if a['result'] not in('0','1'): sys.exit(f'STOP: result must be 0 or 1 / 결과는 0이나 1 {k}')
        seen.add(k); tabs.setdefault(k[0],[]).append((k,int(a['result'])))
    out=[]
    for t,R in sorted(tabs.items()):
        n=len(R); last={k[2] for k,_ in R}; asked=sum(1 for k in q if k[0]==t and k[2] in last); p=[float(q[k]['stats_says']) for k,_ in R]; g=[float(q[k]['group_average']) for k,_ in R]; y=[v for _,v in R]
        brier=lambda z:sum((a-b)**2 for a,b in zip(z,y))/n
        for m in METHODS:
            s=[said[k[1],k[2]].get(m) for k,_ in R]
            if None in s: continue
            hit=[(a>0)==(b==1) for a,b in zip(s,y) if a]
            f=[said.get((swap.get(k[1]),k[2]),{}).get(m) for k,_ in R]; ok=None not in f
            tilt=[1/(1+math.exp(-math.log(a/(1-a))-TILT*b)) for a,b in zip(p,s)]
            out.append(dict(table=t,method=m,asked=asked,answered=n,spoke=len(hit),right=sum(hit),points=round(sum(a*(b-c) for a,b,c in zip(s,y,p)),3),
                points_with_borrowed_birthday=round(sum(a*(b-c) for a,b,c in zip(f,y,p)),3) if ok else None,
                error_with_method=round(brier(tilt),5),error_stats=round(brier(p),5),error_group_average=round(brier(g),5)))
    return out
def silent(answers,root=D):
    """Tables that were due but have no answer at all. They have no score, so say so. 물을 때가 됐는데 답이 하나도 없는 표"""
    got={(a['table'],int(a['month'])) for a in answers}; upto=max([m for _,m in got],default=0); due={}
    for f in sorted((root/'open').glob('*.csv')):
        for r in read(f):
            k=(f.stem,int(r['month']))
            if 0<k[1]<=upto and k not in got: due[k]=due.get(k,0)+1
    return due
if __name__=='__main__':
    if len(sys.argv)!=2: sys.exit(__doc__)
    A=read(sys.argv[1]); R=score(A)
    if not R: sys.exit('No answers in the file / 답이 없습니다')
    for (t,m),n in silent(A).items(): print(f'NO ANSWERS / 답 0개: {t}, month {m}, asked {n}',file=sys.stderr)
    w=csv.DictWriter(sys.stdout,R[0]); w.writeheader(); w.writerows(R)
