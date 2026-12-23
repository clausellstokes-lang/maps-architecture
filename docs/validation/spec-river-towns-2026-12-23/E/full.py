"""draws whole towns (districts, blocks, ways) from FULL=1 records side by side: full.py out.png file sel..."""
import json,sys
from PIL import Image,ImageDraw
out,files,*sel=sys.argv[1:]; R={}
for f in files.split(','):
    for l in open(f):
        d=json.loads(l)
        if d.get('full'): R[f"{d['kind']}:{d['seed']}:{'R' if 'RIBBON' in d['tag'] else 'c'}"]=d
S=1000; im=Image.new('RGB',(S*len(sel),S),'#f7f1e4')
for i,k in enumerate(sel):
    d=R[k]; cx,cy=d['centre']; E=155000; sub=Image.new('RGB',(S,S),'#f7f1e4'); h=ImageDraw.Draw(sub); Q=lambda p:(S/2+(p[0]-cx)/E*S/2,S/2-(p[1]-cy)/E*S/2)
    for w in d['water']: h.polygon([Q(p) for p in w],fill='#8fb0c4')
    pal=['#e8c9a0','#d9b38c','#cfd6a8','#b8cfae','#e3b7a0','#d6c3d9','#c2cfe0','#eadf9e']; kinds={}
    for x in d['full']['dis']:
        c=kinds.setdefault(x['kind'],pal[len(kinds)%8])
        for r in x['rings']:
            if len(r)>2: h.polygon([Q(p) for p in r],fill=c)
    for b in d['full']['blocks']:
        for r in b['rings']:
            if len(r)>2: h.polygon([Q(p) for p in r],outline='#8a7a66')
    for w in d['full']['allways']:
        if len(w['pts'])>1: h.line([Q(p) for p in w['pts']],fill={'primary':'#7a3b1a','through':'#7a3b1a','secondary':'#b0713e'}.get(w['c'],'#a89070'),width=3 if w['c'] in('primary','through') else 1)
    for w in d['walls']: h.line([Q(p) for p in w['ring']+w['ring'][:1]],fill='#1a1614',width=3)
    y=8
    h.text((8,y),k,fill='black')
    for kk,c in kinds.items(): y+=14; h.rectangle([8,y,18,y+10],fill=c); h.text((22,y),kk,fill='black')
    im.paste(sub,(S*i,0))
im.save(out)
