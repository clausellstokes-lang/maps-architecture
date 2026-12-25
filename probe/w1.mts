// @ts-nocheck
const [plat]=process.argv.slice(2); const E = await import(plat+'/packages/layout/test/enceinte/support.ts');
const c=E.riverCommitted(1); console.log(JSON.stringify(c.commit.waterGates.map(g=>[g.id,g.bankAt])));
for (const e of E.edgesWith(c.plat,'wall')) { const g=e.rows.filter(r=>r.role==='wall_gate'); if (g.length||(Math.min(e.a.x,e.b.x)<34000&&Math.max(e.a.x,e.b.x)>30000)) console.log(JSON.stringify([e.a,e.b,e.rows.map(r=>r.role+':'+r.entity)]), E.insideRing(E.RIVER,{x:(e.a.x+e.b.x)/2,y:(e.a.y+e.b.y)/2})); }
