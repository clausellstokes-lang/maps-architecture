import { appendFileSync } from 'node:fs';
import { it } from 'vitest';
import { insertChain } from '../../../src/insert/insertChain.js';
import { tx } from '../../../src/tx/index.js';
import { spec } from '../../tx/support.js';
import { fidelityProblems, chainEdges } from './fidelity.js';
import { walkProblems } from './walk.js';
import { chainSegments } from './certifyChain.js';
import * as S from './support.js';
import { hardProblems, checkCI } from '../../../src/invariants/index.js';
it('w', () => { for (const [name, pts, np, at, closed] of [
  ['5903', [[482.5,3748.25],[3956.5,3446.499999],[3943.5,494.25],[387,3871.25]], [[485.5,3771.25],[3916.5,3433.499999],[4026,3305],[3920.5,460.25],[925,3275],[317,3871.25]], [0,1,3,5], true],
  ['8101', [[3081,2944.5],[3677.5,1334],[2551,3951],[3677.5,1334],[2884,4080]], [[3136,2980.5],[3677.5,1334],[2570,3931],[3677.5,1334],[3141,3005],[2889,4060]], [0,1,2,3,5], false]] as any) {
  for (const input of [pts, np]) { const p = S.framed(4000); let pl: any = []; const r = tx(p, spec(1, { rederivesFrom: 0 as never }), (o) => { const q = insertChain(o, input.map(([x, y]: any) => ({ x, y })), [{ role: 'way' as never, entity: 'way:q' }], 'mandatory', { closed }); if (q.ok) pl = q.value.placed; return q; });
    const L = [name, input === pts ? 'the input' : 'the witness', r.ok ? 'ok' : r.code + ' ' + r.detail, 'segs ' + JSON.stringify(chainSegments(p, 1, 'mandatory', pts, { closed }))];
    if (r.ok) { const v = at.map((a: number) => pl[a]); L.push('edges ' + JSON.stringify(chainEdges(p, 'way:q')), 'placed ' + v.map((u: number) => [p.vertices.x[u], p.vertices.y[u]].join()).join(' '), 'judges ' + JSON.stringify([...S.allProblems(p), ...hardProblems(checkCI(p)), ...fidelityProblems(p, 1, 'mandatory', pts, { closed }, v, 'way:q'), ...walkProblems(p, 1, 'mandatory', pts, { closed }, v, 'way:q')]).slice(0, 300)); }
    appendFileSync(process.env.ZZ_OUT as string, L.join('\n  ') + '\n'); } } });
