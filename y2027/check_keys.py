#!/usr/bin/env python3
"""채점 앞에 돌리는 검사. check_keys.py 첫잠금[,첫잠금] 둘째표[,둘째표]
Run before scoring: every question needs its own row in both locked tables.
grade2.py는 사람이 통째로 빠지면 멈추지만, 사람의 달 하나만 빠지면 그 칸을 0(중립)으로 읽는다. 그래서 (마당, 사람, 달)을 먼저 모두 맞댄다.
표가 잠근 그대로인지는 이 검사가 아니라 지문(LOCK.md)으로 먼저 본다. Compare the fingerprints first; this does not replace them."""
import sys,csv
def read(p): return list(csv.DictReader(open(p,encoding='utf-8')))
def rows(p):
    k={}
    for r in read(p):
        m=int(r['m']); x=(r['d'],r['id'],m)
        if not 0<=m<=12: sys.exit(f'STOP: month {m} / 없는 달: {p}')
        if x in k: sys.exit(f'STOP: the same row appears twice / 같은 줄이 두 번 있음: {p}')
        k[x]=r['묶음']
    return k
def check(pairs):
    seen,asked,n=set(),set(),{}
    for first,second in pairs:
        a,b=rows(first+'/s.csv'),rows(second)
        if a.keys()!=b.keys(): sys.exit(f'STOP: {len(a.keys()^b.keys())} rows are in only one of the two tables / 한쪽에만 있는 줄: {second}')
        if a!=b: sys.exit(f'STOP: the two tables group people differently / 두 표의 묶음이 다름: {second}')
        who={x[:2] for x in a}
        if who&seen: sys.exit(f'STOP: the same person is in two bundles / 같은 사람이 두 묶음에 있음: {first}')
        seen|=who; q=read(first+'/q.csv')
        if not q: sys.exit(f'STOP: no questions / 물음이 없음: {first}')
        for r in q:
            if (r['d'],r['id'],int(r['m'])) not in a: sys.exit(f'STOP: a question has no row / 점이 없는 물음: {first}')
            x=(r['f'],r['id'],int(r['m']),r['k'])
            if x in asked: sys.exit(f'STOP: the same question appears twice / 같은 물음이 두 번 있음: {first}')
            asked.add(x); n[r['f'],int(r['m'])]=n.get((r['f'],int(r['m'])),0)+1
    return n
if __name__=='__main__':
    if len(sys.argv)!=3: sys.exit(__doc__)
    A,B=sys.argv[1].split(','),sys.argv[2].split(',')
    if len(A)!=len(B): sys.exit(__doc__)
    for (f,m),c in sorted(check(list(zip(A,B))).items()): print(f,m,c)
    print('OK: every question has its row in both tables / 모든 물음의 줄이 두 표에 있음')
