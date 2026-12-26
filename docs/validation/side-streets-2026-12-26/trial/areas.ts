// M0-c-05 S11, the trial's crowded hand areas: S5c's own batch, `joinState`, the trim and the prune on areas drawn here, the
// faults read at the batch's close and at the end. args: <out dir> <from thousand> <to thousand>; one JSON a thousand areas.
// The families are those of the notes' generators: ways crossed with one or two ways 3 to 160 cm beside the crossing (S10),
// tips and corners within 40 cm of the street's line (S9), a bend of the crossed way within 80 cm of the crossing, the
// stage's edge near all of them, a second seed on way:0 or on one of the ways.
import { createHash } from 'node:crypto';
import { existsSync, renameSync, writeFileSync } from 'node:fs';
import type { Feature } from '../src/growth/legality.js';
import { pruneAndTrim, wayLines, type GrowthState } from '../src/growth/index.js';
import { growStreets, joinState } from '../src/growth/proposals.js';
import { generated } from '../src/enceinte/water.js';
import { GROUND, handCase, lay, P, scripted, segs, tables } from '../test/growth/s5cd/support.js';
import { faults, type Faults } from './faults.js';

type Pt = [number, number];
export const draws = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296; };
};
const DEG = Math.PI / 180;
const wayOf = (id: string, cls: string): any => ({ id, class: cls, spine: { role: 'way', entity: id }, width: cls === 'primary' ? 800 : cls === 'lane' ? 300 : 600, from: { kind: 'junction', id: 'junction:98' }, to: { kind: 'junction', id: 'junction:99' }, growthStage: 1, epoch: 0, provisional: false, lifecycle: generated(0) });

export function made(n: number): any {
  const u = draws(n * 7_919 + 101);
  const real = (a: number, b: number): number => a + u() * (b - a);
  const int = (a: number, b: number): number => Math.floor(real(a, b + 1));
  const pick = <T>(l: readonly T[]): T => l[int(0, l.length - 1)];
  const ways: { id: string; cls: string; pts: Pt[] }[] = [];
  const add = (pts: Pt[]): void => {
    const r = pts.map(([x, y]): Pt => [Math.round(x), Math.round(y)]).filter((q, i, l) => i === 0 || Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) >= 30);
    if (r.length >= 2) ways.push({ id: `way:${String(3 + ways.length)}`, cls: pick(['secondary', 'secondary', 'lane', 'primary']), pts: r });
  };
  const ray = (x: number, y: number, a: number, l: number): Pt => [x + l * Math.cos(a), y + l * Math.sin(a)];
  const y0 = u() < 0.75 ? real(300, 4_200) : real(4_200, 8_500);
  const groups = u() < 0.75 ? 1 : 2;
  for (let g = 0; g < groups; g += 1) {
    const y = g === 0 ? y0 : u() < 0.5 ? y0 + real(-200, 200) : real(300, 8_500);
    const a = real(20, 160) * DEG;
    const kind = u();
    if (kind < 0.55) {
      // a way crossed, with a bend near the crossing now and then, and one or two ways beside it
      const l = real(300, 9_000), r = real(300, 9_000);
      if (u() < 0.5) add([ray(0, y, a + Math.PI, l), ray(0, y, a, r)]);
      else { const off = real(-90, 90), v = ray(0, y, a, off); add([ray(v[0], v[1], a + Math.PI, l), v, ray(v[0], v[1], a + real(-75, 75) * DEG, r)]); }
      const more = pick([0, 1, 1, 2]);
      for (let i = 0; i < more; i += 1) {
        const d = real(3, 160) * (u() < 0.75 ? 1 : -1), b = u() < 0.7 ? a + real(-7, 7) * DEG : real(20, 160) * DEG;
        const y1 = y + d;
        const how = u();
        if (how < 0.5) add([ray(0, y1, b + Math.PI, real(300, 9_000)), ray(0, y1, b, real(300, 9_000))]);
        else { const t: Pt = [real(-60, 60), y1]; add([t, ray(t[0], t[1], u() < 0.5 ? b : b + Math.PI, real(300, 9_000))]); }
      }
    } else if (kind < 0.8) {
      const t: Pt = [real(-40, 40), y];
      add([t, ray(t[0], t[1], u() < 0.5 ? a : a + Math.PI, real(300, 9_000))]);
    } else {
      const t: Pt = [real(-40, 40), y], s = u() < 0.5 ? 0 : Math.PI;
      add([ray(t[0], t[1], s + real(-80, 80) * DEG, real(300, 9_000)), t, ray(t[0], t[1], s + real(-80, 80) * DEG, real(300, 9_000))]);
    }
  }
  const walled = u() < 0.4;
  const { k, area } = handCase(walled ? 'dense_core' : 'ribbon');
  const E = u() < 0.6 ? y0 + real(-300, 400) : real(500, 9_500), tilt = u() < 0.4 ? 0 : real(-0.5, 0.5);
  const top = Math.max(200, E);
  const outline = [P(-30_000, -20_000), P(30_000, -20_000), P(30_000, Math.round(Math.max(150, top + tilt * 30_000))), P(0, Math.round(top)), P(-30_000, Math.round(Math.max(150, top - tilt * 30_000)))];
  for (const w of ways) lay(k, w.pts.map(([x, y]) => P(x, y)), 'way', w.id);
  const asLaid = u() < 0.5;
  const features: Feature[] = walled ? area.features.slice() : [...area.features.filter((f) => f.kind === 'way'), ...segs(outline, true).map(([a, b]): Feature => ({ a, b, kind: 'boundary' }))];
  for (const w of ways) {
    const runs = asLaid ? wayLines(k, [w.id], GROUND)[0].runs.map((r) => r.points) : [w.pts.map(([x, y]) => P(x, y))];
    for (const r of runs) for (const [a, b] of segs(r)) features.push({ a, b, kind: 'way', way: w.id, cls: w.cls as never });
  }
  const seeds: any[] = [{ at: P(0, 0), way: 'way:0', along: { x: 1, y: 0 }, side: 1 }];
  if (u() < 0.35) {
    if (u() < 0.4) { const x = real(150, 5_000) * (u() < 0.5 ? 1 : -1), t = real(-60, 60) * DEG; seeds.push({ at: P(Math.round(x), 0), way: 'way:0', along: { x: Math.cos(t), y: -Math.sin(t) }, side: 1 }); }
    else { const w = pick(ways), i = int(0, w.pts.length - 2), [a, b] = [w.pts[i], w.pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.min(0.95, real(30, 4_500) / L), m = i === 0 && Math.abs(a[0]) > Math.abs(b[0]) ? 1 - t : t; seeds.push({ at: P(Math.round(a[0] + m * (b[0] - a[0])), Math.round(a[1] + m * (b[1] - a[1]))), way: w.id, along: { x: (b[0] - a[0]) / L, y: (b[1] - a[1]) / L }, side: pick([1, -1]) }); }
  }
  const step = u(), noise = u() < 0.5 ? [0] : Array.from({ length: 7 }, () => real(-1.5, 1.5));
  const legality = { ...area.rules.legality, ...(u() < 0.5 ? { bias: false } : {}), ...(u() < 0.6 ? { clearanceCm: () => 100 } : {}) };
  const branch = u() < 0.2 ? Array.from({ length: 9 }, () => u() * 0.8) : [0.99];
  return { k, area: { ...area, k: walled ? 1 : 3, features, seeds, maxSegments: pick([1, 2, 3, 4]), firstWay: 20, rules: { ...area.rules, legality } }, streams: { heading: scripted(noise, [step]), retry: scripted([0], [step * 0.5]), curvature: scripted([0], [0.5]), branch: scripted([0], branch) }, ways, walled, outline, features };
}
export function runArea(n: number): { sum: string; close: Faults; end: Faults; rec: any; codes: any; k: any; state: any; ways: any[] } {
  const m = made(n);
  const r = growStreets(m.k, m.area, m.streams);
  if (!r.ok) throw new Error(r.code);
  const rec = r.value;
  const st = (x: number, regime: string, walled: boolean, boundary: any): any => ({ k: x, regime, walled, boundary });
  const state = {
    kernel: m.k, key: GROUND, slice: { site: { tables, rung: 'CITY' } },
    stages: [st(1, 'dense_core', true, null), st(2, 'walled_rings', true, null), st(3, 'ribbon', false, m.walled ? null : { set: { outline: m.outline } })],
    ways: [wayOf('way:0', 'primary'), ...m.ways.map((w: any) => wayOf(w.id, w.cls))], junctions: [],
  } as unknown as GrowthState;
  joinState(state, rec);
  const lines = m.features.filter((f: any) => f.kind !== 'way').map((f: any) => [f.a, f.b]);
  const close = faults(m.k, state.ways, state.junctions, [rec], lines);
  const pr = pruneAndTrim({ state, k: m.area.k, record: rec });
  if (!pr.ok) throw new Error(pr.code);
  const end = faults(m.k, state.ways, state.junctions, [rec], lines);
  const p = m.k.plat(GROUND);
  const where = state.junctions.map((j) => { const q = m.k.resolve(j.vertex, GROUND); return [j.id, j.kind, j.arms, q.view === 'vertices' ? q.vertices.map((v: number) => [p.vertices.x[v], p.vertices.y[v]]) : q.view]; });
  const text = JSON.stringify([rec, pr.value, state.ways, where, wayLines(m.k, state.ways.map((w) => w.id), GROUND)]);
  const codes = { rungs: rec.rungs.map((x: any) => `${String(x.rung)} ${String(x.code ?? x.counter)}`), refused: rec.refused, batch: rec.batchRefused?.code, prune: pr.value.refused, inter: rec.intermediates };
  return { sum: createHash('sha256').update(text).digest('hex').slice(0, 10), close, end, rec, codes, k: m.k, state, ways: m.ways };
}
export const KEYS = ['shared', 'arm', 'stand', 'to', 'turn', 'touch', 'stubW', 'stub12', 'tailW', 'tail12', 'open5', 'open10', 'falseX', 'noLine'] as const;

if (process.argv[1]?.endsWith('areas.ts') === true) {
  const [out, from, to] = process.argv.slice(2);
  for (let c = Number(from); c < Number(to); c += 1) {
    const file = `${out}/a-${String(c)}.json`;
    if (existsSync(file)) continue;
    const t0 = Date.now();
    const sums: string[] = [], found: Record<string, Record<string, string[]>> = { close: {}, end: {} }, codes: Record<string, number> = {}, errors: string[] = [], tot = { streets: 0, dead: 0, T: 0 };
    for (let n = c * 1000; n < (c + 1) * 1000; n += 1) {
      try {
        (globalThis as any).s11seen = {};
        const r = runArea(n);
        for (const q of Object.keys((globalThis as any).s11seen)) (found.end[`seen ${q}`] ??= []).push(String(n));
        sums.push(r.sum);
        for (const w of ['close', 'end'] as const) for (const key of KEYS) for (const l of r[w][key]) (found[w][key] ??= []).push(`${String(n)}: ${l}`);
        for (const x of [...r.codes.rungs, ...Object.keys(r.codes.refused).map((q) => `step ${q}`), ...(r.codes.batch === undefined ? [] : [`batch ${r.codes.batch}`]), ...Object.keys(r.codes.prune).map((q) => `prune ${q}`), ...Object.keys(r.codes.inter)]) { codes[x] = (codes[x] ?? 0) + 1; if (!x.startsWith('re_') ) (found.end[`code ${x}`] ??= []).push(String(n)); }
        tot.streets += r.end.streets; tot.dead += r.end.dead; tot.T += r.end.T;
      } catch (e) { sums.push(`! ${String((e as Error).message).slice(0, 60)}`); errors.push(`${String(n)}: ${String((e as Error).message).slice(0, 160)}`); }
    }
    writeFileSync(`${file}.tmp`, JSON.stringify({ c, sums, found, codes, errors, tot, sec: (Date.now() - t0) / 1000 }));
    renameSync(`${file}.tmp`, file);
    console.log(c, (Date.now() - t0) / 1000, 'errors', errors.length, KEYS.map((q) => `${q} ${String(found.close[q]?.length ?? 0)}/${String(found.end[q]?.length ?? 0)}`).join(', '), JSON.stringify(codes));
  }
}
