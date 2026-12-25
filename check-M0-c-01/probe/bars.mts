// bars.mts <plat dir> <part> : the closing checker's own probes of LINE 1 and LINE 2 on made and flat towns (plan.md A, B, C, D)
const [plat, part] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const LAT: any = await import(`${plat}/packages/layout/src/siting/lattice.ts`);
const RT: any = await import(`${plat}/packages/layout/src/siting/routes.ts`);
const SUP: any = await import(`${plat}/packages/layout/test/siting/support.ts`);
const LAWS: any = await import('./laws.mts');
import { createHash } from 'node:crypto';
LAWS.bind(L, LAT);
const { smallSite, EVEN, onGround, tilted, tablesWith, EVEN_GROUND } = SUP;
const say = (...a: any[]) => console.log(...a);
const dig = (s: any) => createHash('sha256').update(JSON.stringify([s.picks, s.routes, s.solvedRoutes.map((r: any) => r.nodes), [...s.levelSet.selected].join(''), s.levelSet.outline, s.gates, s.report.gateRungs, [...s.field.T]])).digest('hex').slice(0, 16);
if (part === 'A') {
  // own picks on a flat small site, the nucleus at the centre and off it
  const S = L.s3Slice(smallSite(5, { tables: EVEN })); const l = S.lattice; const tree = L.plazaTree(l);
  for (const c of [{ x: 0, y: 0 }, { x: -22_000, y: 9_000 }]) {
    let n = 0; let worst = 0; let kept = 0; let notRim = 0;
    for (let deg = 10; deg < 360; deg += 17) for (const cm of [30_000, 45_000]) {
      const x = c.x + cm * Math.sin((deg * Math.PI) / 180); const y = c.y + cm * Math.cos((deg * Math.PI) / 180);
      let node = -1; let best = Infinity; l.points.forEach((p: any, i: number) => { const d = Math.hypot(p.x - x, p.y - y); if (d < best && l.interior[i] === 1) { best = d; node = i; } });
      const pick = { ordinal: 0, node, at: l.points[node], ranked: [node], forced: false };
      const [r] = L.gateRoutes(tree, [pick], { centre: c }).routes; const end = l.points[r.nodes.at(-1)];
      const own = L.bearingCdeg(pick.at.x - c.x, pick.at.y - c.y);
      const room = Math.hypot(end.x - pick.at.x, end.y - pick.at.y);
      const gap = L.angularGap(r.bearingCdeg, own);
      if (r.nodes.at(-1) !== RT.rimAtBearing(l, pick.at.x, pick.at.y, own)) { kept++; if (room >= 50_000) say('  A: not the radius though', Math.round(room / 100), 'm of room: deg', deg, 'cm', cm, 'gap', gap); } else { n++; worst = Math.max(worst, gap); }
      if (l.rim[r.nodes.at(-1)] !== 1) notRim++;
      if (new Set(r.nodes).size !== r.nodes.length) say('  A: a node twice at', deg, cm);
    }
    say(`A picks, nucleus ${c.x},${c.y}: ${n} on the radius (worst gap ${worst} cdeg), ${kept} kept the cheapest way, ends off the rim ${notRim}`);
  }
  // flat CITY 11 to 20 with two walls, growth 1.6
  let courses = 0; let onAxis = 0; let off: number[] = [];
  for (let seed = 11; seed <= 20; seed++) { const s = L.s3Slice(L.flatFixture(seed, { tables: EVEN, rings: { walls: 2, growth: 1.6 } })); const f = LAWS.read(s); courses += f.fig.free; onAxis += f.fig.onAxis; off.push(...f.fig.offRadius); if (f.bad.length) say('  A flat CITY', seed, f.bad); }
  off.sort((a, b) => a - b);
  say(`A flat CITY 11-20 (2 walls, 1.6): ${onAxis} of ${courses} outer courses within 5 degrees of an axis; off the radius, median ${off[off.length >> 1] / 100} degrees, worst ${off.at(-1)! / 100}`);
}
if (part === 'B') {
  const zero = tablesWith({ ...EVEN_GROUND, 'walls/gateLaw/apartM': 0 });
  let slices = 0; let twins0 = 0; let bad = 0; let redraws = 0; let drops = 0; let least = Infinity;
  for (let seed = 300; seed < 340; seed++) for (const n of [5, 7]) for (const tilt of [[0, 0], [0.06, 0.02], [-0.1, 0.12]]) {
    const mk = (tables: any) => { const site = smallSite(seed, { tables }); if (tilt[0] !== 0 || tilt[1] !== 0) tilted(site, tilt[0], tilt[1]); return L.s3Slice(site, { requestedN: n }); };
    const s = mk(EVEN); const f = LAWS.read(s); slices++;
    if (f.bad.length) { bad++; say('  B', seed, n, tilt, f.bad.slice(0, 3)); }
    least = Math.min(least, f.fig.minGateCm);
    redraws += s.report.gateRungs.filter((r: any) => r.rung === 'redraw').length; drops += s.report.gateRungs.filter((r: any) => r.rung === 'drop').length;
    const s0 = mk(zero); const g0 = LAWS.read(s0).fig.minGateCm;
    if (g0 <= 10_000) twins0++; else if (dig(s0) !== dig(s)) { say('  B: no twins at 0, yet the slices differ at 0 and 100:', seed, n, tilt); bad++; }
  }
  say(`B small sites 300-339 x n 5,7 x 3 grounds: ${slices} slices, with the cell at 0 ${twins0} hold twins; at 100: ${bad} faulty, least distance ${least} cm, redraws ${redraws}, drops ${drops}`);
  let same = 0; let cmp = 0;
  for (let seed = 21; seed <= 30; seed++) { const a = L.s3Slice(L.flatFixture(seed, { tables: zero })); const b = L.s3Slice(L.flatFixture(seed, { tables: EVEN })); if (LAWS.read(a).fig.minGateCm > 10_000) { cmp++; if (dig(a) === dig(b)) same++; } }
  say(`B flat CITY 21-30: ${cmp} of 10 hold no twins at 0, ${same} of them the same at 0 and 100`);
}
if (part === 'C' || part === 'D') {
  const cone = (seed: number, grade: number) => onGround(smallSite(seed, { tables: EVEN }), (x: number, y: number) => 500_000 - grade * Math.hypot(x, y));
  const dir = (l: any, u: number, v: number) => [0, 1, 2, 3, 4, 5].find((d) => l.adjacency[6 * u + d] === v) ?? -1;
  const sixty = (l: any, nodes: number[]) => { let c = 0; for (let i = 2; i < nodes.length; i++) { const t = Math.abs(dir(l, nodes[i - 2], nodes[i - 1]) - dir(l, nodes[i - 1], nodes[i])); if (Math.min(t, 6 - t) === 1) c++; } return c; };
  const len = (l: any, nodes: number[]) => nodes.slice(1).reduce((a, v, i) => a + Math.hypot(l.points[v].x - l.points[nodes[i]].x, l.points[v].y - l.points[nodes[i]].y), 0);
  const slope = (w: number) => Math.sqrt(Math.max(0, w - 1) / 100);
  const towns: [string, any][] = part === 'D'
    ? [['cone 30 % seed 2', cone(2, 0.3)], ['cone 30 % seed 10', cone(10, 0.3)], ['cone 30 % seed 1', cone(1, 0.3)], ['cone 60 % seed 1', cone(1, 0.6)], ['plane north 30 % seed 1', tilted(smallSite(1, { tables: EVEN }), 0, 0.3)], ['flat seed 1', smallSite(1, { tables: EVEN })]]
    : [20, 21, 22, 23, 24, 25, 26, 27].flatMap((seed) => [[`cone 25 % seed ${seed}`, cone(seed, 0.25)], [`cone 45 % seed ${seed}`, cone(seed, 0.45)], [`plane 20/12 % seed ${seed}`, tilted(smallSite(seed, { tables: EVEN }), 0.2, 0.12)]] as [string, any][]);
  let faulty = 0;
  for (const [name, site] of towns) {
    const s = L.s3Slice(site); const f = LAWS.read(s); const l = s.lattice;
    if (f.bad.length) { faulty++; say('  FAULT', name, f.bad.slice(0, 4)); }
    let worst60 = 0;
    for (const r of s.routes) { const [, backs] = LAWS.measure(r.nodes.map((x: number) => l.points[x]), 4000); const bound = 2 * backs + len(l, r.nodes) / 10_000; worst60 = Math.max(worst60, sixty(l, r.nodes) / bound); }
    say(`${part} ${name}: gates ${s.gates.length}, laid again ${f.fig.changed}, near m ${Math.round(f.fig.nearSolved / 100)} -> ${Math.round(f.fig.nearLaid / 100)}, turn-backs ${f.fig.backsSolved} -> ${f.fig.backsLaid}, steepest edge ${slope(f.fig.steepSolved).toFixed(3)} -> ${slope(f.fig.steepLaid).toFixed(3)} (x${(slope(f.fig.steepLaid) / Math.max(1e-9, slope(f.fig.steepSolved))).toFixed(2)}), 60-degree turns at most x${worst60.toFixed(2)} of the bound, T of the laid routes differs ${f.fig.TofLaidDiffers}, meet ${s.report.meetAgain}, rungs ${s.report.gateRungs.map((r: any) => r.rung).join()}`);
  }
  say(`${part}: ${towns.length} towns, ${faulty} faulty`);
}
