# after the chain: every red of others/ with its state alone on the round's tree (again/) and on its base (baserun/)
import json,glob,re,os
S='/home/user/maps-scratch/waves/build-M0-s-02-s2/'
def tests(f):
    if not os.path.exists(f): return None
    return {(r['name'].split('/plat/')[-1],a['fullName']):a['status'] for r in json.load(open(f))['testResults'] for a in r['assertionResults']}
P=F=0; n=0
for g in sorted(glob.glob(S+'others/*.json')):
    d=json.load(open(g)); n+=1; P+=d['numPassedTests']; F+=d['numFailedTests']
    for r in d['testResults']:
        f=r['name'].split('/plat/')[-1]
        bad=[a for a in r['assertionResults'] if a['status']=='failed']
        if r['status']=='passed': continue
        k=re.sub(r'\W','_',f); A=tests(S+'again/'+k+'.json') or {}; B=tests(S+'baserun/'+k+'.json') or {}
        print(f, '' if bad else 'FILE FAILED: '+(r.get('message') or '')[:200])
        for a in bad: print('    [alone %s, base %s] %s'%(A.get((f,a['fullName'])),B.get((f,a['fullName'])),a['title'][:170]))
print(n,'chunks; passed',P,'failed',F)
