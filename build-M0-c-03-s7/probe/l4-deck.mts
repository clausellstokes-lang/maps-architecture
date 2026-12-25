const P='/home/user/maps-architecture/plat';
const L: any = await import(`${P}/packages/layout/src/index.ts`);
const site = L.flatFixture(2, { frameAreaHa: 400, walledHa: 30 }); const l = L.buildLattice(site, L.siteCosts(site));
console.log(l.jitterCm, l.spacingCm);
const rows = new Map<number, any[]>();
for (const [i,p] of l.points.entries()) if (p.x > 88000 && Math.abs(p.y) < 60000) { const k = Math.round(p.y / (2500*0.8660254)); rows.set(k, [...(rows.get(k)??[]), p.x + (l.rim[i]?0.5:0)]); }
for (const k of [...rows.keys()].sort((a,b)=>a-b).slice(10,34)) console.log(k, rows.get(k)!.sort((a,b)=>a-b).join(' '));
