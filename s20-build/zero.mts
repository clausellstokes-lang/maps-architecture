// zero.mts <plat> <fixture id> <from> <to> <out>
import { appendFileSync } from 'node:fs';
const [PLAT, id, a, b, out] = process.argv.slice(2);
const E = await import(`${PLAT}/packages/testkit/src/edge/index.ts`);
const { edgeSeeds } = await import(`${PLAT}/packages/testkit/src/edge/seeds.ts`);
const f = E.EDGE_FIXTURES.find((x: any) => x.id === id);
const seeds = edgeSeeds(id, 1000).slice(Number(a), Number(b));
for (const s of seeds) { const o = f.run(s); appendFileSync(out, JSON.stringify([s, o.handling, o.rung, String(o.facts.refusal ?? '').slice(0, 260), o.lawful, E.judgeEdgeOutcome(f, s, o)]) + '\n'); }
