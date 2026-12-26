# a09s23join.py <worktree>: settles the three conflicts of M0-a-09 S23 on a tree that holds M0-a-08 S7 (one region engine): kerb.ts keeps ours (the arrangement stands in onePass.ts), the tests keep both sides
import sys,re
W=sys.argv[1]+'/'
def parts(p):
    t=open(W+p,encoding='utf-8').read(); return re.split(r'<<<<<<< ours\n(.*?)=======\n(.*?)>>>>>>> theirs\n',t,flags=re.S)
p='plat/packages/kernel/src/arr/kerb.ts'; a=parts(p); assert len(a)==4,len(a); open(W+p,'w',encoding='utf-8').write(a[0]+a[1]+a[3])
p='plat/packages/kernel/test/arr/bands/exactread.test.ts'; a=parts(p); assert len(a)==10,len(a)
vi=a[2][a[2].index('//   (vi)'):]; ours=a[1].rstrip('\n'); assert ours.endswith('(`piecesCross`).'); head=ours[:-1]+';\n'+vi
imp=a[7].split('\n')[0]+'\n'+a[8].replace('EXACT_REFUSALS, ','')
open(W+p,'w',encoding='utf-8').write(a[0]+head+a[3]+a[4]+a[5]+a[6]+imp+a[9])
p='plat/packages/testkit/test/kernel/arr-bands/harness.test.ts'; a=parts(p); assert len(a)==4,len(a)
o=a[1].split('\n'); t=a[2].split('\n'); names=lambda l:[x.strip() for x in l[l.index('{')+1:l.index('}')].split(',')]
so=[l for l in o if './support.js' in l][0]; st=[l for l in t if './support.js' in l][0]
al=sorted({n for n in names(so)+names(st) if re.search(r'export (function|const|interface|type) '+n.replace('type ','')+r'\b',open(W+'plat/packages/testkit/test/kernel/arr-bands/support.ts',encoding='utf-8').read())},key=lambda x:(x.startswith('type '),x.lower()))
body=[l for l in t if l and './support.js' not in l]+[l for l in o if l and './support.js' not in l]+['import { %s } from \'./support.js\';'%', '.join(al)]
open(W+p,'w',encoding='utf-8').write(a[0]+'\n'.join(body)+'\n'+a[3]); print('settled')
