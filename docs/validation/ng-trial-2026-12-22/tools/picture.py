"""picture.py <out.png> <cx m> <cy m> <half m> <title=town.json> ... : the same window side by side, blocks by interior, lanes and streets"""
import json,sys
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt; from matplotlib.patches import Polygon
o,cx,cy,h=sys.argv[1],*map(float,sys.argv[2:5]); A=sys.argv[5:]; fig,ax=plt.subplots(1,len(A),figsize=(6.2*len(A),6.6)); ax=[ax] if len(A)==1 else ax; COL={'court':'#e9d8a6','rear_plots':'#cfd8dc','back_lane':'#b7e4c7','through_alley':'#ffcdb2','plots':'#f1f1f1'}
for a,s in zip(ax,A):
    t,f=s.split('=',1); j=json.load(open(f)); ids=set(j['laneIds'])
    for b in j['doc']['blocks']: a.add_patch(Polygon([(p['x']/100,p['y']/100) for p in b['ring']],fc=COL.get(b['interior'],'#fff'),ec='#777',lw=.6))
    for w in j['doc']['ways']: a.plot([p['x']/100 for p in w['line']],[p['y']/100 for p in w['line']],color='#c1121f' if w['id'].split('#')[0] in ids else '#1d3557',lw=1.1 if w['id'].split('#')[0] in ids else 2.6)
    a.set_xlim(cx-h,cx+h); a.set_ylim(cy-h,cy+h); a.set_aspect('equal'); a.set_title(t); a.set_xticks([]); a.set_yticks([])
fig.legend([plt.Rectangle((0,0),1,1,fc=c,ec='#777') for c in COL.values()],['court','rear plots','back lane','through alley','plots'],ncol=5,loc='lower center'); plt.tight_layout(rect=(0,.05,1,1)); plt.savefig(o,dpi=110)
