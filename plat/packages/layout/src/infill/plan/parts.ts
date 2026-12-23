// What the plan-first form of S8 (§4.6 step 8; M0-b-03, hardening round S10) takes from the kernel beside its barrel: the
// district's faces read into plain arrays and cut there (kernel/src/faces/net.ts, netLand.ts; M0-a-07 S3). The kernel
// exports neither module (J263), so this file names their TYPES by path — nothing is loaded — and every function of
// plan/ that needs one of the functions takes a `PlanParts` as an argument: a caller that may import the kernel by path
// fills it.
import type * as net from '../../../../kernel/src/faces/net.js';
import type * as netLand from '../../../../kernel/src/faces/netLand.js';

export type { FaceNet, NetCut, NetRow } from '../../../../kernel/src/faces/net.js';

/** The kernel's functions a plan runs on: the reading, the cut and its undo, the record, and the net's small readings. */
export type PlanParts = Pick<typeof net, 'readNet' | 'cutNet' | 'undoCut' | 'recordOf' | 'ringFrom' | 'ringsOfNet' | 'insideNetRing' | 'pointAt'> & Pick<typeof netLand, 'judge'>;
