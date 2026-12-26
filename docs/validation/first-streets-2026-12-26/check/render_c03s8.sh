#!/usr/bin/env bash
# Renders the brief of M0-c-03 S8 on this machine. Re-runnable.
set -eu
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
R=/home/user/maps-architecture; S=/home/user/maps-scratch/session-fix; mkdir -p $S /home/user/maps-scratch/waves
cp $R/workflows/lane-prompts/session-fix-cloud/specs.json $R/workflows/lane-prompts/session-fix-cloud/render.mjs $R/workflows/lane-prompts/session-fix-cloud/args.base.json $S/
python3 - <<'P'
import json
S='/home/user/maps-scratch/session-fix'; R='/home/user/maps-architecture'
a=json.load(open(S+'/args.base.json')); a['root']=R; a['scratch']='/home/user/maps-scratch/waves'
json.dump(a,open(S+'/args.pre.json','w'),ensure_ascii=False,indent=1)
P
python3 $R/tools/machine_args.py $S/args.pre.json --out $S/args.fitted.json
python3 - <<'P'
import json
S='/home/user/maps-scratch/session-fix'; R='/home/user/maps-architecture'
d=json.load(open(S+'/specs.json')); d['args']=S+'/args.fitted.json'; d['workflow']=R+'/workflows/23-build-m0-waves.js'
json.dump(d,open(S+'/specs.json','w'),ensure_ascii=False,indent=1)
P
node $S/render.mjs $S/specs.json $S/briefs | grep -E 'c-03|rror' || true
ls -l $S/briefs/prompts-c-03s8.json
grep -oE '(build|check)/M0-c-03-(fix|close)-s[0-9]+' $S/briefs/prompts-c-03s8.json | sort | uniq -c
