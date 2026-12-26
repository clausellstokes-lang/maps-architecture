// M0-c-02 hardening round S18, LINES 2 and 3 (Q333, Q337, N-122; C-0900; §4.4 S5a *Trace* (2), (3)): two corners the laws' repair in
// `layCourse` made. LINE 2: a point the laws set stands on the edge itself; where the points beside it were pulled off, it was a
// spike, and is drawn in. LINE 3: a gate beside one left at its old place stands on the straight side from that gate on. The stored
// walls are SPIKED in courses.ts; the squares are named by what decides on them.
import { createHash } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import type { Course, CourseInput } from '../../src/enceinte/course.js';
import { gap, laid, made, over60, outwardTurn, ringOf, same, slant, stored, turnsOf, west, type Stored } from './courses.js';
import { P } from './support.js';

vi.setConfig({ testTimeout: 120_000 });

const bytes = (c: Course): string =>
  createHash('sha256').update(JSON.stringify([c.line, c.gates, c.crossings, c.shores, c.held, c.counts])).digest('hex').slice(0, 16);
/** How far the wall turns at a gate (degrees, outward positive). */
const atGate = (c: Course, gate: number): number => turnsOf(c.line)[c.line.findIndex((p) => same(p, c.gates[gate]))];
/** What is told of the gates: index, word and angle in degrees; the angle to within half a degree. */
function told(c: Course, want: readonly (readonly [number, Course['held'][number]['why'], number | null])[]): void {
  expect(c.held.map((h) => [h.at, h.index, h.why])).toEqual(want.map(([index, why]) => ['gate', index, why]));
  want.forEach(([, , deg], i) => {
    if (deg !== null) expect(Math.abs((c.held[i].turnCdeg as number) / 100 - deg)).toBeLessThanOrEqual(0.5);
  });
}

/** A round pond of 40 m radius about (x, y) (m). */
const pond = (x: number, y: number): CourseInput['waters'] => [{ body: 'w', ring: ringOf(4000, 60).map((p) => P(p.x + 100 * x, p.y + 100 * y)) }];
/** The gates in their places at which the wall turns by more than a fifth of a degree. */
const bent = (c: Course): number[] => c.gates.flatMap((_, i) => (Math.abs(atGate(c, i)) <= 0.2 || c.held.some((h) => h.at === 'gate' && h.index === i && (h.why === 'missed' || h.why === 'far')) ? [] : [i]));

describe('LINE 2: no sharp corner on the edge where the wall beside it stands off', () => {
  const DRAWN: readonly [Stored, readonly (readonly [number, 'outward', number])[]][] = [
    ['river-37-wall1', [[3, 'outward', 10.6]]],
    ['river-44-wall1', [[0, 'outward', 10.4]]],
    ['relief-60-32-wall1', [[0, 'outward', 17.1]]],
  ];
  it.each(DRAWN)('%s: no corner over 60 degrees, every gate in its place, the one beside the corner turning less', (name, want) => {
    const c = laid(stored(name));
    expect(over60(c.line)).toEqual([]);
    told(c, want);
    for (const h of c.held) expect(h.turnCdeg).toBe(Math.round(100 * outwardTurn(c.line, c.gates[h.index])));
    expect(c.counts.layings).toHaveLength(2);
  });

  it.each([
    ['relief-60-coarse-233-wall1', [80, 67], 'a43b9b5fd84fc380'],
    ['river-20-wall1', [63], '8dff70a5f509df76'],
    ['river-6-small-wall2', [77], '2d5e067381f0c358'],
  ] as const)('%s: a corner of the edge\'s own, or one beside a crossing, stays: not a byte moves', (name, corners, was) => {
    const c = laid(stored(name));
    expect(over60(c.line).map((t) => Math.round(Math.abs(t)))).toEqual(corners);
    expect(bytes(c)).toBe(was);
  });

  it('CROSSING: a corner beside a crossing\'s end stays, for it holds the crossing from turning outward', () => {
    const c = laid(made(407, 40, [slant(407, 356, 12, 20), slant(407, 329, 28), slant(407, 289, -1, 20), west(407)], { crossingSlideCm: 0, waters: [{ body: 'w', ring: [P(34_500, 0), P(34_500, 120_000), P(31_500, 120_000), P(31_500, 0)] }] }));
    expect(over60(c.line).map(Math.round)).toEqual([68]);
    expect(c.held).toHaveLength(1);
    expect(c.held[0]).toMatchObject({ at: 'water', index: 0, why: 'outward' });
    expect(Math.abs((c.held[0].turnCdeg as number) / 100 - 16.7)).toBeLessThanOrEqual(0.5);
  });

  it('NEAR: where the wall beside a corner stands less than 12 m off, the corner is the edge\'s and stays; drawn in it costs a gate its place', () => {
    const c = laid(made(455, 40, [slant(455, 430, 11), slant(455, 405, 15), west(455)]));
    expect(over60(c.line)).toEqual([]);
    told(c, [[1, 'far', 53.6], [0, 'outward', 23.7]]);
  });

  it('NO MORE LAWS BROKEN: a share of the way counts only where no more sides break a law than before', () => {
    const c = laid(made(410, 10, [slant(410, 380, 10), slant(410, 320, 50), slant(410, 270, 0, 20), west(410)], { crossingSlideCm: 0 }));
    expect(over60(c.line)).toEqual([]);
    told(c, [[0, 'outward', 34.5]]);
  });

  it('NO GATE LOST: nor where a gate loses its place by it', () => {
    const c = laid(made(460, 10, [slant(460, 420, -40), slant(460, 350, -30), west(460)], { waters: pond(470, 340) }));
    told(c, [[0, 'outward', 60.3]]);
    expect(bent(c)).toEqual([]);
  });

  it('ONE AFTER THE OTHER: a second corner is drawn in once the sharpest is', () => {
    const c = laid(made(387.3, 40, [slant(387.3, 354.6, 40), slant(387.3, 321.9, -31.9), west(387.3)], { waters: pond(401.1, 276.5) }));
    expect(over60(c.line)).toEqual([]);
    told(c, [[0, 'outward', 36.8], [1, 'outward', 33.6]]);
  });

  it('AS FAR AS IT TAKES: the first share of the way that leaves nothing near it over 45 degrees', () => {
    const c = laid(made(450, 40, [slant(450, 440, 50), slant(450, 380, 0), west(450)]));
    expect(over60(c.line)).toEqual([]);
    expect(c.held).toEqual([]);
  });
});

describe('LINE 3: a gate beside a gate that found no place stands on its own straight side', () => {
  it('LEFT: the second gate stands on the line from the first, left at its old place, to the wall\'s next point', () => {
    const c = laid(made(430, 20, [slant(430, 410, -50), slant(430, 370, 20), west(430)], { crossingSlideCm: 0 }));
    expect(c.gates[0]).toEqual(slant(430, 410, -50).at);
    expect(gap(c.gates[1], { x: 43_380, y: 37_138 })).toBeLessThanOrEqual(5);
    expect(Math.abs(atGate(c, 1))).toBeLessThanOrEqual(0.1);
    told(c, [[0, 'missed', null], [1, 'outward', 31.0]]);
  });

  it('ONCE is not enough: a gate that finds no cut on those sides is left too, and is a bend for the one beside it', () => {
    const c = laid(made(410, 60, [slant(410, 380, -50), slant(410, 330, 0, 20), slant(410, 280, -40, 20), west(410)], { waters: [{ body: 'w', ring: [P(35_000, 0), P(35_000, 120_000), P(32_000, 120_000), P(32_000, 0)] }] }));
    told(c, [[2, 'missed', null], [0, 'missed', 64.5]]);
    expect(bent(c)).toEqual([]);
    expect(c.gates[1]).toEqual(P(41_000, 33_000));
  });

  it('LAWS: the step is undone where more sides would break a law than before', () => {
    const c = laid(made(450, 40, [slant(450, 440, -20), slant(450, 380, 40), west(450)], { waters: pond(480, 340) }));
    told(c, [[0, 'missed', 86.9]]);
    expect(c.line).toHaveLength(56);
  });

  it('TOUCH: the step is undone where the line would touch itself', () => {
    const c = laid(made(390, 10, [slant(390, 370, -30), slant(390, 335, -30), slant(390, 310, -10), slant(390, 255, -25), west(390)], { waters: pond(425, 325) }));
    told(c, [[0, 'missed', 78.0]]);
    expect(bent(c)).toEqual([]);
  });

  it('a wall whose line so changed gives no course has the course it has without', () => {
    const c = laid(made(420, 20, [slant(420, 410, -10), slant(420, 380, 20), slant(420, 330, 0), slant(420, 300, 10), west(420)], { crossingSlideCm: 0, waters: pond(440, 400) }));
    told(c, [[0, 'outward', 32.0], [1, 'outward', 22.6]]);
  });
});
