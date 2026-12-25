// The plan against the arena's ladder on the exact edge (M0-b-03, hardening round S11, line 1): the same records and the
// same map. One comparison for a derived town, one for a stress face; `Met` counts what was there to compare.
import { recomputeLevelDigest, type KernelResult } from '@plat/kernel';
import { runS8, type PartitionResult, type S8Input } from '@plat/layout';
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
  readonly why: Map<string, number>;
}
export const nothingMet = (): Met => ({ districts: 0, refused: 0, blocks: 0, lanes: 0, slits: 0, portals: 0, crossings: 0, courts: 0, stopped: 0, holed: 0, spines: 0, tries: 0, why: new Map() });
export const told = (met: Met): string => JSON.stringify({ ...met, why: Object.fromEntries([...met.why].sort(([a], [b]) => (a < b ? -1 : 1))) });

/** A result without what the plan's record has more than the arena's (the list of a block's other land, empty here). */
function plain(r: KernelResult<PartitionResult>): unknown {
  if (!r.ok) return { refused: r.code, detail: r.detail };
  return { ...r.value, blockFaces: r.value.blockFaces.map((b) => ({ block: b.block, seeds: b.seeds.map(({ x, y }) => ({ x, y })), kerb: b.kerb.map(({ x, y }) => ({ x, y })), how: b.how, stop: b.stop })) };
}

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

/** The two results of each district, and the two maps: the differences. */
function hold(where: string, arena: readonly KernelResult<PartitionResult>[], plan: readonly KernelResult<PartitionResult>[], digests: readonly [string, string], met: Met): string[] {
  const out: string[] = [];
  arena.forEach((r, i) => {
    count(met, r);
    for (const d of differences(plain(r), plan[i] === undefined ? null : plain(plan[i]))) out.push(`${where}, district ${String(i)}${d}`);
  });
  if (digests[0] !== digests[1]) out.push(`${where}: another map`);
  return out;
}

/** A town at the test size, or at another. */
export function sameTown(kind: RunKind, seed: number, river: boolean, met: Met, size: { readonly frameHa?: number; readonly walledHa?: number } = TEST_SIZE): string[] {
  const opts = { ...size, river };
  const a = derived(kind, seed, opts, arenaFabric);
  const b = derived(kind, seed, opts, planFabric());
  return hold(`${kind} ${String(seed)}${river ? ' river' : ''}`, a.results, b.results, [a.root, b.root], met);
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
  const run = (input: S8Input, fabric: typeof arenaFabric): KernelResult<PartitionResult>[] => {
    const results: KernelResult<PartitionResult>[] = [];
    runS8({ ...input, fabrics: new Map([['bent-cut', watched(fabric, results)]]) }, { report: undefined } as never);
    return results;
  };
  const [x, y] = [run(a.input, arenaFabric), run(b.input, planFabric())];
  return hold(`${kind} ${String(i)}`, x, y, [String(recomputeLevelDigest(a.plat, 1)), String(recomputeLevelDigest(b.plat, 1))], met);
}
