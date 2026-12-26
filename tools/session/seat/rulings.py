"""rulings.py <transcript.jsonl> <out.md> <from ISO time>: the managing session's messages to children since a time, appended word for word to the wave's rulings file"""
import json,sys,re
T,OUT,FROM=sys.argv[1:4]
live=json.load(open('/home/user/maps-architecture/workflows/lane-prompts/session-seats/children/live.json',encoding='utf-8'))
rows=live if isinstance(live,list) else live.get('children',live)
name={}
def walk(o):
    if isinstance(o,dict):
        s=o.get('session') or o.get('id') or ''
        if isinstance(s,str) and s.startswith('session_'): name[s]=(o.get('letter') or o.get('child') or '?', o.get('round') or o.get('plain') or '')
        for v in o.values(): walk(v)
    elif isinstance(o,list):
        for v in o: walk(v)
walk(live)
have=open(OUT,encoding='utf-8').read(); add=[]; seen=set()
for l in open(T,encoding='utf-8'):
    if 'claude-code-remote__send_message' not in l or '"tool_use"' not in l: continue
    d=json.loads(l); t=d.get('timestamp','')
    if t<FROM: continue
    for c in (d.get('message') or {}).get('content') or []:
        if isinstance(c,dict) and c.get('type')=='tool_use' and c['name'].endswith('send_message'):
            i=c['input']; m=i.get('message',''); s=i.get('session_id','')
            if c['id'] in seen or not m: continue
            seen.add(c['id'])
            if m[:120] in have: continue
            n=name.get(s,('?',''))
            add.append((t,n,m))
add.sort()
txt=''.join(f"\n## {n[1] or 'child'} (child {n[0]}), {t[11:16]}Z\n\n{m.strip()}\n" for t,n,m in add)
print(len(add),'messages',len(txt)); [print(t[11:16],n[0],m[:90].replace('\n',' ')) for t,n,m in add]
if 'write' in sys.argv: open(OUT,'w',encoding='utf-8').write(have.rstrip('\n')+'\n'+txt)
