import json
D='/home/user/maps-scratch/waves/check-M0-a-05/s22/census/'
SEEDS=('5150117','88120431','20261226'); SIDES=('base','tree','gateoff')
def counts(side,seed):
    out={}
    for l in open(f'{D}{side}-{seed}.counts'):
        r=json.loads(l); out[r['property']]=(r['runs'],r['invariant'],r['optional'],r['counted'],json.dumps(r.get('classes'),sort_keys=True),r.get('open'),r.get('certified'))
    return out
def cases(side,seed):
    return [l.rstrip('\n').split('\t') for l in open(f'{D}{side}-{seed}.cases')]
def first_diffs(a,b):
    """Per case (property, case number): the first chain whose outcome line differs; later chains of that case stand on another arena."""
    key=lambda r:(r[1],r[2]); out=[]; seen=set(); ia={}
    for r in a: ia.setdefault(key(r),[]).append(r)
    ib={}
    for r in b: ib.setdefault(key(r),[]).append(r)
    for k in ia:
        x=ia[k]; y=ib.get(k,[])
        for i in range(max(len(x),len(y))):
            u=x[i] if i<len(x) else None; w=y[i] if i<len(y) else None
            if u is None or w is None or u[4:]!=w[4:]:
                out.append((k,i,u,w)); break
    return out
tot={'only_gate':0,'lost':0,'base_refused':0,'tree_refused':0,'counted_base':0,'counted_tree':0}
for seed in SEEDS:
    rc={s:open(f'{D}{s}-{seed}.rc').read().strip() for s in SIDES}
    c={s:counts(s,seed) for s in SIDES}; k={s:cases(s,seed) for s in SIDES}
    print(f'seed {seed}: exit codes {rc}')
    for prop in sorted(c['base']):
        print(f"  {prop}: (runs, E_INVARIANT, optional, counted) base {c['base'][prop][:4]} tree {c['tree'].get(prop,())[:4]} gate-off {c['gateoff'].get(prop,())[:4]}; classes/open/certified equal base/tree: {c['base'][prop]==c['tree'].get(prop)}")
        tot['counted_base']+=c['base'][prop][3]; tot['counted_tree']+=c['tree'].get(prop,(0,0,0,0))[3]
    refused=lambda rows: sum(1 for r in rows if r[4]!='ok')
    tot['base_refused']+=refused(k['base']); tot['tree_refused']+=refused(k['tree'])
    print(f"  insertions logged: base {len(k['base'])}, tree {len(k['tree'])}, gate-off {len(k['gateoff'])}; refused (every code): base {refused(k['base'])}, tree {refused(k['tree'])}, gate-off {refused(k['gateoff'])}")
    bt=first_diffs(k['base'],k['tree'])
    print(f"  base vs tree: cases whose lines differ (outcome, class, hash of outcome+arena, detail): {len(bt)}")
    for d in bt[:20]: print('    ',d[0],'chain',d[1],'base',(d[2] or [])[4:8],'tree',(d[3] or [])[4:8])
    bg=first_diffs(k['base'],k['gateoff'])
    only=[d for d in bg if d[2] is not None and d[2][4]=='ok' and (d[3] is None or d[3][4]!='ok')]
    other=[d for d in bg if d not in only]
    lostkeys={(d[0],d[1]) for d in bt if d[2] is not None and d[2][4]=='ok' and (d[3] is None or d[3][4]!='ok')}
    lost=[d for d in only if (d[0],d[1]) in lostkeys]
    tot['only_gate']+=len(only); tot['lost']+=len(lost)
    print(f"  base vs gate-off: cases that differ {len(bg)}; chains the base commits and the gate-off kernel refuses (ONLY THE GATE ROUTE COMMITS THEM): {len(only)}; other differences: {len(other)}")
    for d in other[:10]: print('     other:',d[0],'chain',d[1],'base',(d[2] or [])[4:8],'gate-off',(d[3] or [])[4:8])
    print(f"  of those, refused by the tree (LOST BY THE WIDER FORM): {len(lost)}")
    for d in lost: print('     lost:',d[0],'chain',d[1],(d[3] or [])[4:8])
print('TOTAL over the three seeds:',tot)
