#!/usr/bin/env python3
"""둘째 묶음: 인도점성술(고차라) 하나. 2027-01-01에 못 박음. 넣는 것은 생일(양력), 태어난 나라, 해, 달뿐.
+1 좋은 달 / 0 모름 / -1 나쁜 달. 달 0은 한 해 전체(7월 15일 기준), 나머지는 그달 15일 기준.
태어난 날 달의 별자리(라히리)에서 세어 목성이 2,5,7,9,11번째면 +1, 토성이 12,1,2번째면 -1, 3,6,11번째면 +1.
달마다는 여기에 해가 3,6,10,11번째면 +0.5, 아니면 -0.5를 더한다. 더한 값의 부호가 답이다.
태어난 시각을 모르므로, 태어난 나라의 모든 시간대에서 그날 0시부터 24시까지 달이 한 별자리에 있을 때만 답한다. 아니면 기권(0). 나라를 모르면 온 세계 시간대로 본다.
미식축구 선수는 나라 자료가 없어 미국으로 본다."""
import os,sys,json,math,functools,datetime as D
from zoneinfo import ZoneInfo
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import methods as Z
NAMES=['인도점성술']
SKY=json.load(open(os.path.join(Z.HERE,'sky2.json')))   # 달마다 15일 12시(세계시) 해, 목성, 토성의 라히리 별자리 번호
MOON=[(6.288774,0,0,1,0),(1.274027,2,0,-1,0),(.658314,2,0,0,0),(.213618,0,0,2,0),(-.185116,0,1,0,0),(-.114332,0,0,0,2),(.058793,2,0,-2,0),(.057066,2,-1,-1,0),(.053322,2,0,1,0),(.045758,2,-1,0,0),(-.040923,0,1,-1,0),(-.03472,1,0,0,0),(-.030383,0,1,1,0),(.015327,2,0,0,-2)]
def moon(jd):                                                                     # 라히리 황경
    T=(jd-2451545+69/86400)/36525; r=math.radians
    L=218.3164477+481267.88123421*T; d=297.8501921+445267.1114034*T; s=357.5291092+35999.0502909*T; p=134.9633964+477198.8675055*T; f=93.272095+483202.0175233*T
    return (L+sum(a*math.sin(r(i*d+j*s+k*p+l*f)) for a,i,j,k,l in MOON)-23.85709-(5028.796195*T+1.1054348*T*T)/3600)%360
ZONES={}
for l in open('/usr/share/zoneinfo/zone.tab'):
    if l[0]!='#': c,_,z=l.split()[:3]; ZONES.setdefault(c,[]).append(ZoneInfo(z))
@functools.lru_cache(None)
def moonsign(b,c):
    """c = 태어난 나라 두 글자(여럿이면 빈칸으로 나눔). 그 나라의 모든 시간대에서 그날 0시~24시 내내 같은 별자리일 때만 답한다. 모르면 온 세계"""
    d=D.datetime.fromisoformat(b); zs=[z for k in c.split() for z in ZONES.get(k,[])]
    if zs: u=lambda t,f:f(t.replace(tzinfo=z).astimezone(D.timezone.utc) for z in zs)
    else: u=lambda t,f:(t+D.timedelta(hours=-14 if f is min else 12)).replace(tzinfo=D.timezone.utc)
    jd=lambda t:t.timestamp()/86400+2440587.5
    x,y=moon(jd(u(d,min))),moon(jd(u(d+D.timedelta(1),max)))
    return int(x//30) if int(x//30)==int(y//30) and (y-x)%360<35 else None
def jyotish(b,c,y,m):
    s=moonsign(b,c)
    if s is None: return 0
    k=SKY[f'{y}-{m or 7:02d}']; h=lambda n:(k[n]-s)%12+1; v=h('Jupiter') in(2,5,7,9,11); t=h('Saturn'); v+=(t in(3,6,11))-(t in(12,1,2))
    return Z.sgn(v+((.5 if h('Sun') in(3,6,10,11) else -.5) if m else 0))
def signs(b,c,y,m): return [jyotish(b,c,y,m)]
