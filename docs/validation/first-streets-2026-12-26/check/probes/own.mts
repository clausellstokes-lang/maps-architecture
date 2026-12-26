// own.mts [draws]: the closing checker's own probes of M0-c-03 S8 on the tree's source (lane check/M0-c-03-close-s8). Prints one JSON summary.
import { buildLattice, routeGraph, siteCosts } from '@plat/layout';
const B = import.meta.resolve('@plat/layout').replace(/index\.ts$/, '');
const G = await import(B + 'backbone/graph.ts');
const S = await import(B + 'backbone/stage.ts');
const SUP = await import(B.replace(/src\/$/, 'test/backbone/support.ts'));
const BASE = await import('/home/user/maps-scratch/waves/check-M0-c-03/base/plat/packages/layout/src/backbone/stage.ts');
const { joinMeetings, withoutCrossings, crossingOf, coursesMeet } = G;
const DRAWS = Number(process.argv[2] ?? 20000);
type XY = { x: number; y: number };
type Pt = { at: XY; pin?: string; pinId?: string; held?: boolean; pinOrdinal?: number };
const pt = (x: number, y: number, e: object = {}): Pt => ({ at: { x, y }, ...e });
const route = (i: number, points: Pt[], spans: { at: number; bridge: string }[] = []): any => ({ id: `gate:${i}/out`, order: i, part: 'outward', class: 'through', points, spans, from: { kind: 'gate', id: `gate:${i}` }, to: { kind: 'bearing', bearingCdeg: 0 } });
const key = (p: XY): string => `${p.x},${p.y}`;
const at = (r: any): string[] => r.points.map((p: Pt) => key(p.at));
const eq = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const out: any = { fails: [] as string[] };
const want = (name: string, got: unknown, exp: unknown): void => { if (!eq(got, exp)) out.fails.push(`${name}: got ${JSON.stringify(got)} want ${JSON.stringify(exp)}`); };
const rng = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const segD = (a: XY, b: XY, c: XY, d: XY): number => {
  // my own segment distance: 0 where they cross, else the least of the four end-to-segment distances
  const o = (p: XY, q: XY, r: XY): number => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
  const pd = (p: XY, u: XY, v: XY): number => { const dx = v.x - u.x, dy = v.y - u.y, l = dx * dx + dy * dy; const t = l === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - u.x) * dx + (p.y - u.y) * dy) / l)); return Math.hypot(p.x - u.x - t * dx, p.y - u.y - t * dy); };
  if (o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0) return 0;
  return Math.min(pd(a, c, d), pd(b, c, d), pd(c, a, b), pd(d, a, b));
};
const two = (p: Pt[], q: Pt[]): string[][] => joinMeetings([route(0, p), route(1, q)]).map(at);

// ---- LINE 1: the pins of the line, on joinMeetings itself
want('1.1 crossing', two([pt(0, 0), pt(10000, 0)], [pt(5000, -5000), pt(5000, 4000)]), [['0,0', '5000,0', '10000,0'], ['5000,-5000', '5000,0', '5000,4000']]);
want('1.2 crossing rounded', two([pt(0, 0), pt(10000, 3333)], [pt(5000, -5000), pt(4000, 5000)]), [['0,0', '4355,1451', '10000,3333'], ['5000,-5000', '4355,1451', '4000,5000']]);
{ const g = [route(0, [pt(0, 0), pt(10000, 0)]), route(1, [pt(0, 27), pt(10000, 27)])]; const o = joinMeetings(g); want('1.3 parallel at 27: same objects', [o[0] === g[0], o[1] === g[1], o.length], [true, true, 2]); }
{ const gate = { pin: 'gate', pinId: 'gate:1' }; const o = joinMeetings([route(0, [pt(-2000, 0), pt(2000, 0)]), route(1, [pt(0, 26, gate), pt(0, 5000)])]); want('1.4 gate at 26', at(o[0]), ['-2000,0', '0,26', '2000,0']); want('1.4 the pin copied', o[0].points[1], pt(0, 26, gate)); want('1.4 gate at 27', two([pt(-2000, 0), pt(2000, 0)], [pt(0, 27, gate), pt(0, 5000)])[0], ['-2000,0', '2000,0']); }
{ const by = (e: object): string[][] => two([pt(2477, -21903), pt(1420, -23570, e), pt(-1283, -23404)], [pt(1425, -23562, { pin: 'gate', pinId: 'gate:2' }), pt(4131, -23687)]); want('1.5 held gives way to the gate', by({ held: true })[0], ['2477,-21903', '1425,-23562', '-1283,-23404']); want('1.5 a pin does not', by({ pin: 'gate', pinId: 'gate:3' }), [['2477,-21903', '1420,-23570', '-1283,-23404'], ['1425,-23562', '4131,-23687']]); }
want('1.6 shared end, run on at 20', two([pt(0, 0), pt(10000, 0)], [pt(0, 0), pt(5000, 20), pt(5000, 9000)])[0], ['0,0', '5000,20', '10000,0']);
want('1.6 at 200', two([pt(0, 0), pt(10000, 0)], [pt(0, 0), pt(5000, 200), pt(5000, 9000)])[0], ['0,0', '10000,0']);
{ const deck = [pt(0, 0, { pin: 'deck_end', pinId: 'bridge:0' }), pt(10000, 0, { pin: 'deck_end', pinId: 'bridge:0', pinOrdinal: 1 })]; const g = [route(0, deck, [{ at: 0, bridge: 'bridge:0' }]), route(1, [pt(5000, -5000), pt(5000, 5000)])]; const o = joinMeetings(g); want('1.7 across a span: nothing', [o[0] === g[0], o[1] === g[1]], [true, true]);
  const o2 = joinMeetings([route(0, [pt(-20000, 0), ...deck], [{ at: 1, bridge: 'bridge:0' }]), route(1, [pt(-5000, -5000), pt(-5000, 5000)])]); want('1.8 span moves 1 -> 2', [o2[0].spans, at(o2[0])], [[{ at: 2, bridge: 'bridge:0' }], ['-20000,0', '-5000,0', '0,0', '10000,0']]); }
want('1.9 twice', two([pt(0, 0), pt(20000, 0)], [pt(5000, -5000), pt(5000, 5000), pt(15000, 5000), pt(15000, -5000)]), [['0,0', '5000,0', '15000,0', '20000,0'], ['5000,-5000', '5000,0', '5000,5000', '15000,5000', '15000,0', '15000,-5000']]);
{ const o = joinMeetings([route(0, [pt(3015, -3231), pt(-17, -9), pt(-3992, 4581)]), route(1, [pt(-901, -3592), pt(0, 0), pt(248, 3289)]), route(2, [pt(1892, -5031), pt(0, 0), pt(2476, 3898)])]).map(at); want('1.10 three streets one middle', [o.map((p: string[]) => p.length), new Set(o.map((p: string[]) => p[1])).size], [[3, 3, 3], 1]); }
want('1.11 back over the same place: once', two([pt(0, 0), pt(10000, 0)], [pt(5000, -5000), pt(5000, 5000), pt(5001, -5000)])[1].filter((k) => k === '5000,0').length, 1);

// ---- LINE 1: the property over triples, my own generator (two share (0,0), the third's middle within 25 cm in each axis; ends 30..60 m in y, up to 40 m in x)
{
  const r = rng(424242); let bad = 0; let notSame = 0; const firstBad: string[] = [];
  const n = (lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));
  for (let d = 0; d < DRAWS; d += 1) {
    const mids = [pt(0, 0), pt(0, 0), pt(n(-25, 25), n(-25, 25))];
    const order = [[0, 1, 2], [0, 2, 1], [2, 0, 1]][d % 3];
    const given = order.map((m, k) => route(k, [pt(n(-4000, 4000), -n(3000, 6000)), mids[m], pt(n(-4000, 4000), n(3000, 6000))]));
    const o = joinMeetings(given); let fail = false;
    for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) {
      if (at(o[i]).some((p) => at(o[j]).includes(p))) continue;
      const [a, b] = [o[i].points, o[j].points];
      for (let m = 0; m + 1 < a.length; m += 1) for (let h = 0; h + 1 < b.length; h += 1) if (segD(a[m].at, a[m + 1].at, b[h].at, b[h + 1].at) <= 26) fail = true;
    }
    if (fail) { bad += 1; if (firstBad.length < 3) firstBad.push(JSON.stringify(given.map(at))); }
    const again = joinMeetings(o); if (again.some((x: any, i: number) => x !== o[i])) notSame += 1;
  }
  out.prop1 = { draws: DRAWS, pairsNearWithoutCommonPoint: bad, secondCallNotSameObjects: notSame, firstBad };
}

// ---- LINE 1: a wider fuzz of my own: 2..5 streets of 2..5 points crowded into a few places, some pinned, some held
{
  const r = rng(99173); const n = (lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));
  const f = { draws: DRAWS, changed: 0, placeTwice: 0, pinLost: 0, notIdempotent: 0, orderBroken: 0, heldCopied: 0, leftNear: 0, maxMs: 0, threw: [] as string[] };
  for (let d = 0; d < DRAWS; d += 1) {
    const hubs = Array.from({ length: n(1, 3) }, () => ({ x: n(-3000, 3000), y: n(-3000, 3000) }));
    const given: any[] = [];
    for (let k = 0, kn = n(2, 5); k < kn; k += 1) {
      const pts: Pt[] = []; const seen = new Set<string>();
      for (let i = 0, m = n(2, 5); i < m; i += 1) {
        const u = r(); const h = hubs[n(0, hubs.length - 1)];
        const p = u < 0.25 ? { x: h.x, y: h.y } : u < 0.6 ? { x: h.x + n(-40, 40), y: h.y + n(-40, 40) } : { x: n(-6000, 6000), y: n(-6000, 6000) };
        if (seen.has(key(p))) continue; seen.add(key(p));
        const e = r(); pts.push(pt(p.x, p.y, e < 0.15 ? { pin: 'gate', pinId: `gate:${k}.${i}` } : e < 0.3 ? { held: true } : {}));
      }
      if (pts.length >= 2) given.push(route(given.length, pts));
    }
    if (given.length < 2) continue;
    let o: any[]; const t0 = performance.now();
    try { o = joinMeetings(given); } catch (e) { if (f.threw.length < 3) f.threw.push(String((e as Error).message).slice(0, 200) + ' ' + JSON.stringify(given.map((g) => g.points))); continue; }
    f.maxMs = Math.max(f.maxMs, Math.round(performance.now() - t0));
    if (o.some((x, i) => x !== given[i])) f.changed += 1;
    if (o.some((x) => new Set(at(x)).size !== x.points.length)) f.placeTwice += 1;
    // every pinned point stays in its route, at its place, with its pin; the points of a route that stay keep their order
    for (let i = 0; i < given.length; i += 1) {
      for (const p of given[i].points) if (p.pin !== undefined && !o[i].points.some((q: Pt) => key(q.at) === key(p.at) && q.pin === p.pin && q.pinId === p.pinId)) f.pinLost += 1;
      const stay = at(given[i]).filter((k2) => at(o[i]).includes(k2)); const now = at(o[i]).filter((k2) => stay.includes(k2)); if (!eq(stay, now)) f.orderBroken += 1;
      // a hold never travels: a held point of the result was held at that place in the same route
      for (const q of o[i].points) if (q.held === true && !given[i].points.some((p: Pt) => p.held === true && key(p.at) === key(q.at))) f.heldCopied += 1;
    }
    const again = joinMeetings(o); if (again.some((x: any, i: number) => x !== o[i])) f.notIdempotent += 1;
    // what is left: two segments within 26 cm that share no end (pins and holds may forbid a point; counted, not judged)
    let near = false;
    for (let i = 0; i < o.length && !near; i += 1) for (let j = i + 1; j < o.length && !near; j += 1) { const [a, b] = [o[i].points, o[j].points]; for (let m = 0; m + 1 < a.length; m += 1) for (let h = 0; h + 1 < b.length; h += 1) { const e = [a[m], a[m + 1]].some((x: Pt) => [b[h], b[h + 1]].some((y: Pt) => key(x.at) === key(y.at))); if (!e && segD(a[m].at, a[m + 1].at, b[h].at, b[h + 1].at) <= 26) near = true; } }
    if (near) f.leftNear += 1;
  }
  out.fuzz1 = f;
}

// ---- LINE 2: the pins of the line on crossingOf and coursesMeet
{
  const c = (...xy: number[][]): XY[] => xy.map(([x, y]) => ({ x, y }));
  want('2.1', crossingOf(c([0, 0], [1000, 0], [1030, 0], [1010, 15], [1010, 1000])), [1, 2]);
  want('2.1b', crossingOf(c([0, 0], [1000, 0], [1030, 0], [1011, 15], [1011, 1000])), null);
  want('2.2', crossingOf(c([0, 0], [1000, 0], [1026, 0])), null);
  want('2.2b', crossingOf(c([0, 0], [1000, 0], [1026, 0], [2000, 500])), null);
  want('2.3', crossingOf(c([0, 0], [1000, 0], [1000, 500], [500, 51], [500, 26])), [0, 3]);
  const first = c([-1000, 1000], [0, 36], [0, 0]);
  want('2.4 one way 19', coursesMeet(first, c([0, 0], [31, 19], [1000, 19]), true), true);
  want('2.4 one way 17', coursesMeet(first, c([0, 0], [31, 17], [1000, 17]), true), false);
  want('2.4 one way 700', coursesMeet(first, c([0, 0], [36, 0], [700, 1000]), true), true);
  want('2.4 one way 1400', coursesMeet(first, c([0, 0], [36, 0], [1400, 1000]), true), false);
  want('2.4 two ways 19', coursesMeet(first, c([0, 0], [31, 19], [1000, 19])), false);
  want('2.4 two ways 700', coursesMeet(first, c([0, 0], [36, 0], [700, 1000])), false);
}

// ---- LINE 3: the pins of the line on withoutCrossings (both readings of the joints, as withoutSpurs asks them)
{
  const a = { pin: 'attach' }; const h = { held: true }; const g = { pin: 'gate', pinId: 'gate:0' };
  const cut = (points: Pt[], free: boolean, no: string[] = [], joints = true): string[] | null => withoutCrossings(points, (u: Pt, v: Pt) => !(key(u.at) === no[0] && key(v.at) === no[1]), [], joints ? new Set(points) : undefined, () => free)?.map((p: Pt) => key(p.at)) ?? null;
  const s1 = [pt(0, 0, a), pt(2500, 0), pt(5000, 0), pt(2500, -43, h), pt(20000, 2500, g)];
  const s2 = [pt(-2500, -2500, a), pt(0, 0), pt(30, 0, h), pt(-5000, 100, g)];
  const s3 = [pt(-7500, 2500, a), pt(-5000, 0), pt(30, 0, h), pt(0, 0), pt(0, 5000, g)];
  for (const j of [true, false]) {
    want(`3.1 joints=${j}`, cut(s1, true, [], j), ['0,0', '2500,0', '2500,-43', '20000,2500']);
    want(`3.1 nothing free joints=${j}`, cut(s1, false, [], j), null);
    want(`3.2 joints=${j}`, cut(s2, true, [], j), ['-2500,-2500', '30,0', '-5000,100']);
    want(`3.3 joints=${j}`, cut(s3, true, [], j), ['-7500,2500', '-5000,0', '30,0', '0,5000']);
    want(`3.4 own end joints=${j}`, cut([pt(0, 0, a), pt(30, 0, h), pt(-5000, 100, g)], true, [], j), null);
    want(`3.4 plain ends joints=${j}`, cut([pt(0, 0), pt(30, 0, h), pt(-5000, 100)], true, [], j), null);
    want(`3.5 join not clear joints=${j}`, cut(s1, true, ['2500,0', '2500,-43'], j), null);
    want(`3.6 join not clear joints=${j}`, cut(s2, true, ['-2500,-2500', '30,0'], j), null);
  }
  // a loop without a pinned or held point is cut as before, whatever `free` says; and with an unclear join it stays null
  const plain = [pt(0, 0, a), pt(2500, 0), pt(5000, 0), pt(2500, -43), pt(20000, 2500, g)];
  out.plainLoop = { free: cut(plain, true), notFree: cut(plain, false), unclear: cut(plain, true, ['2500,0', '2500,-43']) };
}

// ---- LINE 4: rimByGround against an oracle of my own, random closed boxes on smallSite(2)
{
  const site = SUP.smallSite(2, undefined, SUP.LEVEL); const lattice = buildLattice(site, siteCosts(site)); const rg = routeGraph(lattice);
  const { graph: g, points, rim, length } = lattice as any; const N = g.n;
  const r = rng(5150); const n = (lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));
  const f = (lattice as any).frame; const rims = [...Array(N).keys()].filter((u) => rim[u] === 1);
  let diff = 0; let minus = 0; let round = 0; let wetFirst = 0; let decides = 0; const first: string[] = []; const M = Math.max(200, Math.floor(DRAWS / 40));
  for (let d = 0; d < M; d += 1) {
    const boxes = Array.from({ length: n(0, 3) }, () => { const x = n(f.minX, f.maxX); const y = n(f.minY, f.maxY); return r() < 0.5 ? [x, y, x + n(20000, 90000), y + n(2500, 12000)] : [x, y, x + n(2500, 12000), y + n(20000, 90000)]; });
    let from = n(0, N - 1); let end = rims[n(0, rims.length - 1)];
    if (d % 2 === 1) { // a strip between the road and its lost end on the east side, open only round its west end
      const east = rims.filter((u) => f.maxX - points[u].x < 2500 && Math.abs(points[u].y) < 60000); end = east[n(0, east.length - 1)]; const s = r() < 0.5 ? 1 : -1;
      const want = { x: f.maxX - n(10000, 40000), y: points[end].y + s * n(6000, 12000) }; from = 0; for (let u = 1; u < N; u += 1) if (Math.hypot(points[u].x - want.x, points[u].y - want.y) < Math.hypot(points[from].x - want.x, points[from].y - want.y)) from = u;
      const ya = points[end].y + s * 2500; const yb = points[end].y + s * 5000; boxes.length = 0; boxes.push([points[from].x - n(5000, 100000), Math.min(ya, yb), f.maxX + 1, Math.max(ya, yb)]);
    }
    const mask = Uint8Array.from(points, (p: XY) => (boxes.some(([x0, y0, x1, y1]) => p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1) ? 0 : 1)); const salt = n(0, 1 << 20); const dryP = r() < 0.4 ? 1 : r();
    const dry = (u: number): boolean => ((Math.imul(u + salt, 2654435761) >>> 0) / 4294967296) < dryP;
    // my own measure: Dijkstra without a heap over the open edges inside the mask, none along a deck, each its lattice length
    let exp = -1;
    if (mask[from] === 1) {
      const dist = new Float64Array(N).fill(Infinity); const done = new Uint8Array(N); dist[from] = 0;
      const heap: [number, number][] = [[0, from]];
      while (heap.length > 0) { let bi = 0; for (let i = 1; i < heap.length; i += 1) if (heap[i][0] < heap[bi][0]) bi = i; const [du, u] = heap.splice(bi, 1)[0]; if (done[u] === 1) continue; done[u] = 1;
        for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) { const v = g.targets[e]; if (mask[v] !== 1 || !(g.weights[e] < Infinity) || rg.deckOf[e] !== -1) continue; if (du + length[e] < dist[v]) { dist[v] = du + length[e]; heap.push([dist[v], v]); } } }
      let best: number[] | null = null; let plain: number[] | null = null;
      for (const u of rims) { if (!(dist[u] < Infinity)) continue; const straight = Math.hypot(points[u].x - points[from].x, points[u].y - points[from].y); const dE = (points[u].x - points[end].x) ** 2 + (points[u].y - points[end].y) ** 2;
        const rank = [dist[u] <= 2 * straight ? 0 : 1, dry(u) ? 0 : 1, dE, u]; if (best === null || rank.findIndex((x, i) => x !== best![i]) !== -1 && rank[rank.findIndex((x, i) => x !== best![i])] < best[rank.findIndex((x, i) => x !== best![i])]) best = rank;
        const pr = [dry(u) ? 0 : 1, dE, u]; if (plain === null || pr.findIndex((x, i) => x !== plain![i]) !== -1 && pr[pr.findIndex((x, i) => x !== plain![i])] < plain[pr.findIndex((x, i) => x !== plain![i])]) plain = pr; }
      exp = best === null ? -1 : best[3]; if (best !== null && plain !== null && plain[2] !== best[3]) decides += 1;
      if (best !== null && best[0] === 1) round += 1; if (best !== null && best[1] === 1) wetFirst += 1;
    }
    const got = S.rimByGround(rg, from, end, mask, dry);
    if (got === -1) minus += 1;
    if (got !== exp) { diff += 1; if (first.length < 3) first.push(JSON.stringify({ from, end, got, exp, boxes })); }
  }
  out.rim4 = { nodes: N, rimNodes: rims.length, draws: M, differs: diff, noneReached: minus, everyNodeRound: round, wetTaken: wetFirst, theWayRoundDecides: decides, first };
}

// ---- LINE 5: toEdge against the base's cut and the line's rule read by me, random pools on the made lattice
{
  const r = rng(8086); const n = (lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));
  const meets = (a: XY, b: XY, box: number[]): boolean => { // does the segment ab meet the closed box? (Liang–Barsky)
    let t0 = 0, t1 = 1; const dx = b.x - a.x, dy = b.y - a.y;
    for (const [p, q] of [[-dx, a.x - box[0]], [dx, box[2] - a.x], [-dy, a.y - box[1]], [dy, box[3] - a.y]]) { if (p === 0) { if (q < 0) return false; } else { const t = q / p; if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; } } }
    return true; };
  let diff = 0; let moved = 0; let stayedWet = 0; const first: string[] = []; const M = Math.max(2000, Math.floor(DRAWS / 4));
  for (let d = 0; d < M; d += 1) {
    const on = n(0, 14); const turn = [97500, 97500, 95000, 92500][n(0, 3)]; const keep = [9, 9, 9, 0, 1, 22, 24, 30][n(0, 7)]; const slant = r() < 0.3;
    const pts: XY[] = [...Array.from({ length: 21 }, (_v, i) => ({ x: 97500 - (20 - i) * 2500, y: 30000 - (slant ? (20 - i) * 2500 : 0) })), ...Array.from({ length: on }, (_v, i) => ({ x: i % 5 === 4 && r() < 0.3 ? 92500 : turn, y: 30000 + (i + 1) * 2500 }))];
    const y0 = 25000 + n(0, 4) * 1250; const box = [98000, y0, 99500, y0 + n(1, 20) * 1250 + n(0, 1) * 400]; const pool = [{ x: box[0], y: box[1] }, { x: box[2], y: box[1] }, { x: box[2], y: box[3] }, { x: box[0], y: box[3] }];
    const rimFrom = [20, 20, 18, 22][n(0, 3)];
    const lat = (faces: XY[][]): any => ({ points: pts, rim: Uint8Array.from(pts, (_p, i) => (i >= rimFrom ? 1 : 0)), frame: { minX: 0, minY: -100000, maxX: 100000, maxY: 100000 }, spacingCm: 2500, costs: { water: { faces } } });
    const nodes = pts.map((_p, i) => i);
    const today = BASE.toEdge(nodes, lat([]), keep).length; const got = S.toEdge(nodes, lat([pool]), keep).length; const dryRun = S.toEdge(nodes, lat([]), keep).length;
    const ring = [{ x: 0, y: -100000 }, { x: 100000, y: -100000 }, { x: 100000, y: 100000 }, { x: 0, y: 100000 }];
    const beside = (i: number): boolean => Math.min(pts[i].x, 100000 - pts[i].x, pts[i].y + 100000, 100000 - pts[i].y) <= 5000;
    const dry = (i: number): boolean => { const ends = S.frameEnds(pts[Math.max(0, i - 1)], pts[i], ring, 2500); return ends.length === 0 || ends.some((e: any) => !meets(pts[i], e.at, box)); };
    let exp = today; const cut = today - 1;
    if (today < nodes.length || rimFrom <= cut) { for (let i = cut; i < nodes.length && i <= cut + 8; i += 1) if ((i === cut || beside(i)) && dry(i)) { exp = i + 1; break; } }
    if (BASE.toEdge(nodes, lat([]), keep).length === nodes.length && !pts.some((_p, i) => i >= rimFrom)) exp = nodes.length;
    if (dryRun !== today) { diff += 1; if (first.length < 3) first.push('no water, yet not the base: ' + JSON.stringify({ on, turn, keep, slant, rimFrom, today, dryRun })); }
    if (got !== exp) { diff += 1; if (first.length < 3) first.push(JSON.stringify({ on, turn, keep, slant, rimFrom, box, today, got, exp })); }
    if (got !== today) moved += 1; else if (!dry(cut) && today <= nodes.length) stayedWet += 1;
  }
  // the first node a rim node, no corridor kept: the node before it is itself; no throw
  let zero = 'ok';
  try { const pts = [{ x: 97500, y: 30000 }, { x: 97500, y: 32500 }]; S.toEdge([0, 1], { points: pts, rim: Uint8Array.of(1, 1), frame: { minX: 0, minY: 0, maxX: 100000, maxY: 100000 }, spacingCm: 2500, costs: { water: { faces: [[{ x: 98000, y: 25000 }, { x: 99500, y: 25000 }, { x: 99500, y: 31000 }, { x: 98000, y: 31000 }]] } } } as any, 0); } catch (e) { zero = String((e as Error).message); }
  out.edge5 = { draws: M, differs: diff, cutMoved: moved, cutStayedAtAWetNode: stayedWet, firstNodeRim: zero, first };
}
console.log(JSON.stringify(out, null, 1));
