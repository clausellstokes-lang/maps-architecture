// node build.mjs <entry.ts> <out.mjs> [--debug]  : production bundle (PLAT_DEBUG_BUILD=false) with the two hooks patched in at load time (no source file is edited).
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const must = (t, a, b, f) => { if (!t.includes(a)) throw new Error(`patch: ${f} lacks ${a}`); return t.replace(a, b); };
const [entry, out] = process.argv.slice(2);
// --split: the bundle that splits S3-S6 into pure geometry / inside a batch / kernel writes / refused writes / overlay unions (split.ts reads it)
const SPLIT = process.argv.includes('--split');
const WRAP = { 'arr/winding.ts': { overlayRegion: 'overlay', buildOverlay: 'overlay' }, 'arr/buffer.ts': { buffer: 'overlay', unionParts: 'overlay' }, 'insert/insertChain.ts': { insertChain: 'write' }, 'insert/splitThrough.ts': { splitThrough: 'write' }, 'tx/writers.ts': { removeEdges: 'write', retypeEdges: 'write', setOwner: 'write', clearFiner: 'write' }, 'tx/tx.ts': { tx: 'tx' } };
const wrap = (t, names, f) => { for (const [n, cat] of Object.entries(names)) { const re = new RegExp(`export function ${n}(?=[(<])`); if (!re.test(t)) throw new Error(`wrap: ${f} lacks ${n}`); t = t.replace(re, () => `export function ${n}(...a: any[]): any { return (globalThis as any).__sp === undefined ? (${n}__0 as any)(...a) : (globalThis as any).__sp('${cat}', ${n}__0, a); }\nfunction ${n}__0`); } return t; };
const plug = { name: 'ey', setup(b) {
  b.onLoad({ filter: /\.(m?ts|m?js)$/ }, async (args) => {
    if (args.path.includes('/node_modules/')) return undefined;
    let t = await readFile(args.path, 'utf8'); const t0 = t; const f = args.path;
    if (t.includes('import.meta.url') && !f.includes('crosshost')) t = t.replaceAll('import.meta.url', JSON.stringify(pathToFileURL(f).href));
    if (f.endsWith('infill/stage.ts')) t = must(t, 'return runS8(input, ctx);', 'return ((globalThis as any).__eyS8 ?? runS8)(input, ctx);', f);
    if (f.endsWith('fusion/runs.ts')) t = must(t, 'const r = runS8(s8in, ctx as never);', 'const r = ((globalThis as any).__eyS8 ?? runS8)(s8in, ctx as never) as ReturnType<typeof runS8>;', f);
    // the oracle's kerb: the ladder reads through a hook, today's kernel kerb where none is set
    if (f.endsWith('infill/bentCutFabric.ts')) { t = t.replaceAll('= kerb(', '= ((globalThis as any).__eyKerb ?? kerb)('); t = must(t, 'const j = judge(fv.rings1, cand.chain, run.floor, 2 * LATTICE.unitCm);', 'const j = judge(fv.rings1, cand.chain, run.floor, 2 * LATTICE.unitCm); if ((globalThis as any).__eyLog === true) console.log("TRY", cand.rung, JSON.stringify(cand.chain.map((q) => [q.x, q.y])), JSON.stringify(fv.kf.rings.map((q) => q.map((z) => [z.x, z.y]))), JSON.stringify(fv.rings1.map((q) => q.map((z) => [z.x, z.y]))));', f); t = must(t, 'const p0 = planCut(kf, run.planBase, streams);', 'const p0 = planCut(kf, run.planBase, streams); (globalThis as any).__eyCut?.(run.district.id, item.hash, item.index, 0, p0, kf);', f); t = must(t, 'const pk = planCut(kf, { ...run.planBase, attempt, stop: plan0.stop }, streams);', 'const pk = planCut(kf, { ...run.planBase, attempt, stop: plan0.stop }, streams); (globalThis as any).__eyCut?.(run.district.id, item.hash, item.index, attempt, pk, kf);', f); t = must(t, 'const t = tryCandidate(run, fv, cand, item.cell, faceAddr, attempt, undefined, extra);', 'const t = tryCandidate(run, fv, cand, item.cell, faceAddr, attempt, undefined, extra); (globalThis as any).__eyTry?.(run.district.id, item.index, cand, t.ok ? "ok" : t.why, item.hash);', f); t = must(t, 'const r = splitFace(run.o, fv.face, cand.chain, { rows });', 'const r = splitFace(run.o, fv.face, cand.chain, { rows }); if ((globalThis as any).__eyLog === true && !r.ok) console.log("splitFace refused", r.code, r.detail, JSON.stringify(cand.chain.map((q) => [q.x, q.y])), JSON.stringify(fv.rings1.map((q) => q.map((z) => [z.x, z.y]))));', f); }
    // S3 / S5's two prototypes (s5.ts), each behind a hook that is empty unless a run asks for it
    if (f.endsWith('kernel/src/arr/buffer.ts')) t = must(t, 'export function unionParts(parts: readonly Ring[]): KernelResult<Ring[]> {', 'export function unionParts(parts: readonly Ring[]): KernelResult<Ring[]> {\n  if ((globalThis as any).__eyUnion !== undefined && (globalThis as any).__eyIn !== true) return ok((globalThis as any).__eyUnion(parts, () => { (globalThis as any).__eyIn = true; try { return unionParts(parts); } finally { (globalThis as any).__eyIn = false; } }), []);', f);
    if (f.endsWith('growth/capacity.ts')) { t = must(t, 'const at = (x: number, y: number): FaceId | null => {', 'const __loc = (globalThis as any).__eyLocate?.(p); const at = (x: number, y: number): FaceId | null => {\n    if (__loc !== undefined) return __loc(x, y, () => { const l = pointLocate(p, key, 1, { x, y } as LatticePoint); return l.on === "face" && l.level === 1 ? l.face : null; });', f); }
    // the draw of each bend (fil.ts): today's planner tells what it decided, where a run asks
    if (f.endsWith('infill/planner.ts')) t = must(t, 'fl = filletOf(sides, legs[0], legs[1], legs[2], ctx, cells, wMin, draws);', 'fl = filletOf(sides, legs[0], legs[1], legs[2], ctx, cells, wMin, draws); (globalThis as any).__eyFl?.(fl, legs, shape.heightCm, shape.flattenThresholdCm);', f);
    if (SPLIT) {
      for (const [k, v] of Object.entries(WRAP)) if (f.endsWith(`kernel/src/${k}`)) t = wrap(t, v, f);
      if (f.endsWith('pipeline/base.ts')) { t = must(t, 'cursor.sub = sub;', "cursor.sub = sub; (globalThis as any).__mark?.(sub);", f); t = must(t, "const enceintes = [input.commit.enceinte, ...state", "(globalThis as any).__mark?.('S5 end');\n      const enceintes = [input.commit.enceinte, ...state", f); t = must(t, "{ stage: 'S4', sub: 'S4', k: 0 }, opts.onBatch);", "{ stage: 'S4', sub: 'S4', k: 0 }, opts.onBatch); (globalThis as any).__mark?.('S4');", f); t = must(t, 'const s4: S4Output = r.value;', "(globalThis as any).__mark?.('S4 end'); const s4: S4Output = r.value;", f); t = must(t, "const cursor: Cursor = { stage: 'S3', sub: 'S3', k: 0 };", "const cursor: Cursor = { stage: 'S3', sub: 'S3', k: 0 }; (globalThis as any).__mark?.('S3');", f); t = must(t, 'const c = commit.value;', "const c = commit.value; (globalThis as any).__mark?.('S3 end');", f); }
    }
    return t === t0 ? undefined : { contents: t, loader: f.endsWith('js') ? 'js' : 'ts' };
  });
} };
await build({ entryPoints: [resolve(entry)], outfile: resolve(out), bundle: true, format: 'esm', target: 'es2022', platform: 'node', conditions: ['plat-source'], external: ['playwright-core'], sourcemap: 'inline', define: { PLAT_DEBUG_BUILD: 'false' }, plugins: [plug], logLevel: 'error', absWorkingDir: ROOT });
