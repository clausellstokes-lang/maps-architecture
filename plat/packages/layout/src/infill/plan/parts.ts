// What the plan-first form of S8 (§4.6 step 8; M0-b-03, hardening rounds S10 to S13) takes from the kernel: the district's faces
// read into plain arrays and cut there (M0-a-07 S3), the proof of the cuts' record and the door that writes it (M0-a-07 S2), the
// exact road edge of a face from a plain record and the closing of its necks (M0-a-09 S24). They come from the kernel's
// barrel. Every function of plan/ that needs one of them takes a `PlanParts` as an argument, so that a test can put its own
// in the place of one; S8 hands in the kernel's (`PARTS`, fabric.ts).
import { closeNecks, cutNet, exactRegionOfRecord, insideNetRing, judgeNetCut, loadSubdivision, pointAt, proveSubdivision, readNet, recordOf, ringFrom, ringsOfNet, undoCut } from '@plat/kernel';

export type { FaceNet, NetCut, NetRow, RegionRecord, RegionRun, RegionSpine, SubdivisionRecord } from '@plat/kernel';

/**
 * The kernel's functions a plan runs on: the reading, the cut and its undo, the record, the net's small readings; the
 * net's judge of a landing (not the ladder's, judge.ts); the proof of a record and its one write; the exact road edge and
 * the closing of its necks.
 */
export const PARTS = Object.freeze({ readNet, cutNet, undoCut, recordOf, ringFrom, ringsOfNet, insideNetRing, pointAt, judge: judgeNetCut, proveSubdivision, loadSubdivision, exactRegionOfRecord, closeNecks });

/** `PARTS`, or a test's own in the place of some. */
export type PlanParts = typeof PARTS;
