// `stageThreshold` reads one cost of a field and a count of nodes (§4.2 S3 (6), §4.4 S5a; C-0017; M0-c-01), so it orders
// the land nodes' costs alone. The oracle orders the node numbers by their cost, ties by number; the two give equal
// records on ties at the threshold, on a capped stage, on an area of one cell and on fields drawn at random.
import { describe, expect, it } from 'vitest';
import { stageThreshold } from '../../src/index.js';
import { quot } from '../../src/siting/geom.js';
import type { Field, Threshold } from '../../src/siting/types.js';
import { sliceOf } from './support.js';

/** The threshold read from the node numbers in the order of (T, number). */
function thresholdOracle(field: Field, areaCm2: number): Threshold {
  const { lattice, T } = field;
  const cell = lattice.cellAreaCm2;
  const nodes: number[] = [];
  for (let i = 0; i < T.length; i += 1) if (lattice.interior[i] === 1 && lattice.water[i] === 0 && T[i] < Infinity) nodes.push(i);
  nodes.sort((a, b) => T[a] - T[b] || a - b);
  const want = Math.max(1, Math.round(quot(areaCm2, cell, 'area', 'threshold')));
  if (nodes.length === 0) return { t: 0, landCm2: 0, askedCm2: areaCm2, capped: true, shortfallCm2: areaCm2 };
  if (want > nodes.length) {
    const land = nodes.length * cell;
    return { t: T[nodes[nodes.length - 1]], landCm2: land, askedCm2: areaCm2, capped: true, shortfallCm2: areaCm2 - land };
  }
  const t = T[nodes[want - 1]];
  let count = want;
  while (count < nodes.length && T[nodes[count]] <= t) count += 1;
  return { t, landCm2: count * cell, askedCm2: areaCm2, capped: false, shortfallCm2: 0 };
}

const CELL = 1000;

/** A field of the costs `T` whose nodes are all land, but those of `water` and `rim`. */
function fieldOf(T: readonly number[], water: readonly number[] = [], rim: readonly number[] = []): Field {
  const n = T.length;
  const wet = new Uint8Array(n);
  const interior = new Uint8Array(n).fill(1);
  for (const i of water) wet[i] = 1;
  for (const i of rim) interior[i] = 0;
  return { lattice: { cellAreaCm2: CELL, interior, water: wet }, T: Float64Array.from(T), road: new Uint8Array(0), a: 1 } as unknown as Field;
}

describe('stageThreshold equals the reading by node numbers', { timeout: 120_000 }, () => {
  it('ties at the threshold are all taken', () => {
    const f = fieldOf([5, 1, 3, 3, 9, 3, 2]);
    expect(stageThreshold(f, 3 * CELL)).toEqual({ t: 3, landCm2: 5 * CELL, askedCm2: 3 * CELL, capped: false, shortfallCm2: 0 });
    for (let k = 1; k <= 9; k += 1) expect(stageThreshold(f, k * CELL)).toEqual(thresholdOracle(f, k * CELL));
    const level = fieldOf([4, 4, 4, 4]);
    for (let k = 1; k <= 5; k += 1) expect(stageThreshold(level, k * CELL)).toEqual(thresholdOracle(level, k * CELL));
  });

  it('a capped stage takes the greatest cost reached; a field with no land takes none', () => {
    const f = fieldOf([5, 1, Infinity, 3, 70, 60], [4], [5]);
    expect(stageThreshold(f, 8 * CELL)).toEqual({ t: 5, landCm2: 3 * CELL, askedCm2: 8 * CELL, capped: true, shortfallCm2: 5 * CELL });
    expect(stageThreshold(f, 8 * CELL)).toEqual(thresholdOracle(f, 8 * CELL));
    // Exactly the land there is: not capped.
    expect(stageThreshold(f, 3 * CELL)).toEqual({ t: 5, landCm2: 3 * CELL, askedCm2: 3 * CELL, capped: false, shortfallCm2: 0 });
    const none = fieldOf([Infinity, 2, 3], [1], [2]);
    expect(stageThreshold(none, CELL)).toEqual({ t: 0, landCm2: 0, askedCm2: CELL, capped: true, shortfallCm2: CELL });
    expect(stageThreshold(none, CELL)).toEqual(thresholdOracle(none, CELL));
  });

  it('an area of one cell, or of less than one, takes the least cost', () => {
    const f = fieldOf([5, 10, 3, 200, 30]);
    for (const area of [CELL, 0.4 * CELL, 1.4 * CELL, 0]) {
      expect(stageThreshold(f, area)).toEqual({ t: 3, landCm2: CELL, askedCm2: area, capped: false, shortfallCm2: 0 });
      expect(stageThreshold(f, area)).toEqual(thresholdOracle(f, area));
    }
    expect(stageThreshold(fieldOf([7]), CELL)).toEqual(thresholdOracle(fieldOf([7]), CELL));
  });

  it('fields drawn at random, with ties, water, a rim and nodes never reached; the field is not written', () => {
    let seed = 4;
    const rnd = (): number => {
      seed = (Math.imul(seed, 1_103_515_245) + 12_345) >>> 0;
      return (seed >>> 8) / 16_777_216;
    };
    let capped = 0;
    let ties = 0;
    for (let run = 0; run < 2000; run += 1) {
      const n = 1 + Math.floor(rnd() * 60);
      const steps = rnd() < 0.5 ? 6 : 1e6;
      const pick = (share: number): number[] => Array.from({ length: n }, (_, i) => i).filter(() => rnd() < share);
      const f = fieldOf(Array.from({ length: n }, () => (rnd() < 0.05 ? Infinity : Math.floor(rnd() * steps) * 0.37)), pick(0.1), pick(0.1));
      const before = Float64Array.from(f.T);
      const area = rnd() * 1.2 * n * CELL;
      const got = stageThreshold(f, area);
      expect(got).toEqual(thresholdOracle(f, area));
      expect(f.T).toEqual(before);
      if (got.capped) capped += 1;
      else if (got.landCm2 > Math.max(1, Math.round(area / CELL)) * CELL) ties += 1;
    }
    expect(capped).toBeGreaterThan(100);
    expect(ties).toBeGreaterThan(100);
  });

  it("the flat fixture's own field, at its stages' lands and beyond them", () => {
    const { field, site } = sliceOf(1);
    let area = 0;
    for (const ha of [...site.land.stagesHa, 0.5, 1e4]) {
      area += ha * 1e8;
      expect(stageThreshold(field, area)).toEqual(thresholdOracle(field, area));
    }
  });
});
