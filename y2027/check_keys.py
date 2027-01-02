#!/usr/bin/env python3
"""채점 앞에 돌리는 검사. check_keys.py 첫잠금[,첫잠금] 둘째표[,둘째표]
Run before scoring: every question needs its own row in both locked tables.
grade2.py는 사람이 통째로 빠지면 멈추지만, 사람의 달 하나만 빠지면 그 칸을 0(중립)으로 읽는다. 그래서 (마당, 사람, 달)을 먼저 모두 맞댄다."""
import sys,csv
def keys(p):
    k=[(r['d'],r['id'],int(r['m'])) for r in csv.DictReader(open(p,encoding='utf-8'))]
    if len(k)!=len(set(k)): sys.exit(f'STOP: the same row appears twice / 같은 줄이 두 번 있음: {p}')
    return set(k)
def check(first,second):
    a,b=keys(first+'/s.csv'),keys(second)
    if a!=b: sys.exit(f'STOP: {len(a^b)} rows are in only one of the two tables / 한쪽에만 있는 줄: {second}')
    q={(r['d'],r['id'],int(r['m'])) for r in csv.DictReader(open(first+'/q.csv',encoding='utf-8'))}
    if q-a: sys.exit(f'STOP: {len(q-a)} questions have no row / 점이 없는 물음: {first}')
if __name__=='__main__':
    if len(sys.argv)!=3: sys.exit(__doc__)
    A,B=sys.argv[1].split(','),sys.argv[2].split(',')
    if len(A)!=len(B): sys.exit(__doc__)
    for d,e in zip(A,B): check(d,e)
    print('OK: every question has its row in both tables / 모든 물음의 줄이 두 표에 있음')
