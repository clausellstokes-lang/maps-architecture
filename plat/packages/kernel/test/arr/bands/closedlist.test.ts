// M0-a-09 hardening round S22, LINE 6 (B): THE CLOSED LIST'S PINS (closedlist.ts; review-4 U-8). The control: a non-exact block
// 2 cm thick near no other face and no pinned contact is UNCLASSED — it fails the harness; and each class holds on its case.
import { describe, expect, it } from 'vitest';
import { corridorUnion } from '../../../src/arr/corridorUnion.js';
import type { Ring } from '../../../src/arr/winding.js';
import type { LatticePoint } from '../../../src/types/index.js';
import { causesOf, laidEdges, type CommitContent } from './closedlist.js';
import { AT_S9, commit, crossing, P, widthsOf } from './support.js';

const SQUARE: Ring[] = [[P(0, 0), P(2000, 0), P(2000, 2000), P(0, 2000)]];
/** The square with its right side moved `d` cm out. */
const wider = (d: number): Ring[] => [[P(0, 0), P(2000 + d, 0), P(2000 + d, 2000), P(0, 2000)]];
const edge = (a: LatticePoint, b: LatticePoint, face: number) => ({ a, b, face });
const none: CommitContent = { laid: [], mine: new Set([1, 2]), closings: [] };

describe('LINE 6 (B): the closed list of causes', () => {
  it('THE CONTROL: a block 2 cm off, near no other face and no closed contact, has no cause', () => {
    expect(causesOf({ face: 1, planned: SQUARE, committed: wider(2) }, none)).toEqual([]);
    // the same with its own face's edges about it, and another face's farther than attractCm
    expect(causesOf({ face: 1, planned: SQUARE, committed: wider(2) }, { ...none, laid: [edge(P(2002, 0), P(2002, 2000), 1), edge(P(2029, 0), P(2029, 2000), 2)] })).toEqual([]);
  });

  it('(i) another face of the commit within attractCm; (ii) a neighbour district\'s; (iv) one sliver under 1 cm thick', () => {
    const at = (face: number): CommitContent => ({ ...none, laid: [edge(P(2028, 0), P(2028, 2000), face)] });
    expect(causesOf({ face: 1, planned: SQUARE, committed: wider(2) }, at(2))).toEqual(['(i) face 2 of the commit laid (2028, 0)']);
    expect(causesOf({ face: 1, planned: SQUARE, committed: wider(2) }, at(7))).toEqual(["(ii) a neighbour district's face 7 laid (2028, 0)"]);
    expect(causesOf({ face: 1, planned: SQUARE, committed: wider(1) }, none)).toEqual(['(iv) one sliver under 1 cm thick']);
    // two slivers are no hot pixel
    const both: Ring[] = [[P(-1, 0), P(2001, 0), P(2001, 2000), P(-1, 2000)]];
    expect(causesOf({ face: 1, planned: SQUARE, committed: both }, none)).toEqual([]);
  });

  it('(iii) holds only with its witness: a committed vertex ON the named content', () => {
    const laid = [edge(P(2010, -500), P(2010, 2500), 2)];
    const got = causesOf({ face: 1, planned: SQUARE, committed: wider(10) }, { ...none, laid });
    expect(got).toEqual(["(iii) the commit's vertex (2010, 0) stands on face 2's laid edge (2010, -500) – (2010, 2500)"]);
    const pinned: CommitContent = { ...none, closings: [{ kind: 'pinned', face: 1, piece: 0, end: 0, contact: P(2005, 1), pin: P(2010, 0), dropped: [] }] };
    expect(causesOf({ face: 1, planned: SQUARE, committed: wider(10) }, pinned)).toEqual(["(iii) the commit's vertex (2010, 0) stands on a contact this operation closed (pinned)"]);
    // the same contact on another face's piece is no witness of this block's
    expect(causesOf({ face: 1, planned: SQUARE, committed: wider(10) }, { ...pinned, closings: pinned.closings.map((c) => ({ ...c, face: 2 })) })).toEqual([]);
  });

  it('laidEdges: every outline and split edge of a committed crossing, once, by the L1 face it lies in', () => {
    const { p, faces } = crossing();
    commit(p, 2, (o) => corridorUnion(o, faces, widthsOf({ 'way:1': 100, 'way:2': 100 })), AT_S9);
    const e = laidEdges(p);
    expect(new Set(e.map((x) => x.face))).toEqual(new Set(faces));
    expect(new Set(e.map((x) => [x.a, x.b].map((q) => `${String(q.x)},${String(q.y)}`).sort().join('|'))).size).toBe(e.length);
    // four faces: two outline edges and the wedge's two split legs each
    expect(e.length).toBe(16);
  });
});
