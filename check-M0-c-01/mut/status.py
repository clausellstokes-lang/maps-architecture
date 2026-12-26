import json,glob,os,sys
D='/home/user/maps-scratch/waves/check-M0-c-01/mut/'
sys.path.insert(0,D)
from table import T
done=0
for i in T:
    if not os.path.exists(D+i+'.rc'): continue
    done+=1
    rc=open(D+i+'.rc').read().strip()
    try:
        r=json.load(open(D+i+'.json')); fa=[a['fullName'] for t in r['testResults'] for a in t['assertionResults'] if a['status']=='failed']
        tot=sum(len(t['assertionResults']) for t in r['testResults'])
        if len(sys.argv)>1 or not fa: print(i, 'rc',rc, 'failed',len(fa),'of',tot, '|', T[i][4], '|', (fa[0][:120] if fa else 'ALIVE'))
    except Exception as e: print(i,'rc',rc,'no json',e)
print(done,'of',len(T),'done')
