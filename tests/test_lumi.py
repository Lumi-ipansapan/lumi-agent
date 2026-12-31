import unittest, subprocess, sys, json, pathlib
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]))
import lumi
class TestLumi(unittest.TestCase):
    def test_list(self): self.assertEqual(len(lumi.dispatch({"method":"list"})["tools"]),2)
    def test_synthetic(self):
        r=lumi.compare({"example":"fictional-device"})
        self.assertEqual(r["top_eligible"],["trial"])
        self.assertEqual(r["results"][0]["status"],"excluded")
    def test_missing_excluded(self):
        r=lumi.compare({"criteria":{"benefit":1},"options":[{"id":"a","values":{}}],"constraints":[]})
        self.assertEqual(r["top_eligible"],[]); self.assertTrue(r["provisional"])
    def test_invalid(self):
        with self.assertRaises(ValueError): lumi.compare({"criteria":{"a":-1},"options":[],"constraints":[]})
    def test_large_weights(self):
        r=lumi.compare({"criteria":{"a":1e308,"b":1e308},"options":[{"id":"a","values":{"a":100,"b":0}}],"constraints":[]})
        self.assertEqual(r["results"][0]["score"],50)
    def test_tie(self):
        r=lumi.compare({"criteria":{"benefit":1},"options":[{"id":"b","values":{"benefit":50}},{"id":"a","values":{"benefit":50}}],"constraints":[]})
        self.assertEqual(r["top_eligible"],["a","b"])
    def test_no_hour_invented(self): self.assertIsNone(lumi.SAMPLES["LUMI-DEMO-001"]["hour"])
    def test_cli(self):
        p=subprocess.run([sys.executable,"lumi.py"],input='{"method":"list"}\n{"bad":"secret-test-value"}\n',text=True,capture_output=True,check=True)
        a,b=map(json.loads,p.stdout.splitlines())
        self.assertTrue(a["ok"]); self.assertFalse(b["ok"]); self.assertNotIn("secret-test-value",p.stdout)
if __name__=="__main__": unittest.main()
