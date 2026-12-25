// M0-b-03, hardening round S11, line 4: the plan's judgements against their originals, bit for bit, on 10⁵ stress faces — the
// largest circle and its pole, the short side, a cut between two places of the edge, the needle's pre-test. Every call of twelve
// towns is held in judge-towns.test.ts.
import fc from 'fast-check';
import { obb, type LatticePoint } from '@plat/kernel';
import { localThickness } from '@plat/layout';
import { describe, expect, it } from 'vitest';
import { judge, needleSuspect } from '../../../packages/layout/src/infill/ladder.js';
import { circleOf, judgeCut, needleSuspected, shortSide } from '../../../packages/layout/src/infill/plan/judge.js';
import { canonicalRings } from '../../../packages/layout/src/infill/sides.js';
import { FCUT_KINDS, faceAt, M0B_KINDS } from '../../src/bentcut/faces.js';
import { draws } from './support.js';

const KINDS = [...new Set([...M0B_KINDS, ...FCUT_KINDS])];
const FACES = Math.ceil((10 * (fc.readConfigureGlobal().numRuns ?? 10_000)) / KINDS.length);
const FLOOR = { minWidthCm: 1100, minAngleCdeg: 1200 };

describe('each judgement on a stress face is its original to the bit', () => {
  it.each(KINDS)('%s', { timeout: 3_600_000 }, (kind) => {
    const met: Record<string, number> = {};
    const wrong: string[] = [];
    const draw = draws(11);
    for (let i = 0; i < FACES && wrong.length < 5; i += 1) {
      const rings = canonicalRings(faceAt(kind, i, 2).polygon as unknown as readonly (readonly LatticePoint[])[]);
      if (rings.length === 0) continue;
      const same = (what: string, a: unknown, b: unknown): void => {
        if (JSON.stringify(a) !== JSON.stringify(b)) wrong.push(`${kind} ${String(i)}: ${what}: ${JSON.stringify(a)} | ${JSON.stringify(b)}`);
      };
      const t = localThickness(rings);
      same('circle', circleOf(rings), t);
      const box = obb(rings[0]);
      same('short side', shortSide(rings[0]), box.ok ? box.value.minorCm : 0);
      // Through the circle's centre from edge to edge, and between two places at random.
      const place = (): LatticePoint => {
        const r = rings[draw(rings.length)];
        const k = draw(r.length);
        const [a, b, s] = [r[k], r[(k + 1) % r.length], draw(101) / 100];
        return { x: Math.round(a.x + s * (b.x - a.x)), y: Math.round(a.y + s * (b.y - a.y)) } as LatticePoint;
      };
      const mid = { x: Math.round(t.centre.x), y: Math.round(t.centre.y) } as LatticePoint;
      for (const chain of [[place(), mid, place()], [place(), place()]]) {
        const j = judge(rings, chain, FLOOR, 2);
        same('cut', judgeCut(rings, chain, FLOOR, 2, false), j);
        const name = j.ok ? j.kind : j.why;
        met[name] = (met[name] ?? 0) + 1;
        const s = needleSuspect(rings, chain, 800);
        same('needle', needleSuspected(rings, chain, 800), s);
        if (s) met.suspected = (met.suspected ?? 0) + 1;
      }
    }
    console.log(`plan-first, the judge, ${kind}: ${String(FACES)} faces, ${JSON.stringify(met)}`);
    expect(wrong).toEqual([]);
    for (const k of ['split', 'width', 'crossing', 'suspected']) expect(met[k] ?? 0, k).toBeGreaterThan(0);
  });
});
