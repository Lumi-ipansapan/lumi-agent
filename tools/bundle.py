"""화면과 코드를 HTML 한 장으로 묶는다. 쓰는 법: python3 tools/bundle.py 나올파일.html"""
import pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent
page = (root / 'index.html').read_text(encoding='utf-8')
page = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>\n', '', page)
page = re.sub(r'<(?:meta property="og:|meta name="twitter:|link rel="icon"|link rel="apple-touch-icon")[^>]*>\n', '', page)      # 나눌 때 뜨는 그림은 공개 주소에서만 쓴다
page = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>\n' + (root / m[1]).read_text(encoding='utf-8') + '</style>', page)
page = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + (root / m[1]).read_text(encoding='utf-8').replace('</script', '<\\/script') + '\n</script>', page)
page = page.replace('<body class="home">', '<body class="home" data-host="claude">', 1)
assert 'data-host="claude"' in page
assert 'src="app/' not in page and 'href="app/' not in page
pathlib.Path(sys.argv[1]).write_text(page, encoding='utf-8')
print(len(page))
