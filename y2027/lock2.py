#!/usr/bin/env python3
"""둘째 잠금. lock2.py 첫잠금폴더 나올파일 해 : 첫 잠금의 사람과 묶음을 그대로 읽어 새 네 점의 표만 만든다. 물음(q.csv)은 첫 잠금 것을 그대로 쓴다."""
import csv,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import methods2 as M
d,out,y=sys.argv[1],sys.argv[2],int(sys.argv[3]); who={(r['d'],r['id']):r['b'] for r in csv.DictReader(open(f'{d}/who.csv',encoding='utf-8'))}
os.makedirs(os.path.dirname(out) or '.',exist_ok=True); n=0
C={r['id']:r['나라'] for r in csv.DictReader(open('data/birthplace.csv'))}; land=lambda d,i:C.get(i,'US' if d=='nfl' else ''); G=set()
with open(out,'w',newline='',encoding='utf-8') as h:
    w=csv.writer(h); w.writerow(['d','id','묶음','m']+M.NAMES)
    for r in csv.DictReader(open(f'{d}/s.csv',encoding='utf-8')):
        w.writerow([r['d'],r['id'],r['묶음'],r['m']]+M.signs(who[r['d'],r['id']],land(r['d'],r['id']),y,int(r['m']))); n+=1; G.add((r['d'],r['id']))
ans=0
with open(out.replace('_s2','_moon'),'w',newline='',encoding='utf-8') as h:
    w=csv.writer(h); w.writerow(['d','id','나라','달별자리'])   # 빈칸 = 기권. 0점(중립)과 가르기 위한 표
    for d,i in sorted(G): x=M.moonsign(who[d,i],land(d,i)); ans+=x is not None; w.writerow([d,i,land(d,i),'' if x is None else x])
print(out,n,'줄, 사람',len(G),'답한 사람',ans)
