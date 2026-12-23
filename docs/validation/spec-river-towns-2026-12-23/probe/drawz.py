"""draw.py out.png title-by-title panels: draws towns of the jsonl; usage draw.py out.png file kind:seed:r[:tag] ..."""
import json,sys
from PIL import Image,ImageDraw,ImageFont
out,fn,*sel=sys.argv[1:]; recs={}
for f in fn.split(','):
    for l in open(f):
        d=json.loads(l)
        if 'walls' in d: recs[f"{d['kind']}:{d['seed']}:{d['r']}"+(f":{d['tag']}" if d.get('tag') else '')]=d
S=760; cols=min(4,len(sel)); rowsn=(len(sel)+cols-1)//cols
im=Image.new('RGB',(S*cols,S*rowsn),'#f7f1e4'); g=ImageDraw.Draw(im)
for i,k in enumerate(sel):
    d=recs[k]; ox,oy=S*(i%cols),S*(i//cols); cx,cy=d['centre'] or (0,0); E=100000 if '-f' not in fn else 250000
    P=lambda p:(ox+S/2+(p[0]-cx)/E*S/2,oy+S/2-(p[1]-cy)/E*S/2)
    sub=Image.new('RGB',(S,S),'#f7f1e4'); h=ImageDraw.Draw(sub); Q=lambda p:(S/2+(p[0]-cx)/E*S/2,S/2-(p[1]-cy)/E*S/2)
    for w in d['water']: h.polygon([Q(p) for p in w],fill='#8fb0c4')
    for s in d['stages']:
        if s.get('outline') : h.line([Q(p) for p in s['outline']+s['outline'][:1]],fill='#d9a441' if s['walled'] else '#9aa86a',width=2)
    for w in d['ways']:
        if len(w['pts'])>1: h.line([Q(p) for p in w['pts']],fill='#a08050' if (w['stage'] or 1)<=1 else ('#c06030' if w['stage']==2 else '#c090c0'),width=2)
    for w in d['walls']:
        h.line([Q(p) for p in w['ring']+w['ring'][:1]],fill='#1a1614',width=3)
        for p in w['main']: x,y=Q(p); h.ellipse([x-5,y-5,x+5,y+5],outline='#b02020',width=2)
    h.text((8,8),k,fill='black'); h.rectangle([0,0,S-1,S-1],outline='#ccc'); im.paste(sub,(ox,oy))
im.save(out)
