// stage-edge.test.ts: S3's own slice of the named towns: rings, corners over 45 degrees and how the river lies there, and how it differs from the run's.
import { RIVER_BLUEPRINT } from '@@/packages/layout/src/index.ts';
import { distToSegment } from '@@/packages/layout/src/siting/geom.ts';
import { quayCm } from '@@/packages/layout/src/siting/bank.ts';
import { s3Own } from '@@/packages/layout/test/siting/own-slice.ts';
import { derived, RELIEF_60, sharpest } from '@@/packages/layout/test/siting/support.ts';
const list = process.argv[2] === 'named' ? [['river', RIVER_BLUEPRINT, [1, 9, 23]], ['relief', RELIEF_60, [1, 2, 12]]] as any : [[process.argv[2], process.argv[2] === 'river' ? RIVER_BLUEPRINT : RELIEF_60, Array.from({ length: +process.argv[4] - +process.argv[3] + 1 }, (_, i) => +process.argv[3] + i)]] as any;
for (const [name, bp, seeds] of list) for (const seed of seeds) {
  const { bugs, slice } = derived(bp, seed);
  if (slice === undefined) { console.log(name, seed, 'none', bugs.join()); continue; }
  const s = s3Own(slice);
  const ring = s.levelSet.outline;
  const off = (p: any): number => s.bank === null ? Infinity : Math.min(...s.bank.rivers.map((r) => Math.min(...r.ring.map((a, i) => distToSegment(p, a, r.ring[(i + 1) % r.ring.length])))));
  const q = s.bank === null ? 0 : quayCm(s.site, 1, s.bank.between);
  // corners by a reading of its own, to say where
  const L = [0]; ring.forEach((p, i) => { const n = ring[(i + 1) % ring.length]; L.push(L[i] + Math.hypot(n.x - p.x, n.y - p.y)); });
  const at = (t: number) => { const u = ((t % L[ring.length]) + L[ring.length]) % L[ring.length]; let k = L.findIndex((v) => v > u) - 1; if (k < 0) k = ring.length - 1; const f = (u - L[k]) / (L[k + 1] - L[k]); const [a, b] = [ring[k], ring[(k + 1) % ring.length]]; return { x: a.x + f * (b.x - a.x), y: a.y + f * (b.y - a.y) }; };
  const over: string[] = [];
  for (let t = 0; t < L[ring.length]; t += 500) { const [a, b, c] = [at(t - 2500), at(t), at(t + 2500)]; const d = ((Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(b.y - a.y, b.x - a.x)) * 180) / Math.PI; const turn = ((d + 540) % 360) - 180; if (turn > 55) over.push(`${turn.toFixed(1)}@(${(b.x / 100).toFixed(0)},${(b.y / 100).toFixed(0)}) off ${[a, b, c].map((p) => (off(p) / 100).toFixed(1)).join('/')}`); }
  console.log(name, seed, 'bugs', bugs.join() || '-', 'ha', s.site.land.stagesHa[0], 'rings', s.levelSet.rings, 'n', s.n, 'gates', s.gates.length, 'sharp', sharpest(ring).toFixed(1), 'river', JSON.stringify(s.report.river?.rivers), 'bridge', s.report.river?.gates?.bridge, 'quay', q, 'over55', over.join(' ; '), 'moved gates m', s.gates.map((g, i) => Math.round(Math.hypot(g.at.x - slice.gates[i].at.x, g.at.y - slice.gates[i].at.y) / 100)).join());
}
