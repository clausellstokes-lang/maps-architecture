import json,glob,sys,collections
for n in sys.argv[1:]:
    C=collections.defaultdict(list); same=0
    for f in glob.glob(f'/home/user/maps-scratch/ey/pt/{n}-*.txt'):
        for l in open(f):
            if not l.startswith('{'): print(l[:150]); continue
            j=json.loads(l)
            if j.get('same'): same+=1
            else: C[j['rule']].append(j)
    print('==',n,'same',same,'changed',sum(map(len,C.values())))
    for k,v in sorted(C.items(),key=lambda q:-len(q[1])): print(f'{k:16s}{len(v):3d} apart cm {sorted(x["apartCm"] for x in v)}  first at step {sorted(x["step"] for x in v)}\n       ',' ; '.join(x['margin'] for x in v[:9]))
