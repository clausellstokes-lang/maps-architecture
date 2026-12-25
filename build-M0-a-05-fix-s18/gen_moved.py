"""LINE 4 (a): the base's counted census refusals that left: committed (with the gate paths written, a rung marked *) or E_LEVEL."""
import csv,json,re,collections,sys
V='/home/user/maps-architecture/docs/validation/spec-a05-residual-2026-12-22/measured/'
fv=list(csv.DictReader(open(V+'census-final.tsv'),delimiter='\t')); ct={r['seed/property/case/way']:r for r in csv.DictReader(open(V+'census-table.tsv'),delimiter='\t')}
A={}
for l in open('dev/all.jsonl'):
    j=json.loads(l); A[j['key']]=j
out=[]; c=collections.Counter()
for r in fv:
    k=r['seed/property/case/way']; j=A[k]
    if j['code'] not in('ok','E_LEVEL'): continue
    s,p,n,w=k.split('/'); paths=[]; shape='-'
    if j['code']=='ok':
        g=j['g']; last=max([i for i,x in enumerate(g) if isinstance(x,str) and x.startswith('FIFTH') and ' ok ' not in x[:9]],default=-1)
        paths=[x for x in g[last+1:] if isinstance(x,str) and re.match(r'^[vsf]\(-?\d+, -?\d+\)',x)]
        t=' '.join(paths); kinds=[]
        if '*' in t: kinds.append('ladder')
        if re.search(r'(^| )f\(',t): kinds.append('landing')
        if not kinds: kinds.append('seats and vertices')
        shape=' + '.join(kinds) if paths else 'no gate path'
    c[(j['code'],shape)]+=1; out.append((s,p,n,w,r['class'],r['chain class'],'committed' if j['code']=='ok' else 'E_LEVEL',shape,(lambda t:t if len(t)<=2000 else t[:2000]+f' … ({len(t)} characters)')('; '.join(paths)) or '-'))
print(len(out)); [print(v,k) for k,v in sorted(c.items())]
if len(sys.argv)>1:
    with open(sys.argv[1],'w') as f:
        f.write('seed\tproperty\tcase\tway\tclass\tchain\tnow\tshape\tthe gate paths written in the committing pass, refused ones among them (v a vertex, s a seat, f a free landing; * a seat within minEdge of one other run, ** of two)\n')
        for o in out: f.write('\t'.join(o)+'\n')
for o in out:
    if o[7]=='no gate path' or len(o[8])>600: print(o[:8],len(o[8]))
