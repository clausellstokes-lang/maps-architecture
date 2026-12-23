"""S6's districts on whole towns: six.py label=file ... [-v]. Areas in ha; 'kept free': land inside the last boundary that no district, water or market holds, farther than 45 m from a wall."""
import json,sys,statistics as st
from shapely.geometry import Polygon,LineString
from shapely.ops import unary_union
from shapely.validation import make_valid
V='-v' in sys.argv; med=lambda v: st.median(v) if v else float('nan')
P=lambda r: make_valid(Polygon([(x/100,y/100) for x,y in r]))
def face(rings): # one ring a face
    return unary_union([P(r) for r in rings if len(r)>2])
for a in [a for a in sys.argv[1:] if a[0]!='-']:
    lab,f=a.split('=',1); T={}
    for l in open(f):
        d=json.loads(l)
        if any(x['seed']==d['seed'] for x in T.get(d['kind'],[])): continue
        T.setdefault(d['kind'],[]).append(d)
    for k in list(T)+['ALL']:
        D=[d for v in T.values() for d in v] if k=='ALL' else T[k]; n=len(D); ref=[]; off=[];cnt=[];ward=0;ww=0;wm=[];tm=[];both=[];free=[];small=0;last=[];big=[];mn=[];perstage={}; var={}
        for d in D:
            if d.get('log') or d.get('thrown'): ref.append((d['kind'],d['seed'],(d.get('log') or [d.get('thrown')])[0][:170]))
            g=(d.get('six') or {}).get('g')
            if not g: continue
            ha=[q['ha'] for q in g['d']]; cnt.append(len(ha)); off.append(len(ha)-g['nd']); W=[q['ha'] for q in g['d'] if q['kind'] in('gate','bridgehead')]; big.append(max(ha)/(sum(ha)/len(ha))); mn+=[ (x,d['kind'],d['seed']) for x in ha if x<0.1]; small+=sum(x<g['band'][0] for x in ha)
            def bar(ws,al): return med(ws)<med(al)
            if W: ww+=1; ward+=bar(W,ha); wm.append(med(W)); tm.append(med(ha))
            if g['d'] and 'inn' in g['d'][0]: v0={'as it is':dict(nd=g['nd'],band=g['band'],d=[(q['kind'],q['ha'],q['inn']) for q in g['d']])}
            else: v0={}
            for name,v in {**v0,**(g.get('v') or {})}.items():
                w=[x for q,x,_ in v['d'] if q in('gate','bridgehead')]; al=[x for _,x,_ in v['d']]; inn=[x for _,x,y in v['d'] if y]; e=var.setdefault(name,[0,0,[],0,[],0,[],[],[]])
                if w: e[0]+=bar(w,al); e[1]+=1; e[5]+=bar(w,inn); e[7].append(med(w)); e[8].append(med(inn))
                e[2].append((len(inn) if name.startswith('apart') else len(al))-v['nd']); e[3]+=sum(x<v['band'][0] for x in inn); e[4].append(max(al)/(sum(inn)/len(inn))); e[6].append(len(inn))
            dis=d['six']['dis']; F=[(x,face(x['rings'])) for x in dis]; Wl=[P(w['ring']) for w in d['walls']]
            for x,p in F:
                perstage.setdefault(x['stage'],[]).append(p.area/1e4)
                for w in Wl:
                    i=p.intersection(w).area; o=p.area-i
                    if min(i,o)>300: both.append((d['kind'],d['seed'],x['id'],round(min(i,o))))
            E=P(d['stages'][-1]['outline']); hole=E.difference(unary_union([p for _,p in F]+[P(w) for w in d['water'] if len(w)>2]+[P([(d['centre'][0]+dx*4000,d['centre'][1]+dy*4000) for dx,dy in((-1,-1),(1,-1),(1,1),(-1,1))])]))
            hole=hole.difference(unary_union([w.exterior.buffer(45) for w in Wl])) if Wl else hole
            for q in getattr(hole,'geoms',[hole]):
                if q.area>1000: free.append((d['kind'],d['seed'],round(q.area),(round(q.centroid.x),round(q.centroid.y))))
            if len(Wl): last.append(sum(1 for x,p in F if not Wl[-1].contains(p.representative_point())))
        print(f"{lab} {k}: towns {n} refused {len(ref)} | districts med {med(cnt):.0f}, off the law by over 1: {sum(abs(x)>1 for x in off)} (worst {max(off,key=abs) if off else '-'}) | wards below town {ward} of {ww} (med {med(wm):.1f} vs {med(tm):.1f} ha) | below the band's floor {small} | largest over mean med {med(big):.2f} worst {max(big,default=0):.2f} | on both sides of a wall {len(both)} | under 1000 m2 {len(mn)} | land kept free {len(free)} parts {sum(x[2] for x in free)/1e4:.1f} ha | outside the last wall med {med(last)}")
        if k=='ALL' or V:
            print('   by stage (n a town, median, smallest, largest ha):',{s:(round(len(v)/n,1),round(med(v),1),round(min(v),3),round(max(v),1)) for s,v in sorted(perstage.items())})
            for name,e in var.items(): print(f'   {name:14s}: wards below the town {e[0]} of {e[1]}, below the walled town {e[5]} ({med(e[7]):.1f} vs {med(e[8]):.1f} ha) | inside the wall med {med(e[6]):.0f} | off its law over 1: {sum(abs(x)>1 for x in e[2])} (worst {max(e[2],key=abs)}) | inside below floor {e[3]} | largest over mean inside {med(e[4]):.2f}, worst {max(e[4]):.2f}')
        if k=='ALL':
            for r in ref: print('   REFUSED',*r)
            print('   both sides:',both[:12]); print('   free:',sorted(free,key=lambda x:-x[2])[:12]); print('   smallest:',[(round(x*1e4),k2,s) for x,k2,s in sorted(mn)[:12]])
