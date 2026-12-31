#!/usr/bin/env python3
"""채점. 잠근 두 표만 읽는다: 물음(q.csv)과 사람별 점 표(s.csv). 점을 다시 치지 않는다.
가짜 = 같은 마당, 같은 묶음(태어난 때와 자리) 안에서 사람의 점 한 벌(13칸 x 법)을 통째로 바꿔치기. 한 사람은 모든 갈래에서 같은 가짜를 쓴다."""
import csv,collections,json,sys
import numpy as np
TILT=.25
sig=lambda x:1/(1+np.exp(-x))
def load(d):
    s={}; h=None
    for r in csv.reader(open(f'{d}/s.csv',encoding='utf-8')):
        if h is None: h=r; continue
        s.setdefault((r[0],r[1]),(r[2],np.zeros((13,len(h)-4))))[1][int(r[3])]=[int(x) for x in r[4:]]
    q=list(csv.DictReader(open(f'{d}/q.csv',encoding='utf-8')))
    for r in q: r['m']=int(r['m']);r['p']=float(r['p']);r['p0']=float(r['p0']);r['good']=int(r['good'])
    return h[4:],s,q
def table(names,s,q,o,shuf=2000,seed=2027):
    """o: {(갈래,사람,달,기준값 글자): 1/0}. 없는 것은 「모름」이라 셈에서 빠진다"""
    rng=np.random.default_rng(seed); J=len(names); F=[]; rep={}
    for r in q: rep.setdefault(r['f'],[0,0])[0]+=1
    R=[(r,o[r['f'],r['id'],r['m'],r['k']]) for r in q if o.get((r['f'],r['id'],r['m'],r['k'])) is not None]
    for r,_ in R: rep[r['f']][1]+=1
    dom=collections.defaultdict(lambda:collections.defaultdict(list))
    for r in R: dom[r[0]['d']][r[0]['f']].append(r)
    Z,N,out=[],[],[]
    for d in sorted(dom):
        ppl=sorted({r['id'] for f in dom[d].values() for r,_ in f}); ix={a:i for i,a in enumerate(ppl)}
        S=np.array([s[d,i][1] for i in ppl],np.int8); g=collections.defaultdict(list)
        for i,a in enumerate(ppl): g[s[d,a][0]].append(i)
        g=[np.array(v) for v in g.values()]; fam=sorted(dom[d]); A={}
        for f in fam:
            x=dom[d][f]; pi=np.array([ix[r['id']] for r,_ in x]); m=np.array([r['m'] for r,_ in x]); sg=np.array([1. if r['good'] else -1. for r,_ in x])
            y=np.array([b for _,b in x],float); p=np.array([r['p'] for r,_ in x]); p0=np.array([r['p0'] for r,_ in x])
            E=np.zeros((len(ppl),13)); np.add.at(E,(pi,m),(y-p)*sg); A[f]=(pi,m,sg,y,p,p0,E)
        nul={f:np.zeros((shuf,J)) for f in fam}
        for k in range(shuf):
            t=np.arange(len(ppl))
            for v in g: t[v]=rng.permutation(v)
            W=S[t]
            for f in fam: nul[f][k]=np.einsum('ijk,ij->k',W,A[f][6])
        for f in fam:
            pi,m,sg,y,p,p0,E=A[f]; v=S[pi,m].astype(float); T=np.einsum('ijk,ij->k',S,E); n=nul[f]; mu,sd=n.mean(0),n.std(0)
            ok=sd>1e-9; z=np.where(ok,(T-mu)/np.where(ok,sd,1),np.nan); Z.append(z); N.append(np.where(ok,(n-mu)/np.where(ok,sd,1),np.nan))
            br=lambda a:float(((a-y)**2).mean()); L=np.log(p/(1-p))
            for j,nm in enumerate(names):
                c=v[:,j]!=0; out.append(dict(갈래=f,법=nm,채점=len(y),말한것=int(c.sum()),맞힘=round(float(((y==1)==(v[:,j]*sg>0))[c].mean()),4) if c.any() else None,z=None if np.isnan(z[j]) else round(float(z[j]),2),단순오차=round(br(p0),5),보통오차=round(br(p),5),법오차=round(br(sig(L+TILT*v[:,j]*sg)),5)))
    tot=[]
    if Z:
        Z=np.array(Z);N=np.array(N); c=np.sqrt((~np.isnan(Z)).sum(0)); a=np.nansum(Z,0)/np.maximum(c,1); n=np.nansum(N,0)/np.maximum(c,1)
        rk=[j for j,x in enumerate(names) if x!='동전']; mx=n[:,rk].max(1)
        for j,nm in enumerate(names): tot.append(dict(법=nm,갈래수=int(c[j]**2+.5),전체z=round(float(a[j]),2),p=round(float(((n[:,j]>=a[j]).sum()+1)/(shuf+1)),4),일곱법보정p=round(float(((mx>=a[j]).sum()+1)/(shuf+1)),4) if j in rk else None))
    return dict(갈래=out,전체=tot,채점률={f:f'{b}/{a}' for f,(a,b) in rep.items()})
def show(t):
    for r in t['갈래']: print(*r.values())
    print('--- 전체'); 
    for r in t['전체']: print(r)
    print(t['채점률'])
