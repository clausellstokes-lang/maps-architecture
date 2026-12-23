// node cells.mjs <out> <n> <fixture id>[@seed]... : each fixture's outcome and verdict, one JSON line a seed
import { appendFileSync } from 'node:fs';
import { EDGE_FIXTURES, edgeSeeds, judgeEdgeOutcome } from 'PLAT/packages/testkit/src/edge/index.ts';
const [out, n, ...ids] = process.argv.slice(2);
for (const a of ids) { const [id, one] = a.split('@'); const f: any = EDGE_FIXTURES.find((x: any) => x.id === id); for (const seed of one ? [Number(one)] : edgeSeeds(id, Number(n))) { const o: any = f.run(seed); appendFileSync(out, JSON.stringify({ id, seed, handling: o.handling, rung: o.rung, refusal: o.facts.refusal ?? '', kernel: o.kernel, verdict: String(judgeEdgeOutcome(f, seed, o)).slice(0, 160), lawful: o.lawful?.length ?? 0 }) + '\n'); } }
