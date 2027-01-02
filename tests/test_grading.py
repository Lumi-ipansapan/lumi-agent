import csv,hashlib,json,pathlib,sys,unittest
R=pathlib.Path(__file__).resolve().parents[1]; sys.path.insert(0,str(R/'y2027'))
import draw60,open_score
class T(unittest.TestCase):
    def test_draw_matches_the_published_trial(self):
        """The made-up trial in the sampling rule: 1,000 answers, every 20th one wrong. 규칙을 낸 이의 가상 시험과 같은 값"""
        rows=[['demo',f'{i:04d}',1,'T',i%2 if i%20 else 1-i%2] for i in range(1,1001)]; raw=json.dumps(rows,ensure_ascii=False).encode()
        self.assertEqual(hashlib.sha256(raw).hexdigest(),'1fe74266cb7b772beaf3258469cf26e583f2916c92c348ed0b338a9f631206c4')
        bad=lambda j:[k[1] for k in draw60.draw(raw,2027,1,hashlib.sha256(f'mock-{j}'.encode()).digest()) if int(k[1])%20==0]
        self.assertEqual(bad(0),['0720','0080','0860','0220','0640']); self.assertEqual(bad(3),[])
        self.assertEqual(draw60.round_for(2027,1),36280612)
        with self.assertRaises(SystemExit): draw60.draw(json.dumps(rows+rows[:1]).encode(),2027,1,b'x')
    def test_open_score(self):
        t=open_score.read(R/'data/y2027/open/batters-month.csv')[:400]; A=[dict(table='batters-month',person=r['person'],month=r['month'],result=str(int(r['saju']=='1'))) for r in t if r['saju']!='0']
        o={r['method']:r for r in open_score.score(A)}; self.assertEqual(set(o),set(open_score.METHODS))
        self.assertEqual(o['saju']['right'],len(A)); self.assertEqual(o['saju']['spoke'],len(A)); self.assertLess(o['saju']['error_with_method'],o['saju']['error_stats'])
        for bad in([A[0],A[0]],[{**A[0],'result':''}],[{**A[0],'person':'99999'}]):
            with self.assertRaises(SystemExit): open_score.score(bad)
    def test_silent_tables_are_named(self):
        A=[dict(table='batters-month',person='1',month='4',result='1')]
        s=open_score.silent(A); self.assertEqual(s['batters-plays',4],465); self.assertNotIn(('batters-month',4),s); self.assertFalse([k for k in s if k[1]!=4])
    def test_stamp(self):
        """The stamp proof belongs to the list, and the open tables are in the list. 도장과 목록과 표가 이어지는가"""
        D=R/'data/y2027'; t=D/'fingerprints_2027-01-01.txt'; h=lambda f:hashlib.sha256(f.read_bytes())
        self.assertIn(h(t).digest(),(D/(t.name+'.ots')).read_bytes()[:80])
        for f in[*(D/'open').glob('*.csv'),D/'second/indian-astrology.csv',D/'second/swapped-birthdays.csv']: self.assertIn(h(f).hexdigest(),t.read_text())
