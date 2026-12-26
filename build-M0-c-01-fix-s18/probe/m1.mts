import { made, L, Sup, B } from './made.mts';
const say = (n: string, s: any, x = 15_000): void => {
  const front = s.levelSet.contourEdges.map(([, v]: any, i: number) => [i, v]).filter(([, v]: any) => s.levelSet.field.lattice.room?.[v] <= 0);
  const c = s.levelSet.contour; const off = front.map(([i]: any) => (x - c[i].x) / 100).sort((a: number, b: number) => a - b);
  console.log(n, JSON.stringify(s.report.river), 'n', s.n, 'gates', s.gates.length, 'rings', s.levelSet.rings, 'maxx', Math.max(...s.levelSet.outline.map((p: any) => p.x)), 'front contour min/med/max', off[0], off[off.length >> 1], off[off.length - 1], 'land', s.levelSet.landCm2 - s.threshold.landCm2, 'between', s.bank?.between);
};
for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) say(`seed ${seed}`, L.s3Slice(made({ seed })));
say('two between far', L.s3Slice(made({ walls: 2, between: true, x: 26_000, ha: 220 })), 26_000);
say('two false', L.s3Slice(made({ walls: 2, between: false, x: 26_000, ha: 220 })), 26_000);
say('two between near', L.s3Slice(made({ walls: 2, between: true, ha: 220 })));
say('18 m', L.s3Slice(made({ w: 1800, limit: 15 })));
say('limit70', L.s3Slice(made({ limit: 70 })));
say('near 80 m', L.s3Slice(made({ x: 8000 })), 8000);
say('30', L.s3Slice(made({ w: 3000, limit: 30 }))); say('30.01', L.s3Slice(made({ w: 3000, limit: 30.01 })));
say('no deck', L.s3Slice(made({ decks: [], limit: 40 }))); 
for (const x of [9000, 12000, 15000, 20000, 30000, 40000, 45000, 47000, 50000, 52000, 55000]) { const s = L.s3Slice(made({ w: 2000, limit: 40, x })); console.log('piece x', x, JSON.stringify(s.report.river.rivers)); }
say('220 two', L.s3Slice(made({ walls: 2, ha: 220, between: false })));
say('far', L.s3Slice(made({ x: 90_000 })));
