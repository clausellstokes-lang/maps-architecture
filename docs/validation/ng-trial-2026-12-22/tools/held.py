"""held.py : the held form at step 2/3 with the town's bands, nine cities, by the town's label; plain 2/3 beside it where it was run (six cities)."""
import sys,os,collections
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); sys.argv=sys.argv[:1]
from multiprocessing import Pool
from forms import one
from detail import q
W='/home/user/maps-scratch/'; T=['integrated-1','integrated-2','integrated-3','integrated-4','fusion-1','fusion-2','fusion-3','river-1','relief-3000-1']; ROW={'squalid':.546,'poor':.546,'modest':.444,'comfortable':.3195,'prosperous':.195,'rich':.096}; AL={'squalid':.298,'poor':.298,'modest':.148,'comfortable':.0985,'prosperous':.049,'rich':0}
if __name__=='__main__':
    K=[(n,t,W+p+t+'.json') for n,p in(('plain','tc/67/'),('held','form/H67/')) for t in T if os.path.exists(W+p+t+'.json')]
    with Pool(3) as po: R=dict(zip([(n,t) for n,t,_ in K],po.map(one,[f for _,_,f in K],1)))
    print('| town | form | alleys | back lanes | deep blocks with one | court share | blocks a walled ha | lane km | T | X | over the S8/S9 bound, refusals, bugs |\n|---|---|---|---|---|---|---|---|---|---|---|')
    for t in T:
        for n in('plain','held'):
            x=R.get((n,t))
            if x:
                court=x['court']-(x['refused'] if n=='plain' else 0)
                print(f"| {t} | {n} | {x['alley']} | {x['lane']} | {(x['alley']+x['lane'])/x['deep']:.3f} | {court/x['deep']:.3f} | {x['perHa']:.2f} | {x['laneM']/1000:.1f} | {x['j3']} | {x['j4']} | {x['bad']} |")
    for n in('plain','held'):
        X=[R[k] for k in R if k[0]==n and (n=='held' or k[1] in T)]; dg=[v for x in X for v in x['deg']]; h=[v for x in X for v in x['halves']]; S=lambda k:sum(x[k] for x in X)
        print(f"\n{n}, {len(X)} cities: alleys {S('alley')}, back lanes {S('lane')} of {S('deep')} deep; swapped {S('swap')}; landing p5/p50 {q(dg,.05):.0f}/{q(dg,.5):.0f}; halves p5/p50 {q(h,.05):.1f}/{q(h,.5):.1f} m; X share {S('j4')/(S('j3')+S('j4')):.4f}\n| band (the town's label) | deep | alley, row | together, row |\n|---|---|---|---|")
        for b in ROW:
            c=sum((x['band'].get(b,collections.Counter()) for x in X),collections.Counter()); m=sum(c.values())
            if m: print(f"| {b} | {m} | {c['through_alley']/m:.3f}, {AL[b]:.3f} | {(c['through_alley']+c['back_lane'])/m:.3f}, {ROW[b]:.3f} |")
    for g,n in((T[:4],'integrated 1 to 4'),(['integrated-1','integrated-2','integrated-3','integrated-4','river-1','relief-3000-1'],'six cities')):
        a,b=[sum(R[(k,t)]['laneM'] for t in g)/1000 for k in('plain','held')]; print(f"{n}: lane km plain {a:.1f}, held {b:.1f} ({100*(b/a-1):+.1f} %)")
