# the census against S18's list: counts by property, seed by seed; every refused case not in residual-cases.tsv, and the list's cases gone
import json,glob,os
W='/home/user/maps-scratch/waves/build-M0-a-05-fix-s22/'; E='/home/user/maps-architecture/plat/docs/build/checks/M0-a-05-s18-evidence/residual-cases.tsv'
old={tuple(l.split('\t')[1:5]) for l in open(E) if l.startswith('kernel\t')}
new=set(); tot={}; n=0
for f in sorted(glob.glob(W+'census/*.rc')):
    s=os.path.basename(f)[:-3]; n+=1
    if open(f).read().strip()!='0': print('RED',s)
    for l in open(W+f'census/{s}.counts'):
        r=json.loads(l); tot[r['property']]=tot.get(r['property'],0)+r['counted']
    c=W+f'census/{s}.cert'
    if os.path.exists(c):
        for l in open(c): new.add(tuple(l.split('\t')[:4]))
seeds={os.path.basename(f)[:-3] for f in glob.glob(W+'census/*.rc')}
o={k for k in old if k[0] in seeds}
print(n,'seeds',tot,'| S18 list on these seeds',len(o),'| here',len(new)); print('new refusals',sorted(new-o)); print('gone',sorted(o-new))
