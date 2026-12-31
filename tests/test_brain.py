"""받아 가는 루미의 셈틀이 화면의 만세력과 같은지 본다. 모두 지어낸 생일이다."""
import importlib.util, json, pathlib, unittest, zipfile
ROOT = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("lumi_saju", ROOT / "brain" / "lumi_saju.py")
L = importlib.util.module_from_spec(spec); spec.loader.exec_module(L)


class Brain(unittest.TestCase):
    def test_pillars(self):
        for x in json.loads((ROOT / "tests" / "pillars.json").read_text(encoding="utf-8")):
            b = x["birth"]
            for k in ("local", "clock"):
                c = L.chart(b["y"], b["m"], b["d"], b["h"], b["i"] or 0, b["cal"] == "lunar", b.get("leap", False), b["sex"], clock=k == "clock")
                self.assertEqual(" ".join(L.name(c[p]) if c[p] else "모름" for p in "YMDT"), x["want"][k], b)

    def test_text(self):
        a = L.lumi("1988-01-27 모름 여 음력 부산 2027")
        self.assertIn("[루미 셈표] 물은 해: 2027년", a); self.assertIn("난 시는 모름", a); self.assertNotIn("1988", a)
        self.assertEqual(L.lumi("1988년 3월 14일 오후 3시 20분 남 2027"), L.lumi("남 19880314 15:20 2027"))
        self.assertIn("없는 날", L.lumi("1990-02-30 남"))

    def test_zip(self):
        with zipfile.ZipFile(ROOT / "brain" / "lumi.zip") as z:
            self.assertEqual(len(z.namelist()), 4)
            for n in z.namelist():
                self.assertEqual(z.read(n), (ROOT / "brain" / n.split("/")[1]).read_bytes(), n + ": tools/pack_brain.py를 다시 돌린다")


if __name__ == "__main__":
    unittest.main()
