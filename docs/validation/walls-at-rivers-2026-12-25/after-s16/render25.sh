python3 - <<P
import json
S='/tmp/claude-0/s/501973102273/scratchpad/session-fix';R='/home/user/maps-architecture'
s=json.load(open(R+'/workflows/lane-prompts/session-fix-cloud/specs.json'));s['args']=S+'/args.fitted.json';s['workflow']=R+'/workflows/23-build-m0-waves.js';s['rounds']=[x for x in s['rounds'] if x['id']=='M0-c-04' and x['from']==25];json.dump(s,open(S+'/specs25.json','w'))
P
node /tmp/claude-0/s/501973102273/scratchpad/session-fix/render.mjs /tmp/claude-0/s/501973102273/scratchpad/session-fix/specs25.json /tmp/claude-0/s/501973102273/scratchpad/session-fix/briefs; grep -oE '(build|check)/M0-c-04-(fix|close)-s[0-9]+' /tmp/claude-0/s/501973102273/scratchpad/session-fix/briefs/prompts-c-04s25.json | sort | uniq -c
