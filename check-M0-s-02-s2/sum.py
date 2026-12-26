import json
D='/home/user/maps-scratch/waves/check-M0-s-02-s2/'
for n in ('near','related','scans'):
    j=json.load(open(D+n+'.json')); print(n,len(j['testResults']),'files',j['numPassedTests'],'passed',j['numFailedTests'],'failed',j['numPendingTests'],'pending')
l={f['name'].split('/plat/')[-1] for f in json.load(open(D+'list.json'))['testResults']}
b=set(open('/home/user/maps-scratch/waves/build-M0-s-02-s2/list/files.txt').read().split())
print('related list',len(l),'builder',len(b),'only mine',sorted(l-b)[:9],'only builder',sorted(b-l)[:9]); print([x for x in sorted(l) if 'packages/tables' in x])
