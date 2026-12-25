// P6: the crossing check's share of the engine's time (information only; never a gate, C-0047)
const K = '/home/user/maps-scratch/waves/check-M0-a-08/s7/mirror/packages/kernel';
const a = await import(`${K}/src/arr/onePass.ts`), b = await import(`${K}/src-nocheck/arr/onePass.ts`);
const buf = await import(`${K}/src/arr/buffer.ts`);
const lp = (x: number, y: number) => ({ x, y });
let s = 12345; const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
const circle = (n: number, r: number, jit: number, cx = 0, cy = 0) => Array.from({ length: n }, (_, i) => lp(Math.round(cx + (r + jit * rnd()) * Math.cos((2 * Math.PI * i) / n)), Math.round(cy + (r + jit * rnd()) * Math.sin((2 * Math.PI * i) / n))));
const cases: [string, any[][], (w: any) => boolean, number][] = [];
const sq = (x: number, y: number, d: number) => [lp(x, y), lp(x + d, y), lp(x + d, y + d), lp(x, y + d)];
cases.push(['booleans two squares', [[sq(0, 0, 1000)], [sq(500, 500, 1000)]], (w) => w[0] !== 0 || w[1] !== 0, 20000]);
const chain = Array.from({ length: 120 }, (_, i) => lp(i * 700, Math.round(3000 * Math.sin(i / 3) + 400 * rnd())));
const bp = buf.bufferParts([chain], 500, 'round', 'round'); cases.push([`buffer of 120 points (${bp.value.length} parts)`, [bp.value], (w) => w[0] !== 0, 60]);
const face = circle(60, 20000, 3000); const ep = buf.ringEdgeParts([face], face.map(() => 800)); cases.push([`offset difference (60 edges, ${ep.value.length} parts)`, [[face], ep.value], (w) => w[0] !== 0 && w[1] === 0, 60]);
cases.push(['union ring 400 with ring 3000', [[circle(400, 500000, 60000)], [circle(3000, 520000, 60000, 30000, 10000)]], (w) => w[0] !== 0 || w[1] !== 0, 12]);
cases.push(['40 tiles', Array.from({ length: 40 }, (_, k) => [sq((k % 8) * 70, Math.floor(k / 8) * 70, 100)]), (w) => w[0] !== 0, 400]);
for (const [name, ops, keep, reps] of cases) {
  const time = (m: any): number => { const t0 = process.hrtime.bigint(); for (let i = 0; i < reps; i += 1) m.cutRegion(ops, [keep]); return Number(process.hrtime.bigint() - t0) / 1e6; };
  time(a); time(b);
  const xs: number[] = [];
  for (let k = 0; k < 5; k += 1) { const ta = time(a), tb = time(b); xs.push((ta - tb) / ta); }
  xs.sort((x, y) => x - y);
  console.log(name, 'share of the check (median of 5):', (100 * xs[2]).toFixed(1), '%');
}
