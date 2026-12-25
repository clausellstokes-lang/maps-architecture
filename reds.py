import json,sys
for f in sys.argv[1:]:
    j=json.load(open(f)); print(f.split('/')[-1],j['numPassedTests'],'passed',j['numFailedTests'],'failed')
    for t in j['testResults']:
        for a in t['assertionResults']:
            if a['status']=='failed': print(' ',t['name'].split('/test/')[1],'|',a['title'][:150],'|',[l for l in (a['failureMessages'] or [''])[0].split('\n') if l][:1][0][:230], [l.strip().split('/')[-1] for l in (a['failureMessages'] or [''])[0].split('\n') if '.test.ts:' in l][:2])
        if t['status']!='passed' and not any(a['status']=='failed' for a in t['assertionResults']): print('  FILE',t['name'].split('/test/')[1],str(t.get('message'))[:300])
