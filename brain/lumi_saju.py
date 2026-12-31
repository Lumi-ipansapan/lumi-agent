#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""루미의 사주 셈틀. 태어난 때를 넣으면 네 기둥, 대운, 해마다의 오르막과 내리막, 좋은 달을 셈해 글로 낸다.
이 파일 하나로 돈다. 더 깔 것이 없고, 인터넷에 붙지 않으며, 넣은 생일을 어디에도 적지 않는다.

쓰는 법(명령줄)
  python3 lumi_saju.py 1988-03-14 09:20 남
  python3 lumi_saju.py 1988-01-27 모름 여 음력 부산 2027
쓰는 법(파이썬 안에서)
  import lumi_saju; print(lumi_saju.lumi('1988-03-14 09:20 남'))
칸의 차례는 상관없다: 생일, 시각(모르면 「모름」), 남 또는 여, 음력, 윤달, 난 도시, 보고 싶은 해.

셈하는 기준: 해와 달은 절기로 바뀐다. 시각은 난 곳의 해 높이로 고치고(서울은 약 32분 늦춤), 밤 11시에 날이 바뀐다.
옛 표준시와 서머타임도 넣었다. 1900년부터 2050년까지 받는다.
절기 표는 lunar-javascript(6tail, MIT), 음력 표는 korean-lunar-calendar(Jinil Lee, MIT)로 뽑았다."""
import datetime as dt
import re
import sys

SK, BK = '갑을병정무기경신임계', '자축인묘진사오미신유술해'
EL = ['나무', '불', '흙', '쇠', '물']
SE = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4]
BE = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4]
MAIN = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8]      # 땅 글자의 으뜸 기운
CITY = {'서울': 126.98, '인천': 126.71, '수원': 127.03, '춘천': 127.73, '강릉': 128.88, '대전': 127.38, '청주': 127.49, '전주': 127.15, '광주': 126.85,
        '목포': 126.39, '대구': 128.60, '포항': 129.37, '울산': 129.31, '부산': 129.08, '창원': 128.68, '제주': 126.53}
LIKE = ['곧게 크는 큰 나무', '바람에 굽혀도 안 꺾이는 덩굴', '한낮의 해', '방 안을 밝히는 등불', '움직이지 않는 산', '무엇이든 기르는 밭',
        '벼리지 않은 쇠', '다듬어진 보석', '멀리 가는 큰 강', '스며드는 봄비']
EASY = ['같은 편', '겨루는 사람', '느긋한 재주', '튀는 말과 재주', '오가는 큰돈', '꼬박꼬박 모으는 돈', '몰아치는 책임', '바른 자리와 직함',
        '혼자 파는 공부', '돌봐 주는 어른과 문서']
SEASON = ['한겨울', '늦겨울', '이른 봄', '한봄', '늦봄', '이른 여름', '한여름', '늦여름', '이른 가을', '한가을', '늦가을', '이른 겨울']
TIME = ['한밤', '이른 새벽', '새벽', '이른 아침', '아침', '늦은 아침', '한낮', '이른 오후', '늦은 오후', '저녁', '밤', '늦은 밤']
HAP = [{0, 1}, {2, 11}, {3, 10}, {4, 9}, {5, 8}, {6, 7}]
SAM = [((8, 0, 4), '물'), ((11, 3, 7), '나무'), ((2, 6, 10), '불'), ((5, 9, 1), '쇠')]

# 절기(달이 바뀌는 때) 표: 첫 때와 그 뒤의 사이(초, 36진수 다섯 자리씩)
_J0 = -2211123327
_J = (
  '1ijv01im3a1j4ql1jzbd1ky471lrsv1m7w11m5je1llfg1kpi71jqsb1iyiu1ijrx1im1h1j4rp1jzfs1kya31lrwr1m7vv1m5g81llc91kphp'
  '1jqup1iym81iju81im1p1j4oy1jz9u1ky2a1lrob1m7o81m5bx1llc91kplx1jr2c1iyur1ik0i1im3a1j4lz1jz511kxz51lrpl1m7t51m5he'
  '1llg71kpmz1jr0r1iysk1ijyv1im2h1j4lw1jz5c1kxzj1lrqo1m7v71m5iy1llfj1kpk01jqx01iypy1ijyy1im571j4pn1jz841kxzc1lrlt'
  '1m7o21m5dm1lldd1kpke1jqya1iyr11ik0g1im831j4to1jzby1ky211lrnd1m7ny1m5ci1lld21kplt1jr1d1iytj1ijzc1im301j4n41jz66'
  '1kxy01lrll1m7nq1m5dc1llfg1kpp41jr3z1iyul1ijyt1im0u1j4jx1jz3o1kxxm1lrnv1m7s91m5gi1llem1kpln1jqzy1iys01ijyo1im2u'
  '1j4n41jz7q1ky2d1lrru1m7u11m5g71llc71kpi91jqxv1iysa1ik181im6d1j4ok1jz411kxu11lrho1m7l61m5c61lldq1kpm71jr1u1iyv6'
  '1ik2n1im6c1j4nm1jz2u1kxsy1lrim1m7p31m5hu1llk31kpqs1jr1g1iyqa1ijvv1im0q1j4ls1jz5g1kxy01lrne1m7sp1m5jg1lljh1kppr'
  '1jr181iypr1ijud1ilyk1j4jw1jz4t1kxy01lrkl1m7mg1m5dj1llgd1kpq41jr4q1iyuv1ijz21im1d1j4k81jz3e1kxx11lrmh1m7pg1m5fb'
  '1llhf1kprx1jr8e1iyzg1ik1b1ilza1j4e21jyuz1kxp51lrib1m7q21m5ik1lll01kpub1jr9a1iyzr1ik2i1im0z1j4ez1jyu41kxmk1lrfu'
  '1m7qi1m5ky1llm41kpss1jr5c1iyvu1ik1i1im451j4lg1jz1u1kxt01lrig1m7p31m5ii1llkq1kpsn1jr5y1iyw51ik1o1im561j4me1jz0h'
  '1kxob1lram1m7fa1m5at1lliq1kpw31jrcb1iz211ik4b1im3v1j4ji1jyyr1kxos1lrdo1m7ju1m5ej1lllc1kpxj1jrbm1iyzt1ik101im03'
  '1j4h01jyzs1kxtz1lrl51m7r21m5i21llj61kpsc1jr7m1iyya1ik1o1im1k1j4hl1jyz81kxso1lrhw1m7lx1m5df1llfq1kppl1jr661iyz7'
  '1ik561im6h1j4lp1jz0b1kxre1lrid1m7pa1m5i71llkn1kpt61jr7n1iyye1ik1m1im151j4g91jyvl1kxnf1lrg41m7qh1m5mi1llqg1kpyd'
  '1jr9m1iywd1ijxo1ilxb1j4ds1jyuv1kxnk1lrfs1m7qh1m5ne1llrg1kpz31jr9q1iyvo1ijwf1ilwj1j4eh1jyxp1kxsc1lrk71m7rk1m5mb'
  '1llqw1kq091jrcr1iyzg1ijzc1ilxb1j4bp1jyr01kxjf1lrbh1m7jz1m5gc1llor1kq301jrjf1iz7l1ik5y1ilzp1j49q1jyme1kxea1lr8t'
  '1m7ly1m5l41llsq1kq441jrhp1iz501ik451ilzb1j4as1jyot1kxhm1lrc41m7p61m5o31llt31kq1i1jre31iz2a1ik3x1im1u1j4eq1jys4'
  '1kxhv1lr6r1m7er1m5dr1llnh1kq0g1jrfd1iz491ik681im4z1j4ie1jyup1kxip1lr7r1m7g21m5e61lloc1kq361jrj81iz6p1ik4a1ilz3'
  '1j4bs1jyqk1kxhx1lr9m1m7jp1m5hi1llpz1kq401jrjo1iz6o1ik401ilxt1j49b1jyoc1kxhd1lrab1m7kw1m5hx1llns1kpza1jreq1iz3u'
  '1ik4a1im0k1j4cw1jyrt1kxlg1lrfa1m7oy1m5kp1llp81kpyr1jrd51iz2v1ik4y1im2m1j4dv1jyov1kxeh1lr711m7ig1m5hd1llq61kq2r'
  '1jrhi1iz5q1ik5o1im1a1j4bt1jymz1kxc51lr591m7jx1m5mg1llwg1kq7c1jrhr1iz1j1ijyz1ilv31j4921jype1kxiy1lrcy1m7q21m5qs'
  '1llyd1kq7q1jrid1iz1z1ijyj1iltp1j47f1jyoa1kxi11lr9p1m7ij1m5hp1llsr1kq771jrlx1iz7p1ik441ilx21j47c1jykt1kxdi1lr8g'
  '1m7l81m5kw1llv31kqa41jrq71izc31ik5t1iluz1j4291jyep1kx8q1lr701m7oi1m5r71lm0a1kqcb1jrq61izbu1ik741ilx41j43e1jydo'
  '1kx5i1lr2a1m7jz1m5og1llyx1kq9x1jrlz1iz7t1ik631im0e1j49w1jykr1kxav1lr4y1m7js1m5nc1llz81kqc01jrof1iz971ik6k1im14'
  '1j4am1jyk61kx7o1lqyt1m7c31m5g81llvp1kqdz1jrud1izfg1ik9f1ilze1j46q1jyh41kx6b1lqyo1m7d51m5i41llx21kqdl1jrse1izcv'
  '1ik6p1ilws1j4571jyik1kxc91lr7y1m7lx1m5nd1llx51kq9z1jrok1izaz1ik7c1ilyw1j4711jyiz1kxap1lr411m7fm1m5ft1llr41kq6c'
  '1jrn41izbs1ikag1im3a1j4al1jyj61kx7l1lr1d1m7gu1m5jz1llvq1kqaa1jrpa1izb21ik691ilxd1j45b1jygc1kx7d1lr331m7l01m5r3'
  '1lm301kqf21jrqh1iz911ik2q1iltn1j42h1jyf31kx7h1lr2u1m7il1m5nd1lm0i1kqdh1jrp41iz7t1ik1v1ilth1j43f1jyh41kxae1lr6f'
  '1m7la1m5o91lm1d1kqg51jrt81izc21ik4v1ilu31j40g1jyb11kx321lqzv1m7h51m5lu1lm041kqi01jrys1izj91ikai1ilvs1j3y21jy5y'
  '1kwx11lqut1m7fj1m5on1lm3w1kqid1jrvp1izfi1ik8f1ilvx1j4001jy8w1kx0z1lqzt1m7kk1m5t71lm791kqj71jrtx1izcn1ik6t1ilx3'
  '1j43l1jycy1kx261lqvm1m7be1m5i51llzk1kqhi1jrw81izg21ik9u1ilzo1j45r1jydq1kx101lqtr1m7al1m5ii1lm0n1kqkf1js0s1izj7'
  '1ik8b1iltk1j3y91jy8z1kx1e1lqyf1m7hf1m5pm1lm5k1kqly1js0d1izip1ik8j1ilte1j3ww1jy761kx0p1lqz11m7h01m5md1lm0k1kqg9'
  '1jrvd1izgc1ik9v1ilxo1j41u1jyai1kx1x1lqzx1m7j21m5p61lm2w1kqhn1jrvf1izfv1ika01ilyr1j4251jy8h1kwxd1lqud1m7fe1m5ox'
  '1lm5f1kqlv1jrzx1iziu1ikaj1ilx41j4011jy6r1kwvg1lqrl1m7d11m5po1lm921kqoi1jrz31izep1ik4n1ilru1j3xl1jy8f1kx101lqzd'
  '1m7k51m5uh1lmc21kqqt1js0y1izfj1ik441ilqe1j3wd1jy8g1kx191lqx81m7eb1m5lk1lm451kqo81js431izm71ikb21iluo1j3w91jy3x'
  '1kwuq1lqsb1m7d21m5mz1lm5g1kqpl1js711izpl1ikcb1ilsu1j3rp1jxyi1kwri1lqth1m7in1m5vn1lmde1kqso1js5h1izn51ikc81iluz'
  '1j3ug1jxzx1kwqh1lqqi1m7e01m5pe1lm851kqos1js1c1izj91ikau1ilxl1j4081jy651kwu11lqqa1m7c41m5o21lm821kqqt1js4d1izl0'
  '1ikao1ilwg1j3yl1jy4k1kwsl1lqnz1m78y1m5lx1lm7t1kqt61js9k1izqu1ikdm1iluu1j3ug1jy0o1kwql1lqng1m78d1m5l81lm7f1kqr5'
  '1js5o1izmt1ikai1ilsp1j3ta1jy181kwu61lquu1m7hk1m5ry1lm9p1kqqb1js3i1izky1ika91ilu41j3vi1jy351kwu81lqs61m7de1m5mz'
  '1lm4v1kqnf1js341izmm1ikd91ilxf1j3x91jy1h1kwpf1lqmq1m7ai1m5on1lm8z1kqrf1js5n1izm01ik8z1ilr71j3rj1jxy41kwpk1lqqj'
  '1m7h41m5xt1lmjc1kqza1js8r1izl51ik681ilnz1j3p31jxxa1kwpw1lqqp1m7eu1m5s01lmdp1kqwf1js821izlj1ik711ilot1j3q01jxy5'
  '1kwq61lqq31m7e71m5rr1lmdo1kqyf1jscn1izr91ikbw1ilqy1j3np1jxsi1kwk41lqln1m7cf1m5ss1lmfu1kr1b1jshj1izxr1ikhh1ilti'
  '1j3mz1jxov1kwet1lqgq1m78z1m5rt1lmgo1kqzz1jscw1izsl1ikep1ilu61j3qe1jxt91kwil1lqk11m7cp1m5v71lmj31kr1r1jscv1izqm'
  '1ikcv1ilum1j3tw1jxyn1kwmg1lqip1m76f1m5mm1lmbr1kqz31jsf51izv01ikgn1ilwx1j3uq1jxxx1kwko1lqg91m7341m5jv1lmak1kqzi'
  '1jsh71izwo1ikf81ilrx1j3o81jxt71kwkp1lqm11m7ce1m5t41lmhg1kr2h1jsgl1izv11ikeh1ilrn1j3np1jxt11kwlm1lqo41m7do1m5qa'
  '1lmax1kquz1jsab1izrq1ikez1ilv91j3s81jxvv1kwll1lqls1m7c11m5rh1lmcs1kqvv1jsa91izra1ikew1ilvh1j3r61jxsv1kwhi1lqii'
  '1m7b61m5um1lmja1kr2q1jsf91iztb1ikdp1ilsc1j3oi1jxrb1kwg41lqgr1m7971m5tc1lmk21kr3p1jsdw1izp41ik7z1iln51j3lv1jxs5'
  '1kwjp1lqlg1m7e51m5xb1lmml1kr6l1jsgx1izqv1ik7q1ill61j3jm1jxre1kwk91lql01m7b31m5s51lmh91kr4k1jsk81izy41ikfh1ilq4'
  '1j3je1jxlz1kwct1lqez1m77a1m5qr1lmhp1kr5k1jsm41j0071ikg41ilog1j3f91jxg71kw7r1lqeb1m7ct1m60a1lmri1krb91jsm01izxk'
  '1ikeu1ilpj1j3i71jxjk1kw9r1lqdy1m7a11m5ux1lmlg1kr6z1jsjd1izvx1ikf31ilsq1j3nn1jxoy1kwc11lqau1m73o1m5q31lmjd1kr7q'
  '1jsmd1izz11ikgh1ilry1j3ku1jxle1kw9i1lqa41m73m1m5r41lmmk1krcl1jss51j04g1ikj91ilr51j3if1jxjf1kw8z1lqb01m74i1m5ps'
  '1lmji1kr8a1jsn71j00a1ikgv1ilqa1j3if1jxkc1kwb81lqer1m79w1m5ul1lmkw1kr791jsl91izym1ikgj1ilrq1j3kz1jxn31kwcw1lqei'
  '1m7811m5sk1lmj11kr5r1jsl71j00g1ikju1ilvd1j3na1jxm61kw951lq9z1m7461m5r01lmkl1kr8m1jsmv1izyt1ikeo1ilom1j3hd1jxiq'
  '1kw8l1lqcp1m7aw1m60k1lmuq1krge1jspz1izxs1ikbc1ilkr1j3ex1jxja1kwc11lqgl1m7c11m5xd1lmpc1krch1jsp31izz31ikdg1ilmh'
  '1j3fm1jxix1kwam1lqdt1m7841m5u71lmnj1krcl1jsrs1j03q1iki51iloj1j3cn1jxbi1kw2d1lq901m78f1m5yd1lmth1krie1jsx21j08o'
  '1ikly1ilqi1j3d31jxa71kvzb1lq5j1m76g1m5xv1lmt51krfy1jsru1j02o1iki31ilq61j3fs1jxe61kw2c1lq601m75m1m5xr1lmtn1krh3'
  '1jssf1j01m1ikge1ilpx1j3i31jxii1kw641lq6l1m71v1m5s31lmpq1krgq1jsvr1j06p1ikkd1ilrn1j3hs1jxgk1kw3p1lq4g1m6z11m5nv'
  '1lmm81krfs1jswv1j07d1ikih1ilmp1j3b81jxbd1kw201lq7e1m76k1m5x31lmt81krj71jsx21j06m1ikic1ilms1j3b11jxbh1kw3x1lqau'
  '1m7961m5wk1lmov1krcn1jsrf1j0401ikje1ilqr1j3fk1jxdv1kw2x1lq721m74i1m5tz1lmov1krd21jsr81j03r1ikjs1ilr71j3ec1jxa3'
  '1kvx81lq2k1m7441m5y81lmx21krmm1jsyg1j06m1iki91ilne1j3bn1jx9s1kvy91lq341m74g1m5yj1lmx21krm01jsww1j03g1ikdx1ilja'
  '1j39c1jxag1kw1a1lq5u1m7551m5y91lmwm1krmu1jsz81j0681ikfq1iljg1j3871jx941kw0f1lq5q1m7411m5vg1lmu41krmr1jt301j0da'
  '1iknl1ilp41j39j1jx5k1kvuk1lq0y1m71n1m5tw1lmsm1krlo1jt2p1j0d51ikn21ilnv1j3731jx201kvqq1lpyv1m74g1m61q1ln1c1krqs'
  '1jt2e1j0a41ikkv1ilo51j39r1jx6a1kvvg1lq2d1m74p1m5z21lmxg1krn61jszq1j08b1ikki1ilqb1j3ee1jxbc1kvy71lq0l1m6yt1m5sa'
  '1lmt61krme1jt1n1j0b31ikm31ilp51j3ac1jx601kvta1lpy01m6zk1m5vi1lmy91krst1jt7y1j0fp1iknf1iln71j37d1jx4f1kvuh1lq1a'
  '1m73h1m5xx1lmwy1kro31jt2c1j0b81ikl21ilms1j37u1jx5a1kvvy1lq311m74r1m5ys1lmws1krmi1jszu1j0921ikke1ilnv1j39r1jx6c'
  '1kvuv1lq1a1m73i1m5y71lmxp1kroj1jt241j0be1ikmu1ilq91j3bh1jx6c1kvsz1lpyb1m7181m5xb1lmye1krr11jt4e1j0aa1ikhr1iliz'
  '1j34d1jx1i1kvqw1lpy21m73j1m63k1ln6d1krxa1jt781j0a61ikfc1ilfd1j3191jx0t1kvu21lq3r1m76q1m6271ln331kruq1jt731j0cn'
  '1ikj81iliy1j33i1jx111kvs41lq071m72b1m5wt1lmya1krsv1jt8w1j0h71ikoa1ill71j30a1jwst1kvhj1lprs1m70c1m6171ln5a1krzm'
  '1jtee1j0la1ikqz1ilmu1j31h1jwte1kvhi1lprb1m70k1m6301ln6e1krxf1jt9d1j0fk1iknf1ilmx1j34q1jwxw1kvl01lprp1m6wx1m5y1'
  '1ln3g1krx11jt9j1j0ez1ikm81ilmt1j36q1jx0u1kvmd1lpqv1m6u31m5to1ln0m1kry41jte31j0kx1ikqx1iloy1j36s1jx0c1kvmk1lprd'
  '1m6uc1m5sa1lmxl1krw11jte01j0kr1ikp21ilkk1j30r1jwva1kvkt1lpt01m6yr1m5yv1ln2u1krx21jtbt1j0ii1ikoa1ilky1j31a1jwvv'
  '1kvn61lpyc1m73u1m60t1ln1n1krt91jt791j0fp1ikoq1ilos1j36q1jwzz1kvnm1lpvo1m70p1m5y91ln0a1krt21jt721j0f21ikny1iln6'
  '1j33e1jwuv1kvgt1lpp01m6yb1m62f1ln961ks3f1jtf31j0i51iklw1ilim1j2zw1jwu91kvjc1lpsu1m71x1m6651lnc31ks401jtdt1j0fd'
  '1iki21iles1j2xg1jwu91kvls1lpvj1m71j1m62e1ln8n1ks3i1jtfs1j0if1ikkn1ilft1j2wm1jwrn1kvhe1lprg1m6z61m60p1ln7o1ks5b'
  '1jtl81j0qf1iksn1ill31j2xe1jwof1kvcv1lpnv1m6ya1m61s1ln841ks4k1jtk91j0p91ikri1iljs1j2vg1jwlp1kv9t1lpl51m6x91m64m'
  '1lndl1ks801jtjm1j0ms1ikq01ilkp1j2yi1jwpe1kvd71lpo11m6xl1m61n1lna31ks601jtit1j0ma1ikq21ilmm1j32y1jwv31kvh11lpnn'
  '1m6tt1m5vu1ln481ks341jtjr1j0pd1iksi1illn1j2y61jwon1kvaw1lpiq1m6ri1m5xb1ln8a1ks861jtot1j0t71iktt1ilkf1j2vk1jwmk'
  '1kvbz1lpnk1m6xs1m62k1ln9x1ks4q1jtip1j0nn1ikqx1ilkh1j2xk1jwp51kvee1lppt1m6yo1m60p1ln6r1ks1q1jtfm1j0l91ikq51illp'
  '1j2zt1jwpy1kvb71lpk31m6uj1m5zo1ln851ks501jtjk1j0oi1iks81ilmv1j3091jwq31kvbo1lpka1m6v31m61w1lnb51ks7u1jtl41j0mn'
  '1ikmv1ilfp1j2to1jwm61kvb11lplg1m6w61m6471lnfp1ksbw1jtmv1j0mk1ikla1ilcz1j2qu1jwki1kvbz1lppk1m6zv1m63t1lnd71ksan'
  '1jtnt1j0pd1ikov1ilgb1j2t81jwls1kvbp1lpnu1m6yf1m61z1ln9o1ks801jtoo1j0tj1iku21ilih1j2pv1jwdb1kv0v1lpdx1m6te1m64f'
  '1lngn1ksej1jtsx1j0vv1ikv51ilje1j2qt1jwdo1kv131lpf81m6w11m68b1lnki1ksf71jtpf1j0q51ikqn1ilir1j2ui1jwjy1kv6o1lpho'
  '1m6u61m62s1lnfe1ksdq1jtq61j0qn1ikpt1ilhr1j2um1jwkg1kv531lpd61m6oh1m5xu1lncp1ksf51jtvn1j0xq1ikvg1ilju1j2tk1jwiv'
  '1kv5x1lpg31m6rr1m60d1lndm1ksf61jtvu1j0xj1iku01ilgk1j2ok1jwe21kv3q1lphc1m6uk1m63b1lnft1ksel1jtss1j0uu1ikt71ilhd'
  '1j2pn1jweb1kv3r1lpj41m6xk1m64s1lneu1ksc41jtq31j0td1ikue1illj1j2vr1jwk01kv6g1lpi51m6vu1m6441lned1ksbq1jtq51j0tj'
  '1iku11ilje1j2rc1jwdx1kuzb1lpaq1m6qi1m64n1lnl01kskf1jtws1j0vv1ikry1ilfe1j2o21jwcn1kv0q1lpeq1m6vk1m6911lno61kslu'
  '1jtw61j0tk1ikoo1ilcg1j2mz1jwef1kv4o1lpil1m6wp1m65j1lniq1ksj01jtx21j0wn1ikrw1ile31j2m61jwao1kuy21lpas1m6q81m61t'
  '1lngy1ksjg1ju121j13r1ikzu1iljy1j2nn1jw851kuup1lp991m6rb1m65k1lnl91ksld1jtzu1j10m1ikwt1ilhy1j2mn1jw7i1kutw1lp8i'
  '1m6qx1m65u1lnn31ksmr1jtyf1j0x81iktr1ilh71j2oj1jwar1kuwg1lp991m6pi1m62h1lnj41ksku1jtyy1j0yh1ikut1ilit1j2rv1jwfw'
  '1kv1j1lpbk1m6p31m60l1lng71ksim1jtzl1j11j1ikx7'
)
# 음력 표: 해마다 달의 크기와 윤달
_L0 = -25537
_L = (
  '86l-8 432 57b 8ct-5 5ra 5ud 8yd-4 48a 52l 865-2 432 ae3-6 571 5r9 bop-5 5ed 48a a1m-2 50d 863-7 42j 56z aq3-5 '
  '4h5 5as at1-4 3p2 50b 853-2 42f 8t2-6 5ze 61x 90p-5 4ad 3p2 a0e-3 4z2 bal-7 5n9 5sa bpm-6 5ex 48d 7dn-4 3ml '
  '4z1 baj-2 591 bkl-7 5e2 5ed 8gl-5 44b 3mj 9xz-3 46j ai3-8 4gl 4h6 alm-6 59x 43a aem-4 57b 46f 8x2-3 5ud 8yd-7 '
  '48a 52l 865-5 432 572 bil-4 5r9 bl5-8 5ec 5t6 a1m-6 50b 42j ae3-4 56z aq3-10 4h1 4ic at1-6 3p2 50b 853-5 42f '
  '4ej 8y2-3 61x 90p-8 4a5 3p2 9ym-5 4z2 5na byt-4 5sa 5ut 8k5-2 48c ajf-7 3ml 4z1 baj-5 591 5e2 ax6-3 5ed 8fp-9 '
  '43e 57f 8d3-5 46j 591 as5-4 4h6 5at 8fp-2 43a aem-6 57b 46f 8x2-5 5ub 4a2 aju-3 50t 865-11 432 571 bil-6 5r9 '
  '5si bpw-5 5ey 50t 863-2 42j adz-7 56z 5d1 asl-5 4ic 5ay a0k-3 '
).split()
# 궁통보감의 조후: 일간마다 난 달(자월부터)에 먼저 찾는 두 기운
_JOHU = [r.split('.') for r in (
  '13.13.14.32.31.41.41.4.31.1.14.31 1.1.14.14.41.4.41.41.14.41.43.12 42.40.43.4.40.43.43.43.42.4.04.02 '
  '03.03.3.30.03.03.43.04.0.0.03.03 10.10.10.10.01.01.40.41.14.14.01.01 10.10.12.04.14.41.41.41.14.4.01.10 '
  '10.1.10.10.01.42.4.10.10.10.04.1 1.14.24.40.40.40.42.43.40.40.40.41 21.10.31.23.03.43.43.30.21.03.01.2 '
  '13.1.31.3.13.3.3.3.1.31.30.3 '
).split()]

JIE = [_J0]
for _k in range(0, len(_J), 5):
    JIE.append(JIE[-1] + int(_J[_k:_k + 5], 36))

DAY = 86400


def U(y, m, d, h=0, i=0):
    return (dt.date(y, m, d) - dt.date(1970, 1, 1)).days * DAY + h * 3600 + i * 60


def ymd(t):
    return dt.date(1970, 1, 1) + dt.timedelta(days=t // DAY)


def _weekday(y, m, d, w):               # 그날부터 처음 오는 요일(일요일 0)
    t = U(y, m, d)
    while (ymd(t).weekday() + 1) % 7 != w:
        t += DAY
    return t


def _summer(y):
    if y == 1948: return U(1948, 6, 1), U(1948, 9, 13)
    if 1949 <= y <= 1951: return {1949: U(1949, 4, 3), 1950: U(1950, 4, 1), 1951: U(1951, 5, 6)}[y], _weekday(y, 9, 7, 6) + DAY
    if y == 1955: return U(1955, 5, 5), U(1955, 9, 9)
    if y == 1956: return U(1956, 5, 5), U(1956, 9, 30)
    if 1957 <= y <= 1960: return _weekday(y, 5, 1, 0), _weekday(y, 9, 17, 6) + DAY
    if y in (1987, 1988): return _weekday(y, 5, 8, 0) + 7200, _weekday(y, 10, 8, 0) + 10800
    return None


def _offset(t):                         # 그때 한국 시계가 세계시보다 몇 초 빨랐나
    std = 30472 if t < U(1908, 4, 1) else 30600 if t < U(1912, 1, 1) or U(1954, 3, 21) <= t < U(1961, 8, 10) else 32400
    w = _summer(ymd(t).year)
    return std, 3600 if w and w[0] <= t < w[1] else 0


def solar(y, m, d, lunar=False, leap=False):
    """음력이면 양력으로 바꾼다. 없는 날이면 None"""
    if not 1900 <= y <= 2050: return None
    if not lunar:
        try: return dt.date(y, m, d)
        except ValueError: return None
    t = _L0
    for k, w in enumerate(_L):
        bits, _, lp = w.partition('-'); lp = int(lp or 0); mon = []
        for x in range(1, 13):
            mon.append((x, False))
            if x == lp: mon.append((x, True))
        for name, b in zip(mon, bin(int(bits, 36))[3:]):
            n = 29 + int(b)
            if 1900 + k == y and name == (m, bool(leap)): return ymd((t + d - 1) * DAY) if 1 <= d <= n else None
            t += n
    return None


def name(g): return SK[g[0]] + BK[g[1]]


def gz(i): return i % 60 % 10, i % 60 % 12


def gzi(s, b): return next(i for i in range(60) if i % 10 == s and i % 12 == b)


def month_index(ut):
    """세계시(초)가 든 달: JIE의 몇째 칸인가. 0째 칸은 1899년 12월(대설, 자월)"""
    lo, hi = 0, len(JIE) - 1
    while lo < hi:
        k = (lo + hi + 1) // 2
        if JIE[k] <= ut: lo = k
        else: hi = k - 1
    return lo


def year_month(ut):
    k = month_index(ut)
    y = 1899 + (k + 10) // 12           # 입춘은 2, 14, 26 … 째 칸
    return gz(y - 4), gz(12 + k), k      # 1899년 12월은 병자월(12)


def chart(y, m, d, h=None, i=0, lunar=False, leap=False, sex=None, city='서울', clock=False):
    s = solar(y, m, d, lunar, leap)
    if not s: return None
    known = h is not None
    t = U(s.year, s.month, s.day, h if known else 12, i if known else 0)
    std, dst = _offset(t); ut = t - std - dst
    Y, M, k = year_month(ut)
    bt = t - dst if clock else ut + round(CITY.get(city, 126.98) * 240)
    H = bt % DAY // 3600; late = known and H >= 23
    day = (bt if known else t) // DAY + (1 if late and not clock else 0)
    D = gz(day + 17); T = None
    if known:
        hb = (H + 1) // 2 % 12; st = (D[0] + 1) % 10 if late and clock else D[0]
        T = ((st * 2 + hb) % 10, hb)
    prev, nxt = JIE[k], JIE[k + 1]
    luck = []
    if sex in ('남', '여'):
        fwd = (Y[0] % 2 == 0) == (sex == '남'); age = ((nxt - ut) if fwd else (ut - prev)) / DAY / 3
        mi = gzi(*M)
        luck = [(ymd(int((ut + std + (age + 10 * n) * 365.2422 * DAY) // 1)).year, gz(mi + (n + 1 if fwd else -n - 1))) for n in range(10)]
    edge = known and min(ut - prev, nxt - ut) < 1800
    termday = not known and any((x + std + dst) // DAY == t // DAY for x in (prev, nxt))
    return dict(Y=Y, M=M, D=D, T=T, luck=luck, sex=sex, born=y if lunar else s.year, edge=edge, termday=termday)


def rel(me, e): return (e - me) % 5      # 0 같은 편, 1 재주, 2 돈, 3 자리, 4 배움


def strength(c):
    me = SE[c['D'][0]]
    L = [(BE[c['M'][1]], 3), (SE[c['M'][0]], 1), (SE[c['Y'][0]], 1), (BE[c['Y'][1]], 1), (BE[c['D'][1]], 1.5)]
    if c['T']: L += [(SE[c['T'][0]], 1), (BE[c['T'][1]], 1.5)]
    s = sum(w for e, w in L if rel(me, e) in (0, 4)) / sum(w for _, w in L)
    return s >= .5, abs(s - .5) <= .05


def school(c): return '조후' if c['M'][1] in (11, 0, 1, 5, 6, 7) else '억부'


def good(c):
    if school(c) == '조후': return [int(x) for x in _JOHU[c['D'][0]][c['M'][1]]]
    st = strength(c)[0]; me = SE[c['D'][0]]
    return [e for e in range(5) if (rel(me, e) in (0, 4)) != st]


def worth(c, e):
    g = good(c)
    if e in g: return 1
    if school(c) == '억부': return 0 if not strength(c)[0] and rel(SE[c['D'][0]], e) == 1 else -1
    return -1 if any(rel(x, e) == 3 for x in g) else 0


def score(c, g): return 2 * worth(c, BE[g[1]]) + worth(c, SE[g[0]])


def label(v): return '오르막' if v >= 2 else '작은 오르막' if v == 1 else '평평한 길' if v == 0 else '작은 내리막' if v == -1 else '내리막'


def god(me, s): return EASY[rel(SE[me], SE[s]) * 2 + (0 if me % 2 == s % 2 else 1)]


def _j(w, a, b): return w + (a if (ord(w[-1]) - 44032) % 28 else b)


def pillars(c): return [(n, c[k]) for n, k in (('난 해', 'Y'), ('난 달', 'M'), ('난 날', 'D'), ('난 시', 'T')) if c[k]]


def touches(c, g):
    out = []
    for n, p in pillars(c):
        if (p[1] - g[1]) % 12 == 6: out.append(f"{n}의 글자 {_j(BK[p[1]], '과', '와')} 부딪침")
        if p[1] != g[1] and {p[1], g[1]} in HAP: out.append(f"{n}의 글자 {_j(BK[p[1]], '과', '와')} 손잡음")
        if p[1] == g[1]: out.append(f"{n}의 글자 {_j(BK[p[1]], '이', '가')} 한 번 더 옴")
    have = {g[1]} | {p[1] for _, p in pillars(c)}
    for t, k in SAM:
        if g[1] in t and set(t) <= have: out.append(f"{''.join(BK[x] for x in t)} 세 글자가 모여 {k} 기운이 커짐")
    return out


def months(c, y):
    out = []
    for m in range(1, 13):
        t = U(y, m, 15, 12); std, dst = _offset(t); g = year_month(t - std - dst)[1]
        v = score(c, g); note = ''
        for n, p in pillars(c)[1:3]:
            if (p[1] - g[1]) % 12 == 6: v -= 1.5; note = f'{n}과 부딪침'
            elif p[1] != g[1] and {p[1], g[1]} in HAP: v += .7; note = note or f'{n}과 손잡음'
        out.append((m, g, v, note))
    rank = sorted(out, key=lambda x: (-x[2], x[0]))
    up = [x for x in rank[:3] if (x[2] > 0 and '부딪침' not in x[3]) or x is rank[0]]
    dn = [x for x in rank[-3:] if x not in up and (x[2] < 0 or x is rank[11])]
    return sorted(up), sorted(dn)


def sheet(c, year):
    me = c['D'][0]; W = {1: '도움', 0: '그저 그럼', -1: '버거움'}
    one = lambda g: f"{name(g)}(하늘 글자 {EL[SE[g[0]]]}: {god(me, g[0])}, {W[worth(c, SE[g[0]])]} / 땅 글자 {EL[BE[g[1]]]}: {god(me, MAIN[g[1]])}, {W[worth(c, BE[g[1]])]})"
    tail = lambda g: ''.join(', ' + x for x in touches(c, g))
    P = pillars(c); cnt = [0] * 5
    for _, p in P: cnt[SE[p[0]]] += 1; cnt[BE[p[1]]] += 1
    st, close = strength(c); by = school(c)
    L = [f'[루미 셈표] 물은 해: {year}년 (셈한 날 {dt.date.today()})', '네 기둥: ' + ', '.join(f"{n} {name(p)}" for n, p in P) + ('' if c['T'] else ', 난 시는 모름'),
         f"이 사람: {LIKE[me]}(일간 {SK[me]}, {EL[SE[me]]}). {SEASON[c['M'][1]]}{', ' + TIME[c['T'][1]] + '에 남' if c['T'] else '에 남(하루의 때는 모름)'}",
         '네 기둥의 뜻: ' + ', '.join(f"{n} [{'나' if n == '난 날' else god(me, p[0])} / {god(me, MAIN[p[1]])}]" for n, p in P),
         '다섯 기운의 수: ' + ', '.join(f'{EL[i]} {n}' for i, n in enumerate(cnt)),
         f"내 힘: {'넉넉함' if st else '모자람'}{'(팽팽함)' if close else ''}. 읽는 눈: {'궁통보감의 조후(철을 본다)' if by == '조후' else '억부(힘을 잰다)'}. 돕는 기운: {', '.join(EL[e] for e in good(c))}"]
    now = [x for x in c['luck'] if x[0] <= year]
    if now:
        a = now[-1]; nx = c['luck'][len(now)] if len(now) < 10 else None
        L.append(f"지금 열 해(대운): {a[0]}년부터 {one(a[1])}, {label(score(c, a[1]))}{tail(a[1])}")
        if nx: L.append(f"다음 열 해: {nx[0]}년부터 {one(nx[1])}, {label(score(c, nx[1]))}")
    else: L.append('대운: ' + ('아직 들지 않음' if c['luck'] else '남녀를 몰라 못 봄'))
    ys = [(y, gz(y - 4)) for y in range(year, year + 12)]
    for y, g in ys[:5]: L.append(f"{y}년 {one(g)}, 한국 나이 {y - c['born'] + 1}세, {label(score(c, g))}{tail(g)}")
    up = next((y for y, g in ys if score(c, g) > 0), None)
    L.append(f'먼저 오는 오르막: {up}년' if up else '열두 해 안에 오르막 없음')
    want = {'남': (2,), '여': (3,)}.get(c['sex'], (2, 3))
    for t, w in (('인연', want), ('돈', (2,)), ('일자리', (3,))):
        y = next((y for y, g in ys[:5] if rel(SE[me], SE[g[0]]) in w or rel(SE[me], BE[g[1]]) in w), None)
        L.append(f"{t}의 기운이 먼저 드는 해: {str(y) + '년' if y else '다섯 해 안에는 없음'}")
    if year <= 2060:
        u, d = months(c, year); f = lambda x: f"{x[0]}월 {one(x[1])}{', ' + x[3] if x[3] else ''}"
        L += [f'{year}년의 좋은 달: ' + ' / '.join(map(f, u)), f'{year}년의 조심할 달: ' + ' / '.join(map(f, d))]
    if c['edge']: L.append('알림: 절기가 바뀌는 때와 30분 안쪽이라, 태어난 시각이 조금만 달라도 달 기둥이 바뀐다. 시각을 다시 확인할 것')
    if c['termday']: L.append('알림: 절기가 바뀐 날에 태어나, 시각을 알아야 달 기둥이 분명하다')
    return '\n'.join(L)


def lumi(text):
    """한 줄로 적은 것을 읽어 셈표를 낸다"""
    s = str(text); m = re.search(r'(\d{4})\s*[-./년]\s*(\d{1,2})\s*[-./월]\s*(\d{1,2})\s*일?', s) or re.search(r'(?<!\d)(\d{4})(\d\d)(\d\d)(?!\d)', s)
    if not m: return '생일을 1988-03-14처럼 적어 주세요.'
    y, mo, d = map(int, m.groups()); s = s[:m.start()] + ' ' + s[m.end():]
    h, i = None, 0; t = re.search(r'(\d{1,2})\s*:\s*(\d\d)', s) or re.search(r'(\d{1,2})\s*시(?:\s*(\d{1,2})\s*분)?', s)
    if t and '모름' not in s:
        h, i = int(t[1]), int(t[2] or 0)
        if re.search('오후|저녁', s) and h < 12: h += 12
        if '밤' in s and 6 <= h < 12: h += 12
        if re.search('오전|새벽|밤', s) and h == 12: h = 0
        if h > 23 or i > 59: return '태어난 시각을 09:20처럼 적어 주세요. 모르면 「모름」이라고 적어 주세요.'
    if t: s = s[:t.start()] + ' ' + s[t.end():]
    now = dt.date.today(); yr = re.search(r'(?<!\d)(20\d\d)(?!\d)', s); year = int(yr[1]) if yr else now.year + (now.month >= 11)
    sex = '여' if re.search('여', s) else '남' if re.search('남', s) else None
    a = dict(y=y, m=mo, d=d, h=h, i=i, lunar='음력' in s or '윤' in s, leap='윤' in s, sex=sex, city=next((k for k in CITY if k in s), '서울'))
    c = chart(**a)
    if not c: return '달력에 없는 날이거나 1900년부터 2050년 밖입니다. 양력과 음력, 윤달을 다시 확인해 주세요.'
    out = sheet(c, year); o = chart(**a, clock=True)
    if [o[k] for k in 'YMDT'] != [c[k] for k in 'YMDT']:
        out += '\n알림: 시계 시각 그대로 보는 곳의 네 기둥은 ' + ' '.join(name(p) for _, p in pillars(o)) + '. 어느 쪽이 맞는지 정해진 답은 없다'
    return out


if __name__ == '__main__':
    print(lumi(' '.join(sys.argv[1:])) if len(sys.argv) > 1 else __doc__)
