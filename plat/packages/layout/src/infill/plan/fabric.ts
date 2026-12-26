// The fabric S8 cuts by (§4.6 *The strategy slot*; §5.2 F-CUT; J848; M0-b-03, hardening round S13): `bent-cut`'s registered
// strategy. A town's districts are planned on copies in groups, each plan proved and then written once (groups.ts, write.ts),
// with every switch on (ladder.ts `AT_THE_SWITCH`). The ladder on the arena, `BentCutFabric`, stands behind it: the commit
// rung's last resort (write.ts `townStage`), and the tests' oracle. What the two have in common is taken from there.
//
// Two of a test's or a harness's faults reach the plan here, both members of `FabricFaults`: `prove`, asked in place of the
// kernel's proof, and `laid`, told of each lane the planner laid. The arena's ladder is handed none of them.
import { err, type Kernel, type KernelResult } from '@plat/kernel';
import type { Id } from '@plat/model';
import { BENT_CUT, BentCutFabric, type AskedDistrict, type FabricStageContext, type FabricStrategy, type PartitionResult, type SharedRecords } from '../bentCutFabric.js';
import { planInGroups } from './groups.js';
import { AT_THE_SWITCH } from './ladder.js';
import { PARTS, type PlanParts } from './parts.js';
import { townStage } from './write.js';

/** Plans and writes districts together; each one's result by its id. The districts are of one arena and one run. */
function partitionAll(districts: readonly AskedDistrict[], shared: SharedRecords, sc: FabricStageContext, k: Kernel): ReadonlyMap<Id, KernelResult<PartitionResult>> {
  const out = new Map<Id, KernelResult<PartitionResult>>();
  if (districts.length === 0) return out;
  for (const { district, record } of districts) if (record.fabric !== BENT_CUT) throw new RangeError(`PlannedFabric: district ${district} asks for fabric '${record.fabric}', not ${BENT_CUT}`);
  const { key, faults } = districts[0].ctx;
  const { prove, laid } = faults ?? {};
  const parts: PlanParts = prove === undefined ? PARTS : { ...PARTS, proveSubdivision: (record) => prove(record, PARTS.proveSubdivision) };
  const stage = townStage({ k, key, sc }, shared, parts, laid === undefined ? {} : { laid });
  for (const planned of planInGroups(districts, stage, parts, AT_THE_SWITCH)) out.set(planned.job.district, stage.result(planned));
  return out;
}

/** `bent-cut`: BentCutFabric's members, the districts planned (the module comment). */
export const PlannedFabric: FabricStrategy = Object.freeze({
  ...BentCutFabric,
  partitionAll,
  partition(district, seam, ctx, sc, k) {
    // One district alone, on records of its own: what is handed in changes as BentCutFabric changes it, the widths and the live list.
    const shared: SharedRecords = { ways: new Map(ctx.ways), widths: ctx.widths, live: ctx.live, seams: seam.map((s) => ({ ...s, portals: s.portals.slice() })) };
    const all = partitionAll([{ district: district.id, lineage: ctx.lineage, record: district, ctx }], shared, sc, k);
    return all.get(district.id) ?? err('E_INVARIANT', `PlannedFabric: no result for the district ${district.id}`);
  },
} satisfies FabricStrategy);
