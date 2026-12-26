import { astar } from '@@/packages/kernel/src/index.ts';
import { flatFixture, s3Slice } from '@@/packages/layout/src/index.ts';
import { EVEN, off, tilted, twelve, unlaid } from '@@/packages/layout/test/siting/support.ts';
for (let seed = +process.argv[2]; seed <= +process.argv[3]; seed += 1) {
  const s = s3Slice(tilted(flatFixture(seed, { tables: EVEN }), 0.2, 0.05));
  const re = s.report.gateRungs.filter((r) => r.rung === 'reroute'); if (re.length === 0) continue;
  const l = unlaid(s); const sel = s.levelSet.selected; const rim = l.points.map((_, i) => i).filter((i) => l.rim[i] === 1);
  const g = twelve(l, off(new Set([...sel.keys()].filter((v) => sel[v] === 1))));
  const say = re.map((r) => { const q = s.solvedRoutes.find((x) => x.ordinal === r.ordinal); if (!q) return 'gone'; const out = q.nodes.findIndex((v) => sel[v] === 0); const n = astar(g, q.nodes[out], rim); return `${r.ordinal}:${r.to === r.from ? 'keeps' : 'other'}:${n.ok && n.value.nodes[n.value.nodes.length - 1] !== q.nodes[q.nodes.length - 1] ? 'nearest is another' : 'nearest is its own'}`; });
  console.log(seed, 'n', s.n, 'gates', s.gates.length, 'rungs', s.report.gateRungs.map((r) => r.rung).join(), say.join(' '));
}
