import sys,subprocess,json,os
D='/home/user/maps-scratch/waves/build-M0-c-04-fix-s17'; exec(open(D+'/mutants.py').read())
n=sys.argv[1]; T=sys.argv[2:]
s=open(D+'/mainRoads.keep.ts').read()
for a,b in next(m for m in M if m[0]==n)[2]: assert s.count(a)==1; s=s.replace(a,b)
open(D+'/based/plat/packages/layout/src/growth/mainRoads.ts','w').write(s)
o=f'{D}/g{n}'; subprocess.run(['rm','-rf',o]); subprocess.run(['bash','/home/user/maps-scratch/j2towns.sh',D+'/based',o,'2',*T],capture_output=True)
for f in sorted(os.listdir(o)):
    if f.endswith('.jsonl'):
        a=json.loads(open(f'{o}/{f}').readlines()[-1]); b=json.loads(open(f'{D}/c2/{f}').readlines()[-1]); print(n,f,'same' if a.get('net')==b.get('net') else 'MOVES')
