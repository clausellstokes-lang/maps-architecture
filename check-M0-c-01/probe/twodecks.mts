// twodecks.mts : made towns with two decks near one another: which deck is the bridge's, and where its gate stands. ROOT names the plat dir.
import { createHash } from 'node:crypto';
const ROOT = process.env.ROOT as string; const R = `${ROOT}/packages/layout/`;
const L: any = await import(R + 'src/index.ts'); const Sup: any = await import(R + 'test/siting/support.ts'); const P = Sup.P; const H = 152_000;
const out: string[] = [];
const cfgs: [string, number, number, [number, number, number, number][]][] = [];
for (const dy of [2_500, 3_500, 5_000, 7_500, 10_000]) cfgs.push([`par${dy / 100}`, 15_000, 6_000, [[15_000, 0, 21_000, 0], [15_000, dy, 21_000, dy]]]);
for (const dy of [2_500, 5_000, 7_500]) cfgs.push([`obl${dy / 100}`, 15_000, 6_000, [[15_000, 0, 21_000, 0], [15_000, dy, 21_000, dy - 4_000]]]);
for (const dy of [3_000, 6_000]) cfgs.push([`fan${dy / 100}`, 15_000, 6_000, [[15_000, 0, 21_000, 3_000], [15_000, dy, 21_000, dy]]]);
for (const [name, x, w, ds] of cfgs) for (let seed = 1; seed <= 10; seed += 1) {
  const site = L.flatFixture(seed, { frameAreaHa: 900, walledHa: 100, rings: { walls: 1, riverLimitM: 20, between: false }, water: { faces: [[P(x, -H), P(x + w, -H), P(x + w, H), P(x, H)]], decks: ds.map((d, i) => ({ id: `bridge:${i}`, a: P(d[0], d[1]), b: P(d[2], d[3]) })) } });
  try {
    const s = L.s3Slice(site); const b = s.report.river?.gates?.bridge; const r0 = s.routes.find((r: any) => r.ordinal === 0);
    out.push(`${name} seed ${seed}: ${b ?? 'no bank'} gate0 ${b && b !== 'none' ? s.picks[0].node : '-'} ${createHash('sha256').update(JSON.stringify([s.picks, s.routes.map((r: any) => r.nodes), s.gates])).digest('hex').slice(0, 10)}`);
  } catch (e) { out.push(`${name} seed ${seed}: THREW ${String(e).slice(0, 100)}`); }
}
console.log(out.join('\n'));
