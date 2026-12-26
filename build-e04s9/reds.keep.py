import json,glob,re
S='/home/user/maps-scratch/waves/build-e04s9/'
base={}
for l in open('/home/user/maps-architecture/docs/validation/neighborhoods-2026-12-26/reds-j3e.txt'):
    if l.startswith('#') or ' | ' not in l: continue
    p=l.rstrip('\n').split(' | '); base[(p[0],' | '.join(p[1:-2]))]=(p[-2],p[-1])
def strip(s): return re.sub(r'\x1b\[[0-9;]*m','',s)
for w in ('nb','near'):
    same=0; seen=set()
    for f in sorted(glob.glob(S+w+'/chunk-*.json')):
        for t in json.load(open(f))['testResults']:
            fn=t['name'].split('/packages/')[1]
            for a in t['assertionResults']:
                if a['status']!='failed': continue
                k=(fn,strip(a['fullName'] if (fn,a['fullName']) in base else ' '.join(a['ancestorTitles']+[a['title']])))
                m=strip((a['failureMessages'] or ['?'])[0]).split('\n')[0]
                seen.add(k); b=base.get(k)
                if b and b[0].strip()==m.strip(): same+=1
                else: print(w,'DIFF',k,'\n    now ',m[:400],'\n    base',b)
    print(w,'failed',len(seen),'same words',same)
    print('  base reds of these files not seen now:',[k for k in base if k not in seen and (('/growth/' in k[0] or '/infill/' in k[0]) if w=='nb' else ('/districts/' in k[0] or '/pipeline/' in k[0]))])
