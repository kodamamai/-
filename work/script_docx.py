# 英語スクリプト（txt）を卒論と同じフォント（Times New Roman＋游明朝）のWordにする
import sys
from docx import Document
from docx.shared import Pt, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
src, out = sys.argv[1], sys.argv[2]
blocks = [b.strip().split('\n', 1) for b in open(src, encoding='utf-8').read().strip().split('\n\n')]
titles = ["表紙", "自己紹介：3つの国で暮らしてきました", "なぜフィジーに行ったの？", "フィジーは英語が公用語", "フィジーの学校",
          "ベトナム：FPT大学ってどんな大学？", "FPT大学の授業", "FPT大学で、どうやって英語を学んだ？", "写真で見る、2つの国", "私が英語を身につけた、たった一つの事実"]
d = Document()
sec = d.sections[0]; sec.page_height = Cm(29.7); sec.page_width = Cm(21.0)
for m in ('top_margin', 'bottom_margin', 'left_margin', 'right_margin'): setattr(sec, m, Cm(2.5))
st = d.styles['Normal']; st.font.name = 'Times New Roman'; st.font.size = Pt(12)
rf = st.element.rPr.get_or_add_rFonts(); rf.set(qn('w:eastAsia'), '游明朝')
def run(p, t, size=12, bold=False):
    r = p.add_run(t); r.font.size = Pt(size); r.bold = bold; r.font.name = 'Times New Roman'
    r._r.get_or_add_rPr().get_or_add_rFonts().set(qn('w:eastAsia'), '游明朝')
p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; run(p, 'Global English 発表 英語スクリプト', 16, True)
p = d.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; run(p, 'フィジーとベトナムでの留学経験からの英語学習　福井　心愛', 11)
for (h, t), ja in zip(blocks, titles):
    p = d.add_paragraph(); p.paragraph_format.space_before = Pt(14); p.paragraph_format.space_after = Pt(4); run(p, f'{h}　{ja}', 12, True)
    p = d.add_paragraph(); p.paragraph_format.line_spacing = 1.5; run(p, t, 12)
d.save(out)
