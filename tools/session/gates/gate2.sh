#!/bin/bash
# usage: gate2.sh <name> <commit> <workers> <near paths, comma list> <sources...>
# The landing gate, RESUMABLE (J796): a restart of the container kills every process and keeps every file, so each step
# records itself in $G.sum and is skipped when re-run; the long RELATED@1000 step runs in CHUNKS of its own file list,
# each chunk with its exit code beside it, so a restart costs one chunk. Steps: install, lint, build, the whole
# landed:verify, NEAR at full strength, RELATED@1000 over the landing's sources on the merged tree (one fuzz seed for the
# whole run, recorded), then the tree's DISK-READING tests RELATED did not run, at 1 000 runs (J812: a test that reads sources
# from disk is invisible to RELATED), then the strength-gated test files RELATED reached, at FULL strength (J793), by cell (J798).
# ONE GATE IN n CONTAINERS (J845): a NAME that ends in -p<i>of<n> (for example hydro-p2of3) runs part i of n: every n-th file of
# RELATED's list and of the disk-reading list and every n-th full-strength cell; install and build in every part, lint, the content
# scan, landed:verify and NEAR in part 1 only. Each part has a seed of its own, recorded; THE GATE IS GREEN ONLY WHEN ALL n PARTS ARE.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
HERE=$(cd "$(dirname "$0")" && pwd)
N=$1; C=$2; W=$3; NEAR=$(echo $4 | tr ',' ' '); shift 4
# the sources: any mix of separate arguments, one quoted list, commas or spaces (a caller that quotes the list must not empty RELATED)
SRCS=$(echo "$*" | tr ',' ' ')
G=/home/user/maps-scratch/gates-$N
[ -f $G.done ] && { cat $G.sum; exit 0; }
touch $G.sum
echo $$ > $G.pid   # a waiter reads it (tools/session/gates/gate-child.md)
cd /home/user/maps-architecture && git worktree prune
if [ ! -d $G/plat ]; then git worktree add -q --detach $G $C || { echo "worktree failed" >> $G.sum; exit 1; }; fi
[ "$(git -C $G rev-parse --short HEAD)" = "$(git rev-parse --short $C)" ] || { echo "worktree is not at $C" >> $G.sum; exit 1; }
cd $G/plat
has() { grep -q "^$1" $G.sum; }
# the result outlives this container and a pause of the account (J878): the summary and the logs of whatever was red go as ONE orphan commit to
# the branch wip/gate-<name>, after NEAR, after RELATED and at the end; a failed push never stops the gate
keep() {
  local R=/home/user/maps-architecture t c f n d
  t=$({ printf '%s\t%s\n' "$G.sum" summary.txt
        [ -f $G.near.log ] && grep -q '^near (.*) rc=[1-9]' $G.sum && printf '%s\t%s\n' "$G.near.log" near.log
        for f in $G.rel/*.rc $G.full/*.rc; do [ -f "$f" ] && [ "$(cat "$f")" != 0 ] && n=${f%.rc} && [ -f "$n.log" ] && printf '%s\t%s\n' "$n.log" "$(basename "$(dirname "$f")" | sed 's/.*\.//')-$(basename "$n").log"; done
      } | while IFS=$'\t' read -r f n; do printf '100644 blob %s\t%s\n' "$(git -C $R hash-object -w "$f")" "$n"; done | git -C $R mktree) || return 0
  c=$(git -C $R commit-tree "$t" -m "gate $N @ $(git -C $R rev-parse --short $C): $1") || return 0
  for d in 0 2 4 8 16; do sleep $d; git -C $R push -q --force origin "$c:refs/heads/wip/gate-$N" 2>> $G.log && return 0; done
  echo "push of the summary failed at $(date -u +%H:%MZ)" >> $G.log; return 0
}
PI=1; PN=1; [[ "$N" =~ -p([0-9]+)of([0-9]+)$ ]] && { PI=${BASH_REMATCH[1]}; PN=${BASH_REMATCH[2]}; }
[ "$PI" -ge 1 ] && [ "$PI" -le "$PN" ] || { echo "no part $PI of $PN" >> $G.sum; exit 1; }
part() { awk -v i="$PI" -v n="$PN" '(NR - 1) % n == i - 1'; }   # every n-th line, from the i-th
if [ "$PN" -gt 1 ]; then
  has 'part ' || echo "part $PI of $PN: every ${PN}th file of the lists below, from the ${PI}th" >> $G.sum
  if [ "$PI" -gt 1 ]; then
    for step in 'lint rc=' 'content-scan rc=' 'verify rc=' 'near ('; do has "$step" || echo "$step part 1 runs it" >> $G.sum; done
  fi
fi
for f in $NEAR $SRCS; do [ -e "$f" ] || { echo "path not found in the tree: $f" >> $G.sum; exit 1; }; done
has 'install rc=' || { corepack pnpm install --frozen-lockfile --offline > $G.log 2>&1 || PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile >> $G.log 2>&1; echo "install rc=$?" >> $G.sum; }
has 'lint rc=' || { corepack pnpm lint >> $G.log 2>&1; echo "lint rc=$? $(grep -c 'probe-red ok' $G.log) probe-red-ok" >> $G.sum; }
has 'content-scan rc=' || { corepack pnpm scan > $G.content.log 2>&1; echo "content-scan rc=$? $(grep -m1 ' hits (' $G.content.log)" >> $G.sum; }   # J844: 0 unreviewed hits
has 'build rc=' || { corepack pnpm build >> $G.log 2>&1; echo "build rc=$?" >> $G.sum; }
has 'verify rc=' || { corepack pnpm landed:verify -- flow-7 > $G.verify.log 2>&1; echo "verify rc=$? $(tail -1 $G.verify.log)" >> $G.sum; }
has 'near (' || { corepack pnpm exec vitest run --maxWorkers=$W $NEAR > $G.near.log 2>&1
  RC=$?; echo "near (full strength, workers=$W, the run's seed $(grep -m1 -o "this run's seed is [-0-9]*" $G.near.log | grep -o '[-0-9]*$'): $NEAR) rc=$RC $(grep -E 'Test Files|Tests |Duration' $G.near.log | tr -s ' ' | tr '\n' ';')" >> $G.sum
  grep -E '^ FAIL ' $G.near.log | sort -u | cut -c1-220 | sed 's/^/  near red: /' >> $G.sum; keep 'after NEAR'; }
if ! has 'related@1000 ('; then
  # the seed of the whole RELATED run (one per gate, kept across restarts)
  [ -f $G.seed ] || echo $(( ( $(date +%s) % 2000000000 ) + 1 )) > $G.seed
  export PLAT_FUZZ_SEED=$(cat $G.seed)
  mkdir -p $G.rel
  if [ ! -s $G.related.list ]; then
    # the file list: RELATED's own selection, every test filtered out (the files are collected, nothing runs)
    PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest related --run --maxWorkers=$W --reporter=json --outputFile=$G.related.list.json -t '^__no_such_test__$' $SRCS > $G.related.list.log 2>&1
    python3 - $G.related.list.json $G/plat > $G.related.list <<'PY'
import json,sys
d=json.load(open(sys.argv[1])); root=sys.argv[2].rstrip('/')+'/'
for n in sorted({t['name'] for t in d['testResults']}): print(n[len(root):] if n.startswith(root) else n)   # a file once, though two projects run it
PY
  fi
  [ -s $G.related.list ] || { echo "related: empty file list" >> $G.sum; exit 1; }
  part < $G.related.list > $G.related.part
  TOTAL=$(wc -l < $G.related.part)
  [ "$TOTAL" -eq 0 ] || split -l 12 -d -a 3 $G.related.part $G.rel/chunk.
  for ch in $G.rel/chunk.???; do
    [ -e "$ch" ] || continue
    i=${ch##*.}
    [ -f $G.rel/$i.rc ] && continue
    PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --passWithNoTests --maxWorkers=$W --reporter=default --reporter=json --outputFile=$G.rel/$i.json $(tr '\n' ' ' < $ch) > $G.rel/$i.log 2>&1
    echo $? > $G.rel/$i.rc
  done
  python3 - $G.rel $TOTAL "$W" "$PLAT_FUZZ_SEED" "$SRCS" >> $G.sum <<'PY'
import json,glob,sys,os
d,total,w,seed,src=sys.argv[1:6]
files=fp=ff=tests=tp=tf=0; reds=[]; bad=[]; names=set()   # a file is counted once by NAME (it may run in two projects)
for j in sorted(glob.glob(d+'/???.json')):
    r=json.load(open(j))
    for t in r['testResults']:
        files+=1; names.add(t['name'])
        if t['status']=='passed': fp+=1
        else:
            ff+=1
            for a in t['assertionResults']:
                if a['status']=='failed': reds.append(t['name'].split('/plat/')[-1]+' > '+a['fullName'][:160])
            if not any(a['status']=='failed' for a in t['assertionResults']): reds.append(t['name'].split('/plat/')[-1]+' > (suite error) '+str(t.get('message',''))[:160])
    tests+=r['numTotalTests']; tp+=r['numPassedTests']; tf+=r['numFailedTests']
for c in sorted(glob.glob(d+'/chunk.???')):
    i=c.rsplit('.',1)[1]
    if not os.path.exists(d+'/'+i+'.json'): bad.append(i)
rc=0 if (ff==0 and not bad and len(names)==int(total)) else 1
print(f"related@1000 (workers={w}, in chunks of 12 files, seed {seed}: {src}) rc={rc} Test Files {ff} failed | {fp} passed ({files} results for {len(names)} of {total} listed files); Tests {tf} failed | {tp} passed ({tests});"+(f" chunks without a report: {bad};" if bad else ''))
for x in reds[:20]: print('  related red: '+x)
PY
fi
if ! has 'scans@1000 ('; then
  # THE DISK-READING TESTS (J812): `vitest related` selects a test by what it IMPORTS — a test that READS sources from disk
  # (a type-checked scan, a census of a package's sources, a text check of a source file) is invisible to it, and a landing broke one unseen
  # (site's one-door scan, the eighty-fourth). Every such test of the tree (scan-list.py) that RELATED did not already run, at 1 000
  # runs under the gate's seed, in chunks of twelve with one exit code each.
  [ -f $G.seed ] || echo $(( ( $(date +%s) % 2000000000 ) + 1 )) > $G.seed
  export PLAT_FUZZ_SEED=$(cat $G.seed)
  mkdir -p $G.scan
  if [ ! -f $G.scan.list ]; then
    python3 $HERE/scan-list.py > $G.scan.all   # the tests that read SOURCES from disk (not those that read only fixtures)
    if [ -s $G.related.list ]; then grep -vxFf $G.related.list $G.scan.all > $G.scan.list; else cp $G.scan.all $G.scan.list; fi
  fi
  part < $G.scan.list > $G.scan.part
  STOTAL=$(wc -l < $G.scan.part)
  if [ "$STOTAL" -eq 0 ]; then
    echo "scans@1000 (the source-reading tests RELATED did not run: none left for this part — $(wc -l < $G.scan.list) of $(wc -l < $G.scan.all) were not on the RELATED path) rc=0" >> $G.sum
  else
    [ -f $G.scan/chunk.000 ] || split -l 12 -d -a 3 $G.scan.part $G.scan/chunk.
    for ch in $G.scan/chunk.???; do
      i=${ch##*.}
      [ -f $G.scan/$i.rc ] && continue
      PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --passWithNoTests --maxWorkers=$W --reporter=default --reporter=json --outputFile=$G.scan/$i.json $(tr '\n' ' ' < $ch) > $G.scan/$i.log 2>&1
      echo $? > $G.scan/$i.rc
    done
    python3 - $G.scan $STOTAL "$W" "$PLAT_FUZZ_SEED" "$(wc -l < $G.scan.all)" >> $G.sum <<'PY'
import json,glob,sys,os
d,total,w,seed,alln=sys.argv[1:6]
fp=ff=tests=tp=tf=0; reds=[]; bad=[]; names=set()
for j in sorted(glob.glob(d+'/???.json')):
    r=json.load(open(j))
    for t in r['testResults']:
        names.add(t['name'])
        if t['status']=='passed': fp+=1
        else:
            ff+=1
            fa=[a for a in t['assertionResults'] if a['status']=='failed']
            for a in fa: reds.append(t['name'].split('/plat/')[-1]+' > '+a['fullName'][:160])
            if not fa: reds.append(t['name'].split('/plat/')[-1]+' > (suite error) '+str(t.get('message',''))[:160])
    tests+=r['numTotalTests']; tp+=r['numPassedTests']; tf+=r['numFailedTests']
for c in sorted(glob.glob(d+'/chunk.???')):
    i=c.rsplit('.',1)[1]
    if not os.path.exists(d+'/'+i+'.json'): bad.append(i)
rc=0 if (ff==0 and not bad and len(names)==int(total)) else 1
print(f"scans@1000 (the source-reading tests RELATED did not run: {total} of the tree's {alln}; workers={w}, chunks of 12, seed {seed}) rc={rc} Test Files {ff} failed | {fp} passed ({len(names)} of {total} listed); Tests {tf} failed | {tp} passed ({tests});"+(f" chunks without a report: {bad};" if bad else ''))
for x in reds[:20]: print('  scans red: '+x)
PY
  fi
fi
has 'full-only' || keep 'after RELATED'
if ! has 'full-only'; then
  # The strength-gated files RELATED reached, at FULL strength (J793) — BY CELL, three at a time, each cell with its own
  # exit code and report (J798): enceinte/s3seeds alone is 122 city derivations in one file, longer than a container lives.
  LIST=$G.related.list
  mkdir -p $G.full; : > $G.full/jobs.tsv
  job() { printf '%s\t%s\t%s\n' "$1" "$2" "$3" >> $G.full/jobs.tsv; }
  if grep -q 'enceinte/s3seeds.test.ts' $LIST 2>/dev/null; then
    f=packages/layout/test/enceinte/s3seeds.test.ts
    job s3-fwall-60-default $f 'F-WALL — relief-60 default'; job s3-fwall-60-coarse $f 'F-WALL — relief-60 coarse'
    job s3-fwall-3000-default $f 'F-WALL — relief-3000 default'; job s3-fwall-3000-coarse $f 'F-WALL — relief-3000 coarse'
    job s3-degenerate-3000-default $f 'E_DEGENERATE — relief-3000 default'; job s3-degenerate-3000-coarse $f 'E_DEGENERATE — relief-3000 coarse'
  fi
  if grep -q 'enceinte/s5seeds.test.ts' $LIST 2>/dev/null; then
    f=packages/layout/test/enceinte/s5seeds.test.ts
    job s5-commits $f 'the S5 sources that commit'; job s5-later-rungs $f 'later rungs'
  fi
  grep -q 'arr-bands/representation.test.ts' $LIST 2>/dev/null && job representation packages/testkit/test/kernel/arr-bands/representation.test.ts ''
  part < $G.full/jobs.tsv > $G.full/part.tsv; mv $G.full/part.tsv $G.full/jobs.tsv
  if [ ! -s $G.full/jobs.tsv ]; then
    echo "full-only: none of the strength-gated files on the RELATED path falls to this part (part $PI of $PN)" >> $G.sum
  else
    run1() {
      n=$1
      f=$(awk -F'\t' -v n="$n" '$1==n{print $2}' $G.full/jobs.tsv)
      t=$(awk -F'\t' -v n="$n" '$1==n{print $3}' $G.full/jobs.tsv)
      [ -f $G.full/$n.rc ] && return 0
      cd $G/plat || return 1
      if [ -n "$t" ]; then
        corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$G.full/$n.json $f -t "$t" > $G.full/$n.log 2>&1
      else
        corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$G.full/$n.json $f > $G.full/$n.log 2>&1
      fi
      echo $? > $G.full/$n.rc
    }
    export -f run1; export G
    cut -f1 $G.full/jobs.tsv | xargs -P 3 -I{} bash -c 'run1 {}'
    python3 $HERE/gate2-fullsum.py $G.full >> $G.sum
  fi
fi
keep 'whole'
touch $G.done
cat $G.sum
