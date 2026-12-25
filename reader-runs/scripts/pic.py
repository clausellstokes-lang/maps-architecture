import json,sys
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP
import colorsys,random
out=sys.argv[1]; half=float(sys.argv[2])*100; fs=sys.argv[3:]
n=len(fs); fig,ax=plt.subplots(1,n,figsize=(9*n,9),squeeze=False)
for a,f in zip(ax[0],fs):
    d=json.load(open(f)); random.seed(3)
    for w in d['water']: a.add_patch(MP(w,color='#a8c8e8'))
    for x in d['districts']:
        c=colorsys.hsv_to_rgb(random.random(),.25,.95)
        for r in x['rings']:
            if x['stage']: a.add_patch(MP(r,fc=c,ec='#999',lw=.5))
    st=d['stages']
    for s in st:
        if s.get('outline'): a.add_patch(MP(s['outline'],fill=False,ec='#c60' if not s['walled'] else '#888',lw=1))
        if s.get('wall'): a.add_patch(MP(s['wall'],fill=False,ec='k',lw=2.2))
    for w in d['ways']:
        if len(w['pts'])<2: continue
        x,y=zip(*w['pts']); main=w['c'] in('primary','through')
        a.plot(x,y,color={1:'#b00',2:'#06c',3:'#080'}[w['s']] if main else '#555',lw=1.6 if main else .5)
    for p in d['decks']: a.plot(p[0::2],p[1::2],color='m',lw=4,alpha=.5)
    a.set_xlim(-half,half);a.set_ylim(-half,half);a.set_aspect('equal');a.set_title(d['spec'])
plt.tight_layout();plt.savefig(out,dpi=70)
