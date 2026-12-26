// sign.mts : where the bridge's gate stands against its deck's line: made towns with one deck, and named towns. ROOT names the plat dir.
import { town } from './town.mts';
const ROOT = process.env.ROOT as string; const R = `${ROOT}/packages/layout/`;
const L: any = await import(R + 'src/index.ts'); const Sup: any = await import(R + 'test/siting/support.ts'); const P = Sup.P; const H = 152_000;
const lat = (p: any, a: any, b: any): number => Math.abs((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)) / Math.hypot(b.x - a.x, b.y - a.y);
const say = (name: string, s: any): void => {
  const b = s.report.river?.gates?.bridge; if (b === undefined || b === 'none') { console.log(name, b ?? 'no bank'); return; }
  const d = s.lattice.costs.water.decks.find((x: any) => x.id === b); const p = s.picks.find((q: any) => q.ordinal === 0); const g = s.gates.find((q: any) => q.ordinal === 0);
  console.log(name, b, 'pick', p.node, `${p.at.x},${p.at.y}`, 'off the deck line (m)', (lat(p.at, d.a, d.b) / 100).toFixed(1), 'gate', g ? `${g.at.x},${g.at.y}` : 'none', 'route cost', Math.round(s.routes.find((r: any) => r.ordinal === 0).cost));
};
for (let seed = 1; seed <= 12; seed += 1) for (const w of [4_000, 6_000]) {
  const site = L.flatFixture(seed, { frameAreaHa: 900, walledHa: 100, rings: { walls: 1, riverLimitM: 20, between: false }, water: { faces: [[P(15_000, -H), P(15_000 + w, -H), P(15_000 + w, H), P(15_000, H)]], decks: [{ id: 'bridge:0', a: P(15_000, 0), b: P(15_000 + w, 0) }] } });
  say(`made w${w / 100} seed ${seed}:`, L.s3Slice(site));
}
for (const o of [{ fix: 'river', seed: 207 }, { fix: 'relief', seed: 31, centre: [60, 300], widthM: 45 }, { fix: 'relief', seed: 33, centre: [60, 300], widthM: 45 }, { fix: 'relief', seed: 34, centre: [60, 300], widthM: 45 }]) { const t = town({ ...o, upTo: 'S3' }); say(JSON.stringify(o), t.slice ?? t.bare); }
