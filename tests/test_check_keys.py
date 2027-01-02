import sys,os,tempfile,unittest
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..','y2027'))
from check_keys import check
S=[('nfl','7','g',0),('nfl','7','g',1),('nfl','8','g',0),('nfl','8','g',1)]
Q=[('jan','nfl','7',1,'5'),('jan','nfl','7',1,'6'),('jan','nfl','8',1,'5')]   # 기준값이 다르면 다른 물음
def run(*bundles):
    with tempfile.TemporaryDirectory() as d:
        P=[]
        for i,(s,s2,q) in enumerate(bundles):
            b=f'{d}/{i}'; os.mkdir(b); P.append((b,b+'/s2.csv'))
            for n,h,t in (('s','d,id,묶음,m',s),('s2','d,id,묶음,m',s2),('q','f,d,id,m,k',q)):
                with open(f'{b}/{n}.csv','w',encoding='utf-8') as o: o.write('\n'.join([h]+[','.join(map(str,r)) for r in t])+'\n')
        return check(P)
class T(unittest.TestCase):
    def test_whole(self):
        self.assertEqual(run((S,S[::-1],Q)),{('jan',1):3})
        other=[('mlb',)+r[1:] for r in S]; run((S,S,Q),(other,other,[('bat','mlb','7',1,'5')]))
    def test_stops(self):
        neg=S+[('nfl','7','g',-12)]
        for why,b in {'month row gone':[(S,S[:3],Q)],'gone in first':[(S[:3],S,Q)],'twice':[(S,S+S[:1],Q)],'no row':[(S[:3],S[:3],Q)],
                      'person gone':[(S,S[:2],Q)],'negative month':[(neg,neg,Q)],'two bundles':[(S,S,Q),(S,S,Q)],'question twice':[(S,S,Q+Q[:1])],
                      'groups differ':[(S,[r[:2]+('h',)+r[3:] for r in S],Q)],'no questions':[(S,S,[])]}.items():
            with self.subTest(why),self.assertRaises(SystemExit) as e: run(*b)
            self.assertIn('STOP',str(e.exception))
if __name__=='__main__': unittest.main()
