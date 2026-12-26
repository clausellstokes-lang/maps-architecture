import shutil
T='/home/user/maps-scratch/waves/trial-s12/'; R=T+'rebase/'
p=R+'capacity.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
if 'all: () => state.junctions' not in s: rep("joinStanding(kernel, key, { streets: [...touched], junctions: out.record.junctions }, () => state.junctions, {\n","joinStanding(kernel, key, { streets: [...touched], junctions: out.record.junctions }, {\n          all: () => state.junctions,\n")
if 'if (!s.ok) {\n              count(out' not in s: rep("""            if (s.ok) newJunction(arms, kind);
            else count(out.refused, s.code);
""","""            if (!s.ok) {
              count(out.refused, s.code);
              return null;
            }
            newJunction(arms, kind);
            return state.junctions[state.junctions.length - 1];
""")
open(p,'w').write(s)
q=s
def r2(a,b):
    global q
    assert q.count(a)==1,(q.count(a),a); q=q.replace(a,b)
r2("  const cut = closeStreets(state, opts);\n","  if ((globalThis as any).s12off === true) return r; // TRIAL\n  const cut = closeStreets(state, opts);\n")
r2("      if (out.laid.length > 0 && now !== null) now = read();\n","      const c0 = now?.coarse.length ?? 0; // TRIAL\n      if (out.laid.length > 0 && now !== null) now = read();\n      (globalThis as any).s12join = [c0, now?.coarse.length ?? 0]; // TRIAL\n")
M='/home/user/maps-scratch/'
for d in('s12-lw','s12-lf'):
    for f in('capacity','legality','proposals','prune','heading'): shutil.copy(R+f+'.ts',M+d+'/plat/packages/layout/src/growth/'+f+'.ts')
open(M+'s12-lw/plat/packages/layout/src/growth/capacity.ts','w').write(q)
