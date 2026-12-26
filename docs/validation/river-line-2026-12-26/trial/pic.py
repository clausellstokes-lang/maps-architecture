"""pic.py <out.png> <half m> <town:x:y> ...: the river before (left) and after (right), no names on it."""
import sys,json,glob
from PIL import Image, ImageDraw
def load(t): return {d['id']:d for f in glob.glob(f'/home/user/maps-scratch/waves/hx/{t}-?.jsonl') for d in map(json.loads,open(f))}
A,B=load('base'),load(sys.argv[1]); out=sys.argv[2]; S=int(sys.argv[3]); names=sys.argv[4:]
W=int(sys.argv[3]); im=Image.new('RGB',(2*W+30,len(names)*(W+20)-10),'white'); 
for r,n in enumerate(names):
    i,x,y,h=n.split(':'); x,y,h=float(x),float(y),float(h)
    for c,D in enumerate((A,B)):
        p=Image.new('RGB',(2*W,2*W),(236,229,210)); g=ImageDraw.Draw(p); m=lambda q:((q[0]/100-x+h)/(2*h)*2*W,(y+h-q[1]/100)/(2*h)*2*W)
        for w in D[i]['water']:
            g.polygon([m(q) for q in w[0]],fill=(120,160,190),outline=(40,70,100))
            for o in w[1:]: g.polygon([m(q) for q in o],fill=(236,229,210))
        im.paste(p.resize((W,W),Image.LANCZOS),(c*(W+20),r*(W+20)))
im.save(out)
