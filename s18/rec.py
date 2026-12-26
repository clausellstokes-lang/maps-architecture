import json,glob,os,sys
v=len(sys.argv)>2; bad=o=0; short=[]; zero=[]; towns=0
for f in sorted(glob.glob(sys.argv[1]+'/*.jsonl')):
    d=json.loads(open(f).readline()); n=os.path.basename(f)[:-6]
    if not d.get('rec'): continue
    towns+=1
    b=[r for r in d['rec'] if r['far']>r['reach']+1e-6]; c=[r for r in d['rec'] if r['old']>r['reach']+1e-6]
    bad+=bool(b); 
    if c: o+=1; print(n,'old record over the reach',[(r['place'],round(r['old']/100),round(r['reach']/100)) for r in c])
    if b: print(n,'NEW over',b)
    for r in d['rec']:
        if r['w']>0 and r['reach']<r['drawn']-1: short.append((n,r['place'],round(r['drawn']/100),round(r['reach']/100),round((r['way'] or 0)/100),round(r['ha'],1)))
        if (r['w']>0)!=(r['ha']>0): zero.append((n,r))
    if v: print(n,[(round(r['drawn']/100),round(r['reach']/100),round((r['way'] or 0)/100),round(r['ha'],1)) for r in d['rec'] if r['w']>0],[ (s['k'],s['askHa'],s['landHa'],s['capped']) for s in d['stages'][-1:]])
print(towns,'towns; old over',o,'new over',bad,'\nshortened',short,'\nweight and land disagree',zero)
