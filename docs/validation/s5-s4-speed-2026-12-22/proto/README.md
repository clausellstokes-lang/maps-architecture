# The prototype — how to rebuild it and repeat each figure

The prototype is a patch on the tree `wip/seed-router` @ 00a132cf, applied in a scratch worktree; plat/ on the branch is untouched.

```
git worktree add --detach $S/wt 00a132cf ; git worktree add --detach $S/wf 00a132cf     # today's tree, the prototype's tree
(cd $S/wf && git apply …/proto/prototype.patch)
(cd $S/wt/plat && corepack pnpm install --frozen-lockfile) ; (cd $S/wf/plat && corepack pnpm install --frozen-lockfile)
node build.mjs $S/wt/plat drv.ts base.mjs ; node build.mjs $S/wf/plat drv.ts fast.mjs   # production bundles, step timers patched in
node build.mjs $S/wf/plat check.ts check-fast.mjs
```

| what | command |
|---|---|
| a town's times, roots and records | `node fast.mjs fusion:3 integrated:4 relief-60:2:test river:5:test` |
| the plain-geometry forms | `FA_PLAIN=lc` (setback lines and corridors), `FA_PLAIN=1` (the wall's repair too), before the command |
| the table of README section 2 and S6, S8 | `timeall.sh` (bundles base-late.mjs and fast-late.mjs are drv.ts too), then `python3 sumall.py` |
| part A's timings | `time.sh <bundle> <log> 3 towns…`, then `python3 sum.py <log>` |
| the whole pipeline's detail | `FULLFLAG=--full checks.sh lc c.jsonl towns…` |
| the repository's tests | `tests.sh <plat dir> <name> files…`, then `python3 tl.py <name>` |
| the overlay's share of S6 | `PROF_FROM=S6 node fast-late.mjs --last S6 integrated:4 --prof p.json ; node ana.mjs p.json` |
| the split of part A | `node base.mjs fusion:3 --prof p.json ; node ana.mjs p.json 20` |
| the counts of part A | `node base.mjs fusion:3 --count c.json ; python3 ct.py c.json` |
| the identity check | `cmp.sh fast.mjs towns…` against `ref.jsonl` (today's bundle over the same towns) |
| the checks and the pooled detail | `checks.sh 0 a.jsonl towns… ; checks.sh lc b.jsonl towns… ; python3 ckcmp.py a.jsonl b.jsonl` |
| the clear-ground probe | `FA_CLEARLOG=1 node fast.mjs fusion:3 \| grep CLEAR \| sort \| uniq -c` |
| the region cut against child EY's scan | `node regioneq.mjs` (EY's engine: docs/validation/s8-plan-first-2026-12-22/proto/region2.ts) |

`:test` is the 900 ha / 30 ha size; no suffix is CITY. The scripts carry this container's scratch path at their top.

**After the refuter** (sections 4a and 5, `corridor-repair.md`, `wall-question.md`). The variants are text replacements on the built bundle, kept as `variants.diff` (against check.ts bundled from the patched tree, its source map line left out):
one corridor a road (`FA_ONE=1`), the repaired outline nudged by 0 or 1 cm (`FA_REOFF=jit`), the steadier thinning (`FA_STEADY`, `FA_CLEAN`). The readers: `ladder.sh` (rows and dumps), `chordtab.py`, `setcmp.py`,
`farclass.py`, `offroad.py`, `wallcmp.py`, `steady.sh`; `roots.sh` is batch 4's proof and stands alone. `measured/timeall.txt` is the table; `measured/warm.txt` the warm runs (warm-0 and warm-1 are older, before the last build).
