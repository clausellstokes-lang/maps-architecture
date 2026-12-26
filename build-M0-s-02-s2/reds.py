import json,glob,sys
S='/home/user/maps-scratch/waves/build-M0-s-02-s2/'
D=sys.argv[1] if len(sys.argv)>1 else 'others'; L=int(sys.argv[2]) if len(sys.argv)>2 else 160
seen=json.load(open(S+'seen.json')) if len(sys.argv)>3 else []
p=f=0
for g in sorted(glob.glob(S+D+'/*.json')):
    d=json.load(open(g)); p+=d['numPassedTests']; f+=d['numFailedTests']
    for r in d['testResults']:
        n=r['name'].split('/plat/')[-1]
        if not r['assertionResults'] : print('NO TESTS',n,r.get('message','')[:300])
        for a in r['assertionResults']:
            if a['status']=='failed': print(n,'::',a['title'][:150],'\n      ',(a['failureMessages'] or [''])[0][:L].replace('\n',' / '))
print('passed',p,'failed',f)
