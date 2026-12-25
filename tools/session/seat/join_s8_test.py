"""join_s8_test.py <worktree>: GD's growth/s5ab/second-try.test.ts hands its cost surface to `traceStage`, whose option went with
session/wall-seams-1; the file's own mock of the trace hands it on instead, for stage 2's trace alone."""
import sys
p=sys.argv[1].rstrip('/')+'/plat/packages/layout/test/growth/s5ab/second-try.test.ts'; t=open(p,encoding='utf-8').read()
def one(a,b):
    global t; assert t.count(a)==1,(t.count(a),a[:80]); t=t.replace(a,b)
one("/** What the mocked strategy opens before its own trace, through the kernel it is handed: a batch of its own, or nothing. */\nconst extra: { calls: number; open: ((k: Kernel) => void) | null } = { calls: 0, open: null };",
"/**\n * What the mocked strategy opens before its own trace, through the kernel it is handed (a batch of its own, or nothing), and the\n * cost surface it hands on for stage 2's trace: `traceStage` takes none of its own.\n */\nconst extra: { calls: number; open: ((k: Kernel) => void) | null; field: CostField | null } = { calls: 0, open: null, field: null };")
one("    const r = real.baseEnceinte.trace(...a);\n","    const r = real.baseEnceinte.trace(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], extra.field === null ? a[8] : { ...a[8], costField: extra.field } as (typeof a)[8]);\n")
one("  extra.calls = 0;\n  const r = traceStage(","  extra.calls = 0;\n  extra.field = inward;\n  const r = traceStage(")
one("{ firstOrdinal: 100, costField: inward });\n","{ firstOrdinal: 100 });\n  extra.field = null;\n")
open(p,'w',encoding='utf-8').write(t); print('second-try mended')
