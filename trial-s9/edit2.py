p='polygons.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
r('''    // vertex k is the first past the cut; the cut point lies on segment k − 1 → k
    const p = pointAtArc(course, arcs, cut);
    const at = lp(p) as PointCm;
    const seg = arcs[k] - arcs[k - 1];
    const share = seg >= 1 ? quot(cut - arcs[k - 1], seg) : 0;
    const wAt = Math.round(widths[k - 1] + (widths[k] - widths[k - 1]) * share);
    const head = course.slice(0, k);
    const headW = Array.from(widths.slice(0, k));
    const last = head[head.length - 1];
    if (last.x !== at.x || last.y !== at.y) {
      head.push(at);
      headW.push(wAt);
    }
    const tail''','''    const { river: up, at, wAt } = upTo(b, course, widths, arcs, k, cut);
    const tail''')
r('''    const controls = (b.controls ?? []).filter((c) => nearestOnLine(lineOf(course), c.at).arc <= cut);
    const river: WaterBody = { ...b, course: head, widthProfile: Int32Array.from(headW) as CmArray, flowTo: id };
    if (b.controls !== undefined) {
      river.controls = controls;
      river.nextControl = b.nextControl ?? controls.length;
    }
''','''    const river: WaterBody = { ...up, flowTo: id };
''')
r('''/** A unit direction from a to b (null when''','''/**
 * A body's course ended at `cut` cm along it, before its vertex k, the first past the cut: the cut point rounded to the
 * lattice, with the interpolated width; the control knots up to it, the next free ordinal as it was. With the cut point and
 * its width, which open the piece beyond.
 */
function upTo(b: WaterBody, course: readonly PointCm[], widths: CmArray, arcs: Float64Array, k: number, cut: number): { river: WaterBody; at: PointCm; wAt: number } {
  const at = lp(pointAtArc(course, arcs, cut)) as PointCm;
  const seg = arcs[k] - arcs[k - 1];
  const share = seg >= 1 ? quot(cut - arcs[k - 1], seg) : 0;
  const wAt = Math.round(widths[k - 1] + (widths[k] - widths[k - 1]) * share);
  const head = course.slice(0, k);
  const headW = Array.from(widths.slice(0, k));
  const last = head[head.length - 1];
  if (last.x !== at.x || last.y !== at.y) {
    head.push(at);
    headW.push(wAt);
  }
  const river: WaterBody = { ...b, course: head, widthProfile: Int32Array.from(headW) as CmArray };
  if (b.controls !== undefined) {
    river.controls = b.controls.filter((c) => nearestOnLine(lineOf(course), c.at).arc <= cut);
    river.nextControl = b.nextControl ?? river.controls.length;
  }
  return { river, at, wAt };
}

/** A unit direction from a to b (null when''')
r('''    reaches.push({ body, parts });
''','''    reaches.push({ body: endedAtWater(body, parts.flatMap((p) => p.rings), reaches, reach), parts });
''')
r('''    keep(body, rings);
  }
  return ok(''','''    // a later body joins the course that stands
    if (keep(body, rings)) earlier[earlier.length - 1] = reaches[reaches.length - 1].body;
  }
  return ok(''')
r('''function endsInLand(rings: readonly Ring[], chain: readonly LatticePoint[], reach: Reach, covered: readonly Ring[]): boolean {
  if (insideRings(rings, chain[chain.length - 1])) return false;
  const arcs = arcLengths(chain);
  const length = arcs[arcs.length - 1];
  let at = Math.floor(length * 0.01) * 100;
  while (at >= 0 && !insideRings(rings, pointAtArc(chain, arcs, at))) at -= 100;
  if (at < 0) return true;
  while (at + 1 < length && insideRings(rings, pointAtArc(chain, arcs, at + 1))) at += 1;
  for''','''function endsInLand(rings: readonly Ring[], chain: readonly LatticePoint[], reach: Reach, covered: readonly Ring[]): boolean {
  if (insideRings(rings, chain[chain.length - 1])) return false;
  const arcs = arcLengths(chain);
  const at = lastInside(rings, chain, arcs);
  if (at < 0) return true;
  for''')
r('''/**
 * Would a body of these rings end in dry land?''','''/** The arc (cm) of a line's last point inside the rings, found by steps of 100 cm from its end, then by the centimetre; negative where no step lies inside. */
function lastInside(rings: readonly Ring[], line: readonly XY[], arcs: Float64Array): number {
  const length = arcs[arcs.length - 1];
  let at = Math.floor(length * 0.01) * 100;
  while (at >= 0 && !insideRings(rings, pointAtArc(line, arcs, at))) at -= 100;
  while (at >= 0 && at + 1 < length && insideRings(rings, pointAtArc(line, arcs, at + 1))) at += 1;
  return at;
}

/**
 * A body as its rings leave it (round S9, N-s6-3). Where its own last water along its course (`lastInside`) ends at an
 * earlier body's water — entered within END_GAP_CM, inclusive — and the course beyond comes out on land again, the body
 * ends there: `course` at the first centimetre inside that water (`upTo`), `flowTo` the body whose water it is. Every other
 * body is returned as it is: one that ends in its own water, at the arena's edge or in dry land, and one whose course stays
 * in the others' water to its end, a mouth, where no point of it speaks of a river that is not there.
 */
function endedAtWater(body: WaterBody, rings: readonly Ring[], earlier: readonly WaterReach[], reach: Reach): WaterBody {
  const course = body.course ?? [];
  const widths = body.widthProfile;
  if (earlier.length === 0 || course.length < 2 || widths === undefined || widths.length !== course.length || insideRings(rings, course[course.length - 1])) return body;
  const arcs = arcLengths(course);
  const length = arcs[arcs.length - 1];
  const own = lastInside(rings, course, arcs);
  if (own < 0) return body;
  for (let cut = own + 1; cut <= Math.min(own + END_GAP_CM, length); cut += 1) {
    const q = pointAtArc(course, arcs, cut);
    if (Math.abs(q.x) >= reach.x || Math.abs(q.y) >= reach.y) return body;
    const into = earlier.find((e) => insideRings(e.parts.flatMap((p) => p.rings), q));
    if (into === undefined) continue;
    const water = earlier.flatMap((e) => e.parts.flatMap((p) => p.rings));
    let land = cut;
    while (land <= length && insideRings(water, pointAtArc(course, arcs, land))) land += 100;
    if (land > length) return body;
    let k = 1;
    while (k < course.length - 1 && arcs[k] <= cut) k += 1;
    return { ...upTo(body, course, widths, arcs, k, cut).river, flowTo: into.body.id };
  }
  return body;
}

/**
 * Would a body of these rings end in dry land?''')
open(p,'w').write(s)
