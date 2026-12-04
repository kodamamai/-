"""目次にページ番号を付ける。usage: toc_pages.py <document.xml> <rendered.pdf>"""
import re, sys, subprocess, html
P, PDF = sys.argv[1], sys.argv[2]
x = open(P).read()
pages = subprocess.run(['pdftotext', '-layout', PDF, '-'], capture_output=True, text=True).stdout.split('\f')
norm = lambda s: re.sub(r'\s+', '', s)
npages = [norm(p) for p in pages]
ps = list(re.finditer(r'<w:p[ >](?:(?!<w:p[ >]).)*?</w:p>', x, re.S))
txt = lambda m: html.unescape(''.join(re.findall(r'<w:t[^>]*>([^<]*)</w:t>', re.sub(r'<w:r><w:tab/></w:r><w:r>(?:<w:rPr>.*?</w:rPr>)?<w:t[^>]*>\d+</w:t></w:r>', '', m.group(0)))))
k0 = next(i for i, m in enumerate(ps) if txt(m) == '目次')
toc = []
for m in ps[k0 + 1:]:
    if 'w:type="page"' in m.group(0): break
    if txt(m).strip(): toc.append(m)
# 目次ページの範囲（目次の最後の項目が出るページ）を飛ばして検索
start = next(i for i, p in enumerate(npages) if '目次' in p[:40])
last_toc = max(i for i, p in enumerate(npages) if norm(txt(toc[-1])) in p and i < start + 3)
out = x; cur = last_toc + 1
for m in toc:
    t = norm(txt(m))
    t = re.sub(r'\t.*$', '', t)
    pg = None
    for i in range(cur, len(npages)):
        if t[:25] in npages[i]: pg = i; break
    assert pg is not None, t
    cur = pg
    p = re.sub(r'<w:r><w:tab/></w:r><w:r>(?:<w:rPr>.*?</w:rPr>)?<w:t[^>]*>\d+</w:t></w:r>', '', m.group(0))
    p = re.sub(r'<w:tabs>.*?</w:tabs>', '', p)
    p = p.replace('<w:pPr>', '<w:pPr><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="8400"/></w:tabs>', 1)
    p = p.replace('</w:p>', f'<w:r><w:tab/></w:r><w:r><w:t>{pg + 1}</w:t></w:r></w:p>')
    out = out.replace(m.group(0), p, 1)
    print(pg + 1, txt(m)[:30])
open(P, 'w').write(out)
