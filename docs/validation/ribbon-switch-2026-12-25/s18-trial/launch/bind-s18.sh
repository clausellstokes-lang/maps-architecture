#!/usr/bin/env bash
# bind-s18.sh : folds the reader's edits (reading-s18/edits.json), appends the entry to specs.json, renders the briefs and echoes the two lane keys.
# bind-s18.sh render : the briefs alone (after a change of addendum-s18.txt; the seats read the file when they start).
set -eu
export R=/home/user/maps-architecture S=/home/user/maps-scratch/session-fix
D=$R/docs/validation/ribbon-switch-2026-12-25; export X=$D/s18-trial/launch/addendum-s18.txt; mkdir -p $S/briefs /home/user/maps-scratch/waves
if [ "${1:-}" != render ]; then
  python3 $R/tools/session/seat/foldedits.py $D/round-c04-s18.json $D/reading-s18/edits.json --write | tee $S/fold.out; grep -q '^written' $S/fold.out
  python3 $R/tools/session/compose_entry.py $D/round-c04-s18.json --append
fi
cp $R/workflows/lane-prompts/session-fix-cloud/{specs.json,render.mjs,args.base.json} $S/
python3 - <<'P'
import json,os
R,S=os.environ['R'],os.environ['S']; a=json.load(open(S+'/args.base.json')); a['root']=R; a['scratch']='/home/user/maps-scratch/waves'
json.dump(a,open(S+'/args.pre.json','w'))
P
python3 $R/tools/machine_args.py $S/args.pre.json --out $S/args.fitted.json
python3 - <<'P'
import json,os
R,S=os.environ['R'],os.environ['S']; d=json.load(open(S+'/specs.json')); d['args']=S+'/args.fitted.json'; d['workflow']=R+'/workflows/23-build-m0-waves.js'
x=open(os.environ['X']).read().strip(); n=0
for r in d['rounds']:
    if (r['id'],r['round'])==('M0-c-04','S18'): r['buildExtra']=x; r['checkExtra']=x; n+=1
assert n==1, n
json.dump(d,open(S+'/specs.json','w'),ensure_ascii=False)
P
node $S/render.mjs $S/specs.json $S/briefs | grep c-04s18
grep -oE '(build/M0-c-04-fix|check/M0-c-04-close)-s18' $S/briefs/prompts-c-04s18.json | sort | uniq -c
