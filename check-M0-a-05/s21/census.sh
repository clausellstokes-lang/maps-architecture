#!/usr/bin/env bash
# census.sh <K> : B-FUZZ's refusal census (bfuzz.test.ts whole, FULL strength 10^4, PLAT_FUZZ_COUNTS + PLAT_FUZZ_CASELOG) at three
# seeds of the checker's on three sides: base = mb (the round's base copy), tree = m0 (the tree's copy), off = mw (the tree with
# the write off and N-7's golden set back to the base's). One process a run at one worker, K at a time; a run with an .rc stays.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
export D=/home/user/maps-scratch/waves/check-M0-a-05/s21
run1() {
  local side=${1%%:*} seed=${1##*:} M
  case $side in base) M=$D/mb/plat;; tree) M=$D/m0/plat;; off) M=$D/mw/plat;; esac
  [ -f "$D/census/$side-$seed.rc" ] && return 0
  : > "$D/census/$side-$seed.counts"; : > "$D/census/$side-$seed.cases"
  ( cd "$M" && PLAT_FUZZ_SEED=$seed PLAT_FUZZ_COUNTS="$D/census/$side-$seed.counts" PLAT_FUZZ_CASELOG="$D/census/$side-$seed.cases" timeout 3000 corepack pnpm exec vitest run --project kernel --maxWorkers=1 packages/kernel/test/insert/step3-5/bfuzz.test.ts > "$D/census/$side-$seed.log" 2>&1 )
  echo $? > "$D/census/$side-$seed.rc"
}
export -f run1
printf '%s\n' base:5150117 tree:5150117 off:5150117 base:88120431 tree:88120431 off:88120431 base:20261225 tree:20261225 off:20261225 | xargs -P "${1:-3}" -I{} bash -c 'run1 {}'
python3 - <<'PY' > "$D/census/summary.txt"
import json,os
D=os.environ['D']+'/census/'
def counts(side,seed):
    out={}
    for l in open(f'{D}{side}-{seed}.counts'):
        r=json.loads(l); out[r['property']]=(r['runs'],r['invariant'],r['optional'],r['counted'],json.dumps(r.get('classes'),sort_keys=True),r.get('open'),r.get('certified'))
    return out
def cases(side,seed):
    return [l.rstrip('\n').split('\t') for l in open(f'{D}{side}-{seed}.cases')]
for seed in ('5150117','88120431','20261225'):
    rc={s:open(f'{D}{s}-{seed}.rc').read().strip() for s in ('base','tree','off')}
    c={s:counts(s,seed) for s in rc}; k={s:cases(s,seed) for s in rc}
    print(f'seed {seed}: exit codes {rc}')
    for prop in sorted(c['base']):
        print(f"  {prop}: base {c['base'][prop][:4]} tree {c['tree'].get(prop,())[:4]} off {c['off'].get(prop,())[:4]}  classes equal base/tree: {c['base'][prop]==c['tree'].get(prop)}")
    key=lambda r:(r[1],r[2],r[3],r[4],r[5],r[7] if len(r)>7 else '')
    n=len(k['base']); same_len=len(k['tree'])==n==len(k['off'])
    refused=lambda rows: sum(1 for r in rows if r[4]!='ok')
    diff_bt=[i for i in range(min(n,len(k['tree']))) if key(k['base'][i])!=key(k['tree'][i])]
    hash_bt=sum(1 for i in range(min(n,len(k['tree']))) if k['base'][i][6]!=k['tree'][i][6])
    diff_bo=[i for i in range(min(n,len(k['off']))) if k['base'][i]!=k['off'][i]]
    print(f"  insertions logged: base {n}, tree {len(k['tree'])}, off {len(k['off'])} (equal lengths: {same_len}); refused: base {refused(k['base'])}, tree {refused(k['tree'])}, off {refused(k['off'])}")
    print(f"  base vs tree: outcomes (code, class, detail) that differ: {len(diff_bt)} {[k['tree'][i][:6] for i in diff_bt[:5]]}; arena hashes that differ (the rows): {hash_bt}")
    print(f"  base vs the tree with the write off: lines that differ at all (hash included): {len(diff_bo)} {[k['off'][i][:6] for i in diff_bo[:5]]}")
PY
