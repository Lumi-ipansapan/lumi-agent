"""받아 가는 루미 묶기: python3 tools/pack_brain.py 를 돌리면 brain/lumi.zip을 새로 만든다. brain/의 글을 고치면 다시 돌린다."""
import pathlib, zipfile
B = pathlib.Path(__file__).resolve().parent.parent / "brain"
FILES = ["README.md", "LUMI.md", "lumi_saju.py", "LICENSE-calendar.txt"]
if __name__ == "__main__":
    with zipfile.ZipFile(B / "lumi.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for f in FILES:
            i = zipfile.ZipInfo("lumi/" + f, (2026, 12, 30, 0, 0, 0)); i.external_attr = 0o644 << 16
            z.writestr(i, (B / f).read_bytes(), zipfile.ZIP_DEFLATED)
    print(B / "lumi.zip", (B / "lumi.zip").stat().st_size)
