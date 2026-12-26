"""bands.py <picture.png> [towns] : by band, six cities: quarters, land, blocks' depth and number, today's reading of a quarter (its mean, `full`) against its place in the town's order (`rank1`: p between the cumulative shares;
`rank2`: p turned back into a prosperity value). A quarter's land = the field cells (32 m) S6 gave it. The label is the band the reading puts the quarter in. forms.one gives the towns' other rows."""
import json,os,sys,collections
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); PNG=(sys.argv[1:] or ['']) [0]; T=sys.argv[2:] or ['integrated-1','integrated-2','integrated-3','integrated-4','river-1','relief-3000-1']; sys.argv=sys.argv[:1]
from multiprocessing import Pool
from forms import one
from detail import rect,area,q
W='/home/user/maps-scratch/'; B=['squalid','poor','modest','comfortable','prosperous','rich']; SH=[.011,.011,.217,.435,.217,.109]; CUM=[.011,.022,.239,.674,.891]
bof=lambda v,c: B[sum(v>=x for x in c)]
def load(n,t):
    f=f'{W}{n}/{t}.json'
    if not os.path.exists(f): return None
    j=json.load(open(f)); Q=json.load(open(f'{W}rank1/{t}.json'))['quarters']; lab={}
    for x in Q['quarters']: lab[x['id']]=bof(x['p'],CUM) if n!='full' else bof(x['mean'],Q['cuts'])
    ids={b['district'] for b in j['doc']['blocks']}; assert ids<=set(lab),(n,t)
    return j,Q,lab
def main():
    N=['full','rank1','rank2']; K=[(n,t) for n in N for t in T if os.path.exists(f'{W}{n}/{t}.json') and os.path.exists(f'{W}rank1/{t}.json')]
    with Pool(3) as po: R=dict(zip(K,po.map(one,[f'{W}{n}/{t}.json' for n,t in K],1)))
    print('| town | reading | '+' | '.join(B)+' |\n|---|---|'+'---|'*6)
    tot={}
    for n,t in sorted(K,key=lambda k:(T.index(k[1]),N.index(k[0]))):
        j,Q,lab=load(n,t); c=collections.Counter(lab.values()); print(f"| {t} | {n} | "+' | '.join(str(c[b]) for b in B)+' |') if n!='rank2' else None
        S=tot.setdefault(n,{b:{'q':0,'land':0,'d':[],'a':[]} for b in B}); land=0
        for x in Q['quarters']: S[lab[x['id']]]['q']+=1; S[lab[x['id']]]['land']+=x['cells']
        for b in j['doc']['blocks']:
            if b.get('content') in('square','green','yard') or not b['ring']: continue
            s=S[lab[b['district']]]; s['d'].append(rect(b['ring'])[0]); s['a'].append(area(b['ring']))
    print('\n| band | its share of land | reading | quarters | share of land | blocks | block depth p10 / p50 / p90 m | block area p50 m2 | blocks a hectare of the quarter |\n|---|---|---|---|---|---|---|---|---|')
    for i,b in enumerate(B):
        for n in N:
            if n not in tot: continue
            s=tot[n][b]; L=sum(x['land'] for x in tot[n].values()); d=s['d']
            print(f"| {b} | {SH[i]:.3f} | {n} | {s['q']} | {s['land']/L:.3f} | {len(d)} | "+(f"{q(d,.1):.1f} / {q(d,.5):.1f} / {q(d,.9):.1f} | {q(s['a'],.5):.0f} | {len(d)/(s['land']*0.1024):.2f} |" if d else '– | – | – |'))
    print('\n| town | reading | blocks | blocks a walled ha | court share | alleys | back lanes | four-arm share | lane km | over the S8/S9 bound, refusals, bugs |\n|---|---|---|---|---|---|---|---|---|---|')
    for t in T:
        for n in N:
            x=R.get((n,t))
            if x: j=json.load(open(f'{W}{n}/{t}.json')); print(f"| {t} | {n} | {len(j['doc']['blocks'])} | {x['perHa']:.2f} | {x['court']/x['deep']:.3f} | {x['alley']} | {x['lane']} | {x['j4']/(x['j3']+x['j4']):.3f} | {x['laneM']/1000:.1f} | {x['bad']} |")
    for n in N:
        X=[R[k]['laneM'] for k in R if k[0]==n]; print(f"{n}: {len(X)} cities, lane km {sum(X)/1000:.1f}") if X else None
    if PNG: pic('integrated-4' if 'integrated-4' in T else T[0])
def pic(t):
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt; from matplotlib.patches import Polygon
    C=dict(zip(B,['#5b3a8c','#8a6bb8','#8fb8de','#f3e3b3','#f0a04b','#b5301f'])); fig,ax=plt.subplots(1,2,figsize=(15,8.4))
    for a,(n,tt) in zip(ax,(('full',"before: a quarter's mean value"),('rank1',"after: its place in the town's order"))):
        j,Q,lab=load(n,t)
        for b in (b for b in j['doc']['blocks'] if b['ring']): a.add_patch(Polygon([(p['x']/100,p['y']/100) for p in b['ring']],fc=C[lab[b['district']]],ec='#444',lw=.35))
        w=j['doc']['wall']; a.plot([p['x']/100 for p in w+w[:1]],[p['y']/100 for p in w+w[:1]],color='#222',lw=1.6); c=collections.Counter(lab.values())
        a.set_title(f"{t}, {tt}\nquarters: "+', '.join(f'{c[b]} {b}' for b in B if c[b]),fontsize=10); a.set_aspect('equal'); a.autoscale(); a.axis('off')
    fig.legend([plt.Rectangle((0,0),1,1,fc=C[b],ec='#444') for b in B],B,ncol=6,loc='lower center',frameon=False); plt.tight_layout(rect=(0,.04,1,1)); plt.savefig(PNG,dpi=160)
if __name__=='__main__': main()
