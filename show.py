import json
t=open('/tmp/claude-0/-home-user-maps-architecture/abcb8975-3e99-5bb6-acb4-6420792f0b4d/tasks/wyhgl5omf.output').read()
i=t.find('{"lane"')
d=None
try: d=json.loads(t)
except Exception: d=json.JSONDecoder().raw_decode(t[i:])[0]
d=d.get('result',d)
if isinstance(d,str): d=json.loads(d)
print({k:(v if not isinstance(v,(dict,list)) else type(v).__name__) for k,v in d.items()})
v=d['verdict']; print('VERDICT',v['verdict'],json.dumps(v['failing_lines'],indent=1)); print('NOTES',v['notes']); print('EVID'); [print('-',e[:450]) for e in v['evidence']]
L=d['last'] or d['built']
for n in ('built','last'):
    x=d[n]; print('==',n, x['files_changed'], 'undone',[e['n'] for e in x['edits'] if not e['done']]); print('DEV',x['deviations'])
    for q in x['tests']: print('  T',q['command'][:160],'=>',q['result'][:600])
for e in L['edits']: print(e['n'],e['what'][:230])
