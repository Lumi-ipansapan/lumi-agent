#!/usr/bin/env python3
"""Pick the 60 answers that someone outside will check by hand.
바깥 사람이 손으로 맞대 볼 답 60개를 뽑는다.

  python3 y2027/draw60.py round 2027 1                          which public random number to use / 쓸 공공 난수의 회차
  python3 y2027/draw60.py draw o.json 2027 1 RANDOMNESS SIGNATURE

Lock the answer file first and publish its fingerprint by 17:00 Korea time. Then use the public random number (drand quicknet)
that comes out at 18:00 that day. Nobody can see the 60 before the file is locked, and nobody can pick them.
답 파일을 먼저 잠그고 그 지문을 17시(한국 시각)까지 올린다. 그다음 그날 18시에 나오는 공공 난수(drand quicknet)를 섞어 뽑는다.
잠그기 전에는 아무도 60개를 미리 못 보고, 아무도 고를 수 없다. 답 파일에는 이름표의 번호가 있어 공개하지 않는다."""
import datetime as dt,hashlib,json,sys
GENESIS,PERIOD=1692803367,3      # drand quicknet 52db9ba70e0cc0f6eaf7803dd07447a1f5477735fd3f661792ba94600c84e971
H=lambda b:hashlib.sha256(b).digest()
def round_for(year,month):
    y,m=(year,month+1) if month<12 else (year+1,1)
    return int(dt.datetime(y,m,3,9,tzinfo=dt.timezone.utc).timestamp()-GENESIS)//PERIOD+1
def draw(raw,year,month,rnd,n=60):
    rows=json.loads(raw); keys=[tuple(r[:4]) for r in rows]
    if len(set(keys))!=len(keys): raise SystemExit('STOP: the same question is answered twice / 같은 물음에 답이 둘')
    if any(type(r[2]) is not int or type(r[4]) is not int or r[4] not in(0,1) for r in rows): raise SystemExit('STOP: month must be a number and the answer 0 or 1 / 달은 숫자, 답은 0이나 1')
    S=H(f'L262/v1|{year}-{month:02d}|'.encode()+H(raw)+rnd)
    K=[json.dumps(r[:4],ensure_ascii=False,separators=(',',':')).encode() for r in rows if r[2]==month]
    return [json.loads(k) for k in sorted(K,key=lambda k:(H(S+k),k))[:n]]
if __name__=='__main__':
    a=sys.argv[1:]
    if a[:1]==['round'] and len(a)==3: r=round_for(int(a[1]),int(a[2])); print(r,f'https://api.drand.sh/52db9ba70e0cc0f6eaf7803dd07447a1f5477735fd3f661792ba94600c84e971/public/{r}')
    elif a[:1]==['draw'] and len(a)==6:
        raw=open(a[1],'rb').read(); rnd,sig=bytes.fromhex(a[4]),bytes.fromhex(a[5])
        if H(sig)!=rnd: sys.exit('STOP: the random number does not belong to this signature / 난수와 서명이 안 맞음')
        print('answer file',hashlib.sha256(raw).hexdigest())
        for i,k in enumerate(draw(raw,int(a[2]),int(a[3]),rnd),1): print(i,*k,sep='\t')     # the answer itself is not shown / 답은 안 보인다
    else: sys.exit(__doc__)
