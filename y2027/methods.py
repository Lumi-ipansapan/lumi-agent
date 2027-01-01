#!/usr/bin/env python3
"""점치는 법 일곱 가지를 못 박은 규칙. 넣는 것은 생일(양력), 사람 번호, 해, 달뿐. 이름과 성적은 안 본다.
돌려주는 값: +1(좋은 달) / 0(모름) / -1(나쁜 달). 달=0이면 한 해 전체.
사주는 이미 11월에 잠근 「억부」 규칙(용신 +, 희신 절반 +, 기신 -)을 그대로 쓰고, 달에는 월운 + 0.5 x 세운으로 넓혔다.
달의 기준은 그달 15일이다. 그래서 1월은 아직 병오년(2026)이고, 2월부터 정미년(입춘 2월 4일)이다."""
import datetime as D, functools, hashlib, json, math, os
import sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import manse
HERE=os.path.dirname(os.path.abspath(__file__))
SKY=json.load(open(os.path.join(HERE,'sky.json')))
NAMES=['사주','띠','별자리','타로','숫자점','주역','바이오리듬']
SEED='lumi-2027-v1'
sgn=lambda x:(x>1e-9)-(x<-1e-9)
S,B=manse.STEM_H,manse.BR_H
BONGI=dict(zip(B,'癸己甲乙戊丙丁己庚辛戊壬'))
CLS=['비겁','식상','재성','관성','인성']
def god(a,b): return CLS[(S.index(b)//2-S.index(a)//2)%5]
HEE_GI={'비겁':('인성','관성'),'식상':('재성','인성'),'재성':('식상','비겁'),'관성':('재성','식상'),'인성':('비겁','재성')}
@functools.lru_cache(None)
def pillars(iso):
    p=manse.saju(iso,None,'남')['pillars']; return p['년'],p['월'],p['일']
@functools.lru_cache(None)
def yong(iso):
    y,m,d=pillars(iso); ds=d[0]; pt=dict.fromkeys(CLS,0)
    for g,w in((y[0],10),(m[0],10),(BONGI[y[1]],10),(BONGI[m[1]],30),(BONGI[d[1]],15)): pt[god(ds,g)]+=w
    mc=god(ds,BONGI[m[1]]); r=(pt['비겁']+pt['인성'])/75
    if r>=.55 or(.45<r<.55 and mc in('비겁','인성')): yy='관성' if pt['비겁']>=pt['인성'] else '재성'
    else:
        opp=max(('재성','관성','식상'),key=lambda k:(pt[k],k=='재성')); yy='비겁' if opp=='재성' else '인성'
    return ds,(yy,)+HEE_GI[yy]
def gl(iso,gz):
    ds,(y,h,g)=yong(iso); s=0
    for c,w in((gz[0],2),(BONGI[gz[1]],1)):
        k=god(ds,c); s+=w*(1 if k==y else .5 if k==h else -1 if k==g else 0)
    return s
def when(y,m): return pillars(f'{y}-{m or 7:02d}-15')
def saju(b,pid,y,m):
    p=when(y,m); return sgn(gl(b,p[1])+.5*gl(b,p[0]) if m else gl(b,p[0]))
def rel(a,b):
    a,b=B.index(a),B.index(b)
    if (a-b)%12==6: return -1
    if a!=b and (a-b)%4==0: return 1
    if (a+b)%12==1: return 1                       # 육합
    if (a+b)%12==7: return -1                      # 해
    return 0
def tti(b,pid,y,m):
    p=when(y,m); a=pillars(b)[0][1]
    return sgn(rel(a,p[1][1])+.5*rel(a,p[0][1]) if m else rel(a,p[0][1]))
@functools.lru_cache(None)
def sunsign(b):
    d=D.date.fromisoformat(b); n=(d-D.date(2000,1,1)).days   # 정오의 태양 자리(저정밀, 0.01도)
    g=math.radians(357.529+.98560028*n); q=280.459+.98564736*n
    return int((q+1.915*math.sin(g)+.02*math.sin(2*g))%360//30)
def star(b,pid,y,m):
    k=SKY[f'{y}-{m or 7:02d}']; s0=sunsign(b); s=0
    asp=lambda n:(k[n]-s0)%12
    if asp('Jupiter') in(0,2,4,8,10): s+=1
    if asp('Saturn') in(0,3,6,9): s-=1
    if m:
        if asp('Mars') in(3,6,9): s-=.5
        if asp('Venus') in(0,2,4,8,10): s+=.5
    return sgn(s)
def dice(kind,pid,y,m): return int(hashlib.sha256(f'{SEED}|{kind}|{pid}|{y}-{m:02d}'.encode()).hexdigest(),16)
# 메이저 0~21, 지팡이 22~35, 컵 36~49, 칼 50~63, 동전 64~77 (에이스~10, 시종, 기사, 여왕, 왕). 바로 선 뜻이고 뒤집히면 부호가 바뀐다
TAROT=[0,1,0,1,1,0,1,1,1,0,1,0,-1,-1,1,-1,-1,1,-1,1,1,1]+[1,1,1,1,-1,1,1,1,-1,-1,1,1,1,1]+[1,1,1,-1,-1,1,-1,-1,1,1,1,1,1,1]+[1,0,-1,-1,-1,0,-1,-1,-1,-1,0,0,0,1]+[1,0,1,0,-1,1,0,1,1,1,1,1,1,1]
def tarot_card(pid,y,m):
    x=dice('tarot',pid,y,m); return x%78,(x//78)%2
def tarot(b,pid,y,m):
    c,r=tarot_card(pid,y,m); return TAROT[c]*(-1 if r else 1)
def red(n):
    while n>9:n=sum(map(int,str(n)))
    return n
NUM={1:1,2:0,3:1,4:-1,5:0,6:0,7:-1,8:1,9:-1}
def number(b,pid,y,m):
    _,bm,bd=map(int,b.split('-')); py=red(bm+bd+y); return NUM[red(py+m) if m else py]
GOOD={1,2,8,11,13,14,15,16,19,24,31,32,34,35,37,40,42,45,46,48,50,53,55,58,61}
BAD={3,4,6,7,12,18,21,23,26,29,33,36,38,39,41,43,44,47,49,51,54,56,59,62,64}
def iching(b,pid,y,m):
    n=dice('iching',pid,y,m)%64+1; return 1 if n in GOOD else -1 if n in BAD else 0
def bio(b,pid,y,m):
    if not m: return 0
    n=(D.date(y,m,15)-D.date.fromisoformat(b)).days; return sgn(sum(math.sin(2*math.pi*n/p) for p in(23,28,33)))
FN=dict(zip(NAMES,(saju,tti,star,tarot,number,iching,bio)))
def signs(b,pid,y,m): return [FN[k](b,pid,y,m) for k in NAMES]
if __name__=='__main__':
    import random,collections
    assert len(TAROT)==78 and not GOOD&BAD
    r=random.Random(1); C=[collections.Counter() for _ in NAMES]
    for i in range(1500):
        b=(D.date(1940,1,1)+D.timedelta(r.randrange(25000))).isoformat()
        for c,s in zip(C,signs(b,str(i),2027,r.randrange(1,13))): c[s]+=1
    for n,c in zip(NAMES,C): print(n,dict(c))
    print(pillars('2027-01-15'),pillars('2027-02-15'),pillars('2027-07-15'))
