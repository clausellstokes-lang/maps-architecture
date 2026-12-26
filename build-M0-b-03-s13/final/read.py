# what the chain found, for the placeholders of section.md
import json,glob,os,re
D='/home/user/maps-scratch/waves/build-M0-b-03-s13/final/'
def rc(p): return open(p).read().strip() if os.path.exists(p) else '-'
print('NEAR rc',rc(D+'near.rc')); os.system(f"grep -E 'near rc|red:|without a report|not run|skipped' {D}near.log | cut -c1-260")
print('SCANS rc',rc(D+'scans.rc')); os.system(f"grep -E 'Tests|×' {D}scans.log | cut -c1-200")
for n in ('related','others'):
    p=f=0; reds=[]; files=0
    for g in sorted(glob.glob(D+n+'/c.??.json')):
        d=json.load(open(g)); p+=d['numPassedTests']; f+=d['numFailedTests']; files+=len(d['testResults'])
        for t in d['testResults']:
            name=t['name'].split('/plat/')[-1]
            a=[x for x in t['assertionResults'] if x['status']=='failed']
            for x in a: reds.append((name,x['title'][:150],(x['failureMessages'] or [''])[0].split('\n')[0][:130]))
            if t['status']!='passed' and not a: reds.append((name,'THE FILE',t.get('message','')[:200]))
    print(n.upper(),'chunks',len(glob.glob(D+n+'/c.??')),'rc',[rc(c) for c in sorted(glob.glob(D+n+'/c.??.rc'))],'files',files,'passed',p,'failed',f)
    for r in reds: print('   ',' | '.join(r))
print('NG'); os.system(f"for f in {D}ng/*.rc; do echo $f $(cat $f); done; grep -hE 'verdict|FAIL|fail|pass' {D}ng/*.log | cut -c1-240 | head -120")
def rows(p): return [json.loads(l) for l in open(p)] if os.path.exists(p) else []
B=rows(D+'before.jsonl'); print('BEFORE',len(B),'refused',sum(len(r.get('refused',[])) for r in B),'none/thrown',[(r['kind'],r['seed']) for r in B if 's8' not in r],'unres',sum(len(r.get('unresolved',[])) for r in B),'s9beyond',sum(r['s9']['beyond'] for r in B if 's9' in r),'drift',sum(r['s9']['driftBeyond'] for r in B if 's9' in r),'most calls',max([r.get('most',0) for r in B] or [0]))
print('COLD',[(r['kind'],r['seed'],r['s8']) for r in rows(D+'cold.jsonl')])
for u in sorted(glob.glob(D+'uncut-*.txt')): 
    print(os.path.basename(u)); os.system(f"grep -E 'area|outline' {u} | cut -c1-330")
