import json,sys,re
for n in sys.argv[1:]:
  d=json.load(open(f'/home/user/maps-scratch/probe/{n}.json')); print(n,d['numPassedTests'],'pass',d['numFailedTests'],'fail')
  for f in d['testResults']:
    for a in f['assertionResults']:
      if a['status']=='failed': print(' ',f['name'].split('plat/')[-1],'|',a['title'][:90],'|',a['failureMessages'][0].split('\n    at')[0][:260].replace('\n',' '))
