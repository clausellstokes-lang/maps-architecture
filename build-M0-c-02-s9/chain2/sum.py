import json,glob,os
D='/home/user/maps-scratch/waves/build-M0-c-02-s9/chain2/related'; p=f=n=0
for a in sorted(glob.glob(D+'/*.files')):
    i=os.path.basename(a)[:2]
    try: r=json.load(open(f'{D}/{i}.json'))
    except Exception as e: print('NO REPORT',i); continue
    p+=r['numPassedTests']; f+=r['numFailedTests']; n+=len(r['testResults'])
    for t in r['testResults']:
        fa=[x for x in t['assertionResults'] if x['status']=='failed']
        for x in fa: print('red',i,t['name'].split('/plat/')[-1],'>',x['fullName'],'|',(x.get('failureMessages') or [''])[0].split('\n')[0][:220])
        if t['status']!='passed' and not fa: print('red file',i,t['name'].split('/plat/')[-1],str(t.get('message',''))[:200])
print('RELATED files',n,'passed',p,'failed',f)
