#!/usr/bin/env python3
"""채점하기. grade.py 잠근폴더[,폴더] 답폴더 [가짜벌수]"""
import sys,os,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import score as C
s,q={},[]
for d in sys.argv[1].split(','): n,a,b=C.load(d); s|=a; q+=b
o={(f,i,m,k):v for f,i,m,k,v in json.load(open(sys.argv[2]+'/o.json'))}
t=C.table(n,s,q,o,int(sys.argv[3]) if len(sys.argv)>3 else 2000); C.show(t); json.dump(t,open(sys.argv[2]+'/score.json','w'),ensure_ascii=False,indent=1)
