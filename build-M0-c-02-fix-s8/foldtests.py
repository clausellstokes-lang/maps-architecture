# foldtests.py: every test job of the chain: exit code, passed / failed / skipped, seconds, each red
import json,glob,os
O='/home/user/maps-scratch/waves/build-M0-c-02-fix-s8/D/out/'; T={}
for f in sorted(glob.glob(O+'*.json')):
    n=os.path.basename(f)[:-5]; rc=open(O+n+'.rc').read().strip() if os.path.exists(O+n+'.rc') else 'LIVE'
    r=json.load(open(f)); s=sum(t['endTime']-t['startTime'] for t in r['testResults'])/1000
    g='-'.join(n.split('-')[:1]) if n.startswith(('near','rel','scan')) and 'long' not in n else n
    t=T.setdefault(g,[0,0,0,0,0]); t[0]+=r['numPassedTests']; t[1]+=r['numFailedTests']; t[2]+=r['numPendingTests']; t[3]+=len(r['testResults']); t[4]+=s
    if rc!='0' or r['numFailedTests']:
        print(n,'rc',rc)
        for x in r['testResults']:
            if x['status']=='failed' and not x['assertionResults']: print('   FILE RED',x['name'].split('/plat/')[-1],x['message'][:300])
            for a in x['assertionResults']:
                if a['status']=='failed': print('   RED',x['name'].split('/plat/')[-1],'|',a['fullName'][:200],'|',a['failureMessages'][0][:300].replace(chr(10),' '))
print('job: passed failed skipped files seconds')
for k,v in T.items(): print(k,*[round(q) for q in v])
print('without a json:',[os.path.basename(f)[:-3] for f in glob.glob(O+'*.rc') if not os.path.basename(f).startswith('c-') and not os.path.exists(f[:-3]+'.json')])
