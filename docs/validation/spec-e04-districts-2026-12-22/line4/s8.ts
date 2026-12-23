import { writeFileSync } from 'node:fs';
import { SITE_FIXTURES } from './site/index.js';
import { runBase, countLaw } from '@plat/layout';
import { existsSync } from 'node:fs'; const [, , out, fx, seed] = process.argv; if (existsSync(`${out}/s8-${fx}-${seed}.json`)) process.exit(0); const t0 = Date.now(); const variant = process.env['EX_OLD'] === '1' ? 'old' : 'new';
const f = SITE_FIXTURES.find((x) => x.name === fx)!;
const r = runBase(f.blueprint, Number(seed) as never, { kind: 'all' } as never);
const m = r.model.data; const s6 = m.get('s6') as any; const S = s6?.s6 ?? s6; const inf = m.get('infill') as any;
const rep = inf?.report; const D = rep?.districts ?? [];
const doc = { fx, seed, variant, ms: Date.now() - t0, s6: S?.report, bugs: (r.report as any).bugs ?? null, stages: (r.report as any).stages?.map?.((s: any) => ({ id: s.id, ok: s.ok, code: s.code, detail: s.detail })), warnings: (r.report as any).warnings,
  refused: rep?.refused, blocks: (m.get('blocks') as any[])?.length, lanes: (m.get('lanes') as any[])?.length, builtHa: D.reduce((s: number, d: any) => s + d.builtAreaCm2, 0) / 1e8, residueHa: D.reduce((s: number, d: any) => s + d.residueAreaCm2, 0) / 1e8, soft: D.filter((d: any) => d.residueSoftExceeded).length, nD: D.length, workCut: D.reduce((s: number, d: any) => s + d.workCut.length, 0),
  warn: D.reduce((s: any, d: any) => { for (const [k, v] of Object.entries(d.warnings)) s[k] = (s[k] ?? 0) + (v as number); return s; }, {}), rungs: D.reduce((s: any, d: any) => { for (const [k, v] of Object.entries(d.rungs ?? {})) s[k] = typeof v === 'number' ? (s[k] ?? 0) + v : v; return s; }, {}), areas: S?.grow.grown.filter((d: any) => d.mergedInto < 0).map((d: any) => [d.seed.kind, +(d.areaCm2 / 1e8).toFixed(3)]) };
writeFileSync(`${out}/s8-${fx}-${seed}.json`, JSON.stringify(doc)); console.log(fx, seed, variant, doc.ms, 'L', S?.report.districts, 'nd', S?.report.nd, 'refused', doc.refused?.length, 'blocks', doc.blocks, 'keys', [...m.keys()].join(','));
