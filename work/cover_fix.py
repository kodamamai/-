# 表紙をゼミ指定の形式（タイトル＋所属・氏名・学籍番号・ゼミ・提出日の和英併記）に差し替える
import sys, copy
from docx import Document
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls
src, out = sys.argv[1], sys.argv[2]
d = Document(src)
ps = d.paragraphs
assert ps[0].text.startswith("異文化適応から異文化享受へ") and "福井" in ps[6].text
anchor = ps[7]._p
for p in ps[0:7]:
    p._p.getparent().remove(p._p)

def para(text, size, bold=False, before=0, line=None):
    b = "<w:b/><w:bCs/>" if bold else ""
    ln = f' w:line="{line}" w:lineRule="exact"' if line else ""
    xml = (f'<w:p {nsdecls("w")}><w:pPr><w:snapToGrid w:val="0"/><w:spacing w:before="{before}" w:after="0"{ln}/>'
           f'<w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Yu Mincho" w:cs="Times New Roman"/>'
           f'{b}<w:sz w:val="{size}"/><w:szCs w:val="{size}"/></w:rPr><w:t xml:space="preserve">{text}</w:t></w:r></w:p>')
    anchor.addprevious(parse_xml(xml))

para("異文化適応から異文化享受へ", 28, True, before=3600, line=480)
para("―フィジーとベトナムでの留学経験を通じた意識の変容―", 24, True, before=240, line=420)
para("From Cross-Cultural Adaptation to Cross-Cultural Enjoyment:", 24, True, before=300, line=380)
para("The Transformation of Awareness Through Study Abroad in Fiji and Vietnam", 24, True, line=380)
info = ["文教大学国際学部国際観光学科",
        "Department of International Tourism Management",
        "Faculty of International Studies, Bunkyo University",
        "福井　心愛",
        "Kokoa FUKUI",
        "学籍番号 / Student ID Number: C2w51108",
        "専門ゼミナール: 生田祐子教授",
        "Academic Supervisor: Professor Yuko IKUTA",
        "提出日: 2026 年 12 月 25 日",
        "Date Submitted: December 25, 2026"]
for i, t in enumerate(info):
    para(t, 21, before=(2800 if i == 0 else 0), line=330)
d.save(out)
