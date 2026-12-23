# fold.py: the chain's totals from the JSON reports, and every red
import json,glob,os
D=os.path.dirname(os.path.abspath(__file__))
def one(f):
    r=json.load(open(f)); return len(r['testResults']),r['numPassedTests'],r['numFailedTests'],[(t['name'].split('/plat/',1)[-1],a['fullName'],(a['failureMessages'] or [''])[0][:600]) for t in r['testResults'] for a in t['assertionResults'] if a['status']=='failed']+[(t['name'].split('/plat/',1)[-1],'(the file itself)',str(t.get('message'))[:300]) for t in r['testResults'] if t['status']!='passed' and not any(a['status']=='failed' for a in t['assertionResults'])]
for n in ('near','scan-tests'): print(n,open(f'{D}/{n}.rc').read().strip(),one(f'{D}/{n}.json'))
F=P=X=0; miss=[]
for c in sorted(glob.glob(D+'/related/chunk-*.files')):
    n=c[:-6]
    if not os.path.exists(n+'.rc'): miss.append(os.path.basename(n)); continue
    f,p,x,reds=one(n+'.json'); F+=f;P+=p;X+=x
    for r in reds: print('RED',os.path.basename(n),*r,sep='\n   ')
print('RELATED files',F,'passed',P,'failed',X,'missing chunks',miss,'seed',open(D+'/seed').read().strip())
