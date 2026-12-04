"""卒論docxを生田ゼミのテンプレート書式に合わせる変換スクリプト。
使い方: python3 apply_template.py <展開したdocxのディレクトリ> <abstract.txt>
"""
import re, sys, html

D = sys.argv[1]
ABSTRACT = open(sys.argv[2]).read().strip()
P = D + '/word/document.xml'
x = open(P).read()

# ---------- helpers ----------
Z2H = str.maketrans('０１２３４５６７８９ＡＢＣＤＥＦＧＨＩＪＫＬＭＮＯＰＱＲＳＴＵＶＷＸＹＺａｂｃｄｅｆｇｈｉｊｋｌｍｎｏｐｑｒｓｔｕｖｗｘｙｚ',
                    '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz')
def esc(s): return html.escape(s, quote=False)
def ptext(p): return html.unescape(''.join(re.findall(r'<w:t[^>]*>([^<]*)</w:t>', p)))
def run(s, b=False, i=False, sz=None, sup=False):
    rp = ''
    if b: rp += '<w:b/><w:bCs/>'
    if i: rp += '<w:i/><w:iCs/>'
    if sz: rp += f'<w:sz w:val="{sz}"/><w:szCs w:val="{sz}"/>'
    if sup: rp += '<w:vertAlign w:val="superscript"/>'
    return '<w:r>' + (f'<w:rPr>{rp}</w:rPr>' if rp else '') + f'<w:t xml:space="preserve">{esc(s)}</w:t></w:r>'
NOSNAP = '<w:snapToGrid w:val="0"/>'
def para(runs, jc=None, before=0, after=0, keep=False, ind='', snap=True, border=None):
    pp = ''
    if keep: pp += '<w:keepNext/>'
    if border: pp += f'<w:pBdr><w:{border} w:val="single" w:color="000000" w:sz="6" w:space="6"/></w:pBdr>'
    if not snap: pp += NOSNAP
    pp += f'<w:spacing w:before="{before}" w:after="{after}"/>'
    if ind: pp += ind
    if jc: pp += f'<w:jc w:val="{jc}"/>'
    return f'<w:p><w:pPr>{pp}</w:pPr>{runs}</w:p>'
LINE = 400  # 1行 = 20pt（35行/ページ）

# ---------- split body into top-level blocks ----------
bs = x.find('<w:body>') + len('<w:body>')
se = x.rfind('<w:sectPr')
head, body, tail = x[:bs], x[bs:se], x[se:]
blocks = re.findall(r'<w:tbl>.*?</w:tbl>(?=<w:p[ >]|<w:tbl>|$)|<w:p[ >](?:(?!<w:p[ >]).)*?</w:p>', body, re.S)
assert ''.join(blocks) == body, 'block split mismatch'

H1 = '<w:keepNext/><w:spacing w:after="280" w:before="480"/>'
H2 = '<w:keepNext/><w:spacing w:after="200" w:before="360"/>'
def kind(b):
    if b.startswith('<w:tbl>'): return 'tbl'
    if H1 in b: return 'h1'
    if H2 in b: return 'h2'
    return 'p'

def h1_text(t):
    t = t.translate(Z2H)
    m = re.match(r'^(\d+)[．.]\s*(.*)$', t)
    return f'{m.group(1)}.　{m.group(2)}' if m else t
def h2_text(t):
    t = t.translate(Z2H)
    m = re.match(r'^(\d+\.\d+(?:\.\d+)?)\s+(.*)$', t)
    return f'{m.group(1)}　{m.group(2)}' if m else t
def heading(t, before):
    return para(run(t, b=True), before=before, after=0, keep=True, snap=False)

# ---------- locate parts ----------
idx_first_h1 = next(i for i, b in enumerate(blocks) if kind(b) == 'h1')
toc_i = next(i for i, b in enumerate(blocks) if ptext(b) == '目次')
abs_i = next(i for i, b in enumerate(blocks) if ptext(b) == 'Abstract')
assert abs_i < toc_i < idx_first_h1

# table titles (in order of data tables)
TITLES = [
    'フィジーでの主な出来事と異文化適応の段階',
    '先行研究の課題と本研究で補うこと',
    '日本・ベトナム・フィジーの6次元スコアの比較',
    '留学先ごとの日本との違いと衝突が起きやすい場面',
    '衝突の種類と乗り越え方',
    '筆者の海外経験',
    'フィジーで初めて経験したことの種類別件数',
    'ベトナムでの時期ごとの出来事',
    'ベトナムで初めてやったこと・知ったこと・感じたこと',
]
SUB84 = {'留学の目的と意識していたこと': '8.4.1', '時期ごとの出来事': '8.4.2',
         'ベトナムで初めてやったこと・知ったこと・感じたこと': '8.4.3'}
CAT85 = re.compile(r'^(.+（\d+件）)$')

def caption(n, title):
    return (para(run(f'表{n}'), before=LINE, keep=True, snap=False) +
            para(run(title), keep=True, snap=False, after=60))

def apa_table(t):
    # 幅をテキスト幅(8400)に合わせる
    def scale(m): return f'{m.group(1)}{int(int(m.group(2)) * 8400 / 8504)}"'
    t = re.sub(r'(<w:tblW w:type="dxa" w:w=")(\d+)"', scale, t)
    t = re.sub(r'(<w:gridCol w:w=")(\d+)"', scale, t)
    t = re.sub(r'(<w:tcW w:type="dxa" w:w=")(\d+)"', scale, t)
    t = re.sub(r'<w:tblBorders>.*?</w:tblBorders>', '<w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders>', t, flags=re.S)
    t = re.sub(r'<w:shd [^>]*/>', '', t)
    rows = re.findall(r'<w:tr[ >].*?</w:tr>', t, re.S)
    for r_i, r in enumerate(rows):
        top = '<w:top w:val="single" w:color="000000" w:sz="8"/>' if r_i == 0 else '<w:top w:val="single" w:color="BFBFBF" w:sz="4"/>'
        if r_i == 0:
            bot = '<w:bottom w:val="single" w:color="000000" w:sz="8"/>'
        elif r_i == len(rows) - 1:
            bot = '<w:bottom w:val="single" w:color="000000" w:sz="8"/>'
        else:
            bot = '<w:bottom w:val="single" w:color="BFBFBF" w:sz="4"/>'
        if r_i == 1:
            top = '<w:top w:val="single" w:color="000000" w:sz="8"/>'
        nb = f'<w:tcBorders>{top}<w:left w:val="nil"/>{bot}<w:right w:val="nil"/></w:tcBorders>'
        nr = re.sub(r'<w:tcBorders>.*?</w:tcBorders>', nb, r, flags=re.S)
        t = t.replace(r, nr, 1)
    return t

def nosnap_all(b):
    # 表・注など行間指定のある段落はグリッドに合わせない
    return re.sub(r'<w:pPr>((?:<w:pStyle[^>]*/>)?(?:<w:keepNext/>)?(?:<w:numPr>.*?</w:numPr>)?(?:<w:pBdr>.*?</w:pBdr>)?)(?=<w:spacing)', lambda m: '<w:pPr>' + m.group(1) + NOSNAP, b, flags=re.S)

out = []
tno = 0
data_tables_seen = 0
prev_kind = None
i = 0
while i < len(blocks):
    b = blocks[i]; k = kind(b); t = ptext(b)
    # 旧Abstractページ（Abstract〜目次前の改ページ）を削除
    if abs_i <= i < toc_i:
        i += 1; continue
    # 本文1章の直前に、テンプレートの1ページ目（題目・要約）を入れる
    if i == idx_first_h1:
        out.append('__TITLE_BLOCK__')
    if k == 'h1':
        txt = h1_text(t)
        if txt == '参考文献':
            out.append('__ACK__')
        out.append(heading(txt, LINE)); prev_kind = 'h1'
    elif k == 'h2':
        out.append(heading(h2_text(t), 0 if prev_kind == 'h1' else LINE)); prev_kind = 'h2'
    elif k == 'tbl':
        if t.strip():
            data_tables_seen += 1
            if data_tables_seen <= len(TITLES):
                tno += 1
                out.append(caption(tno, TITLES[data_tables_seen - 1]))
            b2 = apa_table(b)
            out.append(nosnap_all(b2))
            if TITLES and data_tables_seen == 3:
                out.append(para(run('Note. ', i=True) + run('Hofstede et al.（2010）をもとに筆者作成'), snap=False, after=0))
        else:
            out.append(b)
        prev_kind = 'tbl'
    else:
        if t in SUB84:
            out.append(heading(f'{SUB84[t]}　{t}', LINE)); prev_kind = 'h3'
            i += 1; continue
        if CAT85.match(t) and '<w:b/>' in b and i + 1 < len(blocks) and kind(blocks[i + 1]) == 'tbl':
            tno += 1
            out.append(caption(tno, f'フィジーで初めて経験したこと：{t}'))
            # 次の表には別のキャプションを付けない
            data_tables_seen_before = data_tables_seen
            nb = blocks[i + 1]
            out.append(nosnap_all(apa_table(nb)))
            data_tables_seen = max(data_tables_seen, len(TITLES))  # 以降の表は8.5扱い
            i += 2; prev_kind = 'tbl'; continue
        # 本文段落
        if '<w:pPr><w:spacing w:after="160" w:line="340"/></w:pPr>' in b:
            b = b.replace('<w:pPr><w:spacing w:after="160" w:line="340"/></w:pPr>',
                          '<w:pPr><w:spacing w:before="0" w:after="0"/><w:ind w:firstLine="210"/><w:jc w:val="both"/></w:pPr>')
        elif 'ListParagraph' in b or 'w:line="340"' in b:
            b = re.sub(r' w:line="3[24]0"', '', b)
            b = b.replace('w:after="80"', 'w:after="0"').replace('w:after="160"', 'w:after="0"')
        elif re.search(r'<w:spacing [^>]*w:line=', b) or '<w:spacing w:after="120"/>' in b:
            b = nosnap_all(b)
        out.append(b)
        prev_kind = 'p'
    i += 1

# ---------- title block (template page 1) ----------
abs_p = para(run(ABSTRACT, sz=24), jc='both', ind='<w:ind w:firstLine="480"/>', snap=False)
TB = ''.join([
    para(run('異文化適応から異文化享受へ', b=True, sz=28), jc='center', snap=False),
    para(run('―フィジーとベトナムでの留学経験を通じた意識の変容―', b=True, sz=28), jc='center', snap=False),
    para(run('福井　心愛', sz=24), jc='center', before=200, snap=False),
    para(run('文教大学国際学部国際観光学科生田ゼミナール'), jc='center', snap=False),
    para(run('From Cross-Cultural Adaptation to Cross-Cultural Enjoyment: The Transformation of Awareness Through Study Abroad in Fiji and Vietnam', b=True, sz=24), jc='center', before=300, snap=False),
    para(run('FUKUI, Kokoa', sz=24), jc='center', before=200, snap=False),
    para(run('Ikuta Seminar, Department of International Tourism,', i=True, sz=24), jc='center', snap=False),
    para(run('Faculty of International Studies', i=True, sz=24), jc='center', snap=False, after=200, border='bottom'),
    para(run('Abstract', b=True, sz=24), before=200, snap=False),
    abs_p,
    para(run('Keywords:', b=True, i=True, sz=24) + run(' cross-cultural adaptation, cross-cultural enjoyment, culture shock, U-curve, study abroad', sz=24), before=240, after=200, snap=False, border='bottom'),
])
ACK = (heading('謝辞', LINE) +
       para(run('本研究の実施にあたっては，文教大学国際学部の生田先生にご指導をいただいた。また，インタビューには留学経験者1名に協力いただいた。フィジーとベトナムでお世話になったホストファミリー，先生方，友人の皆様にも，心から感謝を申し上げたい。'),
            ind='<w:ind w:firstLine="210"/>', jc='both'))
body2 = ''.join(out).replace('__TITLE_BLOCK__', TB).replace('__ACK__', ACK)

# ---------- references: APA7 + テンプレート（英和混合のアルファベット順） ----------
refs = list(re.finditer(r'<w:p>(?:(?!<w:p>).)*?<w:ind w:left="720" w:hanging="720"/>.*?</w:p>', body2, re.S))
assert len(refs) == 11, len(refs)
links = {}
for m in refs:
    hl = re.search(r'<w:hyperlink.*?</w:hyperlink>', m.group(0), re.S)
    links[ptext(m.group(0))[:12]] = hl.group(0) if hl else ''
def L(prefix):
    k = [k for k in links if k.startswith(prefix)]; assert len(k) == 1, prefix; return links[k[0]]
E, J = 24, 21
R = [  # (runs, url-hyperlink)
    (run("Government of Fiji. (2020, March 19). ", sz=E) + run("PM Bainimarama's statement on the first COVID-19 case in Fiji", i=True, sz=E) + run(". ", sz=E), L('Government')),
    (run("Hall, E. T. (1976). ", sz=E) + run("Beyond culture", i=True, sz=E) + run(". Anchor Press/Doubleday.", sz=E), ''),
    (run("Hofstede, G., Hofstede, G. J., & Minkov, M. (2010). ", sz=E) + run("Cultures and organizations: Software of the mind", i=True, sz=E) + run(" (3rd ed.). McGraw-Hill.", sz=E), ''),
    (run("Hofstede Insights. (2023). ", sz=E) + run("Country comparison tool", i=True, sz=E) + run(". ", sz=E), L('Hofstede Ins')),
    (run("Lysgaard, S. (1955). Adjustment in a foreign society: Norwegian Fulbright grantees visiting the United States. ", sz=E) + run("International Social Science Bulletin, 7", i=True, sz=E) + run(", 45–51.", sz=E), ''),
    (run("文部科学省 (2024).『トビタテ！留学JAPAN「新・日本代表プログラム」応募状況及び今後の募集スケジュールについて』 ", sz=J), L('文部科学省 (2024')),
    (run("文部科学省 (2025).『日本人学生の海外留学状況及び外国人留学生の在籍状況』 ", sz=J), L('文部科学省 (2025')),
    (run("長井進 (1988).「外国人交換留学高校生の日本における適応過程」", sz=J) + run("心理学研究, 59", i=True, sz=J) + run("(1), 37–44. ", sz=J), L('長井進')),
    (run("日本学生支援機構 (2025).『2023（令和5）年度日本人学生留学状況調査』 ", sz=J), L('日本学生支援機構')),
    (run("Oberg, K. (1960). Cultural shock: Adjustment to new cultural environments. ", sz=E) + run("Practical Anthropology, 7", i=True, sz=E) + run("(4), 177–182. ", sz=E), L('Oberg')),
    (run("佐々木ひとみ・水野治久 (2000).「外国人研修生の異文化適応に関する縦断的分析」", sz=J) + run("日本語国際センター紀要, 10", i=True, sz=J) + run(". ", sz=J), L('佐々木')),
]
newrefs = ''.join(para(r_ + h, ind='<w:ind w:left="720" w:hanging="720"/>', snap=False, after=60) for r_, h in R)
body2 = body2[:refs[0].start()] + newrefs + body2[refs[-1].end():]

x = head + body2 + tail

# ---------- TOC: 謝辞を参考文献の前に ----------
toc_ref = re.search(r'<w:p>(?:(?!<w:p>).)*?<w:t[^>]*>参考文献</w:t></w:r></w:p>', x, re.S)
if toc_ref:
    p = toc_ref.group(0)
    x = x[:toc_ref.start()] + p.replace('>参考文献<', '>謝辞<') + x[toc_ref.start():]

# ---------- text-level: TOC numbering, punctuation, widths ----------
def fix_t(m):
    s = html.unescape(m.group(2))
    s = s.replace('、', '，').translate(Z2H)
    s = re.sub(r'^(\d+)[．]\s*', lambda mm: f'{mm.group(1)}.　', s)
    s = re.sub(r'^(\d+\.\d+) (?=\S)', r'\1　', s)
    s = s.replace('わけじゃない', 'わけではない')
    return m.group(1) + esc(s) + '</w:t>'
x = re.sub(r'(<w:t(?: [^>]*)?>)([^<]*)</w:t>', fix_t, x)

# ---------- appendix captions ----------
x = re.sub(r'付録図(\d)　', r'付録図\1.　', x)
x = x.replace('（左：59〜93番，右：91〜123番）。122番の「ニュージーランド経由で行ったこと」は記録の誤りで，正しくはシドニー経由で帰国した（8.5を参照）',
              '（左：59〜93番，右：91〜123番）</w:t></w:r></w:p><w:p><w:pPr><w:spacing w:before="0" w:after="240"/><w:ind w:firstLine="210"/></w:pPr><w:r><w:t xml:space="preserve">なお，122番の「ニュージーランド経由で行ったこと」は記録の誤りで，正しくはシドニー経由で帰国した（8.5を参照）。')
x = re.sub(r'(<w:t xml:space="preserve">付録図\d\.)', r'\1', x)

# 注の見出しを次の行と同じページに / 表紙の英語タイトル
x = x.replace('<w:pPr><w:pBdr><w:top w:val="single" w:color="999999" w:sz="4" w:space="4"/></w:pBdr>', '<w:pPr><w:keepNext/><w:pBdr><w:top w:val="single" w:color="999999" w:sz="4" w:space="4"/></w:pBdr>')
x = x.replace('The Transformation of Awareness through Study Abroad', 'The Transformation of Awareness Through Study Abroad')

# ---------- fonts & section ----------
x = x.replace('w:ascii="游明朝"', 'w:ascii="Times New Roman"').replace('w:hAnsi="游明朝"', 'w:hAnsi="Times New Roman"')
x = re.sub(r'<w:pgMar [^>]*/>', '<w:pgMar w:top="1418" w:right="1753" w:bottom="1418" w:left="1753" w:header="708" w:footer="708" w:gutter="0"/>', x)
x = re.sub(r'<w:docGrid [^>]*/>', '<w:docGrid w:type="linesAndChars" w:linePitch="400" w:charSpace="0"/>', x)
open(P, 'w').write(x)

S = D + '/word/styles.xml'
s = open(S).read()
s = s.replace('w:ascii="游明朝"', 'w:ascii="Times New Roman"').replace('w:hAnsi="游明朝"', 'w:hAnsi="Times New Roman"')
open(S, 'w').write(s)
print('tables captioned:', tno)
