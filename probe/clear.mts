// small flat frame: which seeds show the clearing, on T's own set and on the rounded one
const [plat, a, b] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const V: any = await import(`${plat}/packages/layout/src/siting/levelset.ts`);
let own = 0; let need: any[] = []; let meets: any[] = []; let threw = 0; let landOff: any[] = []; let far: any[] = [];
for (let seed = +a; seed <= +b; seed++) {
  let s: any; try { s = L.s3Slice(L.flatFixture(seed, { frameAreaHa: 30, walledHa: 6 })); } catch (e) { threw++; console.log(seed, String(e)); continue; }
  const ring = s.plaza.ring; const t = s.threshold.t;
  const inC = (set: any) => set.contour.filter((p: any) => L.insideRing(ring, p, true)).length;
  const plain = L.levelSet(s.field, t);
  const c = inC(plain); const o = V.keepsClear(plain.outline, [ring]);
  const near = L.selectNodes(s.field, -1, [ring]).selected; // the triangles' nodes
  const bare = L.levelSet(s.field, t, { round: { reachCm: 15000, first: true } });
  let miss = 0; let tmiss = 0; let after = 0; for (let i = 0; i < near.length; i++) if (near[i]) { if (!bare.selected[i]) miss++; if (!plain.selected[i]) tmiss++; if (!s.levelSet.selected[i]) after++; }
  if (after > 0) far.push([seed, after]);
  if (c > 0 || !o) meets.push([seed, c, o, tmiss, miss]);
  if (miss > 0) need.push([seed, miss, inC(bare), V.keepsClear(bare.outline, [ring])]);
  if (s.levelSet.landCm2 !== s.threshold.landCm2) landOff.push([seed, Math.round((s.levelSet.landCm2 - s.threshold.landCm2) / s.lattice.cellAreaCm2)]);
}
console.log(JSON.stringify({ a, b, threw, meets, need, landOff, far }));
