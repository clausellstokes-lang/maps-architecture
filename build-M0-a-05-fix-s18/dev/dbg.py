M='/home/user/maps-scratch/waves/selfcheck-build-M0-a-05-fix-s18/plat/packages/kernel/src/insert/'
f=M+'insertChain.ts'; s=open(f).read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:60]; s=s.replace(a,b)
G="(globalThis as { __g?: unknown[] }).__g?.push"
rep("      if (!aFree.ok || !bFree.ok) return null;\n","      if (!aFree.ok || !bFree.ok) return null;\n      "+G+"({ seg: [pa.x, pa.y, pb.x, pb.y], a: a >= 0 ? [p.vertices.x[a], p.vertices.y[a]] : null, b: b >= 0 ? [p.vertices.x[b], p.vertices.y[b]] : null, free: [aFree.value.length, bFree.value.length] });\n")
rep("        if (path === null) return null;\n        let landMark = from;","        "+G+"(path === null ? 'none' : path.map((g) => `${g.vertex >= 0 ? 'v' : g.host === null ? 'f' : 's'}(${g.x}, ${g.y})${'*'.repeat(g.needs.length)}`).join(' '));\n        if (path === null) return null;\n        let landMark = from;")
rep("          blame = breach === null ? null : gateBehind(path, w.vertices, breach);","          blame = breach === null ? null : gateBehind(path, w.vertices, breach);\n          "+G+"(breach === null ? 'fidelity / L0' : breach.text);")
rep("          blame = { gate: w.at, host: false };","          blame = { gate: w.at, host: false };\n          "+G+"(`write ${w.at}: ${w.refusal.code} ${w.refusal.detail}`);")
open(f,'w').write(s)
f=M+'snapRound.ts'; s=open(f).read()
rep("  const nextx = 0;","") if "  const nextx = 0;" in s else None
rep("            if (over) return null;\n","            if (over) { "+G+"(`OVER arcs ${arcs} N ${N}`); return null; }\n")
rep("""        }
      }
    }
    return null;
  };
  return ok({ next, giveUp });""","""        }
      }
      """+G+"""(`ring ${ra} ${rb}: reached ${queue.length} arcs ${arcs} N ${N}; front ${queue.map((q) => gates[q >> 2]).sort((g, h) => d2(g, pb) - d2(h, pb)).slice(0, 3).map((g) => `${g.x},${g.y}`).join(' ')}`);
    }
    return null;
  };
  return ok({ next, giveUp });""")
open(f,'w').write(s)
T='/home/user/maps-scratch/waves/selfcheck-build-M0-a-05-fix-s18/plat/packages/kernel/test/insert/step3-5/zzgate.test.ts'
s=open(T).read()
if '__g' not in s:
    s=s.replace("  const t0 = Date.now();\n","  const t0 = Date.now();\n  const g: unknown[] = [];\n  (globalThis as { __g?: unknown[] }).__g = g;\n").replace("  if (r.ok) {\n    const pts","  out.g = g;\n  if (r.ok) {\n    const pts")
    open(T,'w').write(s)
f=M+'snapRound.ts'; s=open(f).read()
s=s.replace("  // Each pair of gates is tested once: 0 untested","  "+G+"(gates.slice(0, 400).map((g) => `${g.vertex >= 0 ? 'v' : g.host === null ? 'f' : 's'}${g.x},${g.y}${'*'.repeat(g.needs.length)}`).join(' '));\n  "+G+"(edges.map((e) => `(${X[e.s]},${Y[e.s]})-(${X[e.t]},${Y[e.t]})L${e.level}${e.own ? 'own' : ''}`).join(' '));\n  // Each pair of gates is tested once: 0 untested")
open(f,'w').write(s)
f=M+'snapRound.ts'; s=open(f).read()
P="Number((globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env."
s=s.replace("export const GATE_ARCS = 262_144;","export const GATE_ARCS = "+P+"ZZ_ARCS ?? 262144);").replace("const GATE_WIDEN = 0.5;","const GATE_WIDEN = "+P+"ZZ_WIDEN ?? 0.5);").replace("const GATE_APART = 1;","const GATE_APART = "+P+"ZZ_APART ?? 1);")
open(f,'w').write(s)
s=open(f).read().replace("ZZ_WIDEN ?? 0.25","ZZ_WIDEN ?? 0.5"); open(f,'w').write(s)
f=M+'insertChain.ts'; s=open(f).read()
rep("    ctx.fifth = null;\n    ctx.chainPath = null;\n    if (fifth.ok) result = fifth;","    "+G+"(`FIFTH ${fifth.ok ? 'ok' : fifth.code + ' ' + fifth.detail} gated ${ctx.fifth?.gated} twisted ${ctx.fifth?.twisted}`);\n    ctx.fifth = null;\n    ctx.chainPath = null;\n    if (fifth.ok) result = fifth;")
rep("  const O = ctx.p.halfEdges.origin;\n  const degree = new Map<VertexId, number>();\n","  const O = ctx.p.halfEdges.origin;\n  const degree = new Map<VertexId, number>();\n  const X = ctx.p.vertices.x; const Y = ctx.p.vertices.y;\n  "+G+"(`RUN ${X[a]},${Y[a]} ${X[b]},${Y[b]}: ` + [...ownPairs(ctx)].map((e) => `(${X[O[2 * e]]},${Y[O[2 * e]]})-(${X[O[2 * e + 1]]},${Y[O[2 * e + 1]]})`).join(' '));\n")
open(f,'w').write(s)
