# 倫理的配慮の加筆，8章の見出し変更，付録画像を内容部分だけに切り抜き
import sys, io, copy, re
from docx import Document
from docx.oxml.ns import qn
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
d = Document(src)
ps = d.paragraphs

# 1) 8章の見出し（本文と目次）
n = 0
for p in ps:
    for r in p.runs:
        if r.text == "　筆者の海外経験" and p.runs[0].text == "8.":
            r.text = "　海外体験の事例"; n += 1
assert n == 2, n

# 2) 倫理的配慮
idx = [i for i, p in enumerate(ps) if p.text == "7.4　倫理的配慮"]
eth = ps[idx[-1] + 1]
assert eth.text.startswith("インタビューの協力者には")
add = [
    "インタビューにあたっては，事前に研究の目的，方法，データの扱い方，論文として公表されることを説明し，協力者の同意を得たうえで実施した。答えたくない質問には答えなくてよいこと，途中で協力をやめても不利益はないことも伝えた。論文では協力者をイニシャルで表記し，年齢や学校名など個人が特定されるおそれのある情報は記載していない。得られたデータは本研究の目的以外には使用しない。",
    "また，筆者自身の経験を記述する際にも，ホストファミリー，友人，教員など，記録に登場する第三者の氏名や，個人が特定されるおそれのある情報は記載せず，プライバシーに配慮した。付録として掲載したリストは筆者自身が作成した記録であり，第三者の個人情報は含まれていない。",
    "さらに，本研究で扱う出来事は，あくまで筆者個人が経験し，感じたことである。特定の国や民族，宗教に対する偏見を助長することのないよう，個人の経験をその国の人々全体の特徴として一般化しないように注意して記述した。",
]
eth.runs[0].text = add[0]
cur = eth._p
for t in add[1:]:
    np_ = copy.deepcopy(eth._p)
    for tt in np_.iter(qn("w:t")):
        tt.text = t
    cur.addnext(np_); cur = np_

# 3) 付録の画像を切り抜き
crops = {1: (330, 2650), 2: (315, 2600), 3: (318, 2600), 4: (315, 2600), 5: (370, 2595)}
def trim(im, y0, y1):
    g = im.convert("L")
    dark = [min(g.crop((20, y, 1280, y + 1)).getdata()) < 170 for y in range(y0, y1)]
    bands, s = [], None
    for k, dk in enumerate(dark + [False]):
        if dk and s is None: s = k
        if not dk and s is not None: bands.append((s + y0, k + y0)); s = None
    if bands[0][0] <= y0 + 3: bands = bands[1:]
    if bands[-1][1] >= y1 - 1: bands = bands[:-1]
    return im.crop((0, bands[0][0] - 25, im.width, bands[-1][1] + 25))
seen = False
for el in d.element.body:
    if el.tag == qn("w:p") and "".join(t.text or "" for t in el.iter(qn("w:t"))).strip() == "付録":
        seen = True
    if not seen or el.tag != qn("w:tbl"):
        continue
    for drawing in el.iter(qn("w:drawing")):
        blip = next(drawing.iter(qn("a:blip")))
        part = d.part.related_parts[blip.get(qn("r:embed"))]
        num = int(re.search(r"image(\d+)", str(part.partname)).group(1))
        im = Image.open(io.BytesIO(part.blob)).convert("RGB")
        assert im.size == (1320, 2868), im.size
        c = trim(im, *crops[num])
        buf = io.BytesIO(); c.save(buf, "PNG"); part._blob = buf.getvalue()
        ext = next(drawing.iter(qn("wp:extent")))
        cx = int(ext.get("cx")); cy = int(cx * c.height / c.width)
        ext.set("cy", str(cy))
        for e in drawing.iter(qn("a:ext")):
            if e.get("cx") == str(cx): e.set("cy", str(cy))

# 4) 付録の図の説明
cap = {"付録図1.": "付録図1.　リストの1〜61番（左：1〜29番，右：31〜61番）。30番は「フィジーでたこ焼きをしたこと」である。",
       "付録図2.": "付録図2.　リストの62〜120番（左：62〜92番，右：93〜120番）",
       "付録図3.": "付録図3.　リストの116〜139番と，留学を振り返った言葉"}
for p in d.paragraphs:
    for k, v in cap.items():
        if p.text.startswith(k):
            p.runs[0].text = v
            for r in p.runs[1:]: r.text = ""
d.save(out)
