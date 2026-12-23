// node build.mjs <entry.ts> <out.mjs> : production bundle with FZ's read-only hooks patched in at load time (no source file is edited)
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
const HERE = dirname(fileURLToPath(import.meta.url)); const ROOT = join(HERE, '..', '..', '..');
const must = (t, a, b, f) => { if (!t.includes(a)) throw new Error(`patch: ${f} lacks ${a}`); return t.replace(a, () => b); };
const [entry, out] = process.argv.slice(2); const V = process.argv.slice(4);
await build({ entryPoints: [resolve(entry)], outfile: resolve(out), bundle: true, format: 'esm', target: 'es2022', platform: 'node', conditions: ['plat-source'], external: ['playwright-core'], define: { PLAT_DEBUG_BUILD: 'false' }, logLevel: 'error', absWorkingDir: ROOT, plugins: [{ name: 'fz', setup(b) { b.onLoad({ filter: /\.(m?ts|m?js)$/ }, async (args) => {
  if (args.path.includes('/node_modules/')) return undefined;
  let t = await readFile(args.path, 'utf8'); const f = args.path; const t0 = t;
  if (t.includes('import.meta.url') && !f.includes('crosshost')) t = t.replaceAll('import.meta.url', JSON.stringify(pathToFileURL(f).href));
  if (f.endsWith('pipeline/base.ts')) t = must(t, 'onBatch(batchOf(cursor, stageText(spec.stage), spec.level, fn, r));', 'const __b = batchOf(cursor, stageText(spec.stage), spec.level, fn, r); onBatch(__b); (globalThis as any).__fzBatch?.(kernel, __b, r);', f);
  if (f.endsWith('enceinte/strips.ts')) {
    t = must(t, 'const committed = k.tx(l1Spec(key, opts.batchStage ?? STAGES.S5), (o) => {', 'const __rec: any = { id: enceinte.id, trace, widths, corridors: [...corridors].map(([i, c]) => ({ i, gate: c.stop.gate, half: c.stop.halfWidthCm, path: c.stop.path, rings: c.rings, extra: extras.includes(c.stop), arena: arenaExtras.has(c.stop) })), inner: innerChains, outer: outerChains, border: borderCaps, free: freePieces, dropped: [...innerChains, ...outerChains, ...borderCaps, ...freePieces].filter((c) => !laid.includes(c as never)), pieces: sidePieces, waters: stops.filter((s) => s.kind === "water").map((s: any) => s.ring), frame: opts.frame, placed: [] as any[], ins: [] as any[] }; (globalThis as any).__fzStrips?.(__rec);\n  const committed = k.tx(l1Spec(key, opts.batchStage ?? STAGES.S5), (o) => {', f);
    t = must(t, "const r = k.geom.insertChain(o, c.points, [row], 'mandatory', { closed: c.closed });", "const r = k.geom.insertChain(o, c.points, [row], 'mandatory', { closed: c.closed }); __rec.ins.push({ c, code: r.ok ? 'ok' : `${r.code} ${r.detail}`, placed: r.ok ? r.value.placed.map((v) => [k.plat(key).vertices.x[v], k.plat(key).vertices.y[v]]) : [] });", f);
  }
  if (V.includes('--line7') && f.endsWith('enceinte/strips.ts')) t = must(t, "    corridors.set(regions.length, { stop: x, rings: c.value });\n    regions.push(c.value);\n  }\n  const corridorStop", "    const wi = arenaExtras.has(x) ? undefined : [...corridors].find(([, w]) => given.includes(w.stop) && w.stop.gate === x.gate && !(w.stop as any).__whole)?.[0];\n    if (wi !== undefined) { const st = { ...(corridors.get(wi) as Corridor).stop, path: x.path, __whole: true } as any; corridors.set(wi, { stop: st, rings: c.value }); regions[wi] = c.value; continue; }\n    corridors.set(regions.length, { stop: x, rings: c.value });\n    regions.push(c.value);\n  }\n  const corridorStop", f);
  return t === t0 ? undefined : { contents: t, loader: f.endsWith('js') ? 'js' : 'ts' };
}); } }] });
