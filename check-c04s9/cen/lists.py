# the census lists of the closing check: A the 28 towns the base refuses, B every third of the builder's others, C my own 40, D the towns the brief names
import json,glob,os
BO='/home/user/maps-scratch/waves/build-c04s9/out/'
def g(f,c,seeds): return [f'{f}:{c}:{s}' for s in seeds]
R=lambda a,b: list(range(a,b+1))
builder=(g('river30','default',R(1,20))+g('flat240','default',R(1,30))+g('flat300','default',R(1,20))+g('flat400','default',R(1,20))
 +g('river240','default',R(1,10))+g('river300','default',R(1,10))+g('river400','default',R(1,10))+g('r60s','default',R(1,40))
 +['river+g:default:16','r3000+g:default:1','hill200+d:default:3','r60+d:default:9']
 +g('r3000','default',R(1,30)+[79,89,96])+g('r3000','coarse',[14,79,89,96])+g('flat','default',R(1,30))+g('river','default',R(1,30)+[239,303])
 +g('r60','default',R(1,60)+[156])+g('r60','coarse',R(1,15)+[88,178,188,196,197,239,242]))
assert len(builder)==346 and len(set(builder))==346
key=lambda r: ':'.join(r['town'].rsplit('-',2))
base={key(r):r for r in (json.load(open(f)) for f in glob.glob(BO+'b-s5/*.json'))}
assert set(base)==set(builder), (set(base)^set(builder))
A=[t for t in builder if not base[t]['ok']]; assert len(A)==28
others=[t for t in builder if base[t]['ok']]
Bl=others[::3]
C=g('r3000','default',R(31,40))+g('r3000','coarse',R(1,5))+g('r60','default',R(61,68))+g('r60','coarse',R(16,21))+g('river','default',R(31,36))+g('flat','default',R(31,35))
assert len(C)==40 and not set(C)&set(builder)
named=g('r3000','default',[11,12,13,14,16,22,24,79,89,96,1,3])+g('r3000','coarse',[14,79,89,96])+g('r60','coarse',[1,9,15,242,88])+['river+g:default:16','r3000+g:default:1','hill200+d:default:3','r60+d:default:9','river:default:16','river:default:9','r60:default:156','river:default:239','river:default:303','river30:default:9']
seen=set(A)|set(Bl)|set(C); Dn=[t for t in named if t not in seen]
open('list-A','w').write('\n'.join(A)+'\n'); open('list-B','w').write('\n'.join(Bl)+'\n'); open('list-C','w').write('\n'.join(C)+'\n'); open('list-D','w').write('\n'.join(Dn)+'\n')
print(len(A),len(Bl),len(C),len(Dn))
