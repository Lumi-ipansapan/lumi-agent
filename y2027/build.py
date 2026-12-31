#!/usr/bin/env python3
"""물음 만들기. rows(해) -> [{f 갈래, id, name, b 생일, y, m, k 기준값, p 보통예측, good 좋은일이면1 나쁜일이면0, (지난 해면) o 결과 1/0/None}]"""
import json,csv,glob,math,collections,datetime as D,sys,os
import numpy as np
M='data/m/'
def splits(f):
    try: return json.load(open(M+f+'.json'))['stats'][0]['splits']
    except (FileNotFoundError,IndexError,KeyError): return []
fl=lambda s: float(s) if s not in(None,'','-.--','.---','*.**') else float('nan')
def ip(s): a,b=(str(s)+'.0').split('.')[:2]; return int(a)+int(b[0])/3
def hit(f):
    o={}
    for x in splits(f):
        t=x['stat']; o[x['player']['id']]=(x['player']['fullName'],t['plateAppearances'],fl(t['ops']))
    return o
def pit(f):
    o={}
    for x in splits(f):
        t=x['stat']; i=ip(t['inningsPitched']); o[x['player']['id']]=(x['player']['fullName'],i,t['earnedRuns']*9/i if i else float('nan'),t['gamesStarted'])
    return o
def proj(tabs,reg,lg):   # 가까운 해일수록 무겁게(5,4,3), 리그 평균을 섞는다
    o={}
    for pid,r in tabs[0].items():
        n=v=0
        for w,t in zip((5,4,3),tabs):
            if pid in t and t[pid][1]>0 and not math.isnan(t[pid][2]): n+=w*t[pid][1]; v+=w*t[pid][1]*t[pid][2]
        o[pid]=(v+5*reg*lg)/(n+5*reg)
    return o
def lgavg(t): 
    n=sum(r[1] for r in t.values() if r[1]>0 and not math.isnan(r[2])); return sum(r[1]*r[2] for r in t.values() if r[1]>0 and not math.isnan(r[2]))/n
def births():
    o={}
    for y in range(2023,2027):   # 잠근 생일만 쓴다
        for p in json.load(open(M+f'people_{y}.json'))['people']:
            if p.get('birthDate'): o[p['id']]=p['birthDate']
    return o
def il(y,m):
    T=json.load(open(M+f'tx_{y}_{m}.json'))['transactions']   # 파일이 없으면 멈춘다(0으로 안 친다)
    if len(T)<200: return None                               # 경기가 없던 달(직장폐쇄 등)은 셈에서 뺀다
    s=set()
    for t in T:
        d=t.get('description','').lower()
        if ' placed ' in ' '+d and 'injured list' in d and 'person' in t and 'minor' not in d and any(f'{n}-day injured list' in d for n in(7,10,15,60)): s.add(t['person']['id'])
    return s
def allstar(y):
    s=set()
    for l in('AL','NL'):
        s|={a['player']['id'] for a in json.load(open(M+f'{l}AS_{y}.json'))['awards']}
    return s if len(s)>=50 else None                         # 명단이 덜 찼거나 안 열렸으면 뺀다
def age(b,y): return ((D.date(y,7,1)-D.date.fromisoformat(b)).days/365.25-28)/5
def gt(a,k): return None if math.isnan(a) else int(a>k)
def mlb(y,known,upto=9):
    B=births(); R=[]
    H=[hit(f'hitting_{y-i}') for i in(1,2,3)]; P=[pit(f'pitching_{y-i}') for i in(1,2,3)]
    hp,pp=proj(H,150,lgavg(H[0])),proj(P,50,lgavg(P[0]))
    ilp=set().union(*[il(y-1,m) for m in range(4,10)]); asp=allstar(y-1); aso=allstar(y) if known else set()
    hs=hit(f'hitting_{y}') if known else {}; MS=range(4,upto+1); ils={m:il(y,m) for m in MS} if known else {}
    hm={m:hit(f'hitting_{y}_{m}') for m in MS} if known else {}; pm={m:pit(f'pitching_{y}_{m}') for m in MS} if known else {}
    full={m:sum(r[1] for r in hm[m].values())>=15000 for m in hm}     # 경기가 반 달도 안 열린 달은 출전과 부상을 안 센다(직장폐쇄 대비)
    def add(f,pid,nm,m,k,x,good,o): R.append(dict(f=f,id=pid,name=nm,b=B[pid],y=y,m=m,k=k,x=x,good=good,o=o))
    for pid,(nm,pa,ops) in H[0].items():
        if pid not in B: continue
        if pa>=100:
            k=round(hp[pid],3)
            for m in range(4,10):
                r=hm.get(m,{}).get(pid); ok=bool(r and r[1]>=40); a=age(B[pid],y); c=[1,a,a*a,float(m==4),float(m==9)]
                add('타자달',pid,nm,m,k,c+[(ops-k)*10,pa/600],1,gt(r[2],k) if ok else None)
                add('타자출전',pid,nm,m,40,c+[pa/600,(k-.72)*10,float(pid in ilp)],1,int(ok) if full.get(m) else None)
        if pa>=200:
            r=hs.get(pid); add('타자해',pid,nm,0,round(ops,3),[1,(hp[pid]-ops)*10,age(B[pid],y)],1,None if not r or r[1]<200 else gt(r[2],round(ops,3)))
            add('올스타타자',pid,nm,0,None,[1,(hp[pid]-.72)*10,float(pid in asp),pa/600,age(B[pid],y)],1,int(pid in aso) if known and aso else None)
    for pid,(nm,i,era,gs) in P[0].items():
        if pid not in B or i<30: continue
        k=round(pp[pid],2); st=float(gs>=10)
        for m in range(4,10):
            r=pm.get(m,{}).get(pid); ok=bool(r and r[1]>=8); a=age(B[pid],y); c=[1,a,a*a,float(m==4),float(m==9),st]
            add('투수달',pid,nm,m,k,c+[k-era,i/150],1,int(r[2]<k) if ok else None)
            add('투수출전',pid,nm,m,8,c+[i/150,4.2-k,float(pid in ilp)],1,int(ok) if full.get(m) else None)
        add('올스타투수',pid,nm,0,None,[1,4.2-pp[pid],float(pid in asp),i/150,age(B[pid],y)],1,int(pid in aso) if known and aso else None)
    seen=set()
    for T,isp,mn in((H[0],0,100),(P[0],1,30)):
        for pid,r in T.items():
            if pid in B and r[1]>=mn and pid not in seen:
                seen.add(pid)
                for m in range(4,10): add('부상달',pid,r[0],m,None,[1,isp,float(pid in ilp),float(m==4),float(m==9),age(B[pid],y)],0,int(pid in ils[m]) if known and full.get(m) and ils.get(m) is not None else None)
    return R
def nflread(y):
    G={r['game_id']:r['gameday'] for r in csv.DictReader(open('data/games.csv'))}; o=collections.defaultdict(list)
    for r in csv.DictReader(open(f'data/nfl{y}.csv')):
        if r['position_group'] in('QB','RB','WR','TE') and r['season_type']=='REG': o[r['player_id']].append((int(r['week']),G[r['game_id']],float(r['fantasy_points_ppr'] or 0),r['player_display_name'],r['position_group'],r['team']))
    return o
def nflb(): return {r['gsis_id']:r['birth_date'] for r in csv.DictReader(open('data/nflp.csv')) if len(r['birth_date'])==10}
EXCL={2027:{'BAL','CIN'}}   # 잠글 때 이미 시작했을 수 있는 17주 경기의 두 팀
def pos(p): return [float(p==q) for q in('RB','WR','TE')]
def nfl_jan(y,known):    # y=시즌이 끝나는 해. 17~18주 평균이 1~16주 평균보다 높은가
    B=nflb(); R=[]
    for pid,g in nflread(y-2001).items():
        a=[x[2] for x in g if x[0]<=16]; z=[x[2] for x in g if x[0]>=17 and not(x[0]==17 and x[5] in EXCL.get(y,()))]
        if len(a)>=8 and np.mean(a)>=5 and pid in B: R.append(dict(f='미식축구1월',id=pid,name=g[0][3],b=B[pid],y=y,m=1,k=round(float(np.mean(a)),2),x=[1,age(B[pid],y),np.mean(a)/10,(np.mean(a[-4:])-np.mean(a))/5]+pos(g[0][4]),good=1,o=(int(np.mean(z)>round(float(np.mean(a)),2)) if z else None) if known else None))
    return R
def nfl_fall(y,known):   # 지난 시즌 평균(리그 쪽으로 당김)보다 그달 평균이 높은가. 9~12월
    B=nflb(); R=[]; prev=nflread(y-2001); cur=nflread(y-2000) if known else {}
    for pid,g in prev.items():
        a=[x[2] for x in g if x[0]<=16]
        if len(a)>=8 and np.mean(a)>=5 and pid in B:
            k=round((sum(a)+8*4)/(len(a)+4),2)
            for m in(9,10,11,12):
                z=[x[2] for x in cur.get(pid,[]) if int(x[1][5:7])==m]
                R.append(dict(f='미식축구가을',id=pid,name=g[0][3],b=B[pid],y=y,m=m,k=k,x=[1,age(B[pid],y),k/10,float(m==12)]+pos(g[0][4]),good=1,o=int(np.mean(z)>k) if len(z)>=2 else None))
    return R
def fit(X,Y,l2=1e-3,it=40):
    X=np.array(X,float);Y=np.array(Y,float);w=np.zeros(X.shape[1])
    for _ in range(it):
        p=1/(1+np.exp(-X@w)); H=(X*(p*(1-p))[:,None]).T@X+l2*np.eye(len(w)); w+=np.linalg.solve(H,X.T@(Y-p)-l2*w)
    return w
