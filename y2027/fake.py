#!/usr/bin/env python3
"""남의 생일 짝. fake.py 첫잠금폴더 둘째잠금의_moon표 나올파일 : 사람마다 「이 사람의 점 대신 누구의 점을 넣나」를 한 벌 못 박는다.
규칙: 같은 마당, 같은 묶음, 인도 점성술이 답한(또는 기권한) 사람끼리 사람들을 sha256('lumi-2027-v1|fake|마당|번호') 차례로 줄 세우고 저마다 바로 다음 사람의 점을 받는다(마지막은 첫 사람 것).
아무 프로그램으로나 다시 만들 수 있고 아무도 제 점을 받지 않는다(혼자인 묶음만 빼고). 눈으로 보는 견줌용이며, 판정은 grade.py와 grade2.py의 10,000벌로 한다."""
import csv,sys,hashlib,collections
g=collections.defaultdict(list); M={(r['d'],r['id']):r['달별자리']!='' for r in csv.DictReader(open(sys.argv[2],encoding='utf-8'))}
for r in csv.DictReader(open(sys.argv[1]+'/s.csv',encoding='utf-8')):
    if r['m']=='0': g[r['d'],r['묶음']+str(M[r['d'],r['id']])].append(r['id'])
n=one=0
with open(sys.argv[3],'w',newline='',encoding='utf-8') as h:
    w=csv.writer(h); w.writerow(['d','id','남의번호'])
    for (d,_),v in sorted(g.items()):
        v.sort(key=lambda i:hashlib.sha256(f'lumi-2027-v1|fake|{d}|{i}'.encode()).hexdigest())
        for a,b in zip(v,v[1:]+v[:1]): w.writerow([d,a,b]); n+=1; one+=a==b
print(sys.argv[3],n,'명, 혼자인 사람',one)
