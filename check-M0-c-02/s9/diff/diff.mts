// check/M0-c-02-close-s9: the closing checker's own probe of layCourse (no file of plat/ is written).
// A: the ten stored edges, as stored and under 12 draws of this probe's own (every edge point moved by -1, 0 or 1 cm; another
//    generator than the test's), each output held to the laws of LINE 1 (f) by this file's own geometry, the input frozen.
// B: made towns (rounded rings with lobes, slanting streets, a river, hills, a plaza), each a course that keeps the laws or a
//    typed `why`; never a throw.
// usage: tsx --conditions=plat-source probe.ts <plat dir> <A|B> [count]
import { readFileSync } from 'node:fs';

type Pt = { x: number; y: number };
const PLAT = process.argv[2];
const MODE = process.argv[3];
const COUNT = Number(process.argv[4] ?? 160);
const REF = (await import(`${PLAT}/packages/layout/src/enceinte/course.ts`)) as typeof import('/home/user/maps-architecture/plat/packages/layout/src/enceinte/course.ts');
const MUT = (await import(`${process.env.MUT_PLAT as string}/packages/layout/src/enceinte/course.ts`)) as typeof REF;
const heightAt = REF.heightAt;
let CALLS = 0;
let DIFFS = 0;
// The differential: every call is made on the tree's function and on the mutant's; a difference in bytes is printed.
const layCourse = (c: any): any => {
  const a: any = REF.layCourse(c);
  let b: any;
  try { b = MUT.layCourse(c); } catch (e) { b = { threw: String(e).slice(0, 200) }; }
  CALLS += 1;
  if (JSON.stringify(a) !== JSON.stringify(b)) {
    DIFFS += 1;
    const both = a.line !== undefined && b.line !== undefined;
    console.log(JSON.stringify({ DIFF: CALLS, ref: a.why ?? `n${a.line.length} held ${JSON.stringify(a.held)}`, mut: b.threw ?? b.why ?? `n${b.line.length} held ${JSON.stringify(b.held)}`, apartCm: both ? Math.round(apart(a.line, b.line) * 10) / 10 : null, gatesMoved: both ? a.gates.filter((g: any, i: number) => g.x !== b.gates[i].x || g.y !== b.gates[i].y).length : null }));
  }
  return a;
};
process.on('exit', () => console.log(JSON.stringify({ calls: CALLS, diffs: DIFFS })));

const WHYS = ['few points', 'a street in a crossing', 'turned inside out', 'touches itself', 'over water', 'over the core', 'out of the band'];
const hyp = (a: Pt, b: Pt): number => Math.hypot(b.x - a.x, b.y - a.y);
const segDist = (p: Pt, a: Pt, b: Pt): number => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y);
};
const ringDist = (p: Pt, r: readonly Pt[]): number => {
  let d = Infinity;
  for (let i = 0; i < r.length; i += 1) d = Math.min(d, segDist(p, r[i], r[(i + 1) % r.length]));
  return d;
};
const lineDist = (p: Pt, l: readonly Pt[]): number => {
  let d = Infinity;
  for (let i = 0; i + 1 < l.length; i += 1) d = Math.min(d, segDist(p, l[i], l[i + 1]));
  return d;
};
const insideRing = (p: Pt, r: readonly Pt[]): boolean => {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i, i += 1) {
    if (r[i].y > p.y !== r[j].y > p.y && p.x < ((r[j].x - r[i].x) * (p.y - r[i].y)) / (r[j].y - r[i].y) + r[i].x) c = !c;
  }
  return c;
};
const area2 = (r: readonly Pt[]): number => r.reduce((s, p, i) => s + p.x * r[(i + 1) % r.length].y - r[(i + 1) % r.length].x * p.y, 0);
const orient = (a: Pt, b: Pt, c: Pt): number => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
const cross = (a: Pt, b: Pt, c: Pt, d: Pt): boolean => orient(a, b, c) * orient(a, b, d) < 0 && orient(c, d, a) * orient(c, d, b) < 0;
const segSeg = (a: Pt, b: Pt, c: Pt, d: Pt): number => (cross(a, b, c, d) ? 0 : Math.min(segDist(a, c, d), segDist(b, c, d), segDist(c, a, b), segDist(d, a, b)));
const freeze = <T>(o: T): T => {
  if (o !== null && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    for (const v of Object.values(o as object)) freeze(v);
  }
  return o;
};

interface Laws {
  bad: string[];
  farBand: number;
  deepest: number;
  longest: number;
  nearestSelf: number;
}

/** The laws of (f) and the promises on gates, read by this file's own geometry. */
function laws(c: any, r: any): Laws {
  const bad: string[] = [];
  const line: Pt[] = r.line;
  const n = line.length;
  const same = (a: Pt, b: Pt): boolean => a.x === b.x && a.y === b.y;
  const chord = (a: Pt, b: Pt): boolean => r.crossings.some((x: any) => same(x.entry, a) && same(x.exit, b));
  if (!line.every((p) => Number.isInteger(p.x) && Number.isInteger(p.y))) bad.push('a point off the lattice');
  if (new Set(line.map((p) => `${p.x},${p.y}`)).size !== n) bad.push('a point twice on the line');
  if (!(area2(line) > 0)) bad.push('not counter-clockwise');
  // simple
  let nearestSelf = Infinity;
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 2; j < n; j += 1) {
      if (i === 0 && j === n - 1) continue;
      const d = segSeg(line[i], line[(i + 1) % n], line[j], line[(j + 1) % n]);
      nearestSelf = Math.min(nearestSelf, d);
      if (d === 0) bad.push(`sides ${i} and ${j} cross`);
    }
  }
  // gates
  if (r.gates.length !== c.streets.length) bad.push('gates and streets differ in number');
  r.gates.forEach((g: Pt, i: number) => {
    if (!line.some((p) => same(p, g))) bad.push(`gate ${i} is no point of the line`);
    const told = r.held.find((h: any) => h.at === 'gate' && h.index === i && (h.why === 'missed' || h.why === 'far'));
    if (told !== undefined) {
      if (!same(g, c.streets[i].at)) bad.push(`gate ${i} is told ${told.why} and has moved`);
    } else if (lineDist(g, c.streets[i].line) > 1.01) bad.push(`gate ${i} stands ${lineDist(g, c.streets[i].line).toFixed(1)} cm off its street, no reason told`);
    for (const w of c.waters) if (insideRing(g, w.ring) && ringDist(g, w.ring) > 2) bad.push(`gate ${i} stands in water`);
  });
  // crossings
  r.crossings.forEach((x: any, i: number) => {
    const at = line.findIndex((p) => same(p, x.entry));
    if (at < 0 || !same(line[(at + 1) % n], x.exit)) bad.push(`crossing ${i}: entry and exit are not one side of the line`);
    const mid = { x: (x.entry.x + x.exit.x) / 2, y: (x.entry.y + x.exit.y) / 2 };
    if (!c.waters.some((w: any) => insideRing(mid, w.ring))) bad.push(`crossing ${i}: its middle is on dry land`);
    if (x.clear !== true && !r.held.some((h: any) => h.at === 'water' && h.index === i && h.why === 'unslid')) {
      // A crossing left as crossWater gave it for a wet side is no reason; it is told by `clear` alone.
    }
  });
  // every side: the band (from the edge as it came), water, the core, its length
  let farBand = 0;
  let deepest = 0;
  let longest = 0;
  for (let i = 0; i < n; i += 1) {
    const a = line[i];
    const b = line[(i + 1) % n];
    const l = hyp(a, b);
    const isChord = chord(a, b);
    if (!isChord) longest = Math.max(longest, l);
    const k = Math.max(1, Math.ceil(l / 100));
    for (let s = 0; s <= k; s += 1) {
      const p = { x: a.x + ((b.x - a.x) * s) / k, y: a.y + ((b.y - a.y) * s) / k };
      farBand = Math.max(farBand, ringDist(p, c.edge));
      if (!isChord) for (const w of c.waters) if (insideRing(p, w.ring) && !(w.holes ?? []).some((h: Pt[]) => insideRing(p, h))) deepest = Math.max(deepest, ringDist(p, w.ring));
      for (const q of c.core) if (insideRing(p, q) && ringDist(p, q) > 2) bad.push(`side ${i} passes through the core`);
    }
  }
  if (farBand > c.bandCm + 1.5) bad.push(`out of the band by ${(farBand - c.bandCm).toFixed(1)} cm`);
  if (deepest > 10) bad.push(`a side lies ${deepest.toFixed(1)} cm deep in water`);
  if (longest > 1.1 * c.pointSpacingCm + 1.5) bad.push(`a side of ${(longest / 100).toFixed(2)} m`);
  for (const q of c.core) if (q.length > 0 && !insideRing(q[0], line)) bad.push('the core is left outside');
  if (c.frame !== undefined) for (const p of line) if (!insideRing(p, c.frame.ring)) bad.push('a point outside the frame');
  return { bad: [...new Set(bad)], farBand, deepest, longest, nearestSelf };
}

/** The largest distance of a place of one closed line, read every 50 cm, from the other, both ways (cm). */
function apart(a: readonly Pt[], b: readonly Pt[]): number {
  const far = (l: readonly Pt[], m: readonly Pt[]): number => {
    let worst = 0;
    for (let i = 0; i < l.length; i += 1) {
      const p = l[i];
      const q = l[(i + 1) % l.length];
      const k = Math.max(1, Math.floor(hyp(p, q) / 50));
      for (let s = 0; s < k; s += 1) worst = Math.max(worst, ringDist({ x: p.x + ((s + 0.5) / k) * (q.x - p.x), y: p.y + ((s + 0.5) / k) * (q.y - p.y) }, m));
    }
    return worst;
  };
  return Math.max(far(a, b), far(b, a));
}

function mulberry(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const out = (o: unknown): void => console.log(JSON.stringify(o));

if (MODE === 'A') {
  const names = ['flat-1-wall1', 'relief-3000-7-wall1', 'relief-3000-8-wall1', 'relief-60-1-wall2', 'relief-60-5-wall2', 'relief-60-42-wall2', 'relief-60-156-wall2', 'relief-60-coarse-197-wall1', 'relief-60-coarse-242-wall1', 'river-9-wall2'];
  for (const name of names) {
    const d = JSON.parse(readFileSync(`${PLAT}/packages/layout/test/enceinte/fixtures/edge-${name}.json`, 'utf8'));
    const banks: Pt[] = d.nearPts ?? d.waters.flatMap((w: any) => [w.ring, ...(w.holes ?? [])].flat());
    const base = {
      edge: d.edge, streets: d.streets, ways: d.ways, waters: d.waters, core: d.core, bandCm: d.bandCm, height: heightAt(d.terrain),
      near: (b: any) => banks.filter((q) => q.x >= b.minX && q.x <= b.maxX && q.y >= b.minY && q.y <= b.maxY),
      pointSpacingCm: 7000, crossingSlideCm: 4000, turnWeight: 1, departureWeight: 1, heightCapM: 1,
    };
    freeze(d);
    const row: any = { name, streets: d.streets.length, waters: d.waters.length };
    try {
      const ref: any = layCourse(base);
      if ('why' in ref) {
        row.why = ref.why;
        out(row);
        continue;
      }
      const again = JSON.stringify(layCourse(base));
      row.sameBytes = again === JSON.stringify(ref);
      const L = laws(base, ref);
      Object.assign(row, { n: ref.line.length, crossings: ref.crossings.length, unclear: ref.crossings.filter((x: any) => x.clear !== true).length, held: ref.held, layings: ref.counts.layings.map((l: any) => [l.pass, l.unslid, l.newtonSteps]), bad: L.bad, farBandCm: Math.round(L.farBand), deepestCm: Math.round(L.deepest * 10) / 10, longestCm: Math.round(L.longest), nearestSelfCm: Math.round(L.nearestSelf) });
      const draws: any[] = [];
      for (let q = 1; q <= 12; q += 1) {
        const rnd = mulberry(977 * q + 13);
        const edge = d.edge.map((p: Pt) => ({ x: p.x + Math.floor(rnd() * 3) - 1, y: p.y + Math.floor(rnd() * 3) - 1 }));
        const c = { ...base, edge };
        const r: any = layCourse(c);
        if ('why' in r) draws.push({ q, why: r.why });
        else {
          const l = laws(c, r);
          draws.push({ q, apartCm: Math.round(apart(ref.line, r.line) * 10) / 10, ...(l.bad.length > 0 ? { bad: l.bad } : {}), ...(r.held.length !== ref.held.length ? { held: r.held } : {}) });
        }
      }
      row.draws = draws;
      row.worstApartCm = Math.max(...draws.map((x) => x.apartCm ?? Infinity));
    } catch (e) {
      row.threw = String((e as Error).stack ?? e).slice(0, 600);
    }
    out(row);
  }
} else {
  const tally: Record<string, number> = {};
  let threw = 0;
  let broke = 0;
  for (let k = 1; k <= COUNT; k += 1) {
    const rnd = mulberry(20261225 + k * 7919);
    const R = 15000 + Math.floor(rnd() * 75000);
    const lobes = 2 + Math.floor(rnd() * 4);
    const amp = R * 0.12 * rnd();
    const phase = rnd() * 6.283;
    const np = Math.max(60, Math.round((6.283 * R) / 1500));
    const rad = (a: number): number => R + amp * Math.sin(lobes * a + phase);
    const edge = Array.from({ length: np }, (_, i) => {
      const a = (6.283185307179586 * i) / np;
      return { x: Math.round(rad(a) * Math.cos(a)), y: Math.round(rad(a) * Math.sin(a)) };
    });
    const withRiver = rnd() < 0.45;
    const rx = Math.round((rnd() - 0.5) * 1.2 * R);
    const half = 500 + Math.floor(rnd() * 2500);
    const reach = 2 * R + 30000;
    const bank = (x: number): Pt[] => Array.from({ length: Math.ceil((2 * reach) / 6000) + 1 }, (_, i) => ({ x, y: -reach + 6000 * i }));
    const waters = withRiver ? [{ body: 'w', ring: [...bank(rx + half), ...bank(rx - half).reverse()] }] : [];
    const ng = Math.floor(rnd() * 9);
    const streets: { at: Pt; line: Pt[] }[] = [];
    for (let g = 0; g < ng; g += 1) {
      const a = rnd() * 6.283185307179586;
      const tilt = (rnd() - 0.5) * 1.0;
      const at = { x: Math.round(rad(a) * Math.cos(a)), y: Math.round(rad(a) * Math.sin(a)) };
      if (withRiver && Math.abs(at.x - rx) < half + 3000) continue;
      // on the edge itself: the foot on the nearest side
      let best = at;
      let bd = Infinity;
      for (let i = 0; i < np; i += 1) {
        const u = edge[i];
        const v = edge[(i + 1) % np];
        const dx = v.x - u.x;
        const dy = v.y - u.y;
        const t = Math.max(0, Math.min(1, ((at.x - u.x) * dx + (at.y - u.y) * dy) / (dx * dx + dy * dy)));
        const f = { x: Math.round(u.x + t * dx), y: Math.round(u.y + t * dy) };
        if (hyp(f, at) < bd) {
          bd = hyp(f, at);
          best = f;
        }
      }
      const way = a + tilt;
      const far = (r: number): Pt => ({ x: Math.round(best.x + r * Math.cos(way)), y: Math.round(best.y + r * Math.sin(way)) });
      streets.push({ at: best, line: [far(-15000), best, far(15000)] });
    }
    const relief = rnd();
    const hills = Array.from({ length: 3 }, () => ({ x: (rnd() - 0.5) * 2.4 * R, y: (rnd() - 0.5) * 2.4 * R, h: 2 + rnd() * 40, w: 8000 + rnd() * 30000 }));
    const sx = (rnd() - 0.5) * 0.3;
    const sy = (rnd() - 0.5) * 0.3;
    const height = relief < 0.25 ? (): number => 0 : (p: Pt): number => (p.x / 100) * sx + (p.y / 100) * sy + hills.reduce((s, h) => s + h.h * Math.exp(-(((p.x - h.x) / h.w) ** 2) - ((p.y - h.y) / h.w) ** 2), 0);
    const plaza = rnd() < 0.6 && !(withRiver && Math.abs(rx) < half + 5000) ? [Array.from({ length: 12 }, (_, i) => ({ x: Math.round(3000 * Math.cos((6.283 * i) / 12)), y: Math.round(3000 * Math.sin((6.283 * i) / 12)) }))] : [];
    const banks = waters.flatMap((w) => w.ring);
    const c = freeze({
      edge: rnd() < 0.5 ? edge : [edge[0], ...edge.slice(1).reverse()], streets, ways: streets.map((s) => s.line), waters, core: plaza, bandCm: 4000, height,
      near: (b: any) => banks.filter((q) => q.x >= b.minX && q.x <= b.maxX && q.y >= b.minY && q.y <= b.maxY),
      pointSpacingCm: 7000, crossingSlideCm: 4000, turnWeight: 1, departureWeight: 1, heightCapM: 1,
    });
    const tag = `k${k} R${Math.round(R / 100)}m lobes${lobes} amp${Math.round(amp / 100)}m gates${streets.length}${withRiver ? ` river x${Math.round(rx / 100)}m w${half / 50}m` : ''}${plaza.length ? ' plaza' : ''}${relief < 0.25 ? ' level' : ''}`;
    try {
      const r: any = layCourse(c as any);
      if ('why' in r) {
        if (!WHYS.includes(r.why)) {
          broke += 1;
          out({ tag, untyped: r });
        }
        tally[`why: ${r.why}`] = (tally[`why: ${r.why}`] ?? 0) + 1;
        out({ tag, why: r.why });
        continue;
      }
      const l = laws(c, r);
      const same = JSON.stringify(layCourse(c as any)) === JSON.stringify(r);
      if (!same) l.bad.push('two calls differ');
      tally[l.bad.length > 0 ? 'BROKEN' : 'laid'] = (tally[l.bad.length > 0 ? 'BROKEN' : 'laid'] ?? 0) + 1;
      if (l.bad.length > 0) broke += 1;
      out({ tag, n: r.line.length, held: r.held.map((h: any) => `${h.at}${h.index}:${h.why}${h.turnCdeg !== undefined ? `@${h.turnCdeg}` : ''}`), steps: Math.max(...r.counts.layings.map((x: any) => x.newtonSteps)), layings: r.counts.layings.length, farBandCm: Math.round(l.farBand), deepestCm: Math.round(l.deepest * 10) / 10, longestCm: Math.round(l.longest), ...(l.bad.length > 0 ? { bad: l.bad } : {}) });
    } catch (e) {
      threw += 1;
      out({ tag, threw: String((e as Error).stack ?? e).slice(0, 700) });
    }
  }
  out({ summary: tally, threw, broke, count: COUNT });
}
