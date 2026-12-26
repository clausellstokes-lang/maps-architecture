#!/usr/bin/env bash
# chunks.sh <out dir> <list file> <K> : the test files of the list (paths under plat/) in chunks of 12, K chunks at a time,
# each one process at one worker in the TREE, its log, JSON report and exit code beside it; a chunk with an .rc is not run again.
# The environment (PLAT_FUZZ_RUNS, PLAT_FUZZ_SEED) is the caller's.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
export O=$1; L=$2; K=$3
mkdir -p "$O"; cd /home/user/maps-architecture/plat || exit 2
[ -f "$O/chunks.tsv" ] || awk '{c=int((NR-1)/12); a[c]=a[c]" "$0; n=c} END{for(i=0;i<=n;i++) if(a[i]!="") printf "chunk-%03d\t%s\n", i, substr(a[i],2)}' "$L" > "$O/chunks.tsv"
run1() {
  [ -f "$O/$1.rc" ] && return 0
  local f; f=$(awk -F'\t' -v n="$1" '$1==n{print $2}' "$O/chunks.tsv")
  # shellcheck disable=SC2086
  corepack pnpm exec vitest run --passWithNoTests --maxWorkers=1 --reporter=default --reporter=json --outputFile="$O/$1.json" $f > "$O/$1.log" 2>&1
  echo $? > "$O/$1.rc"
}
export -f run1
cut -f1 "$O/chunks.tsv" | xargs -P "$K" -I{} bash -c 'run1 {}'
python3 - "$O" <<'PY'
import json,sys,os
o=sys.argv[1]; p=f=sk=0; reds=[]; bad=[]; files=set()
for l in open(o+'/chunks.tsv'):
    n=l.split('\t')[0]
    try: r=json.load(open(f'{o}/{n}.json'))
    except Exception: bad.append(n); continue
    p+=r['numPassedTests']; f+=r['numFailedTests']; sk+=r.get('numPendingTests',0)
    for t in r['testResults']:
        name=t['name'].split('/plat/')[-1]; files.add(name)
        fa=[a for a in t['assertionResults'] if a['status']=='failed']
        reds+=[name+' > '+a['fullName']+' :: '+' '.join((a.get('failureMessages') or [''])[0].split())[:260] for a in fa]
        if t['status']!='passed' and not fa: reds.append(name+' > (the file itself) '+str(t.get('message',''))[:200])
print(f"{os.path.basename(o)}: {len(files)} files, {p} passed, {f} failed, {sk} skipped, chunks without a report: {bad}, seed {os.environ.get('PLAT_FUZZ_SEED','unset')}, runs {os.environ.get('PLAT_FUZZ_RUNS','full')}")
for x in sorted(reds): print('  red: '+x)
PY
