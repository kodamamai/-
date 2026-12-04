# pptx内の図形IDをファイル全体で重複しないように振り直し，フォルダ項目を除く
import sys, re, zipfile, shutil
src = sys.argv[1]; tmp = src + ".tmp"
zin = zipfile.ZipFile(src)
zout = zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED)
for it in zin.infolist():
    if it.filename.endswith("/"):
        continue
    data = zin.read(it.filename)
    m = re.match(r"ppt/slides/slide(\d+)\.xml$", it.filename)
    if m:
        base = int(m.group(1)) * 1000
        x = data.decode("utf-8")
        x = re.sub(r'(<p:cNvPr id=")(\d+)"', lambda g: f'{g.group(1)}{base + int(g.group(2))}"' if g.group(2) != "1" else g.group(0), x)
        data = x.encode("utf-8")
    zout.writestr(it, data)
zout.close(); zin.close(); shutil.move(tmp, src)
