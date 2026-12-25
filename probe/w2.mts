// @ts-nocheck
const [plat]=process.argv.slice(2); const E = await import(plat+'/packages/layout/test/enceinte/support.ts');
for (const s of [1,4]) { const c=E.riverCommitted(s); for (const e of E.edgesWith(c.plat,'wall')) if (E.insideRing(E.RIVER,{x:(e.a.x+e.b.x)/2,y:(e.a.y+e.b.y)/2}) ) console.log(s,JSON.stringify([e.a,e.b,e.rows.map(r=>r.role+':'+r.entity)])); }
