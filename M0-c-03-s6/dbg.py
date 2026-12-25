import re,sys
for x in ('base','tree'):
    p=f'/home/user/maps-scratch/waves/M0-c-03-s6/dbg-{x}/plat/packages/layout/src/backbone/commit.ts'
    t=open(p).read()
    a="  const radius = (c: RouteClass): number =>"
    assert t.count(a)==1
    t=t.replace(a,"""  if ((globalThis as any).DBG) { const pp = (r: S4Route) => console.log(r.id, JSON.stringify(r.points.map((p) => [p.at.x, p.at.y, (p.held ? 'H' : '') + (p.pin ?? '')])));
    console.log('SORTED'); sorted.forEach(pp); console.log('FOLDED', folded.folds.length); folded.routes.forEach(pp); console.log('GRAPH', JSON.stringify(g.merges), JSON.stringify(g.keptApart)); g.routes.forEach(pp); console.log('CHAINS', JSON.stringify(g.chains.map((c) => c.nodes.map((n) => g.nodes[n].at.x)))); }
"""+a)
    open(p,'w').write(t)
