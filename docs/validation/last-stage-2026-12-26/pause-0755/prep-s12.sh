#!/bin/bash
# renders the brief of M0-c-03 S12 on this machine (recipe step 4, delta 3)
set -eu
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
R=/home/user/maps-architecture; S=/home/user/maps-scratch/session-fix; W=/home/user/maps-scratch/waves; F=$R/docs/validation/last-stage-2026-12-26
mkdir -p $S; X=$R/workflows/lane-prompts/session-fix-cloud
python3 $F/make-s12.py
python3 - <<'P'
import json
R='/home/user/maps-architecture'; S='/home/user/maps-scratch/session-fix'; F=R+'/docs/validation/last-stage-2026-12-26'; p=R+'/workflows/lane-prompts/session-fix-cloud/specs.json'
raw=open(p,encoding='utf-8').read(); d=json.loads(raw); e=json.load(open(F+'/spec-M0-c-03-S12.json'))
assert '[..]' not in json.dumps(e) and 'being counted' not in json.dumps(e),'figures missing'
d['rounds']=[r for r in d['rounds'] if (r['id'],r['from'])!=('M0-c-03',12)]+[e]
ind=1 if raw.startswith('{\n "') else 2
open(p,'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,indent=ind)+('\n' if raw.endswith('\n') else ''))
a=json.load(open(R+'/workflows/lane-prompts/session-fix-cloud/args.base.json')); a['root']=R; a['scratch']='/home/user/maps-scratch/waves'; json.dump(a,open(S+'/args.pre.json','w'))
json.dump({'args':S+'/args.fitted.json','workflow':R+'/workflows/23-build-m0-waves.js','rounds':[e]},open(S+'/specs.json','w'),ensure_ascii=False)
P
python3 $R/tools/machine_args.py $S/args.pre.json --out $S/args.fitted.json | tail -3
node $X/render.mjs $S/specs.json $S/briefs
grep -oE "(build|check)/M0-c-03-(fix|close)-s12" $S/briefs/prompts-c-03s12.json | sort | uniq -c
git -C $R diff --stat | tail -3
