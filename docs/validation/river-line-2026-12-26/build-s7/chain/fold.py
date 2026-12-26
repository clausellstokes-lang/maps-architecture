import json,glob,sys
D='/home/user/maps-scratch/waves/build-M0-e-02-s7/chain/'; T=P=0; red=[]
for f in sorted(glob.glob(D+'related/???.json')):
    r=json.load(open(f)); T+=r['numTotalTests']; P+=r['numPassedTests']
    for t in r['testResults']:
        if t['status']=='failed' and not any(a['status']=='failed' for a in t['assertionResults']): red.append((t['name'],'(file) '+t.get('message','')[:200],''))
        for a in t['assertionResults']:
            if a['status']=='failed': red.append((t['name'],a['fullName'],a['failureMessages'][0].split('\n')[0][:220]))
print(len(glob.glob(D+'related/???.txt')),'chunks',len(glob.glob(D+'related/???.json')),'done; tests',T,'passed',P,'red',len(red))
for n,t,m in red: print(n.split('/plat/')[1],'|',t[:260],'|',m)
open(D+'redfiles.txt','w').write('\n'.join(sorted({n.split('/plat/')[1] for n,_,_ in red}))+'\n' if red else '')
