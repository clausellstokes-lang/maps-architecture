// What the plan-first form of S8 (§4.6 step 8; M0-b-03, hardening rounds S10 to S12) takes from the kernel beside its
// barrel: the district's faces read into plain arrays and cut there (kernel/src/faces/net.ts, netLand.ts; M0-a-07 S3), the
// proof of the cuts' record and the door that writes it (loadSubdivision.ts; M0-a-07 S2), the exact road edge of a face from
// a plain record and the closing of its necks (kernel/src/arr/exactPlain.ts, necks.ts; M0-a-09 S24). The kernel exports none of these modules (J263), so this file names their TYPES by path — nothing is
// loaded — and every function of plan/ that needs one of the functions takes a `PlanParts` as an argument: a caller that
// may import the kernel by path fills it.
import type * as exactPlain from '../../../../kernel/src/arr/exactPlain.js';
import type * as necks from '../../../../kernel/src/arr/necks.js';
import type * as loader from '../../../../kernel/src/faces/loadSubdivision.js';
import type * as net from '../../../../kernel/src/faces/net.js';
import type * as netLand from '../../../../kernel/src/faces/netLand.js';

export type { RegionRecord, RegionRun, RegionSpine } from '../../../../kernel/src/arr/exactPlain.js';
export type { SubdivisionRecord } from '../../../../kernel/src/faces/loadSubdivision.js';
export type { FaceNet, NetCut, NetRow } from '../../../../kernel/src/faces/net.js';

/**
 * The kernel's functions a plan runs on: the reading, the cut and its undo, the record, the net's small readings; the
 * net's judge of a landing (not the ladder's, judge.ts); the proof of a record and its one write; the exact road edge and
 * the closing of its necks.
 */
export type PlanParts = Pick<typeof net, 'readNet' | 'cutNet' | 'undoCut' | 'recordOf' | 'ringFrom' | 'ringsOfNet' | 'insideNetRing' | 'pointAt'> &
  Pick<typeof netLand, 'judge'> &
  Pick<typeof loader, 'proveSubdivision' | 'loadSubdivision'> &
  Pick<typeof exactPlain, 'exactRegionOfRecord'> &
  Pick<typeof necks, 'closeNecks'>;
