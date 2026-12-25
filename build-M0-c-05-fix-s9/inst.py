D='/home/user/maps-scratch/waves/build-M0-c-05-fix-s9'
G=D+'/base/plat/packages/layout/src/growth/'
import shutil
for f in ('legality.ts','proposals.ts','prune.ts'): shutil.copyfile(G+f,D+'/inst/'+f+'.base')
def sub(f,a,b):
    s=open(G+f).read(); assert s.count(a)==1,(f,s.count(a),a); open(G+f,'w').write(s.replace(a,b))
sub('legality.ts',"  const crossings: StepCrossing[] = [];\n  let ends: EndKind | null = null;","""  {
    const S = ((globalThis as any).__signs ??= []) as string[];
    const laid = lat(q);
    const ts: number[] = [];
    for (const i of ctx.index.near(Math.min(at.x, q.x) - 2, Math.min(at.y, q.y) - 2, Math.max(at.x, q.x) + 2, Math.max(at.y, q.y) + 2)) {
      const f = F[i];
      if (f.kind === 'way') continue;
      if (footOn(at, f.a, f.b).d2 < 1) S.push(`d-start ${f.kind} ${String(at.x)},${String(at.y)} s${String(c.street)}`);
      const x = crossParams(at, q, f.a, f.b);
      const y = crossParams(at, laid, f.a, f.b);
      if (x === null && y !== null) S.push(`d-touch ${f.kind} ${String(at.x)},${String(at.y)} s${String(c.street)}`);
      if (f.kind === 'boundary') {
        if (x !== null || y !== null) ts.push((x ?? y)!.t);
        else if (segmentsMeet(at, laid, f.a, f.b)) S.push(`c-along ${String(at.x)},${String(at.y)} s${String(c.street)}`);
      }
    }
    if (ts.length > 1) S.push(`c-twice ${String(at.x)},${String(at.y)} s${String(c.street)} ${ts.map((t) => t.toFixed(4)).join(' ')}`);
  }
  const crossings: StepCrossing[] = [];
  let ends: EndKind | null = null;""")
sub('legality.ts',"import { PI, quot } from","import { PI, quot, segmentsMeet } from")
sub('proposals.ts',"        if (i > 0 && i < points.length - 1) knotOf","        if (i > 0 && i === points.length - 1 && v.ends === null) ((globalThis as any).__signs ??= []).push(`b s${String(P.id)} ${c.way}`);\n        if (i > 0 && i < points.length - 1) knotOf")
sub('prune.ts',"          if (first === null) continue;\n","""          {
            const S = ((globalThis as any).__signs ??= []) as string[];
            let n = 0;
            const ring = boundary.set.outline;
            for (let i = 0; i + 1 < pts.length; i += 1) for (let j = 0; j < ring.length; j += 1) if (crossParams(pts[i], pts[i + 1], ring[j], ring[j + 1 === ring.length ? 0 : j + 1]) !== null) n += 1;
            if (n !== 1) S.push(`h-meetings ${st.way.id} ${String(n)}`);
            if (first !== null) for (const j of rec.junctions) if (j.arms.includes(st.way.id) && j.kind === 'X') { const r0 = kernel.resolve(j.vertex, key); const i = r0.view === 'vertices' ? vertices.indexOf(r0.vertices[0]) : -1; if (i > first.seg) S.push(`h-crossing ${st.way.id}`); }
          }
          if (first === null) continue;
""")
s=open(D+'/census.ts').read()
a="  try { r = FAM[f](Number(n)); }"
assert a in s
s=s.replace(a,"  (globalThis as any).__signs = [];\n  try { r = FAM[f](Number(n)); r.steps0 = (globalThis as any).__signs; }")
s=s.replace("(r.signs ?? []).join('; '))","(r.steps0 ?? []).join('; '))")
open(D+'/base/plat/packages/layout/census-s9/signs.ts','w').write(s)
