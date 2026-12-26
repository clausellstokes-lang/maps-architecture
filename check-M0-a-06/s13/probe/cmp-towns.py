#!/usr/bin/env python3
# The masked comparison of the towns, base beside tree (town/{base,tree}-<kind>-<seed>.json): every vertex, edge and face line with the
# split bit masked and the `shape` rows set apart; the vertices whose flag differs, by their rows; and the band of LINE 2's bound.
import json, os, math, collections
D='/home/user/maps-scratch/waves/check-M0-a-06/s13'
for kind,seed in (('integrated',1),('integrated',4),('fusion',1),('fusion',4),('relief-60',1),('relief-60',2),('relief-60',3)):
    fb=f'{D}/town/base-{kind}-{seed}.json'; ft=f'{D}/town/tree-{kind}-{seed}.json'
    if not (os.path.exists(fb) and os.path.exists(ft)): print(f'{kind} {seed}: PENDING'); continue
    b=json.load(open(fb)); t=json.load(open(ft))
    for name in sorted(set(b['plats'])|set(t['plats'])):
        pb=b['plats'].get(name); pt=t['plats'].get(name)
        if pb is None or pt is None: print(f'{kind} {seed} {name}: a plat on one side only'); continue
        eq={k: pb[k]==pt[k] for k in ('v','e','f')}
        gained=sorted(set(pt['split'])-set(pb['split'])); lost=sorted(set(pb['split'])-set(pt['split']))
        sg=sorted(set(pt['shape'])-set(pb['shape'])); sl=sorted(set(pb['shape'])-set(pt['shape']))
        print(f"{kind} {seed} {name}: lines v {len(pb['v'])}/{len(pt['v'])} e {len(pb['e'])}/{len(pt['e'])} f {len(pb['f'])}/{len(pt['f'])}; masked equal v={eq['v']} e={eq['e']} f={eq['f']}; flags gained {len(gained)} lost {len(lost)}; shape rows {len(pb['shape'])} -> {len(pt['shape'])} (+{len(sg)} -{len(sl)}); derive {b['seconds']} s / {t['seconds']} s")
        for k in ('v','e','f'):
            if not eq[k]:
                d1=sorted(set(pb[k])-set(pt[k])); d2=sorted(set(pt[k])-set(pb[k]))
                print(f'   {k}: only base {len(d1)}, only tree {len(d2)}'); [print('     base:',x[:200]) for x in d1[:5]]; [print('     tree:',x[:200]) for x in d2[:5]]
        # the vertices whose flag differs: their own line and the rows of their edges
        vline={l.split(' ')[0]: l for l in pt['v']}
        inc=collections.defaultdict(list)
        for l in pt['e']:
            ends,lvl,*rows=l.split(' ')
            a,bq=ends.split('-') if ends.count('-')==1 else (None,None)
            if a is None:
                # negative coordinates: split at the '-' that follows a digit
                import re
                m=re.match(r'^(-?\d+,-?\d+)-(-?\d+,-?\d+)$',ends); a,bq=m.group(1),m.group(2)
            inc[a].append((bq,lvl,rows)); inc[bq].append((a,lvl,rows))
        for q in gained+lost:
            tag='gained' if q in gained else 'lost'
            print(f"   flag {tag} at {vline.get(q,q)[:120]} | edges: " + ' ; '.join(f"->{o} {lv} {' '.join(r)}" for o,lv,r in inc[q])[:400] + ' | shape: ' + ' '.join(x for x in pt['shape'] if x.startswith(q+' ')))
        # the band: a flagged vertex, two edges of one level sharing a row of an entity on exactly two of its edges, no shape row of it,
        # off the segment between its two (direct) neighbours by more than 0.71 cm
        shape=collections.defaultdict(set)
        for x in pt['shape']:
            q,row=x.split(' ',1); shape[q].add(row.split('/')[1])
        band=[]; beyond=[]
        for q in pt['split']:
            es=inc[q]; x,y=map(int,q.split(','))
            for i in range(len(es)):
                for j in range(i+1,len(es)):
                    (a,la,ra),(c,lc,rc)=es[i],es[j]
                    if la!=lc: continue
                    common=[r for r in ra if r in rc and r.endswith('/'+la)]
                    ents={r.split('/')[1] for r in common}
                    ok=[e for e in ents if e not in shape[q] and sum(1 for (_,_,rr) in es if any(r.split('/')[1]==e for r in rr))==2]
                    if not ok: continue
                    ax,ay=map(int,a.split(',')); cx,cy=map(int,c.split(','))
                    dx,dy=cx-ax,cy-ay; l2=dx*dx+dy*dy
                    if l2==0: continue
                    dot=(x-ax)*dx+(y-ay)*dy
                    d=abs((x-ax)*dy-(y-ay)*dx)/math.sqrt(l2)
                    if dot<0 or dot>l2: beyond.append((q,'outside the segment',ok)); continue
                    if d*d>0.5 and d*d<=2.0: band.append((q,round(d,3),ok))
                    elif d*d>2.0: beyond.append((q,round(d,3),ok))
        print(f'   the band (0.71 to 1.42 cm, the rows alone decide): {len(band)} {band[:6]}; past the bound or outside the segment (held): {len(beyond)}')
