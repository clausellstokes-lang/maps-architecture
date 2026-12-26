P='/home/user/maps-architecture/plat/packages/site/src/water/'
def sub(f,pairs):
    s=open(P+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:80])
        s=s.replace(a,b)
    open(P+f,'w').write(s)
sub('polygons.ts',[
("""// * the kernel's overlay leaves a clipped vertex up to OVERLAY_REACH_CM beside the line it was cut on (hardening round
//   S7): one beside the arena's edge is moved onto it before the clean (`edgeRings`), and where the proofs refuse the
//   kernel's rings `near-touch` or `meets an earlier body` a declared rung mends them (`mendedRings`: a mouth drawn onto
//   its shore, a jog of the bank dropped, a neck of land under RING_CLEAR_CM cut through), reported as the body's second
//   entry in `fallbacks` (`MENDED`);
""","""// * a vertex of the kernel's rings within OVERLAY_REACH_CM of the arena's edge is moved onto it before the clean
//   (`edgeRings`, hardening round S7), and where the proofs refuse the kernel's rings `near-touch` or `meets an earlier
//   body` a declared rung mends them (`mendedRings`: a mouth drawn onto its shore, a jog of the bank dropped, a neck of
//   land under RING_CLEAR_CM cut through; round S6: beside an earlier body, and for every cause, its sound parts kept and
//   the rest left out, never a body that would end in dry land), reported as the body's second entry in `fallbacks`
//   (`MENDED`);
"""),
("""        const m = mendedRings(edged.tries, simple, frameRing, reach, covered);
        if (m !== null) {
""","""        const m = mendedRings(edged.tries, simple, frameRing, reach, covered);
        if (typeof m === 'string') proved = `${proved}; ${m}`;
        else if (m !== null) {
"""),
("""/**
 * How far the kernel's overlay may leave a clipped or subtracted vertex beside the line it was cut on (cm): the furthest a
 * mouth's vertex was measured off its river's shore, some 37 cm, the counts thinning out from there (attractCm · √2 on the
 * lattice; the design's bound for a committed chain, 2 · √2 · attractCm, is wider and would draw in a bank that only runs
 * beside a shore). The weld's reach (`weldRing`), the edge step's (`edgeRings`) and the chord check's.
 */
""","""/**
 * How near a line — a side of the arena, an earlier shore — a vertex of a body's rings is taken to lie on it (cm):
 * attractCm · √2 on the lattice, rounded up. The kernel's one engine (C-0660) cuts exactly on its line and leaves no clipped
 * vertex beside it; the overlay before it left them up to this far off, whence the name. At the arena's edge the reach
 * stays for the true bank: a vertex of it this near is laid on the edge, so that none stands at the insertion's own reach
 * off it. A longer one would move sound banks onto the edge for no fault (Q289 (a), hardening round S6: at 60 cm, 29 of the
 * 56 census rivers on the kernel's rings). The weld's reach (`weldRing`), the edge step's (`edgeRings`) and the chord
 * check's (`throughWater`).
 */
"""),
(""" * that side, square to it, and the repeats dropped (hardening round S7): the clip leaves its vertices up to 26 cm beside
 * the edge, where `fixedVertices` — exact there — does not see them and `cleanRing` drops them as a needle with the water
 * behind them. The same array when no vertex moves.
""",""" * that side, square to it, and the repeats dropped (hardening round S7): a bank that near the edge would stand at the
 * insertion's own reach off it, and `fixedVertices` — exact there — does not see it, so `cleanRing` may drop it as a needle
 * with the water behind it. The same array when no vertex moves.
"""),
(""" * Step 3 (round S6), beside an earlier body alone and for every cause: of the rings as step 1 leaves them, the parts that
 * pass the proofs, without the shards under the sliver area and without the parts that do not pass (`soundParts`).
 * `tries` are the ring sets with their causes, in order; the names of the steps that changed a ring come with the result.
 * Null: the refusal stands.
""",""" * Step 3 (round S6; Q313, N-s7c-8), beside an earlier body alone and for every cause: the first ring set whose sound parts,
 * of the rings as step 1 leaves them, may stand for the body (`soundParts`), what was left out named after the steps.
 * `tries` are the ring sets with their causes, in order; the names of the steps that changed a ring come with the result.
 * Null: the refusal stands; a text: it stands, and the first ring set `soundParts` refused by name says so.
"""),
("""): { rings: Ring[]; how: string[]; warnings: readonly Warning[] } | null {
  let narrow""","""): { rings: Ring[]; how: string[]; warnings: readonly Warning[] } | string | null {
  let narrow"""),
])
s=open(P+'polygons.ts').read()
i=s.index("  if (covered.length > 0) {\n    for (const t of tries) {")
j=s.index("/** The two causes of `provedRings`")
s=s[:i]+"""  let short: string | null = null;
  if (covered.length > 0) {
    for (const t of tries) {
      const s = mendStep(t.rings, reach, covered);
      const kept = soundParts(s.rings, simple, reach, covered);
      if (typeof kept === 'string') short ??= kept;
      else if (kept !== null) return { rings: kept.rings, how: [...s.how, ...kept.how], warnings: [] };
    }
  }
  return short;
}

/** The land that may lie along the chain between a body's last water and the water, or the arena's edge, it ends at (cm). */
const END_GAP_CM = 100;

/**
 * Would a body of these rings end in dry land? Its chain is walked downstream: the last of its steps of 100 cm inside the
 * rings, from there by the centimetre to the last point inside them, then END_GAP_CM more, inclusive, of which one point
 * must lie in an earlier body's water, or on or past the arena's edge. A chain that ends inside the rings ends in water;
 * rings that hold no point of the chain end nowhere: true.
 */
function endsInLand(rings: readonly Ring[], chain: readonly LatticePoint[], reach: Reach, covered: readonly Ring[]): boolean {
  if (insideRings(rings, chain[chain.length - 1])) return false;
  const arcs = arcLengths(chain);
  const length = arcs[arcs.length - 1];
  let at = Math.floor(length * 0.01) * 100;
  while (at >= 0 && !insideRings(rings, pointAtArc(chain, arcs, at))) at -= 100;
  if (at < 0) return true;
  while (at + 1 < length && insideRings(rings, pointAtArc(chain, arcs, at + 1))) at += 1;
  for (let d = 1; d <= END_GAP_CM; d += 1) {
    const q = pointAtArc(chain, arcs, at + d);
    if (insideRings(covered, q) || Math.abs(q.x) >= reach.x || Math.abs(q.y) >= reach.y) return false;
  }
  return true;
}

/**
 * The sound parts of a later body's rings (step 3 of `mendedRings`): where earlier bodies cut a course into parts, the parts
 * — outer rings with their holes, `partsOf` — the proofs pass one by one, without the shards under SLIVER_AREA_CM2, which
 * `partsOf` drops anyway, and without the parts the proofs refuse, each named by its area (m², rounded) and its place (the
 * vertex of its outer ring least in x, then in y, cm) and, where it reaches farther along the chain than every part kept, as
 * the place the course goes on. Null where the parts kept are not together larger than the parts left out, or do not pass
 * the proofs together. A text where the body would end in dry land (`endsInLand`: no river ends in a field, whether what
 * is missing there is a part, a shard or a fold), or where no part kept is as long, measured along the chain, as twice the
 * body's greatest width: a stump.
 */
function soundParts(rings: readonly Ring[], simple: { pts: readonly LatticePoint[]; half: readonly number[] }, reach: Reach, covered: readonly Ring[]): { rings: Ring[]; how: string[] } | string | null {
  const line = lineOf(simple.pts);
  const kept: Ring[] = [];
  const left: { area: number; at: LatticePoint; to: number }[] = [];
  let keptArea = 0;
  let leftArea = 0;
  let keptTo = 0;
  let longest = 0;
  for (const part of partsOf(rings)) {
    const area = part.reduce((s, r) => s + area2(r), 0) * 0.5;
    const arcs = part[0].map((q) => nearestOnLine(line, q).arc);
    const to = arcs.reduce((m, v) => Math.max(m, v));
    if (proveRings(part, covered) === null && !throughWater(part, covered)) {
      kept.push(...part);
      keptArea += area;
      keptTo = Math.max(keptTo, to);
      longest = Math.max(longest, to - arcs.reduce((m, v) => Math.min(m, v)));
    } else {
      leftArea += area;
      left.push({ area, at: part[0].reduce((m, q) => (q.x < m.x || (q.x === m.x && q.y < m.y) ? q : m)), to });
    }
  }
  if (keptArea <= leftArea || proveRings(kept, covered) !== null) return null;
  if (endsInLand(kept, simple.pts, reach, covered)) return 'its sound parts end in dry land';
  const width = 2 * simple.half.reduce((m, h) => Math.max(m, h), 0);
  if (longest < 2 * width) return `no sound part as long as twice its width of ${String(Math.round(width))} cm`;
  const how = rings.some((r) => Math.abs(area2(r)) < 2 * SLIVER_AREA_CM2) ? ['shards dropped'] : [];
  for (const p of left) how.push(`a part of ${String(Math.round(p.area * 0.0001))} m² at (${String(p.at.x)}, ${String(p.at.y)}) left out${p.to > keptTo ? ', where its course goes on' : ''}`);
  return { rings: kept, how };
}

"""+s[j:]
open(P+'polygons.ts','w').write(s)
sub('types.ts',[("""   * stands on the kernel's rings mended has a second entry after it, naming the mend (hardening round S7).
""","""   * stands on the kernel's rings mended has a second entry after it, naming the mend (hardening round S7) and each part of
   * the body left out, by its area and its place (round S6).
""")])
