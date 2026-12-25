// @ts-nocheck
const [plat,seed,a,b]=process.argv.slice(2); const B = await import(plat+'/packages/layout/test/backbone/support.ts');
const run=B.cityRun(Number(seed)); const s=run.slice; const e=B.wayEdges(run.plat);
console.log('gates',JSON.stringify(s.gates.map(g=>[g.ordinal,g.at,g.bearingCdeg])));
for (const w of run.s4.network.ways) if ([a,b].includes(w.id)) console.log(JSON.stringify({id:w.id,class:w.class,from:w.from,to:w.to}));
const sd=B.segDist; const la=B.wayLine(e.get(a)), lb=B.wayLine(e.get(b));
console.log(a,la.length,JSON.stringify(la[0]),JSON.stringify(la.at(-1)),b,lb.length,JSON.stringify(lb[0]),JSON.stringify(lb.at(-1)));
for (const p of la) { let d=1/0; for (let i=0;i+1<lb.length;i++) d=Math.min(d,sd(p,lb[i],lb[i+1])); if (d<4000) console.log(p.x,p.y,Math.round(d)); }
