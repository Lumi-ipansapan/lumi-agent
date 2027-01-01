import hashlib,json,pathlib,re,unittest
R=pathlib.Path(__file__).resolve().parents[1]; O=R/'data/y2027/open'
class T(unittest.TestCase):
    def test_locked_files_unchanged(self):
        lock=(R/'data/y2027/LOCK.md').read_text(encoding='utf-8'); page=(R/'lab/index.html').read_text(encoding='utf-8')
        want=json.loads(re.search(r'const LOCK=(\{.*?\});',page)[1]); files=sorted(O.glob('*.csv')); self.assertEqual([f.name for f in files],sorted(want))
        for f in files:
            h=hashlib.sha256(f.read_bytes()).hexdigest(); self.assertEqual(h,want[f.name]); self.assertIn(f'({"open/"+f.name})',lock); self.assertIn(h,lock)
    def test_counts(self):
        rows=[l for f in O.glob('*.csv') for l in f.read_text().splitlines()[1:]]; self.assertEqual(len(rows),12334); self.assertEqual(len({l.split(',')[0] for l in rows}),928)
