# 表紙をゼミ指定の形式（タイトル＋所属・氏名・学籍番号・ゼミ・提出日・発表日の和英併記）に作り直す
# 使い方: python3 cover_fix.py 入力.docx 出力.docx
import sys
from docx import Document
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls, qn
src, out = sys.argv[1], sys.argv[2]
d = Document(src)
body = d.element.body
# 最初の改ページ段落（表紙の終わり）より前をすべて消す
anchor = None
for p in d.paragraphs:
    if any(br.get(qn("w:type")) == "page" for br in p._p.iter(qn("w:br"))):
        anchor = p._p
        break
assert anchor is not None
for el in list(body):
    if el is anchor:
        break
    body.remove(el)

def para(text, size, bold=False, before=0, line=None):
    b = "<w:b/><w:bCs/>" if bold else ""
    ln = f' w:line="{line}" w:lineRule="exact"' if line else ""
    xml = (f'<w:p {nsdecls("w")}><w:pPr><w:snapToGrid w:val="0"/><w:spacing w:before="{before}" w:after="0"{ln}/>'
           f'<w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Yu Mincho" w:cs="Times New Roman"/>'
           f'{b}<w:sz w:val="{size}"/><w:szCs w:val="{size}"/></w:rPr><w:t xml:space="preserve">{text}</w:t></w:r></w:p>')
    anchor.addprevious(parse_xml(xml))

para("異文化適応から異文化享受へ", 44, True, before=2600, line=660)
para("―フィジーとベトナムでの留学経験を通じた意識の変容―", 30, True, before=300, line=480)
para("From Cross-Cultural Adaptation to Cross-Cultural Enjoyment:", 28, True, before=420, line=420)
para("The Transformation of Awareness Through Study Abroad", 28, True, line=420)
para("in Fiji and Vietnam", 28, True, line=420)
info = ["文教大学国際学部国際観光学科",
        "Department of International Tourism Management",
        "Faculty of International Studies, Bunkyo University",
        "福井　心愛",
        "Kokoa FUKUI",
        "学籍番号 / Student ID Number: C2w51108",
        "専門ゼミナール: 生田祐子教授",
        "Academic Supervisor: Professor Yuko IKUTA",
        "提出日: 2026 年 12 月 25 日",
        "Date Submitted: December 25, 2026",
        "発表日:　　　　年　　月　　日",
        "Date of Presentation:"]
for i, t in enumerate(info):
    para(t, 21, before=(2200 if i == 0 else 0), line=330)
d.save(out)
