"""表の列幅を調整し、セル内に読みやすい改行を入れる。usage: table_breaks.py <document.xml>"""
import re, sys, html
P = sys.argv[1]; x = open(P).read()
ctext = lambda c: html.unescape(''.join(re.findall(r'<w:t[^>]*>([^<]*)</w:t>', c.replace('<w:br/>', '<w:t>\n</w:t>'))))

def date_rule(s):
    if '\n' in s: return s
    if s.startswith('2019〜2021年'):
        return '2019〜\n2021年\n（毎年\n10〜11月，\n計3回）'
    s = re.sub(r'から(?=\d)', 'から\n', s, count=1)
    s = re.sub(r'(?<=[月日])〜(?=\d)', '\n〜', s, count=1)
    if '\n' not in s and len(s) >= 7:
        s = re.sub(r'^(\d{4}年)', r'\1\n', s)
    s = s.replace('（', '\n（', 1) if '（' in s and not s.startswith('（') else s
    s = re.sub(r'(?<!\n)〜帰国前', '\n〜帰国前', s)
    return s
arrow = lambda s: re.sub(r'\s*→\s*', '\n→', s).replace('再びショック期', '再び\nショック期')
paren = lambda s: re.sub(r'(?<=[^\n])（', '\n（', s, count=1)
def form(s):
    if '\n' in s: return s
    s = s.replace('・（', '（')
    s = s.replace('・', '\n', 1) if '・' in s else s
    return paren(s)

TABLES = {
    ('時期', '出来事', '段階', '当時の気持ち・考え', '受け入れられたか'):
        ([1150, 2100, 1400, 2250, 1500], {0: date_rule, 2: arrow, 4: paren}, {4: '受け入れ\nられたか'}),
    ('時期', '出来事', '段階', '当時の気持ち・考え'):
        ([1250, 2900, 1400, 2850], {0: date_rule, 2: arrow}, {}),
    ('時期', '国', '期間・形態', '主な経験'):
        ([1900, 1500, 2300, 2700], {0: date_rule, 1: paren, 2: form}, {}),
    ('衝突の種類', '具体例（国）', 'なぜ起きたか', 'どう乗り越えたか', '今どう思うか'):
        ([1150, 1700, 1600, 1975, 1975], {}, {0: '衝突の\n種類'}),
    ('留学先', '日本との違いが大きい点', '衝突が起きやすい場面', '筆者の経験'):
        ([1100, 2300, 2500, 2500], {}, {}),
}

def set_cell_text(c, s):
    # 単一ランのセルのみ書き換える（上付き文字などがあるセルはそのまま）
    runs = re.findall(r'<w:r>.*?</w:r>', c, re.S)
    if len(runs) != 1 or '<w:t' not in runs[0]: return c
    r = runs[0]
    rpr = re.search(r'<w:rPr>.*?</w:rPr>', r, re.S)
    body = '<w:br/>'.join('<w:t xml:space="preserve">' + html.escape(p, quote=False) + '</w:t>' for p in s.split('\n'))
    nr = '<w:r>' + (rpr.group(0) if rpr else '') + body + '</w:r>'
    return c.replace(r, nr, 1)

count = 0
for tbl in re.findall(r'<w:tbl>.*?</w:tbl>', x, re.S):
    rows = re.findall(r'<w:tr[ >].*?</w:tr>', tbl, re.S)
    if not rows: continue
    head = tuple(ctext(c).replace('\n', '') for c in re.findall(r'<w:tc>.*?</w:tc>', rows[0], re.S))
    if head not in TABLES: continue
    widths, rules, hdr = TABLES[head]
    assert abs(sum(widths) - 8400) < 5
    nt = tbl
    grid = re.search(r'<w:tblGrid>.*?</w:tblGrid>', nt, re.S).group(0)
    nt = nt.replace(grid, '<w:tblGrid>' + ''.join(f'<w:gridCol w:w="{w}"/>' for w in widths) + '</w:tblGrid>')
    for ri, r in enumerate(rows):
        cells = re.findall(r'<w:tc>.*?</w:tc>', r, re.S)
        assert len(cells) == len(widths) and 'gridSpan' not in r
        nr = r
        for ci, c in enumerate(cells):
            c2 = re.sub(r'(<w:tcW w:type="dxa" w:w=")\d+"', rf'\g<1>{widths[ci]}"', c)
            s = ctext(c2)
            if ri == 0 and ci in hdr: s2 = hdr[ci]
            elif ri > 0 and ci in rules: s2 = rules[ci](s)
            else: s2 = s
            if s2 != s: c2 = set_cell_text(c2, s2)
            nr = nr.replace(c, c2, 1)
        nt = nt.replace(r, nr, 1)
    x = x.replace(tbl, nt, 1); count += 1
open(P, 'w').write(x)
print('tables adjusted:', count)
