"""probe.py <plat dir> <base|tree>: insertChain.ts of a scratch copy gains an inert counter. ZZINS=<dir>: one JSONL per test file, a record per call; ZZFIFTH=<file>: a line per chain whose fifth pass ran."""
import sys
f=sys.argv[1]+'/packages/kernel/src/insert/insertChain.ts'; side=sys.argv[2]
s=open(f).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
sig="export function insertChain(tx: InsertTx, points: readonly { readonly x: number; readonly y: number }[], roles: readonly RoleRow[], cls: ChainClass, opts: InsertChainOpts = {}): KernelResult<ChainInsert> {"
rep(sig,'''import { appendFileSync as zzAppend, mkdirSync as zzMkdir } from 'node:fs';
import * as zzStages from './stretch.js';
void zzStages;
const zz = { fifth: 0, fifthOk: 0, spend: 0, gates: 0, gateOk: 0, gateSpend: 0, gateWorst: 0, buf: '', file: '' };
const zzDir = process.env.ZZINS ?? '';
const zzFifth = process.env.ZZFIFTH ?? '';
const zzFlush = (): void => {
  if (zz.buf !== '') zzAppend(zz.file, zz.buf);
  zz.buf = '';
};
if (zzDir !== '') {
  zzMkdir(zzDir, { recursive: true });
}
const zzHash = (h: number, v: number): number => Math.imul(h ^ (v | 0), 16777619) >>> 0;
export function insertChain(tx: InsertTx, points: readonly { readonly x: number; readonly y: number }[], roles: readonly RoleRow[], cls: ChainClass, opts: InsertChainOpts = {}): KernelResult<ChainInsert> {
  if (zzDir === '' && zzFifth === '') return insertChainZZ(tx, points, roles, cls, opts);
  zz.fifth = zz.fifthOk = zz.spend = zz.gates = zz.gateOk = zz.gateSpend = zz.gateWorst = 0;
  const w0 = tx.work.total;
  const r = insertChainZZ(tx, points, roles, cls, opts);
  if (zzFifth !== '' && zz.fifth > 0) zzAppend(zzFifth, JSON.stringify({ n: points.length, cls, code: r.ok ? 'ok' : r.code, work: tx.work.total - w0, fifth: zz.fifth, fifthOk: zz.fifthOk, spend: zz.spend, gates: zz.gates, gateOk: zz.gateOk, gateSpend: zz.gateSpend, gateWorst: zz.gateWorst }) + '\\n');
  if (zzDir !== '') {
    const file = zzDir + '/' + String((globalThis as { __vitest_worker__?: { filepath?: string } }).__vitest_worker__?.filepath ?? 'none').replace(/^.*packages\\//, '').replaceAll('/', '~') + '.jsonl';
    if (file !== zz.file) zzFlush();
    zz.file = file;
    let h = 2166136261;
    for (const q of points) h = zzHash(zzHash(h, Math.round(q.x * 1000)), Math.round(q.y * 1000));
    let g = 2166136261;
    if (r.ok) for (const q of r.value.placed) g = zzHash(zzHash(g, tx.plat.vertices.x[q] ?? -1), tx.plat.vertices.y[q] ?? -1);
    if (zz.buf === '') setImmediate(zzFlush);
    zz.buf += JSON.stringify(r.ok ? [h, points.length, cls, 'ok', g, r.warnings.length, tx.work.total - w0] : [h, points.length, cls, r.code, r.detail, points.length <= 4 ? points.map((q) => [q.x, q.y]) : 0, tx.work.total - w0]) .slice(0, -1) + (zz.fifth > 0 ? ',' + JSON.stringify({ ...zz, buf: undefined, file: undefined }) : '') + ']\\n';
    if (zz.buf.length > 4_000_000) zzFlush();
  }
  return r;
}
'''+sig.replace('export function insertChain(','function insertChainZZ('))
if side=='base':
    rep("    const fifth = attempt(true, null, true);\n","    const zzW = tx.work.total;\n    const fifth = attempt(true, null, true);\n    zz.fifth += 1;\n    zz.spend = tx.work.total - zzW;\n    if (fifth.ok) zz.fifthOk = 1;\n")
else:
    rep("    let fifth = attempt(true, null, true);\n","    const zzW = tx.work.total;\n    let fifth = attempt(true, null, true);\n")
    rep("    if (fifth.ok) result = fifth;\n","    zz.fifth += 1;\n    zz.spend = tx.work.total - zzW;\n    if (fifth.ok) zz.fifthOk = 1;\n    if (fifth.ok) result = fifth;\n")
    rep("    const portRoute = (from: Mark,","    const portRoute = (from: Mark, a: VertexId, aIdx: number, b: VertexId, idx: number): { a: VertexId; b: VertexId; landMark: Mark } | null => {\n      const w = tx.work.total;\n      const g = portRouteZZ(from, a, aIdx, b, idx);\n      const d = tx.work.total - w;\n      zz.gates += 1;\n      if (g !== null) zz.gateOk += 1;\n      zz.gateSpend += d;\n      zz.gateWorst = Math.max(zz.gateWorst, d);\n      return g;\n    };\n    const portRouteZZ = (from: Mark,")
s=s.replace("import * as zzStages from './stretch.js';\nvoid zzStages;\n","")
open(f,'w').write(s)
