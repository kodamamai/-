"""Word互換修正: Normalスタイル追加, 全runにフォント明示, 目次をPAGEREFフィールド化"""
import re,sys
D=sys.argv[1]
F='<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="游明朝" w:cs="Times New Roman"/>'
# styles
s=open(D+'/word/styles.xml').read()
if 'w:styleId="Normal"' not in s:
    normal=('<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/>'
            '<w:pPr><w:widowControl w:val="0"/><w:jc w:val="both"/></w:pPr>'
            '<w:rPr>'+F+'<w:kern w:val="2"/><w:sz w:val="21"/><w:szCs w:val="21"/><w:lang w:val="en-US" w:eastAsia="ja-JP"/></w:rPr></w:style>'
            '<w:style w:type="character" w:default="1" w:styleId="DefaultParagraphFont"><w:name w:val="Default Paragraph Font"/><w:uiPriority w:val="1"/><w:semiHidden/><w:unhideWhenUsed/></w:style>')
    if 'w:styleId="DefaultParagraphFont"' in s:
        normal=normal[:normal.index('<w:style w:type="character"')]
    s=s.replace('</w:latentStyles>','</w:latentStyles>'+normal,1) if '</w:latentStyles>' in s else s.replace('</w:docDefaults>','</w:docDefaults>'+normal,1)
open(D+'/word/styles.xml','w').write(s)
# settings
t=open(D+'/word/settings.xml').read()
if '<w:updateFields' not in t:
    m=re.search(r'<w:(hdrShapeDefaults|footnotePr|endnotePr|compat|docVars|rsids|m:mathPr|themeFontLang|clrSchemeMapping|decimalSymbol|listSeparator)[ >/]',t)
    t=t[:m.start()]+'<w:updateFields w:val="true"/>'+t[m.start():]
open(D+'/word/settings.xml','w').write(t)
d=open(D+'/word/document.xml').read()
# fonts on every run
def fix(m):
    r=m.group(0)
    if '<w:rFonts' in r: return r
    if '<w:rPr>' in r: return r.replace('<w:rPr>','<w:rPr>'+F,1)
    return r.replace('<w:r>','<w:r><w:rPr>'+F+'</w:rPr>',1)
d=re.sub(r'<w:r>(?:(?!</w:r>).)*?</w:r>',fix,d,flags=re.S)
# TOC -> PAGEREF
ptext=lambda p:''.join(re.findall(r'<w:t[^>]*>([^<]*)</w:t>',p))
paras=list(re.finditer(r'<w:p>(?:(?!</w:p>).)*?</w:p>|<w:p [^>]*>(?:(?!</w:p>).)*?</w:p>',d,re.S))
toc=[m for m in paras if 'w:leader="dot"' in m.group(0) and re.search(r'<w:r>(?:<w:rPr>(?:(?!</w:rPr>).)*</w:rPr>)?<w:tab/></w:r>',m.group(0))]
end_toc=toc[-1].end()
reps=[];n=0
for m in toc:
    p=m.group(0)
    mm=re.search(r'(<w:r>(?:<w:rPr>(?:(?!</w:rPr>).)*?</w:rPr>)?<w:tab/></w:r>)<w:r>(<w:rPr>(?:(?!</w:rPr>).)*?</w:rPr>)?<w:t>(\d+)</w:t></w:r>',p)
    title=ptext(p[:mm.start()]).strip()
    tgt=next((q for q in paras if q.start()>end_toc and ptext(q.group(0)).strip()==title),None)
    if not tgt: print('NOT FOUND',title); continue
    n+=1; bm=f'_Toc{n:04d}'
    rp='<w:rPr>'+F+'</w:rPr>'
    fld=(mm.group(1)+f'<w:r>{rp}<w:fldChar w:fldCharType="begin"/></w:r><w:r>{rp}<w:instrText xml:space="preserve"> PAGEREF {bm} \\h </w:instrText></w:r>'
         f'<w:r>{rp}<w:fldChar w:fldCharType="separate"/></w:r><w:r>{rp}<w:t>{mm.group(3)}</w:t></w:r><w:r>{rp}<w:fldChar w:fldCharType="end"/></w:r>')
    reps.append((m.start()+mm.start(),m.start()+mm.end(),fld))
    q=tgt.group(0); i=q.find('</w:pPr>'); i=i+8 if i>=0 else q.find('>')+1
    reps.append((tgt.start()+i,tgt.start()+i,f'<w:bookmarkStart w:id="{900+n}" w:name="{bm}"/>'))
    j=tgt.end()-len('</w:p>')
    reps.append((j,j,f'<w:bookmarkEnd w:id="{900+n}"/>'))
for a,b,x in sorted(reps,key=lambda r:(-r[0],-r[1])): d=d[:a]+x+d[b:]
open(D+'/word/document.xml','w').write(d)
print('toc entries',len(toc),'linked',n)
