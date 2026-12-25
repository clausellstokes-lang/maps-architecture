# python3 sum.py: the totals and reds of RELATED@1000, from the JSON reports
import json,glob,os
D='/home/user/maps-scratch/waves/build-M0-c-01-s7/chain/rel/'; p=f=n=0; seen=set(); reds=[]
for c in sorted(x for x in glob.glob(D+'chunk-??')):
    if not os.path.exists(c+'.json'): print('no report',c); continue
    r=json.load(open(c+'.json')); p+=r['numPassedTests']; f+=r['numFailedTests']
    for t in r['testResults']:
        name=t['name'].split('/plat/')[-1]; seen.add(name)
        bad=[a for a in t['assertionResults'] if a['status']=='failed']
        for a in bad: reds.append((name,a['fullName'],(a.get('failureMessages') or [''])[0][:300]))
        if t['status']!='passed' and not bad: reds.append((name,'(file)',str(t.get('message'))[:300]))
allf=set(open(D+'all').read().split()); print(len(seen),'files of',len(allf),'missing',sorted(allf-seen)); print(p,'passed',f,'failed; seed',open(D+'../seed').read().strip())
for r in reds: print('RED',*r,sep='\n   ')
