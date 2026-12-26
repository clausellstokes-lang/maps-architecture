// The grower (M0-e-04; §4.5 *Grower* (CONFIDENCE B9; MFCG 12710731's district-builder idea, item 47, J-A47.41),
// §6.1 `district.seed`, §5.2 F-WORK; C-0085; readings C-0245 (6)–(10)). Over the coarse-face graph's claimable faces:
//   * a round gives every unfinished grower one turn, in seed-id order; each turn's draws come from its own stream,
//     keyed by the grower's seed lineage and the turn's number (`stream(lineage, turn)`), so a turn's draws depend on
//     nothing but the grower and the turn — never on a slot, an arrival or another grower's draws;
//   * a turn first takes the admissible neighbours in canonical face order — a grower with none is finished, so even a
//     grower of rate 0 ends — then skips with probability 1 − rate (one uniform, `bool(rate)`), else absorbs one of
//     them drawn uniformly (`int`) (C-0245 (6));
//   * admissible: an unclaimed claimable face whose every shared edge with the patch passes the edge test (no barrier
//     bit the kind is not allowed; no kind is allowed one at M0, C-0245 (3)), and the grown patch passes the patch
//     test — area at most the band's top, compactness ≥ the floor (the patch's area over its convex hull's, C-0245
//     (7)), and no hole (one boundary loop); a face
//     whose absorption would enclose a hole is refused, so the hole splits off (C-0245 (7));
//   * the leftover rule: faces no grower could claim seed further districts in face-id order, each grown alone by the
//     same turns to its end before the next unclaimed face seeds (C-0245 (8));
//   * the merge rule: a district whose area ends below the band's floor merges into the neighbour with the longest
//     shared edge — among the neighbours across edges that pass the edge test, whose union with it encloses no hole the
//     two did not hold (the patch test's hole check, applied to the merge too) — smallest first; a district grown from a
//     seed of rate < 1 is never merged away, so it keeps its seed face and the rates set its size (C-0245 (9)). A neighbour
//     counts only where the two together stay within the band's top and floor together (Q376 (c) outside the last wall,
//     Q388 everywhere), so no chain of small ones makes a district without a bound; with none such the small one stands;
//   * with N_d given (`count`), a remainder or leftover district without such a neighbour takes the longest edge across
//     streets alone (`BARRIER.ARTERIAL`): the growers stop at a street, the floor's merge does not. A small district that
//     is no scrap goes only while more than N_d − 1 districts that are no scraps stand (Q217 (1));
//   * a scrap — a remainder or leftover district below the floor and thinner than `scrapWidthCm` — always goes: as above,
//     else to the wall strip of its own side (it is then no district), else to a district across a setback line or a
//     street, else to a strip across the wall line, else to the district it shares the longest boundary with, a
//     reservation's line between them or not (Q306: a scrap between the market's line and the river). Nothing joins a
//     district across the wall line or water. Scraps and the other small districts are one list, read again after each
//     that goes (Q217 (2));
//   * a remainder or leftover district under `pastBoundCm2` that none of these ways takes goes past the bound, to the
//     neighbour with the least excess over it, ties the longest shared edge, then the lower seed order: a street, a setback
//     line and a reservation's line may lie between, never the wall line, water, the perimeter or the frame (Q388, Q306).
//     It goes whatever the stop says, thin or not;
//   * the count step: beyond N_d + 1 districts a remainder or leftover district and a neighbour across passing edges or
//     a street merge, the smallest union within the band's top first, one with a district of rate < 1 after the others,
//     one past the top last; the smaller goes into the larger, a feature's district survives (Q217 (4)). A district
//     none of these takes stays, and is reported when below the floor;
//   * with `apart` given (a town whose last stage is a ribbon outside its wall), a district whose seed face it holds
//     stands beside N_d: neither the floor's stop nor the count step counts it, and the count step moves none; below
//     the floor it merges with an apart neighbour as any small one, whatever the stop says. Its scraps are thinner
//     than `apartScrapWidthCm`, its edge read as its own outline: a way that ends inside one of its faces is no edge
//     of it. Where it meets the wall's line the width is `scrapWidthCm`, as inside, but for a row of plots: one that
//     holds such a way and meets that line for no more than `scrapWidthCm`, as beside a gate where the strip stops
//     (Q376 (b); N-124). A district seeded in a loose ring goes across a street like any other small one, so a group
//     of houses with a main road through it is one district (Q376 (a)): the ring's own line is a barrier, and nothing
//     but its land is in reach. The count step moves none of them (`alone`);
//   * F-WORK (C-0085): when grower.turns reaches its limit, growth stops and the leftover rule assigns every face still
//     unowned without turns — each connected run of them one district, a face joining a run only when every edge it
//     shares with the run's faces passes the edge test (the grower's own rule), so no run holds a barrier between two of
//     its faces; a face a barrier keeps out of a run starts a run of its own — and the result reports work_cut with the
//     count (C-0245 (10));
//   * a degenerate face (area ≤ 0) joins the district across its longest shared edge among the districts every edge it
//     shares with passes the edge test (the same rule); with none it stays unowned and counted (C-0245 (21)).
import { roleInfo, rowsOn, type HalfEdgeId, type Plat, type Stream } from '@plat/kernel';
import type { Id } from '@plat/model';
import { BARRIER, boundaryLoops, EDGE_TEST_BARRIERS, edgeLength, faceLineage, hullCompactness, type FaceGraph, type FaceLink } from './faces.js';
import type { GrowResult, GrowSeed, Grown, MergeRecord, ScrapRecord, SeedKind, TurnRecord } from './types.js';

/** The faces a grower may claim: the graph and, per face, whether it is claimable (`s6Takes(f, 'inside')`, C-0265). */
export interface GrowFaces {
  readonly graph: FaceGraph;
  readonly claimable: readonly boolean[];
}

/** The grower's limits and rules. */
export interface GrowOptions {
  /** The district band [floor, top] (cm²): §4.5's [0.5, 1.5] × A ÷ N_d. */
  readonly bandCm2: readonly [number, number];
  /** The patch test's compactness floor (`district.patch.compactnessMin`, 0.5). */
  readonly compactnessMin: number;
  /** grower.turns' limit (F-WORK). */
  readonly turnLimit: number;
  /** The leftover rule's seeds' rate (`district.growthRate.other`). */
  readonly leftoverRate: number;
  /**
   * N_d (§4.5 *One law for count and band*): the floor's merge may cross a street and stops at N_d − 1, scraps go, and
   * the count step ends at N_d + 1. Absent, the merge rule stops at every barrier and none of these runs.
   */
  readonly count?: number;
  /** With `count`: a small district thinner than this (2 × area ÷ perimeter, cm) is a scrap (`s6.scrap.widthM`; default none). */
  readonly scrapWidthCm?: number;
  /** With `count`: a remainder or leftover district under this goes past the merge's bound when nothing within it takes it (`s6.scrap.pastBoundM2`; default none). */
  readonly pastBoundCm2?: number;
  /** With `count`: the faces outside the last wall of a ribbon town; a district seeded on one stands beside N_d (default: none does). */
  readonly apart?: (i: number) => boolean;
  /** With `apart`: the scrap's width of an apart district clear of the wall line, or a row of plots that touches it (`s6.scrap.apartWidthM`; default `scrapWidthCm`). */
  readonly apartScrapWidthCm?: number;
  /** With `count`: the faces of the loose rings; the count step moves no district seeded on one (default: none is held). */
  readonly alone?: (i: number) => boolean;
  /** With `count`: the wall strip that owns face i, or null (`stripOwnerOf`; default none is a strip's). */
  readonly stripOf?: (i: number) => Id | null;
  /** The barrier bits a seed kind may cross (§4.5: "unless the seed kind allows it"); default none. */
  readonly allows?: (kind: SeedKind) => number;
}

/** `mergedInto` of a scrap a wall strip took: no district holds it, and no seed order reaches it. */
export const STRIP_TOOK = 0x7fff_ffff;

/** A district met along a boundary: its seed order, the length shared and every barrier bit on it. */
interface Meeting {
  readonly order: number;
  sharedCm: number;
  barriers: number;
}

/** The draws of one turn: a grower's seed lineage and its turn number → the turn's stream. */
export type TurnStream = (lineage: GrowSeed['lineage'], turn: number) => Stream;

/** A degenerate face (§4.1's S6 row: "a degenerate district face merges into its neighbour"): area ≤ 0. */
function degenerate(g: FaceGraph, i: number): boolean {
  return !(g.faces[i].areaCm2 > 0);
}

/** Does the edge carry the wall line itself (`BARRIER.WALL_LINE`'s roles)? */
function onWallLine(p: Plat, h: HalfEdgeId): boolean {
  return rowsOn(p, 'edge', h).some((r) => ['wall', 'wall_gate'].includes(roleInfo(p.roles.kind[r]).name));
}

/**
 * §4.5's grower over `faces` from `seeds` (seed-id order; distinct claimable faces), its turns drawn from `stream`.
 * Throws a RangeError on seeds out of order, on a face that is not claimable or seeded twice, or on bad options.
 */
export function grow(seeds: readonly GrowSeed[], faces: GrowFaces, stream: TurnStream, opts: GrowOptions): GrowResult {
  const g = faces.graph;
  const n = g.faces.length;
  if (faces.claimable.length !== n) throw new RangeError('grow: the claimable mask is not one flag per face');
  if (!(opts.turnLimit >= 0 && Number.isFinite(opts.turnLimit))) throw new RangeError(`grow: the turn limit is a count ≥ 0, got ${String(opts.turnLimit)}`);
  const [floor, top] = opts.bandCm2;
  if (!(floor >= 0 && top >= floor)) throw new RangeError('grow: the band is [floor, top] with 0 ≤ floor ≤ top');
  const owner = new Int32Array(n).fill(-1);
  const byOrder = new Map<number, Grown>();
  const grown: Grown[] = [];
  const log: TurnRecord[] = [];
  const merges: MergeRecord[] = [];
  const leftovers: number[] = [];
  const finished = new Set<number>();
  let turns = 0;
  let workCut = false;
  const blocked = (kind: SeedKind): number => EDGE_TEST_BARRIERS & ~(opts.allows?.(kind) ?? 0);
  const passes = (l: FaceLink, kind: SeedKind): boolean => (l.barriers & blocked(kind)) === 0;
  /** Does every edge face j shares with the faces of grower `order` pass the edge test for `kind`? */
  const passesAll = (j: number, order: number, kind: SeedKind): boolean => {
    for (const [m, l] of g.links[j]) if (owner[m] === order && !passes(l, kind)) return false;
    return true;
  };

  const start = (seed: GrowSeed): Grown => {
    const f = g.faces[seed.face];
    const d: Grown = { seed, faces: [seed.face], areaCm2: f.areaCm2, perimeterCm: f.perimeterCm, turns: 0, mergedInto: -1 };
    owner[seed.face] = seed.order;
    byOrder.set(seed.order, d);
    grown.push(d);
    return d;
  };

  let last = -1;
  for (const s of seeds) {
    if (!(s.order > last)) throw new RangeError('grow: the seeds are not in seed-id order');
    last = s.order;
    if (!(s.face >= 0 && s.face < n) || !faces.claimable[s.face]) throw new RangeError(`grow: seed ${String(s.order)}'s face is not claimable`);
    if (owner[s.face] >= 0) throw new RangeError(`grow: seed ${String(s.order)}'s face is seeded twice`);
    if (!(s.rate >= 0 && s.rate <= 1)) throw new RangeError(`grow: seed ${String(s.order)}'s rate is not in [0, 1]`);
    start(s);
  }

  /** The admissible neighbours of a grower, in canonical face order (see the module comment). */
  const admissible = (d: Grown): number[] => {
    const cand = new Set<number>();
    for (const m of d.faces) for (const j of g.links[m].keys()) if (faces.claimable[j] && owner[j] < 0 && !degenerate(g, j)) cand.add(j);
    const sorted = [...cand].sort((a, b) => a - b);
    const out: number[] = [];
    const me = d.seed.order;
    for (const j of sorted) {
      let shared = 0;
      let ok = true;
      for (const [m, l] of g.links[j]) {
        if (owner[m] !== me) continue;
        if (!passes(l, d.seed.kind)) {
          ok = false;
          break;
        }
        shared += l.lengthCm;
      }
      if (!ok) continue;
      const f = g.faces[j];
      const area = d.areaCm2 + f.areaCm2;
      if (area > top) continue;
      if (hullCompactness(g, [...d.faces, j], area) < opts.compactnessMin) continue;
      if (boundaryLoops(g, [...d.faces, j], (i) => i === j || owner[i] === me) > 1) continue;
      out.push(j);
    }
    return out;
  };

  const absorb = (d: Grown, j: number): void => {
    let shared = 0;
    for (const [m, l] of g.links[j]) if (owner[m] === d.seed.order) shared += l.lengthCm;
    const f = g.faces[j];
    d.areaCm2 += f.areaCm2;
    d.perimeterCm += f.perimeterCm - 2 * shared;
    d.faces.push(j);
    owner[j] = d.seed.order;
  };

  /** The boundary loops of a district's faces (one for a patch without a hole). */
  const loopsOf = (members: readonly number[], orders: readonly number[]): number => boundaryLoops(g, members, (i) => orders.includes(owner[i]));
  /**
   * Would merging `d` into `t` enclose a hole neither held? Two patches meeting along k disjoint boundary pieces unite
   * into one with k − 1 more holes, so the union has more loops than the two less one exactly when they meet twice or more.
   */
  const enclosesHole = (d: Grown, t: Grown): boolean => {
    const both = [d.seed.order, t.seed.order];
    return loopsOf([...t.faces, ...d.faces], both) > loopsOf(d.faces, [d.seed.order]) + loopsOf(t.faces, [t.seed.order]) - 1;
  };

  /** One turn of `d`: false when the grower is finished. */
  const turn = (d: Grown): boolean => {
    const t = d.turns;
    d.turns += 1;
    turns += 1;
    const adm = admissible(d);
    if (adm.length === 0) {
      log.push({ seed: d.seed.order, turn: t, what: 'done' });
      return false;
    }
    const s = stream(d.seed.lineage, t);
    if (!s.bool(d.seed.rate)) {
      log.push({ seed: d.seed.order, turn: t, what: 'skip' });
      return true;
    }
    const j = adm[s.int(0, adm.length - 1)];
    absorb(d, j);
    log.push({ seed: d.seed.order, turn: t, what: 'absorb', face: j });
    return true;
  };

  /** Runs `ds` in rounds until every one is finished or the limit is reached (then workCut). */
  const rounds = (ds: readonly Grown[]): void => {
    for (;;) {
      let any = false;
      for (const d of ds) {
        if (finished.has(d.seed.order)) continue;
        if (turns >= opts.turnLimit) {
          workCut = true;
          return;
        }
        any = true;
        if (!turn(d)) finished.add(d.seed.order);
      }
      if (!any) return;
    }
  };

  rounds(grown.slice());

  // The leftover rule: each unclaimed face, in face-id order, seeds a district grown alone to its end.
  let next = last + 1;
  if (!workCut) {
    for (let i = 0; i < n; i += 1) {
      if (!faces.claimable[i] || owner[i] >= 0 || degenerate(g, i)) continue;
      const d = start({ order: next, kind: 'leftover', face: i, lineage: faceLineage(g.faces[i].key), rate: opts.leftoverRate });
      leftovers.push(next);
      next += 1;
      rounds([d]);
      if (workCut) break;
    }
  }
  // F-WORK: every face still unowned joins one district per connected run of them, without turns; a face joins a run
  // only when every edge it shares with the run passes (a face a barrier keeps out starts its own run, in face order).
  if (workCut) {
    for (let i = 0; i < n; i += 1) {
      if (!faces.claimable[i] || owner[i] >= 0 || degenerate(g, i)) continue;
      const d = start({ order: next, kind: 'leftover', face: i, lineage: faceLineage(g.faces[i].key), rate: opts.leftoverRate });
      leftovers.push(next);
      next += 1;
      const queue = [i];
      while (queue.length > 0) {
        const m = queue.shift() as number;
        const nb = [...g.links[m].entries()].sort((a, b) => a[0] - b[0]);
        for (const [j, l] of nb) {
          if (!faces.claimable[j] || owner[j] >= 0 || degenerate(g, j) || !passes(l, 'leftover') || !passesAll(j, d.seed.order, 'leftover')) continue;
          absorb(d, j);
          queue.push(j);
        }
      }
    }
  }

  // Degenerate faces join the district across their longest shared edge among the districts every edge they share
  // with passes the edge test.
  for (let i = 0; i < n; i += 1) {
    if (!faces.claimable[i] || owner[i] >= 0) continue;
    let best = -1;
    let bestLen = -1;
    for (const [j, l] of [...g.links[i].entries()].sort((a, b) => a[0] - b[0])) {
      if (owner[j] < 0 || !passes(l, 'leftover') || !passesAll(i, owner[j], 'leftover')) continue;
      if (l.lengthCm > bestLen) {
        bestLen = l.lengthCm;
        best = owner[j];
      }
    }
    if (best >= 0) absorb(byOrder.get(best) as Grown, i);
  }

  // The floor's merge, the scraps and the count step (see the module comment).
  const scraps: ScrapRecord[] = [];
  const width = opts.scrapWidthCm ?? 0;
  const alive = (): Grown[] => grown.filter((d) => d.mergedInto < 0);
  /** A remainder or leftover district: the only ones that cross a street, are scraps or merge in the count step. */
  const plain = (d: Grown): boolean => (d.seed.kind === 'remainder' || d.seed.kind === 'leftover') && d.seed.rate >= 1;
  const isApart = (d: Grown): boolean => opts.apart?.(d.seed.face) ?? false;
  const isAlone = (d: Grown): boolean => opts.alone?.(d.seed.face) ?? false;
  /** The length of the edges with face i on both sides, each side once: a way that ends inside it. */
  const spurCm = (i: number): number => {
    let sum = 0;
    for (const ring of g.rings[i]) {
      for (const h of ring) if (g.halfFace.get(h ^ 1) === i) sum += edgeLength(g.plat, h);
    }
    return sum;
  };
  /** The length of the edges of `d`'s faces on the wall line itself, whatever else the boundary with a neighbour runs on. */
  const wallCm = (d: Grown): number => {
    let sum = 0;
    for (const i of d.faces) {
      if ((g.ringBarriers[i] & BARRIER.WALL_LINE) === 0) continue;
      for (const ring of g.rings[i]) for (const h of ring) if (onWallLine(g.plat, h)) sum += edgeLength(g.plat, h);
    }
    return sum;
  };
  /** Is `d` thinner than a scrap's width? An apart district by its own width and outline (see the module comment). */
  const thin = (d: Grown): boolean => {
    if (!isApart(d)) return 2 * d.areaCm2 < width * d.perimeterCm;
    const laneCm = d.faces.reduce((sum, i) => sum + spurCm(i), 0);
    const touchCm = wallCm(d);
    // a row of plots, by the lane that ends in it, may touch the line where the strip stops beside a gate
    const least = touchCm > 0 && !(laneCm > 0 && touchCm <= width) ? width : (opts.apartScrapWidthCm ?? width);
    return 2 * d.areaCm2 < least * (d.perimeterCm - laneCm);
  };
  const isScrap = (d: Grown): boolean => opts.count !== undefined && plain(d) && d.areaCm2 < floor && thin(d);
  /** So small that it goes past the merge's bound when nothing within it takes it. */
  const isBit = (d: Grown): boolean => opts.count !== undefined && plain(d) && d.areaCm2 < (opts.pastBoundCm2 ?? 0);
  /** Every district `d` meets: the boundary they share and the union of its barrier bits. */
  const meets = (d: Grown): Map<number, Meeting> => {
    const out = new Map<number, Meeting>();
    for (const m of d.faces) {
      for (const [j, l] of g.links[m]) {
        const o = owner[j];
        if (o < 0 || o === d.seed.order) continue;
        const c = out.get(o);
        if (c === undefined) out.set(o, { order: o, sharedCm: l.lengthCm, barriers: l.barriers });
        else {
          c.sharedCm += l.lengthCm;
          c.barriers |= l.barriers;
        }
      }
    }
    return out;
  };
  const longestFirst = (d: Grown): Meeting[] => [...meets(d).values()].sort((a, b) => b.sharedCm - a.sharedCm || a.order - b.order);
  /** The first of `ms` whose union with `d` encloses no hole. */
  const holeless = (d: Grown, ms: readonly Meeting[]): Meeting | undefined => ms.find((m) => !enclosesHole(d, byOrder.get(m.order) as Grown));
  const merge = (d: Grown, m: Meeting, by?: MergeRecord['by']): void => {
    const target = byOrder.get(m.order) as Grown;
    merges.push({ from: d.seed.order, into: m.order, sharedCm: m.sharedCm, areaCm2: d.areaCm2, ...(by === undefined ? {} : { by }) });
    for (const f of d.faces) {
      owner[f] = m.order;
      target.faces.push(f);
    }
    target.areaCm2 += d.areaCm2;
    target.perimeterCm += d.perimeterCm - 2 * m.sharedCm;
    d.mergedInto = m.order;
  };
  /** The wall strip `d` shares the longest boundary with, on its own side of the wall line or across it. */
  const strip = (d: Grown, acrossWall: boolean): ScrapRecord | null => {
    const by = new Map<Id, number>();
    for (const m of d.faces) {
      for (const [j, l] of g.links[m]) {
        const id = opts.stripOf?.(j) ?? null;
        if (id !== null && ((l.barriers & BARRIER.WALL_LINE) !== 0) === acrossWall) by.set(id, (by.get(id) ?? 0) + l.lengthCm);
      }
    }
    let best: ScrapRecord | null = null;
    for (const [id, sharedCm] of by) {
      if (best === null || sharedCm > best.sharedCm || (sharedCm === best.sharedCm && id < best.strip)) best = { from: d.seed.order, strip: id, sharedCm, acrossWall };
    }
    return best;
  };
  const giveToStrip = (d: Grown, s: ScrapRecord): void => {
    scraps.push(s);
    for (const f of d.faces) owner[f] = -1;
    d.mergedInto = STRIP_TOOK;
  };
  const together = (d: Grown, m: Meeting): number => d.areaCm2 + (byOrder.get(m.order) as Grown).areaCm2;
  /** The neighbours of `ms` with nothing but a street, a setback line or a reservation's line between them and `d`. */
  const besideOf = (d: Grown, ms: readonly Meeting[]): Meeting[] =>
    ms.filter((m) => (m.barriers & (blocked(d.seed.kind) | BARRIER.WALL_LINE) & ~(BARRIER.ARTERIAL | BARRIER.WALL | BARRIER.RESERVED)) === 0);
  /** Sends one small district on its way within the bound, by the first rule that takes it; false when none does. */
  const goesWithin = (d: Grown): boolean => {
    // only the neighbours with which it stays within the band's top and floor together
    const met = longestFirst(d).filter((m) => together(d, m) <= top + floor);
    const refused = blocked(d.seed.kind);
    const across = holeless(d, met.filter((m) => (m.barriers & refused) === 0));
    if (across !== undefined) {
      merge(d, across);
      return true;
    }
    if (opts.count === undefined || !plain(d)) return false;
    const street = holeless(d, met.filter((m) => (m.barriers & refused & ~BARRIER.ARTERIAL) === 0));
    if (street !== undefined) {
      merge(d, street, 'street');
      return true;
    }
    if (!isScrap(d)) return false;
    const own = strip(d, false);
    if (own !== null) {
      giveToStrip(d, own);
      return true;
    }
    const setback = met.filter((m) => (m.barriers & (refused | BARRIER.WALL_LINE) & ~(BARRIER.ARTERIAL | BARRIER.WALL)) === 0);
    if (setback.length > 0) {
      merge(d, holeless(d, setback) ?? setback[0], 'scrap');
      return true;
    }
    const over = strip(d, true);
    if (over !== null) {
      giveToStrip(d, over);
      return true;
    }
    const beside = besideOf(d, met);
    if (beside.length === 0) return false;
    merge(d, holeless(d, beside) ?? beside[0], 'scrap');
    return true;
  };
  /** The last way of a bit: past the bound, to the least union (the least excess); the sort is stable, so ties stay longest edge first. */
  const goesPast = (d: Grown): boolean => {
    if (!isBit(d)) return false;
    const beside = besideOf(d, longestFirst(d)).sort((a, b) => together(d, a) - together(d, b));
    if (beside.length === 0) return false;
    merge(d, holeless(d, beside) ?? beside[0], 'scrap');
    return true;
  };
  const goes = (d: Grown): boolean => goesWithin(d) || goesPast(d);
  // One walk: the smallest first; when one goes, the list, the scraps and the stop's count are read again.
  for (;;) {
    const standing = alive();
    const solid = standing.filter((d) => !isApart(d) && !isScrap(d)).length;
    const small = standing.filter((d) => d.seed.rate >= 1 && d.areaCm2 < floor).sort((a, b) => a.areaCm2 - b.areaCm2 || a.seed.order - b.seed.order);
    const stopped = opts.count !== undefined && solid <= opts.count - 1;
    if (!small.some((d) => (!stopped || isApart(d) || isScrap(d) || isBit(d)) && goes(d))) break;
  }
  // The count step: beyond N_d + 1 one pair merges at a time, the districts beside N_d neither counted nor moved.
  const counted = (): Grown[] => alive().filter((d) => !isApart(d));
  while (opts.count !== undefined && counted().length > opts.count + 1) {
    let best: { from: Grown; m: Meeting; rank: number; unionCm2: number } | null = null;
    for (const d of counted()) {
      if (!plain(d) || isAlone(d)) continue;
      const refused = blocked(d.seed.kind) & ~BARRIER.ARTERIAL;
      for (const m of [...meets(d).values()].sort((a, b) => a.order - b.order)) {
        if ((m.barriers & refused) !== 0) continue;
        const t = byOrder.get(m.order) as Grown;
        if (isApart(t) || isAlone(t)) continue;
        const unionCm2 = d.areaCm2 + t.areaCm2;
        const rank = unionCm2 > top ? 2 : t.seed.rate < 1 ? 1 : 0;
        if (best !== null && (rank > best.rank || (rank === best.rank && unionCm2 >= best.unionCm2))) continue;
        if (enclosesHole(d, t)) continue;
        // the smaller goes into the larger, a tie into the lower seed order; a feature's district always survives
        const turned = plain(t) && (t.areaCm2 < d.areaCm2 || (t.areaCm2 === d.areaCm2 && t.seed.order > d.seed.order));
        best = turned ? { from: t, m: { ...m, order: d.seed.order }, rank, unionCm2 } : { from: d, m, rank, unionCm2 };
      }
    }
    if (best === null) break;
    merge(best.from, best.m, 'count');
  }
  const belowFloor = grown.filter((d) => d.mergedInto < 0 && d.areaCm2 < floor).map((d) => d.seed.order);
  return { grown, owner, turns, turnLimit: opts.turnLimit, workCut, log, merges, leftovers, scraps, belowFloor };
}
