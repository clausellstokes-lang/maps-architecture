#!/usr/bin/env bash
# near.sh <plat dir> <out dir> <processes> <test path> …
# The near tests of a round or a batch, at the strength the environment names (none named = FULL), split into jobs that do not
# depend on each other: one job a CASE of the two files that derive whole cities (enceinte/s3seeds and s5seeds: hours in one
# process), every other file in chunks of six. Longest first, <processes> at a time, one worker each. Every job leaves its log,
# its JSON report and its exit code in <out dir>, so a second call after a restart does only what is missing.
# One fuzz seed for the whole run, written to <out dir>/seed (PLAT_FUZZ_SEED if it is set). Exit 0 only if every file ran and no test is red.
set -u
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
P=$(cd "$1" && pwd) || exit 2; mkdir -p "$2"; O=$(cd "$2" && pwd); N=$3; shift 3
cd "$P" || exit 2
[ -f "$O/seed" ] || echo "${PLAT_FUZZ_SEED:-$(( (RANDOM << 15) ^ RANDOM ))}" > "$O/seed"
export PLAT_FUZZ_SEED; PLAT_FUZZ_SEED=$(cat "$O/seed"); export O P
find "$@" -name '*.test.ts' | sort -u > "$O/files"
[ -s "$O/files" ] || { echo "no test file under: $*"; exit 2; }
if [ ! -f "$O/jobs.tsv" ]; then
  : > "$O/jobs.tsv.new"
  job() { printf '%s\t%s\t%s\n' "$1" "$2" "$3" >> "$O/jobs.tsv.new"; }
  f=packages/layout/test/enceinte/s3seeds.test.ts
  if grep -qx "$f" "$O/files"; then
    for t in 'F-WALL — relief-3000 default' 'F-WALL — relief-3000 coarse' 'F-WALL — relief-60 default' 'F-WALL — relief-60 coarse' 'E_DEGENERATE — relief-3000 default' 'E_DEGENERATE — relief-3000 coarse'; do
      job "s3-$(echo "$t" | tr -cs 'A-Za-z0-9' '-')" "$f" "$t"
    done
  fi
  f=packages/layout/test/enceinte/s5seeds.test.ts
  if grep -qx "$f" "$O/files"; then job s5-commits "$f" 'the S5 sources that commit'; job s5-later-rungs "$f" 'later rungs'; fi
  grep -v 'enceinte/s[35]seeds.test.ts' "$O/files" | awk '{c=int((NR-1)/6); a[c]=a[c]" "$0; n=c} END{for(i=0;i<=n;i++) if(a[i]!="") printf "chunk-%03d\t%s\t\n", i, substr(a[i],2)}' >> "$O/jobs.tsv.new"
  mv "$O/jobs.tsv.new" "$O/jobs.tsv"
fi
run1() {
  [ -f "$O/$1.rc" ] && return 0
  local f t; f=$(awk -F'\t' -v n="$1" '$1==n{print $2}' "$O/jobs.tsv"); t=$(awk -F'\t' -v n="$1" '$1==n{print $3}' "$O/jobs.tsv")
  # shellcheck disable=SC2086
  if [ -n "$t" ]; then corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="$O/$1.json" $f -t "$t" > "$O/$1.log" 2>&1
  else corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="$O/$1.json" $f > "$O/$1.log" 2>&1; fi
  echo $? > "$O/$1.rc"
}
export -f run1
cut -f1 "$O/jobs.tsv" | xargs -P "$N" -I{} bash -c 'run1 {}'
python3 - "$O" <<'PY'
import json,sys,os
o=sys.argv[1]; files=set(open(o+'/files').read().split()); seen=set(); p=f=0; reds=[]; bad=[]; ran=set(); every=set()
for l in open(o+'/jobs.tsv'):
    n=l.split('\t')[0]
    try: r=json.load(open(f'{o}/{n}.json'))
    except Exception: bad.append(n); continue
    p+=r['numPassedTests']; f+=r['numFailedTests']
    for t in r['testResults']:
        name=os.path.relpath(t['name'],os.environ['P'])  # a mirror need not be called plat
        if name.startswith('..'): name=t['name'].split('/plat/')[-1]
        seen.add(name)
        fa=[a for a in t['assertionResults'] if a['status']=='failed']
        for a in t['assertionResults']:
            every.add((name,a['fullName']))
            if a['status'] in ('passed','failed'): ran.add((name,a['fullName']))
        reds+=[name+' > '+a['fullName'] for a in fa]
        if t['status']!='passed' and not fa: reds.append(name+' > (the file itself) '+str(t.get('message',''))[:200])
miss=sorted(files-seen); cases=sorted(every-ran); ok=not reds and not bad and not miss
print(f"near rc={0 if ok else 1}: {len(seen&files)} of {len(files)} files, {p} tests passed, {f} failed, seed {open(o+'/seed').read().strip()}, strength {os.environ.get('PLAT_FUZZ_RUNS','full')}")
for x in reds: print('  red: '+x)
for x in bad: print('  job without a report: '+x)
for x in miss: print('  file not run: '+x)
for n,c in cases: print(f'  case skipped in every job (a skip of its own, or a new case this script does not know): {n} > {c}')
sys.exit(0 if ok else 1)
PY
