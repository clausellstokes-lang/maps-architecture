import sys,glob; sys.path.insert(0,'/home/user/maps-scratch/waves/build-M0-c-01-fix-s18/mut'); from mutants import M
r={}
for f in('out.txt','out2.txt'):
    for l in open('/home/user/maps-scratch/waves/build-M0-c-01-fix-s18/mut/'+f):
        p=[x.strip() for x in l.split(' | ',2)]; id,st=p[0].split()[:2]; t=p[2].split(' > ')[1:] if len(p)>2 and ' > ' in p[2] else []; r[id]=(st,l.split('layout/test/')[-1].split('.test.ts')[0] if False else (p[2].split('.test.ts')[0].split('test/')[-1] if len(p)>2 and '.test.ts' in p[2] else ''),t[-1][:110] if t else '')
for m in M:
    s=r.get(m[0]); print(f"| {m[0]} | {m[5]} | "+(f"`{s[1].split('/')[-1]}` '{s[2]}…' |" if s and s[0]=='killed' else 'ALIVE |'))
print(len(M),sum(1 for m in M if r[m[0]][0]=='killed'))
