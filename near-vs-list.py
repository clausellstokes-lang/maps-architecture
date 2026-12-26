# near-vs-list.py <near out dir> [list]: the reds of a near run that the list of known reds does not name.
import json,glob,re,sys
l=sys.argv[2] if len(sys.argv)>2 else '/home/user/maps-architecture/docs/validation/ribbon-switch-2026-12-25/reds-j3d.txt'
L=[x.rstrip('\n').split(' | ') for x in open(l) if not x.startswith('#')]
sq=lambda x:re.sub(r'\s+',' ',x)
K={(x[0].replace('layout/','',1) if x[0].startswith('layout/') else x[0],sq(x[1])):x[2] for x in L if len(x)>2}
red=set()
for f in glob.glob(sys.argv[1]+'/*.json'):
    for t in json.load(open(f))['testResults']:
        n=t['name'].split('packages/layout/')[-1]
        for a in t['assertionResults']:
            if a['status']=='failed':
                k=(n,sq(a['fullName'])); red.add(k); w=re.sub(r'\x1b\[[0-9;]*m','',a['failureMessages'][0]).split('\n')[0]
                if k not in K: print('NOT ON THE LIST:',k,w[:300])
                elif K[k].split(' // ')[0][:60]!=w.split(' // ')[0][:60]: print('OTHER WORDS:',k,'\n   list:',K[k][:200],'\n   now: ',w[:200])
print(len(red),'red')
for k in K:
    if k[0].startswith(('test/siting','test/enceinte')) and k not in red and not k[0].endswith(('shore.test.ts','clear.test.ts')): print('ON THE LIST, GREEN NOW:',k)
