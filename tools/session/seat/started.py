#!/usr/bin/env python3
"""started.py <letter> <new session id> [<live.json>] : enters a child of the table that has been started again (again.py, then create_session).

It sets `session`, `branch` (<old>-b) and `created` (now, UTC) in the child's entry of live.json, takes `paused` out, so that the watch reads the child from now on, and runs both table scripts.
Then commit and push, or the watch seat does not see it."""
import json,subprocess,sys,time
R='/home/user/maps-architecture'; L,S=sys.argv[1].upper(),sys.argv[2]; assert S.startswith('session_')
p=sys.argv[3] if len(sys.argv)>3 else R+'/workflows/lane-prompts/session-seats/children/live.json'
d=json.load(open(p,encoding='utf-8')); e=[c for c in d['children'] if c['letter']==L][-1]
assert 'state' not in e,(L,e.get('state')); assert not e.get('nosession'),(L,e['nosession']); assert e.get('paused'),L+' is not paused: entered already, or never stopped'
e['session']=S; e['branch']=e['branch'] if e['branch'].endswith('-b') else e['branch']+'-b'; e['created']=time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()); e['before']=e.pop('paused')
open(p,'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,indent=1)); print(L,e['branch'],e['created'],'| still paused:',', '.join(c['letter'] for c in d['children'] if c.get('paused')))
if len(sys.argv)<4:
    for s in ('takeover_table.py','handoff_tables.py'): subprocess.run([sys.executable,f'{R}/tools/session/{s}'],check=True,stdout=subprocess.DEVNULL)
