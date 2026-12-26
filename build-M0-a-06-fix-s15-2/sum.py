import json,glob,os,collections
D='/home/user/maps-scratch/waves/build-M0-a-06-fix-s15-2'
def tot(pat,want):
    p=f=s=0; seen=set(); reds=[]; bad=[]
    for x in sorted(glob.glob(pat)):
        if not x[-1].isdigit(): continue
        try: r=json.load(open(x+'.json'))
        except Exception: bad.append(x); continue
        p+=r['numPassedTests']; f+=r['numFailedTests']; s+=r['numPendingTests']
        for t in r['testResults']:
            n=t['name'].split('/plat/',1)[1]; seen.add(n); fa=[a for a in t['assertionResults'] if a['status']=='failed']
            reds+=[(n,a['fullName'],(a['failureMessages'] or [''])[0][:220].replace('\n',' ')) for a in fa]
            if t['status']!='passed' and not fa: reds.append((n,'(the file)',str(t.get('message',''))[:220]))
    w=set(open(want).read().split()); print(f'{pat}: {len(seen&w)} of {len(w)} files, {p} passed, {f} failed, {s} skipped; parts without a report {bad}; files not seen {sorted(w-seen)}')
    for r in sorted(set(reds)): print('  RED',*r,sep=' | ')
print(open(D+'/near.log').read())
tot(D+'/scan/f-*',D+'/scan/files'); tot(D+'/rel/part-*',D+'/rel/files')
B='/home/user/maps-scratch/waves/build-a06s15/out'
for x in sorted(glob.glob(B+'/v6f-*-tree.txt')):
    b=x.replace('/v6f-','/g-').replace('-tree.txt','-base.txt'); u=open(x).read().split('\n'); v=open(b).read().split('\n'); ref=lambda l:sum(' E_' in z for z in l); print(os.path.basename(x),len(u)-1,'refused',ref(u),'base',ref(v),'equal' if u==v else 'DIFFERS')
print('sources unchanged:',open(D+'/sources.before').read()==open(D+'/sources.after').read())
