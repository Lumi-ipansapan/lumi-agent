import sys,os,tempfile,unittest
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..','y2027'))
from check_keys import check
S=[('nfl','7',0),('nfl','7',1),('nfl','8',0),('nfl','8',1)]
def run(s,s2,q):
    with tempfile.TemporaryDirectory() as d:
        for n,rows in (('s',s),('s2',s2),('q',q)):
            open(f'{d}/{n}.csv','w',encoding='utf-8').write('d,id,m\n'+''.join(f'{a},{b},{c}\n' for a,b,c in rows))
        check(d,d+'/s2.csv')
class T(unittest.TestCase):
    def test_whole(self): run(S,S[::-1],[S[1],S[1],S[3]])
    def test_stops(self):
        for s,s2,q in ((S,S[:3],S[:1]),(S[:3],S,S[:1]),(S,S+S[:1],S[:1]),(S[:3],S[:3],S[3:]),(S,[x for x in S if x[1]!='8'],S[:1])):
            with self.assertRaises(SystemExit) as e: run(s,s2,q)
            self.assertIn('STOP',str(e.exception))
if __name__=='__main__': unittest.main()
