import json,sys
a,b=sys.argv[1:3]
import glob,os
for f in sorted(glob.glob(f'/home/user/maps-scratch/es/out/roots-{a}-*.json')):
    s=os.path.basename(f)[len(f'roots-{a}-'):]; g=f'/home/user/maps-scratch/es/out/roots-{b}-{s}'
    if not os.path.exists(g): continue
    x,y=json.load(open(f)),json.load(open(g))
    d=[k for k in x if x[k]!=y[k]]
    rep=[]
    if 'report' in d:
        def w(p,u,v):
            if type(u)!=type(v) or not isinstance(u,(dict,list)):
                if u!=v: rep.append(f'{p}: {u} -> {v}')
            elif isinstance(u,dict):
                for k in sorted(set(u)|set(v)): w(p+'.'+k,u.get(k),v.get(k))
            else:
                if len(u)!=len(v): rep.append(f'{p}: len {len(u)} -> {len(v)}')
                for i,(m,n) in enumerate(zip(u,v)): w(f'{p}[{i}]',m,n)
        w('report',x['report'],y['report'])
    print(s,'differs in',d,'| lanes',len(x['lanes']),len(y['lanes']),'blocks',len(x['blocks']),len(y['blocks']),'S8 batches',x['batchesS8'],y['batchesS8'],x['committed'],y['committed'],'ranks',x['ranks'],y['ranks']); print('   ',rep[:8])
