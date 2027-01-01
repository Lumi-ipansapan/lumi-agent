import hashlib,json,pathlib,re,unittest
R=pathlib.Path(__file__).resolve().parents[1]; O=R/'data/y2027/open'
class T(unittest.TestCase):
    def test_locked_files_unchanged(self):
        lock=(R/'data/y2027/LOCK.md').read_text(encoding='utf-8'); page=(R/'lab/index.html').read_text(encoding='utf-8')
        want=json.loads(re.search(r'const LOCK=(\{.*?\});',page)[1]); files=sorted(O.glob('*.csv')); self.assertEqual([f.name for f in files],sorted(want))
        for f in files:
            h=hashlib.sha256(f.read_bytes()).hexdigest(); self.assertEqual(h,want[f.name]); self.assertTrue(any(f.name in l and h in l for l in lock.splitlines())); self.assertIn(h,lock)
    def test_second_lock(self):
        lock=(R/'data/y2027/LOCK.md').read_text(encoding='utf-8'); page=(R/'lab/index.html').read_text(encoding='utf-8'); S=R/'data/y2027/second'; h=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
        want=json.loads(re.search(r'const LOCK2=(\{.*?\});',page)[1]); self.assertEqual({'../second/'+f.name:h(f) for f in S.glob('*.csv')},want)
        for v in want.values(): self.assertIn(v,lock)
        for n,v in re.findall(r'\| (\S+) \| ([0-9a-f]{64}) \|',(S/'LOCK2.md').read_text(encoding='utf-8')):
            for f in(S/n,R/'y2027'/n):
                if f.exists(): self.assertEqual(h(f),v,n)
        key=lambda f:{tuple(l.split(',')[:2]) for l in f.read_text().splitlines()[1:]}
        self.assertEqual(set().union(*map(key,S.glob('indian-astrology*.csv'))),set().union(*map(key,O.glob('*.csv'))))
    def test_counts(self):
        rows=[l for f in O.glob('*ers-*.csv') for l in f.read_text().splitlines()[1:]]; self.assertEqual(len(rows),12334); self.assertEqual(len({l.split(',')[0] for l in rows}),928)
