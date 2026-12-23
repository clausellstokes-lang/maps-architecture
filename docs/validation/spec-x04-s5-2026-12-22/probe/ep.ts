import { edgeChain } from 'PLAT/packages/testkit/src/edge/chain.ts';
import * as E from 'PLAT/packages/testkit/src/edge/ep01.ts';
import * as C from 'PLAT/packages/testkit/src/edge/chain.ts';
import { resolve } from '@plat/kernel';
void edgeChain; void E;
for (const [kind, seeds] of [['zero-area', [3838494803, 30565756]], ['collinear', [466736999, 3800455117]]] as [string, number[]][]) for (const seed of seeds) {
  const site: any = { sub: 'S5c', k: 1 };
  const r: any = C.edgeChain(seed as never, { blueprint: (C as any).MID_FLAT, upTo: 'S5', s5: { stopAfter: site }, plant: { stage: 'S5', sub: 'S5c', k: 1, plant: { kind, select: (c: any) => c.cls === 'optional' } } } as any);
  console.log(kind, seed, [...r.model.refusals].map((x: any) => x[0] + ' ' + x[1].detail), JSON.stringify(r.plant, (k, v) => (k === 'stack' ? undefined : v))?.slice(0, 700));
}
void resolve;
