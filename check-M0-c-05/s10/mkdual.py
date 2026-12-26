#!/usr/bin/env python3
"""check/M0-c-05-close-s10: mirror D = the tree's legality.ts beside the base's (legalityBase.ts), each marking in a shared TRACE where it
moves a step's end behind a crossing; `legal` returns the TREE's verdict untouched and, when PLAT_DUAL_LOG names a file, judges the same
step with the base's code and appends a line where the two verdicts differ."""
import sys
S='/home/user/maps-scratch/waves/check-M0-c-05/s10/'
G=S+'D/plat/packages/layout/src/growth/'
def rep(t,old,new,n=1):
    assert t.count(old)==n,(old,t.count(old))
    return t.replace(old,new)
base=open(S+'legality.base.ts').read()
tree=open(S+'T/plat/packages/layout/src/growth/legality.ts').read()
# ---- the base: TRACE.b where an end is moved with a crossing in the list
base=rep(base,"import { RAD_PER_CDEG, wrapAngle } from './heading.js';","import { RAD_PER_CDEG, wrapAngle } from './heading.js';\nimport { TRACE } from './dualTrace.js';")
base=rep(base,"      if (sq !== null && !blocked(ctx.index, c, sq.at, sq.i)) {\n        to = sq.at;","      if (sq !== null && !blocked(ctx.index, c, sq.at, sq.i)) {\n        if (crossings.length > 0) TRACE.b += 1;\n        to = sq.at;")
base=rep(base,"        ends = 'T';\n        via = 'nearMiss';","        if (crossings.length > 0) TRACE.b += 1;\n        ends = 'T';\n        via = 'nearMiss';")
base=rep(base,"      crossings.push({ way: f.way ?? '', at: lat(pt) });","      TRACE.xb += 1;\n      crossings.push({ way: f.way ?? '', at: lat(pt) });")
open(G+'legalityBase.ts','w').write(base)
# ---- the tree: TRACE.t in join behind a crossing; TRACE.q where a leg behind a crossing is asked at all
tree=rep(tree,"import { RAD_PER_CDEG, wrapAngle } from './heading.js';","import { RAD_PER_CDEG, wrapAngle } from './heading.js';\nimport { appendFileSync } from 'node:fs';\nimport { TRACE } from './dualTrace.js';\nimport { legal as legalBase } from './legalityBase.js';")
tree=rep(tree,"  const join = (g: Leg, foot: XY, i: number): void => {\n    ends = 'T';","  const join = (g: Leg, foot: XY, i: number): void => {\n    if (g.c !== c) TRACE.t += 1;\n    ends = 'T';")
tree=rep(tree,"      crossings.push({ way: f.way ?? '', at: lat(pt) });","      TRACE.xt += 1;\n      crossings.push({ way: f.way ?? '', at: lat(pt) });")
tree=rep(tree,"  const r = ctx.rules;\n  const L = c.stepCm;","  TRACE.bend = null;\n  const r = ctx.rules;\n  const L = c.stepCm;")
tree=rep(tree,"  return {\n    v: { verdict: 'accept', to: toL,","  TRACE.bend = bend;\n  TRACE.snapped = snapped !== null;\n  return {\n    v: { verdict: 'accept', to: toL,")
tree=rep(tree,"export function legal(proposal: StepCandidate, context: LegalityContext): Verdict {","function legalTree(proposal: StepCandidate, context: LegalityContext): Verdict {")
tree+='''
export function legal(proposal: StepCandidate, context: LegalityContext): Verdict {
  const log = process.env['PLAT_DUAL_LOG'];
  if (log === undefined && !TRACE.keep) return legalTree(proposal, context);
  TRACE.b = 0; TRACE.t = 0; TRACE.xb = 0; TRACE.xt = 0;
  const t = legalTree(proposal, context);
  const b = legalBase(proposal, context as never) as Verdict;
  TRACE.calls += 1;
  const st = JSON.stringify(t);
  const sb = JSON.stringify(b);
  if (TRACE.keep) TRACE.hist.push({ t: TRACE.t, b: TRACE.b, bend: TRACE.bend, tree: t, base: b });
  TRACE.last = { same: st === sb, base: b, tree: t, b: TRACE.b, t: TRACE.t, xb: TRACE.xb, xt: TRACE.xt };
  if (st !== sb) {
    TRACE.diffs += 1;
    if (log !== undefined) appendFileSync(log, JSON.stringify({ tag: process.env['PLAT_DUAL_TAG'] ?? '', call: TRACE.calls, movedB: TRACE.b, movedT: TRACE.t, xb: TRACE.xb, xt: TRACE.xt, c: proposal, base: b, tree: t }) + '\\n');
  }
  return t;
}
'''
open(G+'legality.ts','w').write(tree)
open(G+'dualTrace.ts','w').write("export const TRACE: { hist: unknown[]; bend: { x: number; y: number } | null; snapped: boolean; b: number; t: number; xb: number; xt: number; calls: number; diffs: number; keep: boolean; last: unknown } = { hist: [], bend: null, snapped: false, b: 0, t: 0, xb: 0, xt: 0, calls: 0, diffs: 0, keep: false, last: null };\n")
print('D written')
