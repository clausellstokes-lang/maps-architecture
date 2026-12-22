import json,sys
for n in sys.argv[1:]:
    try: d=json.load(open(f'/home/user/maps-scratch/fa/tl/{n}.json'))
    except Exception as e: print(n,'no report',e); continue
    print(n,'passed',d['numPassedTests'],'failed',d['numFailedTests'],'of',d['numTotalTests'])
    for t in d['testResults']:
        if not t['assertionResults'] and t['status']=='failed': print('  FILE',t['name'].split('/test/')[-1],t.get('message','')[:200])
        for a in t['assertionResults']:
            if a['status']=='failed': print('  FAIL',t['name'].split('/test/')[-1],'|',a['fullName'][:120],'|',(a['failureMessages'] or [''])[0][:220].replace('\n',' '))
