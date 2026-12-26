R='/home/user/maps-architecture/plat/packages/layout/src/'
s=open(R+'growth/boundary.ts').read()
a="""    if (r.ok) return r.value;
    refusal ??= err(r.code, `the town's outline: ${r.detail}`);
"""
assert s.count(a)==1
s=s.replace(a,"""    if (r.ok) return r.value;
    // The kernel refuses to return no ring at all: here that is an answer.
    if (!(r.code === 'E_DEGENERATE' && r.detail === 'empty')) refusal ??= err(r.code, `the town's outline: ${r.detail}`);
""")
open(R+'growth/boundary.ts','w').write(s)
