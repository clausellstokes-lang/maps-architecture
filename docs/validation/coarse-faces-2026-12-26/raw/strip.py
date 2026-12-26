import re
D='/home/user/maps-scratch/waves/trial-s12/final/'
s=open(D+'capacity.ts').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a)
    s=s.replace(a,b)
s='\n'.join(l for l in s.split('\n') if '// TRIAL' not in l)
rep("  const loose = sw.join === 0 ? [] : dead.filter(","  const loose = dead.filter(")
rep("sw.join }","JOIN_REACH_CM }",2)
rep("  let now = sw.cut === 0 ? null : read();","  let now = read();")
rep("sw.pair === 2 ? 0 : 1","1")
rep("sw.far === 0 || walls.length === 0","walls.length === 0")
rep("return sw.dry === 1 ? err('E_INVARIANT', 'dry') : ok(null);","return ok(null);")
i=s.index("  if (sw.pair > 0) {\n"); j=s.index("  const loose = dead.filter(")
b=s[i:j]; b=b[len("  if (sw.pair > 0) {\n"):b.rindex("  }\n")]; b='\n'.join(l[2:] if l.startswith('  ') else l for l in b.split('\n'))
s=s[:i]+b+s[j:]
rep("const p = kernel.plat(key);\n  const meetings","const arena = kernel.plat(key);\n  const meetings")
rep("outgoing(p, line.vertices[at])","outgoing(arena, line.vertices[at])")
s=s.replace("""        if (laid) {
          now = read();
        }
        if (!laid) {""","""        if (laid) now = read();
        else {""")
assert 'sw.' not in s and 's12' not in s, re.findall(r'.*(?:sw\.|s12).*',s)
open(D+'capacity.ts','w').write(s)
s=open(D+'legality.ts').read(); s=s.replace("d2 <= 26 * 26)","d2 <= LATTICE.attractCm * LATTICE.attractCm)").replace("import { dmath, type LatticePoint } from '@plat/kernel';","import { dmath, LATTICE, type LatticePoint } from '@plat/kernel';"); open(D+'legality.ts','w').write(s)
