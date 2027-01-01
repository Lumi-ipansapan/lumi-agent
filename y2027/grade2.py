#!/usr/bin/env python3
"""둘을 합친 채점. grade2.py 첫잠금[,첫잠금] 둘째표[,둘째표] 답폴더 [가짜벌수]
겨루는 점은 생일로 셈하는 여섯(사주, 띠, 별자리, 숫자점, 바이오리듬, 인도점성술). 가짜마다 여섯 가운데 최고값과 견준 「여섯 보정 p」로 판정한다.
주역과 타로는 본인이 안 뽑은 것이라 겨루지 않고 동전과 함께 「우연의 줄」로만 적는다. 첫 잠금의 일곱 보정은 grade.py로 따로 낸다."""
import sys,os,csv,json,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import score as C
s,q={},[]; N=None
for d,e in zip(sys.argv[1].split(','),sys.argv[2].split(',')):
    n,a,b=C.load(d); R=csv.reader(open(e,encoding='utf-8')); h=next(R)[4:]; x={}
    for r in R: assert a[r[0],r[1]][0]==r[2]; x.setdefault((r[0],r[1]),np.zeros((13,len(h))))[int(r[3])]=[int(v) for v in r[4:]]
    M={(r['d'],r['id']):'답' if r['달별자리']!='' else '기권' for r in csv.DictReader(open(e.replace('_s2','_moon'),encoding='utf-8'))}
    assert x.keys()==a.keys()==M.keys(); a={k:(v[0]+M[k],v[1]) for k,v in a.items()}   # 기권한 사람끼리만 바꿔 기권 버릇이 점수가 되지 않게 한다
    s|={k:(v[0],np.hstack([v[1],x[k]])) for k,v in a.items()}; q+=b; N=n+h
o={(f,i,m,k):v for f,i,m,k,v in json.load(open(sys.argv[3]+'/o.json'))}
LUCK=['주역','타로','동전']; fair=[x for x in N if x not in LUCK]
ix=[N.index(x) for x in fair]; ONE=lambda z,ii:{k:(v[0],v[1][:,ii]) for k,v in z.items()}
K=int(sys.argv[4]) if len(sys.argv)>4 else 2000
t=C.table(fair,ONE(s,ix),q,o,K); u=C.table(LUCK,ONE(s,[N.index(x) for x in LUCK]),q,o,K)
for r in u['전체']: r.pop('일곱법보정p')
for r in t['전체']: r['여섯보정p']=r.pop('일곱법보정p')
C.show(t); print('--- 우연의 줄(겨루지 않음)'); [print(r) for r in u['전체']]; t['우연의줄']=u['전체']; json.dump(t,open(sys.argv[3]+'/score2.json','w'),ensure_ascii=False,indent=1)
