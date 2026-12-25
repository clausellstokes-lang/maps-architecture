import { load } from './lib.mts';
const [plat, ...seeds] = process.argv.slice(2);
const { L, V, slice, small } = await load(plat);
const range = seeds[0] === 'range' ? Array.from({ length: +seeds[2] - +seeds[1] + 1 }, (_, i) => +seeds[1] + i) : seeds.map(Number);
for (const seed of range) {
  const { s, bugs } = slice(small, seed);
  if (s === undefined) { console.log(seed, 'no slice', bugs.join('; ').slice(0, 200)); continue; }
  const ring = s.plaza.ring; const t = s.threshold.t;
  const inC = (set: any) => set.contour.filter((p: any) => L.insideRing(ring, p, true)).length;
  const near = L.selectNodes(s.field, -1, [ring]).selected;
  const bare = L.levelSet(s.field, t, { round: { reachCm: 15000, first: true } });
  const plain = L.levelSet(s.field, t);
  let miss = 0; let tmiss = 0; let after = 0; for (let i = 0; i < near.length; i++) if (near[i]) { if (!bare.selected[i]) miss++; if (!plain.selected[i]) tmiss++; if (!s.levelSet.selected[i]) after++; }
  const off = Math.round((s.levelSet.landCm2 - s.threshold.landCm2) / s.lattice.cellAreaCm2);
  if (miss + tmiss + after + off !== 0 || bugs.length || s.report.gateRungs.length || seeds[0] !== 'range') console.log(JSON.stringify({ seed, tmiss, miss, after, off, inPlain: inC(plain), clearBare: V.keepsClear(bare.outline, [ring]), clear: V.keepsClear(s.levelSet.outline, [ring]), rungs: s.report.gateRungs.map((r: any) => r.rung).join(), rings: s.levelSet.rings, bugs }));
}
console.log('done');
