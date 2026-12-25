// The plan against the arena's ladder on the exact edge (M0-b-03, hardening rounds S11 and S12, line 1 of each): the same
// output of S8 — its lanes, its blocks, its infill with the report and the live list —, the same result of each district and the
// same map, the plan written by the source's loader. One comparison for a derived town, one for a stress face; `Met` counts
// what was there to compare.
import { isDeepStrictEqual } from 'node:util';
import { recomputeLevelDigest, type KernelResult } from '@plat/kernel';
import { runS8, type BlockFaces, type PartitionResult, type S8Input, type S8Output } from '@plat/layout';
import type { WorkLimitsTable } from '@plat/tables';
import { faceAt, type BentCutFaceKind } from '../../src/bentcut/faces.js';
import { faceDistrict } from '../../src/bentcut/district.js';
import type { RunKind } from '../../src/fusion/runs.js';
import { TEST_SIZE } from '../fusion/support.js';
import { arenaFabric, derived, planFabric, watched } from './fabric.js';

export interface Met {
  districts: number;
  refused: number;
  blocks: number;
  lanes: number;
  slits: number;
  portals: number;
  crossings: number;
  courts: number;
  stopped: number;
  holed: number;
  spines: number;
  tries: number;
  live: number;
  readonly why: Map<string, number>;
}
export const nothingMet = (): Met => ({ districts: 0, refused: 0, blocks: 0, lanes: 0, slits: 0, portals: 0, crossings: 0, courts: 0, stopped: 0, holed: 0, spines: 0, tries: 0, live: 0, why: new Map() });
export const told = (met: Met): string => JSON.stringify({ ...met, why: Object.fromEntries([...met.why].sort(([a], [b]) => (a < b ? -1 : 1))) });

/** Block faces without the one field the plan's record has more than the arena's, the list of a block's other land: under these settings it is empty. */
function withoutLand(faces: readonly BlockFaces[]): unknown[] {
  return faces.map((b) => {
    const { land, ...rest } = b as BlockFaces & { readonly land?: readonly unknown[] };
    return land === undefined || land.length === 0 ? rest : { ...rest, land };
  });
}
const plain = (r: KernelResult<PartitionResult>): unknown => (r.ok ? { ...r.value, blockFaces: withoutLand(r.value.blockFaces) } : { refused: r.code, detail: r.detail });
const plainOutput = (out: S8Output): unknown => ({ ...out, infill: { ...out.infill, blockFaces: withoutLand(out.infill.blockFaces) } });

/** The first differences of two results, by their paths; empty where they are equal. */
export function differences(a: unknown, b: unknown, path = '', out: string[] = []): string[] {
  if (out.length >= 5 || Object.is(a, b)) return out;
  if (typeof a === 'object' && typeof b === 'object' && a !== null && b !== null) {
    const [x, y] = [a as Record<string, unknown>, b as Record<string, unknown>];
    for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) differences(x[k], y[k], `${path}.${k}`, out);
    return out;
  }
  out.push(`${path}: ${JSON.stringify(a)} | ${JSON.stringify(b)}`.slice(0, 300));
  return out;
}

/** What differs between two values that must be deep-equal, `Object.is` at the leaves; empty where they are. */
function unequal(where: string, a: unknown, b: unknown): string[] {
  if (isDeepStrictEqual(a, b)) return [];
  const at = differences(a, b);
  return (at.length > 0 ? at : [': not deep-equal']).map((d) => `${where}${d}`);
}

function count(met: Met, r: KernelResult<PartitionResult>): void {
  met.districts += 1;
  if (!r.ok) {
    met.refused += 1;
    return;
  }
  const { report, junctions, portals } = r.value;
  met.blocks += report.blocks;
  met.lanes += report.lanes;
  met.portals += portals.length;
  met.crossings += junctions.filter((j) => j.kind === 'X').length;
  met.slits += report.rungs.filter((x) => x.outcome === 'slit').length;
  met.spines += report.rungs.filter((x) => x.rung === 'deep' && x.outcome === 'cut').length;
  met.courts += report.faces.filter((f) => f.outcome === 'court').length;
  met.stopped += report.workCut.length > 0 ? 1 : 0;
  met.tries += report.work.candidates;
  for (const x of report.rungs) if (x.outcome === 'refused') met.why.set(x.why ?? '', (met.why.get(x.why ?? '') ?? 0) + 1);
}

interface Side {
  readonly results: readonly KernelResult<PartitionResult>[];
  readonly out: S8Output;
  readonly root: string;
}

/** The two results of each district, the two outputs of S8, and the two maps: the differences. */
function hold(where: string, arena: Side, plan: Side, met: Met): string[] {
  const wrong: string[] = [];
  arena.results.forEach((r, i) => {
    count(met, r);
    const x = plan.results[i];
    wrong.push(...unequal(`${where}, district ${String(i)}`, plain(r), x === undefined ? null : plain(x)));
  });
  met.live += arena.out.infill.live.length;
  wrong.push(...unequal(`${where}, S8's output`, plainOutput(arena.out), plainOutput(plan.out)));
  if (arena.root !== plan.root) wrong.push(`${where}: another map`);
  return wrong;
}

/** A town at the test size, or at another. */
export function sameTown(kind: RunKind, seed: number, river: boolean, met: Met, size: { readonly frameHa?: number; readonly walledHa?: number } = TEST_SIZE): string[] {
  const opts = { ...size, river };
  const a = derived(kind, seed, opts, arenaFabric);
  const b = derived(kind, seed, opts, planFabric());
  return hold(`${kind} ${String(seed)}${river ? ' river' : ''}`, a, b, met);
}

/** The seed of a stress face's district (bentcut/runs.ts `districtSeed`'s form: one a face). */
const seedOf = (i: number): number => 7_000 + i;

/** One stress face: its one district on two arenas. Null where the kernel takes no such face. */
export function sameFace(kind: BentCutFaceKind, i: number, seed: number, met: Met, limits?: WorkLimitsTable): string[] | null {
  const face = faceAt(kind, i, seed);
  const make = (): ReturnType<typeof faceDistrict> | null => {
    try {
      return faceDistrict(face.polygon, seedOf(i), limits === undefined ? {} : { workLimits: limits });
    } catch {
      return null;
    }
  };
  const [a, b] = [make(), make()];
  if (a === null || b === null) return null;
  if (face.polygon.length > 1) met.holed += 1;
  const run = (d: ReturnType<typeof faceDistrict>, fabric: typeof arenaFabric): Side => {
    const results: KernelResult<PartitionResult>[] = [];
    const input: S8Input = { ...d.input, fabrics: new Map([['bent-cut', watched(fabric, results)]]) };
    const r = runS8(input, { report: undefined } as never);
    if (!r.ok) throw new Error(`${kind} ${String(i)}: S8 refused it: ${r.code} ${r.detail}`);
    return { results, out: r.value, root: String(recomputeLevelDigest(d.plat, 1)) };
  };
  return hold(`${kind} ${String(i)}`, run(a, arenaFabric), run(b, planFabric()), met);
}
