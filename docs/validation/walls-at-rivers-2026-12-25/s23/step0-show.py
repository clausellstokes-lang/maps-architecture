import json,glob,sys
for f in sorted(glob.glob(sys.argv[1]+'/*.jsonl')):
    t=json.loads(open(f).readlines()[-1]); e=t.get('encl') or {}; n=f.split('/')[-1][:-6]
    if not t.get('stages'): print(n,'NO MAP',str(t)[:300]); continue
    p=t.get('pieces') or {}
    print(n,'J',json.dumps(t.get('j')),'| ask %.1f land %.1f set %.1f loose %.1f'%(p.get('ask',0),p.get('land',0),p.get('setLand',0),p.get('loose',0)),'| enOut>.5',[(q['ha'],q['sel'],q['at'],q['road']) for q in e.get('enOut',[]) if q['ha']>=.5],'pocket',[(q['ha'],q['at'],q['road']) for q in e.get('pocket',[])])
    for s in t['stages']:
        if s.get('shared'):
            h=s['shared']; print('    k',s['k'],s.get('course'),'why',h['why'],'stretches',[(round(q['lengthCm']/100),q['wedgesCdeg']) for q in h['stretches']],'land held %.3f added %.1f'%(h['land']['heldCm2']/h['land']['askedCm2'],h['land']['addedCm2']/1e8))
