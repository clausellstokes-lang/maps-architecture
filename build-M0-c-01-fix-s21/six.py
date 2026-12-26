import json,glob,os
D='/home/user/maps-scratch/waves/build-M0-c-01-fix-s21/chain/six/'; R='/home/user/maps-architecture/docs/validation/walls-and-gates-2026-12-26/m0-c-01/reds/'
base={}
for n in ('reds-j3d.txt','reds-j3e.txt','reds-j3f.txt'):
    for l in open(R+n):
        if l.startswith('#') or ' | ' not in l: continue
        p=[x.strip() for x in l.rstrip('\n').split(' | ')]; base.setdefault((p[0],' '.join(p[1].split())),{})[n[5:8]]=p[2] if len(p)>2 else ''
import csv
for r in csv.DictReader(open(R+'../siting-reds.tsv'),delimiter='\t'):
    if r['unpatched']=='failed': base.setdefault(('layout/test/siting/'+r['file'],' '.join(r['test'].split())),{})['sit']=r['patched message']
n=0; T=[0,0]
for f in sorted(glob.glob(D+'*.json')):
    try: r=json.load(open(f))
    except Exception: continue
    T[0]+=r['numPassedTests']; T[1]+=r['numFailedTests']
    for t in r['testResults']:
        name='layout/test/'+t['name'].split('/layout/test/')[-1]
        for a in t['assertionResults']:
            if a['status']!='failed': continue
            k=(name,' '.join(a['fullName'].split())); m=a['failureMessages'][0].split('\n')[0]
            if name.startswith('layout/test/siting'): 
                if k in base: continue
            b=base.get(k)
            if b is None: print('NEW ',name,'|',a['fullName'],'|',m[:260])
            elif not any(m[:90] in v or v[:90] in m for v in b.values()): print('WORDS',name,'|',a['fullName'][:200],'|',m[:200],'| base:',list(b.items())[-1][1][:200] if b else '')
            else: n+=1
        if t['status']!='passed' and not t['assertionResults']: print('FILE',name,str(t.get('message'))[:200])
print('same words',n,T,len(glob.glob(D+'*.rc')))
