import json,sys
r=json.load(open(sys.argv[1]))
print(r['numPassedTests'],r['numFailedTests'])
for t in r['testResults']:
    for a in t['assertionResults']:
        if a['status']=='failed': print(t['name'].split('/')[-1],'|',a['fullName'][:170],'|',(a['failureMessages'] or [''])[0][:160].replace('\n',' '))
    if t['status']!='passed' and not any(a['status']=='failed' for a in t['assertionResults']): print('FILE',t['name'],t.get('message','')[:200])
