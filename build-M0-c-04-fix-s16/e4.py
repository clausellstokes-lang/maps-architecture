p='/home/user/maps-architecture/plat/packages/layout/src/growth/shared.ts'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
r("""//   * `readNear`: the near stretches of a line, read each 5 m, two parted by less than 150 m one; SHARED where""","""//   * `readNear`: the near stretches of a line, read each 5 m, two parted by less than 150 m one, and so are two with no neighbourhood
//     between them, but land of under 7 ha or land no gate of the older wall opens on; SHARED where""")
r("""/** The least of the older wall,""","""/** Two near runs with less land than this between them and the older wall are one: it is no neighbourhood (cm²; J897 (2)). */
const LEAST_LAND_CM2 = 7 * HA_CM2;
/** The least of the older wall,""")
r("import { angularGap, bearingCdeg, quot } from '../siting/geom.js';","import { angularGap, area2Of, bearingCdeg, HA_CM2, quot } from '../siting/geom.js';")
i=s.index("/** The runs of the samples `on`"); j=s.index("/** The loop from place a to place b")
s=s[:i]+"""/** The runs of the samples `on` as [first, last] (`last` may pass n), parted by less than `EYE_CM` one. Never all of them. */
function runsOf(on: readonly boolean[], h: number): [number, number][] {
  const n = on.length;
  const first = on.findIndex((x, i) => x && !on[i === 0 ? n - 1 : i - 1]);
  const runs: [number, number][] = [];
  for (let k = first; first >= 0 && k < first + n; k += 1) {
    if (!on[k % n]) continue;
    const last = runs[runs.length - 1];
    if (last !== undefined && (k - last[1]) * h < EYE_CM) last[1] = k;
    else runs.push([k, k]);
  }
  return joinedRuns(runs, n, (a, b) => (b - a) * h < EYE_CM);
}

/** The runs with each two neighbours one where `one` holds of the end of the first and the beginning of the next, the last and the first among them. */
function joinedRuns(runs: readonly [number, number][], n: number, one: (a: number, b: number) => boolean): [number, number][] {
  const out: [number, number][] = [];
  for (const [a, b] of runs) {
    const last = out[out.length - 1];
    if (last !== undefined && one(last[1], a)) last[1] = b;
    else out.push([a, b]);
  }
  const last = out[out.length - 1];
  if (out.length > 1 && one(last[1], out[0][0] + n)) return [...out.slice(1, -1), [last[0], out[0][1] + n]];
  return out;
}

function readLoop(line: Loop, older: Loop, nearCm: number, olderGates: readonly XY[], held: HeldTo | null): NearReading {
  const n = Math.max(8, Math.floor(quot(line.length, STEP_CM, 'length', 'samples of a wall')));
  const h = quot(line.length, n, 'length', 'a sample of a wall');
  const pts = Array.from({ length: n }, (_, i) => pointAt(line, i * h));
  const feet = pts.map((p) => footAt(older, p));
  const near = feet.map((f) => f.cm < nearCm);
  const all = near.every((x) => x);
  /** How far the foot goes on along the older wall from one of its places to another, the shorter way round. */
  const goes = (from: number, to: number): number => wrap(to - from + older.length * 0.5, older.length) - older.length * 0.5;
  /** The way of the feet from sample a to sample b, step by step: at a corner of the older wall the two ends' feet may be one point. */
  const footway = (a: number, b: number): number => {
    let s = 0;
    for (let k = a; k < b; k += 1) s += goes(feet[k % n].s, feet[(k + 1) % n].s);
    return s;
  };
  let runs: [number, number][] = [];
  if (!all && held !== null) {
    // Beside one stretch of the edge a line is near all along, or nowhere.
    const beside = near.map((_, k) => held.beside.on(pts[k]));
    runs = joinedRuns(runsOf(near.map((x, k) => x && beside[k]), h), n, (a, b) => Array.from({ length: b - a }, (_, i) => beside[(a + i) % n]).every((x) => x));
  } else if (!all) {
    runs = runsOf(near, h);
    // The land between two near runs and the older wall, and is it a neighbourhood? The largest always is: the town's.
    const gates = olderGates.map((g) => footAt(older, g).s);
    const lands = runs.map(([, a], i) => {
      const b = i + 1 === runs.length ? runs[0][0] + n : runs[i + 1][0];
      const way = Math.max(0, footway(a, b));
      const foot = feet[a % n].s;
      const land = Math.abs(area2Of([...partOf(line, a * h, b * h), ...partOf(older, foot, foot + way).reverse()])) * 0.5;
      return { a, land, open: gates.length === 0 || gates.some((g) => wrap(g - foot, older.length) <= way) };
    });
    const town = Math.max(0, ...lands.map((x) => x.land));
    runs = joinedRuns(runs, n, (a) => lands.some((x) => (x.a - a) % n === 0 && x.land < town && (x.land < LEAST_LAND_CM2 || !x.open)));
  }
  const stretches: Stretch[] = [];
  const waists: Waist[] = [];
  for (const [i, j] of runs) {
    let from = i * h;
    let to = j * h;
    // Never past a gate of the line's own: the end the gate stands nearer to goes back before it.
    for (const g of held?.gates ?? []) {
      const s0 = footAt(line, g).s;
      const s = [s0, s0 + line.length].find((x) => x > from - OWN_GATE_CM && x < to + OWN_GATE_CM);
      if (s === undefined) continue;
      if (s - from < to - s) from = s + OWN_GATE_CM;
      else to = s - OWN_GATE_CM;
    }
    const [a, b] = [Math.ceil(quot(from, h, 'length', 'a sample') - 1e-6), Math.floor(quot(to, h, 'length', 'a sample') + 1e-6)];
    const foot = feet[((a % n) + n) % n].s;
    const olderCm = a < b ? footway(a, b) : 0;
    if (olderCm >= LEAST_OLDER_CM && to - from >= LEAST_RUN_CM) stretches.push({ from, to, foot, olderCm });
    else waists.push({ at: lat(pointAt(line, (i + j) * h * 0.5)), lengthCm: Math.round((j - i) * h) });
  }
  const on = (p: XY, moreCm = 0): boolean => {
    if (stretches.length === 0) return false;
    const { s } = footAt(line, p);
    return stretches.some((x) => within(s, x.from - moreCm, x.to + moreCm, line.length));
  };
  const lands = stretches.map((x) => [...partOf(line, x.from, x.to), ...partOf(older, x.foot, x.foot + x.olderCm).reverse()]);
  return { stretches, waists, all, on, between: (p) => lands.some((r) => inside(r, p)) };
}

"""+s[j:]
r("""/** Where the closed `line` stands nearer than `nearCm` to the older wall's closed line `older`. */
export function readNear(line: readonly LatticePoint[], older: readonly LatticePoint[], nearCm: number): NearReading {
  return readLoop(loopOf(line), loopOf(older), nearCm, null);""","""/** Where the closed `line` stands nearer than `nearCm` to the older wall's closed line `older`, whose gates are `olderGates` (none: not read). */
export function readNear(line: readonly LatticePoint[], older: readonly LatticePoint[], nearCm: number, olderGates: readonly XY[] = []): NearReading {
  return readLoop(loopOf(line), loopOf(older), nearCm, olderGates, null);""")
r("readLoop(mine, old, ground.nearCm, { beside: edge, gates: ground.gates })","readLoop(mine, old, ground.nearCm, [], { beside: edge, gates: ground.gates })")
r("function partOf(l: Loop, a: number, b: number): XY[] {\n  return","function partOf(l: Loop, a: number, b: number): XY[] {\n  if (b <= a) return [pointAt(l, a)];\n  return")
open(p,'w').write(s)
p='/home/user/maps-architecture/plat/packages/layout/src/growth/mainRoads.ts'; s=open(p).read()
r("readNear(b.set.outline, older.line, wallsApartCm(state.slice.site))","readNear(b.set.outline, older.line, wallsApartCm(state.slice.site), older.gates)")
r("readNear(b.set.outline, older.line, wallsApartCm(site))","readNear(b.set.outline, older.line, wallsApartCm(site), older.gates)")
open(p,'w').write(s)
