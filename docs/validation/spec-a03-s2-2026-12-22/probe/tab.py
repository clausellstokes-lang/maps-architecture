import json,glob,re,statistics as s,collections
D=collections.defaultdict(list)
for f in glob.glob('/home/user/maps-scratch/prof/t-*.json'):
    m=re.match(r'.*/t-(\w+)-(fusion|integrated)-(\d+)-(\d+)\.json',f); D[(m[2],m[3],m[1])].append(json.load(open(f)))
for run,seed in sorted({k[:2] for k in D}):
    B=D.get((run,seed,'base'));print('##',run,seed)
    for k in sorted(k for k in D if k[:2]==(run,seed)):
        R=D[k]; st=R[0]['ms'].keys(); 
        cuts={a:s.median(r['ms'][a] for r in R) for a in st}; bm={a:s.median(r['ms'][a] for r in B) for a in st} if B else cuts
        ok=all(r['root']==(B or R)[0]['root'] and r['roots']==(B or R)[0]['roots'] for r in R)
        print(f"{k[2]:6} n={len(R)} roots={'EQUAL' if ok else 'DIFFER'} "+' '.join(f"{a} {cuts[a]:.0f} ({100*(cuts[a]/bm[a]-1):+.1f}%)" for a in st)+f" | S8 range {min(r['ms']['S8'] for r in R):.0f}-{max(r['ms']['S8'] for r in R):.0f}")
