import json,sys
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
fs=sys.argv[2:]; fig,ax=plt.subplots(1,len(fs),figsize=(9*len(fs),9))
if len(fs)==1: ax=[ax]
for a,f in zip(ax,fs):
    d=json.load(open(f)); c=lambda r,k: [p[k]/100 for p in r]
    for w in d['water']: a.fill(c(w,'x'),c(w,'y'),color='#bcd6ee')
    o=d['outline']+d['outline'][:1]; a.plot(c(o,'x'),c(o,'y'),'r-',lw=1.5)
    a.fill(c(d['plaza'],'x'),c(d['plaza'],'y'),color='#ddb')
    for r in d['solved']: a.plot(c(r,'x'),c(r,'y'),'-',color='#aaa',lw=1)
    for r in d['roads']: a.plot(c(r,'x'),c(r,'y'),'k.-',lw=1,ms=4)
    a.plot(c(d['gates'],'x'),c(d['gates'],'y'),'bo',ms=5); a.set_aspect('equal'); a.set_title(f.split('/')[-1])
    xs=c(o,'x');ys=c(o,'y'); m=60; a.set_xlim(min(xs)-m,max(xs)+m); a.set_ylim(min(ys)-m,max(ys)+m)
plt.tight_layout(); plt.savefig(sys.argv[1],dpi=60)
