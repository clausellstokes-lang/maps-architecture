// Angle 1's probe of a two-item shortcut to the first picture: M0's base run at CITY, read with exported names of TODAY only
// (@plat/kernel, @plat/layout, @plat/model), written as an SVG in the order slots M1-pic-01 names (1, 2, 3, 5, 6, 7, 14, 18, 19).
import { writeFileSync } from 'node:fs';
import { faceRings, pointOf, dest, type LatticePoint, type Plat } from '@plat/kernel';
import { runBase, FLAT_BLUEPRINT, RIVER_BLUEPRINT, wayWidthCm, type S8Output, type BaseBlueprint } from '@plat/layout';
import type { Way, Gate, Enceinte, Bridge, Junction, FaceRef, ChainRef, VertexRef } from '@plat/model';

const [kind, seedText, size = 'city', outDir = '/home/user/maps-scratch/m1review/pic'] = process.argv.slice(2);
const base: BaseBlueprint = kind === 'river' ? RIVER_BLUEPRINT : FLAT_BLUEPRINT;
const bp: BaseBlueprint = size === 'test' ? { ...base, size: { ...base.size, areaHa: 900 }, walledHa: 30 } : base;
const seed = Number(seedText);
const t0 = performance.now();
const { model } = runBase(bp, seed, { kind: 'all' });
const t1 = performance.now();
const KEY = { layer: 'ground', part: 0 } as const;
const p: Plat = model.kernel.plat(KEY);
const X = p.vertices.x, Y = p.vertices.y, O = p.halfEdges.origin;
const at = (h: number): LatticePoint => ({ x: X[O[h]], y: Y[O[h]] }) as LatticePoint;
const problems: Record<string, number> = {};
const miss = (what: string): void => { problems[what] = (problems[what] ?? 0) + 1; };

function lines(ref: ChainRef): LatticePoint[][] {
  const r = model.kernel.resolve(ref as never, KEY);
  if (r.view !== 'edges') { miss(`chain ${ref.role} is ${r.view}`); return []; }
  if (r.runs.length === 0) miss(`chain ${ref.role} has no run`);
  return r.runs.map((run) => { const pts = run.map(at); pts.push(pointOf(p, dest(p, run[run.length - 1]))); return pts; });
}
function rings(ref: FaceRef): LatticePoint[][] {
  const r = model.kernel.resolve(ref as never, KEY);
  if (r.view !== 'faces') { miss(`face ${ref.owner} is ${r.view}`); return []; }
  if (r.faces.length === 0) miss(`face ref of ${ref.owner.split(':')[0]} L${ref.level} has no face`);
  return r.faces.flatMap((f) => faceRings(p, r.level, f));
}
function point(ref: VertexRef): LatticePoint | null {
  const r = model.kernel.resolve(ref as never, KEY);
  if (r.view !== 'vertices' || r.vertices.length === 0) { miss(`vertex ${ref.role} resolves to nothing`); return null; }
  return pointOf(p, r.vertices[0]);
}
const get = <T,>(k: string): T => model.data.get(k as never) as T;
const water = get<{ bodies: { id: string; kind: string; face: FaceRef }[]; bridges: Bridge[] }>('water');
const ways = get<Way[]>('ways') ?? [];
const lanes = get<Way[]>('lanes') ?? [];
const junctions = get<Junction[]>('junctions') ?? [];
const enceintes = get<Enceinte[]>('enceintes') ?? [];
const gates = get<Gate[]>('gates') ?? [];
const bridges = get<Bridge[]>('bridges') ?? water?.bridges ?? [];
const infill = get<S8Output['infill']>('infill');
const blockRecords = get<unknown[]>('blocks') ?? [];

const blocks = (infill?.blockFaces ?? []).map((b) => b.kerb);
const emptyKerbs = blocks.filter((k) => k.length < 3).length;
const twoSeeds = (infill?.blockFaces ?? []).filter((b) => b.seeds.length > 1).length;
const allWays = [...ways, ...lanes];
const wayLines = allWays.map((w) => ({ id: w.id, cls: w.class, widthCm: wayWidthCm(w), runs: lines(w.spine) }));
const wallLines = enceintes.map((e) => ({ id: e.id, thicknessCm: e.thicknessCm as number, stage: e.stage, runs: lines(e.trace) }));
const waterRings = (water?.bodies ?? []).map((b) => ({ id: b.id, kind: b.kind, rings: rings(b.face) }));
const jById = new Map(junctions.map((j) => [j.id, j] as const));
const s8j = new Map((infill?.junctions ?? []).map((j) => [j.id, j] as const));
const gatePts = gates.map((g) => { const j = jById.get(g.junction) ?? s8j.get(g.junction); if (j === undefined) { miss('gate without its junction record'); return null; } return point(j.vertex as VertexRef); });
const bridgeEnds = bridges.filter((b) => b.state === 'built').map((b) => [point(b.deck[0]), point(b.deck[1])] as const);
const f = p.frame as { minX?: number; minY?: number; maxX?: number; maxY?: number };
let b0 = [Infinity, Infinity, -Infinity, -Infinity];
for (let v = 0; v < p.slots.vertex.top; v++) { if ((p.vertices.flags[v] & 8) !== 0) continue; b0 = [Math.min(b0[0], X[v]), Math.min(b0[1], Y[v]), Math.max(b0[2], X[v]), Math.max(b0[3], Y[v])]; }

// the two framings of M1-pic-01: the whole bounds, and 1.08 times the outer wall's radius
let cx = 0, cy = 0, R = 0;
{
  const outer = wallLines.reduce<(typeof wallLines)[number] | null>((a, w) => (a === null || w.stage > a.stage ? w : a), null);
  const pts = outer === null ? [] : outer.runs.flat();
  if (pts.length > 0) {
    cx = pts.reduce((s, q) => s + q.x, 0) / pts.length; cy = pts.reduce((s, q) => s + q.y, 0) / pts.length;
    R = 1.08 * Math.max(...pts.map((q) => Math.hypot(q.x - cx, q.y - cy)));
  }
}
const d = (pts: readonly LatticePoint[], close: boolean): string => (pts.length === 0 ? '' : `M${pts.map((q) => `${q.x} ${-q.y}`).join('L')}${close ? 'Z' : ''}`);
const PX = 1600;
function svg(box: [number, number, number, number], title: string): string {
  const w = box[2] - box[0];
  const cmPerPx = w / PX;
  const g = (slot: number, name: string, body: string): string => `<g data-slot="${slot}" data-semantic="${name}">${body}</g>`;
  const minPx = 0.75 * cmPerPx;
  const casing = wayLines.map((x) => x.runs.map((r) => `<path d="${d(r, false)}" stroke-width="${Math.max(minPx, x.widthCm + 2 * 40)}"/>`).join('')).join('');
  const body = wayLines.map((x) => x.runs.map((r) => `<path d="${d(r, false)}" stroke-width="${Math.max(minPx * 0.6, x.widthCm - 2 * 40)}"/>`).join('')).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${PX}" height="${PX}" viewBox="${box[0]} ${-box[3]} ${w} ${box[3] - box[1]}">
<rect x="${box[0]}" y="${-box[3]}" width="${w}" height="${box[3] - box[1]}" fill="#f6f1e4"/>
${g(3, 'ground.block', `<path fill="#d8cbb0" fill-rule="evenodd" d="${blocks.map((k) => d(k, true)).join('')}"/>`)}
${g(5, 'way.casing', `<g fill="none" stroke="#4a4138" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="${size === 'casing' ? 1 : 0.55}">${casing}</g>`)}
${g(6, 'way.body', `<g fill="none" stroke="#f6f1e4" stroke-linecap="round" stroke-linejoin="round">${body}</g>`)}
${g(7, 'water.river', `<path fill="#8fb0c4" stroke="#54788f" stroke-width="${1.2 * cmPerPx}" fill-rule="evenodd" d="${waterRings.flatMap((x) => x.rings).map((r) => d(r, true)).join('')}"/>`)}
${g(14, 'way.bridge', `<g stroke="#4a4138" stroke-width="${Math.max(3 * cmPerPx, 700)}">${bridgeEnds.map(([a, b]) => (a && b ? `<path d="M${a.x} ${-a.y}L${b.x} ${-b.y}"/>` : '')).join('')}</g>`)}
${g(18, 'wall.curtain', `<g fill="none" stroke="#2b241d" stroke-linejoin="round">${wallLines.map((x) => x.runs.map((r) => `<path d="${d(r, false)}" stroke-width="${Math.max(2.2 * cmPerPx, x.thicknessCm)}"/>`).join('')).join('')}</g>`)}
${g(19, 'wall.gate', gatePts.map((q) => (q === null ? '' : `<circle cx="${q.x}" cy="${-q.y}" r="${Math.max(4 * cmPerPx, 500)}" fill="#f6f1e4" stroke="#2b241d" stroke-width="${1.4 * cmPerPx}"/>`)).join(''))}
<text x="${box[0] + 14 * cmPerPx}" y="${-box[1] - 14 * cmPerPx}" font-family="serif" font-size="${22 * cmPerPx}" fill="#2b241d">${title}</text>
</svg>`;
}
const cap = `seed ${seed} CITY ${kind} | M0 base run | no plots, no buildings, no towers, no names yet`;
const boxAll: [number, number, number, number] = [b0[0], b0[1], b0[2], b0[3]];
const boxTown: [number, number, number, number] = [cx - R, cy - R, cx + R, cy + R];
const t2 = performance.now();
const name = `${kind}-${seed}-${size}`;
const all = svg(boxAll, cap), town = svg(boxTown, cap);
const t3 = performance.now();
writeFileSync(`${outDir}/${name}-bounds.svg`, all);
writeFileSync(`${outDir}/${name}-town.svg`, town);
const s8r = infill?.report as { districts?: unknown[]; refused?: unknown[] } | undefined;
console.log(JSON.stringify({
  name, runS: +((t1 - t0) / 1000).toFixed(1), svgMs: Math.round(t3 - t2), readMs: Math.round(t2 - t1), svgMB: [+(all.length / 1e6).toFixed(2), +(town.length / 1e6).toFixed(2)],
  refusals: [...model.refusals].map(([k, v]) => `${k}: ${v.code} ${v.detail.slice(0, 160)}`), order: model.order, dataKeys: [...model.data.keys()],
  digestSize: (model.digest as { size?: number }).size, leafOfTownRoot: String((model.digest as unknown as { leaf(id: string): unknown }).leaf('town:0')), leafOfAWay: String((model.digest as unknown as { leaf(id: string): unknown }).leaf(ways[0]?.id ?? 'x')),
  ways: ways.length, lanes: lanes.length, junctions: junctions.length, blocks: blockRecords.length, blockFaces: blocks.length, emptyKerbs, twoSeeds, s8Districts: s8r?.districts?.length, s8Refused: s8r?.refused?.length,
  enceintes: enceintes.map((e) => ({ id: e.id, stage: e.stage, thicknessCm: e.thicknessCm })), gates: gates.length, gatesDrawn: gatePts.filter((q) => q !== null).length, bridges: bridges.length, bridgesBuilt: bridgeEnds.length, water: waterRings.map((w) => `${w.kind} ${w.rings.length} ring(s)`),
  frameKm: [+((b0[2] - b0[0]) / 1e5).toFixed(2), +((b0[3] - b0[1]) / 1e5).toFixed(2)], townRadiusM: Math.round(R / 100), problems, exampleIds: [ways[0]?.id, lanes[0]?.id, junctions[0]?.id, (blockRecords[0] as { id?: string })?.id, enceintes[0]?.id, gates[0]?.id, water?.bodies[0]?.id],
}, null, 1));
void f;
