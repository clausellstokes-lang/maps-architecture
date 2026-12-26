import json,sys
R='/home/user/maps-architecture/plat/'
for f in sys.argv[1:]:
    d=json.load(open(f)); p=n=0
    for x in d['testResults']:
        bad=[a for a in x['assertionResults'] if a['status']=='failed']
        p+=sum(a['status']=='passed' for a in x['assertionResults']); n+=len(bad)
        if bad or (x['status']=='failed'):
            print('##',x['name'].replace(R,''),len(bad),x.get('message','')[:300] if not bad else '')
            for a in bad: print('   -',a['title'][:150],'\n       ',a['failureMessages'][0].split('\n')[0][:260])
    print(f,'passed',p,'failed',n,'files',len(d['testResults']))
