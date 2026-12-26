import { town } from './town.mts';
for (const o of [{ fix: 'river', seed: 25, widthM: 60, centre: { x: -137803, y: 48842 } }, { fix: 'river', seed: 20, widthM: 45, centre: { x: 88411, y: -21905 } }]) {
  const t = town(o);
  for (const [n, s] of [['bare', t.bare], ['laid', t.slice]] as const) {
    const room = s.levelSet.field.lattice.room; const front = s.levelSet.contour.filter((_: any, i: number) => room[s.levelSet.contourEdges[i][1]] <= 0);
    console.log(o.seed, n, s.gates.map((g: any) => { const p = s.picks.find((q: any) => q.ordinal === g.ordinal); return [g.ordinal, 'gate to front', Math.round(Math.min(...front.map((q: any) => Math.hypot(q.x - g.at.x, q.y - g.at.y)))), 'room', Math.round(room[g.edge[0]]), 'pick room', Math.round(room[p.node]), 'pick to front', Math.round(Math.min(...front.map((q: any) => Math.hypot(q.x - p.at.x, q.y - p.at.y)))), 'pick-gate', Math.round(Math.hypot(p.at.x - g.at.x, p.at.y - g.at.y))].join(' '); }).join('\n   '));
  }
}
