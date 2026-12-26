D='/home/user/maps-scratch/waves/check-M0-a-05/s22/probes/'
b=[l.rstrip('\n').split('\t') for l in open(D+'p2-mb.out')]; t=[l.rstrip('\n').split('\t') for l in open(D+'p2-m0.out')]
print('builds: base',len(b),'tree',len(t))
TEXT='outside its promotions and demotions'
kb=[r for r in b if r[1]=='K']; kt=[r for r in t if r[1]=='K']; gb=[r for r in b if r[1]=='G']; gt=[r for r in t if r[1]=='G']
print('kept batches: base ok',sum(r[5]=='ok' for r in kb),'refused',sum(r[5]!='ok' for r in kb),'of them with the text',sum(TEXT in r[5] for r in kb),'| tree ok',sum(r[5]=='ok' for r in kt),'refused',sum(r[5]!='ok' for r in kt),'with the text',sum(TEXT in r[5] for r in kt))
print('tree refusals by text:',sorted({r[5][:120] for r in kt if r[5]!='ok'}))
same=sum(1 for x,y in zip(kb,kt) if x==y); cured=0; other=[]
for x,y in zip(kb,kt):
    if x==y: continue
    if x[:5]==y[:5] and TEXT in x[5] and y[5]=='ok': cured+=1
    else: other.append((x,y))
print('kept batches equal line for line (result, each chain, hash of arena+index+state):',same,'| base refused with the text -> tree ok, same chains:',cured,'| ANY OTHER DIFFERENCE:',len(other))
for x,y in other[:10]: print('   base',x,'\n   tree',y)
print('kept and committed with problems (allProblems + checkIndexState): base',sum(1 for r in kb if r[5]=='ok' and r[7]!='0'),'tree',sum(1 for r in kt if r[5]=='ok' and r[7]!='0'),'| refused but the arena moved: base',sum(1 for r in kb if r[7]=='-1'),'tree',sum(1 for r in kt if r[7]=='-1'))
print('given up: as before, base',sum(r[5]=='as-before' for r in gb),'of',len(gb),'| tree',sum(r[5]=='as-before' for r in gt),'of',len(gt),'| chains equal base/tree in the given-up builds:',sum(1 for x,y in zip(gb,gt) if x[:5]==y[:5]))
import collections
c=collections.Counter()
for r in kt:
    for k in r[4].split(','): c[k.split(':')[0]]+=1
print('chains in the tree\'s kept batches by outcome:',dict(c),'| batches with a refused chain and a commit:',sum(1 for r in kt if r[5]=='ok' and 'ok' in r[4].split(',') and any(k!='ok' for k in r[4].split(','))),'| packed:',sum(r[3]=='packed' for r in kt))
