// The face partitioners (M0-a-07; §3.4, §3.6 *`splitFace` contact semantics*, *Roles on shared stretches, and
// slivers*): splitFace, connectHole, mergeFaces, absorbSliver, radialSplit, ringBand, claimSubFace (ring form) and
// pinVertices, each through the doors (insertChain, the removal's re-levelling, setOwner), and their declared ops.
// Readings: C-0192. And the plan of many cuts of an owner's faces, made on a copy, proved and written once (M0-a-07 S2, S3): the
// faces as plain arrays (net.ts), the judge of a landing there (netLand.ts), the record's proof and its one write
// (loadSubdivision.ts). `loadSubdivision` is called like `splitFace`, on an open overlay of the arena the record was read from.
export { cutNet, insideNetRing, pointAt, readNet, recordOf, ringFrom, ringsOfNet, undoCut, type FaceNet, type NetCut, type NetRow } from './net.js';
export { ACROSS_TIP, judge as judgeNetCut, OFF_RINGS } from './netLand.js';
export { loadSubdivision, proveSubdivision, type SubdivisionLoaded, type SubdivisionRecord } from './loadSubdivision.js';
export { connectHole, splitFace, type CutOpts } from './split.js';
export { absorbSliver, FACE_KIND_RESIDUE, mergeFaces } from './merge.js';
export { radialSplit, ringBand } from './fan.js';
export { claimSubFace, isPinned, pinVertices, type ScoreRaster, type SubFaceClaim } from './claim.js';
export { opAbsorbSliver, opClaimSubFace, opConnectHole, opMergeFaces, opPinVertices, opRadialSplit, opRingBand, opSplitFace } from './ops.js';
