"""Subject K: the land outside the last wall by gate. k.py old.jsonl new.jsonl"""
import json,sys,math,statistics as st,collections
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
from shapely.validation import make_valid
P=lambda r: make_valid(Polygon([(x/100,y/100) for x,y in r])); med=lambda v: st.median(v) if v else float('nan')
q=lambda v,p: sorted(v)[min(len(v)-1,int(p*len(v)))] if v else float('nan')
L=lambda f:{(d['kind'],d['seed']):d for d in map(json.loads,open(f))}
A=L(sys.argv[1]); B=L(sys.argv[2]); V='-v' in sys.argv
def inside(d):
    n=len(d['stages']); W=[sorted(map(tuple,w['main'])) for w in d['walls']]; R=[round(sum(map(math.dist,w['pts'],w['pts'][1:]))/100) for w in d['ways'] if (w['stage'] or 1)<n]; I=[(k,round(ha,2)) for k,ha,i in ((x['kind'],x['ha'],x['inn']) for x in d['six']['g']['d']) if i]
    return W,R,I
for lab,T in(('old',A),('new',B)):
    for kind in ['flat','river','relief-60','relief-3000','ALL']:
        D=[d for k,d in T.items() if kind in(k[0],'ALL')]
        R=collections.defaultdict(list); ref=[]
        for d in D:
            if d.get('log') or d.get('thrown'): ref.append((d['kind'],d['seed'],(d.get('log') or [d['thrown']])[0][:140]))
            k=d.get('kk')
            if not k: continue
            G=[g['ha'] for g in k['gates']]; s=sum(G); w=len(d['walls']); 
            if s<=0: continue
            R['share'].append(s/(s+sum(k['ask'][:-1]))); R['ask'].append(k['ask'][-1]); R['short'].append(k['short']); o=sorted(G,reverse=True); R['big'].append(o[0]/s); R['two'].append(sum(o[:2])/s); R['least'].append(o[-1]/s); R['bare'].append(sum(g<.05 for g in G)); R['n'].append(len(G)); m=max(k['gates'],key=lambda g:g['ha']); R['far'].append(m['far']); R['fmax'].append(max(g['far'] for g in k['gates'])); R['farall']+= [g['far'] for g in k['gates'] if g['ha']>.05]
            wl=P(d['walls'][-1]['ring']); out=P(d['stages'][-1]['outline']).difference(wl); road=unary_union([LineString([(x/100,y/100) for x,y in w['pts']]) for w in d['ways'] if len(w['pts'])>1]); R['near'].append(out.intersection(road.buffer(100)).area/out.area)
            R['parts'].append(sum(1 for z in getattr(out,'geoms',[out]) if z.area<500)); gd=[x['ha'] for x in d['six']['g']['d'] if not x['inn']]; R['qn'].append(len(gd)); R['q']+=gd; R['tiny'].append(sum(x<.1 for x in gd)); R['s5'].append(d['ms']['S5']); R['inn'].append(sum(x['inn'] for x in d['six']['g']['d'])-d['six']['g']['nd'])
            W=[x['ha'] for x in d['six']['g']['d'] if x['kind'] in('gate','bridgehead')]; I=[x['ha'] for x in d['six']['g']['d'] if x['inn']]; R['ward'].append(med(W)<med(I) if W else True)
            if V: print('  ',lab,d['kind'],d['seed'],'walls',w,'outside ha',round(s,1),'of',round(k['ask'][-1],1),'by gate',[(round(g['ha'],1),g['far']) for g in sorted(k['gates'],key=lambda g:-g['ha'])],'quarters outside',[round(x,1) for x in sorted(gd,reverse=True)])
        if not R: print(lab,kind,'towns',len(D),'refused',ref); continue
        f=lambda k,z=2: f"{med(R[k]):.{z}f} ({q(R[k],.1):.{z}f}-{q(R[k],.9):.{z}f})"
        print(f"{lab} {kind}: towns {len(D)} refused {len(ref)} {ref} | share outside {f('share',3)} mean {st.mean(R['share']):.3f} | gates {med(R['n']):.0f}, bare med {med(R['bare']):.0f} (of all gates {sum(R['bare'])/sum(R['n']):.2f}) | largest {f('big')} two {f('two')} least {f('least')} | biggest strip out m {f('far',0)}, farthest {f('fmax',0)}, all strips {f('farall',0)} | within 100 m of a main road {f('near')} least {min(R['near']):.2f} | short {sum(x>.1 for x in R['short'])} towns, {sum(R['short']):.1f} ha | slivers {sum(R['parts'])} | quarters outside {f('qn',0)}, ha {f('q',1)} most {max(R['q']):.1f}, under 1000 m2 {sum(R['tiny'])} | inside off the law over 1 {sum(abs(x)>1 for x in R['inn'])} | wards ok {sum(R['ward'])} of {len(R['ward'])} | S5 ms {med(R['s5']):.0f}")
C=[k for k in B if k in A and A[k].get('kk') and B[k].get('kk')]; x=[(inside(A[k]),inside(B[k]),k) for k in C]
print('pairs',len(C),'walls and gates the same',sum(a[0]==b[0] for a,b,_ in x),'roads of earlier stages the same',sum(a[1]==b[1] for a,b,_ in x),'quarters inside the same',sum(sorted(a[2])==sorted(b[2]) for a,b,_ in x),[k for a,b,k in x if a[0]!=b[0]][:5])
