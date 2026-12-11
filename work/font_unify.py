# フォントを統一する：日本語＝游明朝，英数字＝Times New Roman（表の中も含む）
import sys, re, zipfile, shutil
src, out = sys.argv[1], sys.argv[2]
zin = zipfile.ZipFile(src); zout = zipfile.ZipFile(out + ".tmp", "w", zipfile.ZIP_DEFLATED)
def fix_rfonts(m):
    tag = m.group(0)
    tag = re.sub(r'w:hint="[^"]*"', "", tag)
    for a in ("ascii", "hAnsi"):
        tag = re.sub(rf'w:{a}="[^"]*"', f'w:{a}="Times New Roman"', tag)
    tag = re.sub(r'w:eastAsia="[^"]*"', 'w:eastAsia="游明朝"', tag)
    tag = re.sub(r'w:cs="[^"]*"', 'w:cs="Times New Roman"', tag)
    if "w:ascii=" not in tag:
        tag = tag.replace("<w:rFonts", '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"', 1)
    if "w:eastAsia=" not in tag:
        tag = tag.replace("<w:rFonts", '<w:rFonts w:eastAsia="游明朝"', 1)
    return re.sub(r"\s+", " ", tag).replace(" />", "/>").replace(" /", "/")
for it in zin.infolist():
    data = zin.read(it.filename)
    if it.filename in ("word/document.xml", "word/styles.xml"):
        x = data.decode("utf-8")
        x = re.sub(r"<w:rFonts\b[^>]*/>", fix_rfonts, x)
        data = x.encode("utf-8")
    elif it.filename == "word/fontTable.xml":
        x = data.decode("utf-8").replace('w:name="Yu Mincho"', 'w:name="游明朝"')
        data = x.encode("utf-8")
    zout.writestr(it, data)
zout.close(); zin.close(); shutil.move(out + ".tmp", out)
