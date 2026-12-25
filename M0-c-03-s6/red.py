import json,glob,sys
S='/home/user/maps-scratch/waves/M0-c-03-s6/'
p=f=0; files=0
for j in sorted(glob.glob(S+'related/chunk-*.json'))+glob.glob(S+'D/scan-tests.json'):
    r=json.load(open(j)); 
    if 'chunk' in j: p+=r['numPassedTests']; f+=r['numFailedTests']; files+=len(r['testResults'])
    else: print('scan tests',len(r['testResults']),r['numPassedTests'],r['numFailedTests'])
    for t in r['testResults']:
        for a in t['assertionResults']:
            if a['status']=='failed': print(j.split('/')[-1],t['name'].split('/plat/')[-1],'|',a['fullName'],'|',a['failureMessages'][0][:300].replace('\n',' '))
        if t['status']!='passed' and not any(a['status']=='failed' for a in t['assertionResults']): print('FILE',t['name'],t.get('message','')[:300])
print('related files',files,'passed',p,'failed',f)
