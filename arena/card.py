#!/usr/bin/env python3
"""보내기 좋은 그림 한 장. card.py 성적.json 그림.png
성적.json: {"title_ko","title_en","sub_ko","sub_en","foot_ko","foot_en","rows":[[한글,영어,맞힌 비율,"점|견줌",채점 수]]}. Pillow와 나눔 글꼴이 있어야 한다."""
import json,sys
from PIL import Image,ImageDraw,ImageFont
F='/usr/share/fonts/truetype/nanum/NanumSquareRound{}.ttf'
f=lambda s,b=1:ImageFont.truetype(F.format('B' if b else 'R'),s)
INK,SUB,GRID,BG,BLUE,GRAY='#0b0b0b','#52514e','#e1e0d9','#fcfcfb','#2a78d6','#898781'
def draw(d,out):
    im=Image.new('RGB',(1080,1350),BG); g=ImageDraw.Draw(im); X0,X1=330,900
    def fit(x,y,t,s,c,b=1,w=960):
        while g.textlength(t,f(s,b))>w: s-=1
        g.text((x,y),t,INK if c==INK else c,f(s,b))
    fit(60,60,d['title_ko'],58,INK); fit(60,136,d['title_en'],32,SUB,0); fit(60,196,d['sub_ko'],30,INK,0); fit(60,238,d['sub_en'],25,SUB,0)
    R=sorted(d['rows'],key=lambda r:-r[2]); top=350; h=88; x=lambda v:X0+(X1-X0)*v/.75
    b=top+h*len(R); mid=x(.5)
    for k,e,v,kind,n in R:
        c=BLUE if kind=='점' else GRAY; y=top+h*R.index([k,e,v,kind,n])
        g.text((60,y+10),k,INK,f(32)); g.text((60,y+48),e,SUB,f(21,0))
        g.rounded_rectangle((X0,y+20,x(v),y+58),4,c); g.rectangle((X0,y+20,X0+6,y+58),c); g.text((x(v)+14,y+22),f'{v*100:.1f}%',INK,f(30))
    for y in range(top-8,b+4,14): g.line((mid,y,mid,y+7),INK,2)
    g.text((mid,top-44),'50% 반반 even',SUB,f(22,0),anchor='ma')
    g.rounded_rectangle((60,b+24,84,b+48),4,BLUE); g.text((94,b+22),'점 fortune-telling',SUB,f(24,0)); g.rounded_rectangle((360,b+24,384,b+48),4,GRAY); g.text((394,b+22),'견줄 상대 baselines',SUB,f(24,0))
    fit(60,b+80,d['foot_ko'],28,INK); fit(60,b+120,d['foot_en'],23,SUB,0)
    im.save(out)
if __name__=='__main__': draw(json.load(open(sys.argv[1],encoding='utf-8')),sys.argv[2])
