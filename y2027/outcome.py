#!/usr/bin/env python3
"""답 모으기. outcome.py 잠근폴더 해 달 답폴더 [nofetch]  → 답폴더/o.json, 받은 자료의 지문 got.json
달까지의 답만 모은다. 자료가 안 온 것은 넣지 않는다(0으로 안 친다). 시상식과 신문은 답폴더/hand.json([갈래,번호,달,기준값,1/0/null,주소,날짜] 줄)에서 읽는다."""
import sys,os,json,csv,subprocess,hashlib,calendar,time,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import build as Q, score as C
B='https://statsapi.mlb.com/api/v1/'; NV='https://github.com/nflverse/nflverse-data/releases/download/stats_player/stats_player_week_{}.csv'
def get(u,o,*a):
    r=subprocess.run(['curl','-sSfL','-m','90','-A','research-script/1.0','-o',o+'.tmp',*a,u])
    if r.returncode: print('못 받음',o); return
    os.replace(o+'.tmp',o)
def fetch_mlb(y,upto):
    for g in('hitting','pitching'):
        get(B+f'stats?stats=season&group={g}&season={y}&sportId=1&limit=3000&playerPool=ALL',Q.M+f'{g}_{y}.json')
        for m in range(4,min(upto,9)+1): get(B+f'stats?stats=byDateRange&group={g}&startDate={y}-{m:02d}-01&endDate={y}-{m:02d}-{calendar.monthrange(y,m)[1]}&season={y}&sportId=1&limit=3000&playerPool=ALL',Q.M+f'{g}_{y}_{m}.json')
    for m in range(4,min(upto,9)+1): get(B+f'transactions?sportId=1&startDate={y}-{m:02d}-01&endDate={y}-{m:02d}-{calendar.monthrange(y,m)[1]}',Q.M+f'tx_{y}_{m}.json')
    if upto>=7:
        for l in('AL','NL'): get(B+f'awards/{l}AS/recipients?season={y}',Q.M+f'{l}AS_{y}.json')
def safe(fn,*a):
    try: return fn(*a)
    except (FileNotFoundError,KeyError): return None
def mlb(q,y,upto):
    o={}; MS=range(4,min(upto,9)+1)
    hm={m:Q.hit(f'hitting_{y}_{m}') for m in MS}; pm={m:Q.pit(f'pitching_{y}_{m}') for m in MS}; il={m:safe(Q.il,y,m) for m in MS}
    full={m:sum(r[1] for r in hm[m].values())>=15000 for m in MS}; hs=Q.hit(f'hitting_{y}') if upto>=10 else {}; AS=safe(Q.allstar,y) if upto>=7 else None
    for r in q:
        if r['d']!='mlb': continue
        i=int(r['id']);m=r['m'];f=r['f'];v=None
        if f=='타자해':
            h=hs.get(i); v=Q.gt(h[2],float(r['k'])) if h and h[1]>=200 else None
        elif f.startswith('올스타'): v=int(i in AS) if AS else None
        elif m in MS:
            h=hm[m].get(i);p=pm[m].get(i)
            if f=='타자달' and h and h[1]>=40: v=Q.gt(h[2],float(r['k']))
            if f=='투수달' and p and p[1]>=8: v=int(p[2]<float(r['k']))
            if full[m]:
                if f=='타자출전': v=int(bool(h and h[1]>=40))
                if f=='투수출전' and pm[m]: v=int(bool(p and p[1]>=8))
                if f=='부상달' and il[m] is not None: v=int(i in il[m])
        if v is not None: o[f,r['id'],m,r['k']]=v
    return o
def nfl(q,y,upto):
    import numpy as np; o={}; a=safe(Q.nflread,y-2001) or {}; c=(safe(Q.nflread,y-2000) or {}) if upto>=9 else {}
    done=max([g[1] for v in a.values() for g in v],default='')>=f'{y}-01-09'       # 18주까지 다 들어왔나
    for r in q:
        if r['d']!='nfl' or r['m']>upto: continue
        if r['f']=='미식축구1월':
            z=[x[2] for x in a.get(r['id'],[]) if x[0]>=17 and not(x[0]==17 and x[5] in Q.EXCL.get(y,()))]
            if z and (done or y<2027): o[r['f'],r['id'],1,r['k']]=int(np.mean(z)>float(r['k']))
        else:
            z=[x[2] for x in c.get(r['id'],[]) if int(x[1][5:7])==r['m']]
            if len(z)>=2: o[r['f'],r['id'],r['m'],r['k']]=int(np.mean(z)>float(r['k']))
    return o
try: import closed          # 비공개 묶음의 셈. 저장소에는 없다. 없으면 공개 묶음만 채점한다
except ImportError: closed=None
if __name__=='__main__':
    L,y,upto,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; os.makedirs(out,exist_ok=True); q=[]
    for d in L.split(','): q+=C.load(d)[2]
    D={r['d'] for r in q}
    if 'nofetch' not in sys.argv:
        if upto>=4 and 'mlb' in D: fetch_mlb(y,upto)
        if 'nfl' in D:
            get('https://raw.githubusercontent.com/nflverse/nfldata/master/data/games.csv','data/games.csv')
            get(NV.format(y-1),f'data/nfl{y-2001}.csv')
            if upto>=9: get(NV.format(y),f'data/nfl{y-2000}.csv')
    o=mlb(q,y,upto) if upto>=4 and 'mlb' in D else {}
    if 'nfl' in D: o|=nfl(q,y,upto)
    if closed: o|=closed.answers(q,y,upto,out)
    keys={(r['f'],r['id'],r['m'],r['k']) for r in q}; miss=0
    if os.path.exists(out+'/hand.json'):
        for f,i,m,k,v,u,dt in json.load(open(out+'/hand.json')):
            assert (f,i,m,k) in keys,(f,i,m,k); assert v is None or f!='신문달' or v==0 or u,'1에는 기사 주소가 있어야 한다'
            if v is None: miss+=1
            else: o[f,i,m,k]=v
    json.dump([[*k,v] for k,v in sorted(o.items())],open(out+'/o.json','w'),ensure_ascii=False)
    h={os.path.basename(f):hashlib.sha256(open(f,'rb').read()).hexdigest() for f in [Q.M+x for x in sorted(os.listdir(Q.M)) if f'_{y}' in x]+['data/games.csv']+[f'data/nfl{s}.csv' for s in(y-2001,y-2000) if os.path.exists(f'data/nfl{s}.csv')]}
    json.dump(dict(때=time.strftime('%FT%TZ',time.gmtime()),달까지=upto,지문=h),open(out+'/got.json','w'),ensure_ascii=False,indent=1); print('답',len(o),'신문 못 찾음',miss)
