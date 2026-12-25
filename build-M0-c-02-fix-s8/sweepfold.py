import json,glob,collections
S='/home/user/maps-scratch/waves/build-M0-c-02-fix-s8/sweep/'
for fx in ['flat','river','flat120','river120']:
    R={}
    for t in ['base','after']:
        R[t]={}
        for f in glob.glob(f'{S}{t}-{fx}-*.jsonl'):
            for l in open(f): r=json.loads(l); R[t][r['seed']]=r
    b,a=R['base'],R['after']; both=set(a)&set(b)
    if not both: continue
    rf=lambda r:(r['ref'] or r['thrown'])
    print(fx,'seeds',len(both),'refused before',sum(1 for s in both if rf(b[s])),'after',sum(1 for s in both if rf(a[s])),'traces',sum(a[s].get('traces',0) for s in both),'slack',sum(a[s].get('slack',0) for s in both),'third',sum(a[s].get('third',0) for s in both),'chords',sum(b[s].get('chords',0) for s in both),'->',sum(a[s].get('chords',0) for s in both),'max loose cm',max([x for s in both for x in (a[s].get('loose') or []) if x] or [0]))
    for s in sorted(both):
        if rf(b[s])!=rf(a[s]): print('  ',s,'BEFORE',rf(b[s]) and rf(b[s])[:170],'AFTER',rf(a[s]) and rf(a[s])[:230])
    c=collections.Counter((rf(a[s]) or '')[:90] for s in both if rf(a[s])); print('  after:',c.most_common(6))
