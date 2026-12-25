"""Replace an entry of specs.json by a freshly composed one: respec.py <round.json> <id> <from> [--write]"""
import json,sys,subprocess
R='/home/user/maps-architecture/'; S=R+'workflows/lane-prompts/session-fix-cloud/specs.json'
rf,ID,FR=sys.argv[1],sys.argv[2],int(sys.argv[3]); out='/home/user/maps-scratch/respec-out.json'
print(subprocess.run(['python3',R+'tools/session/compose_entry.py',rf,'--out',out],capture_output=True,text=True,cwd=R).stdout[-400:])
e=json.load(open(out,encoding='utf-8')); e=e[0] if isinstance(e,list) else e
raw=open(S,encoding='utf-8').read(); d=json.loads(raw)
ix=[i for i,x in enumerate(d['rounds']) if x['id']==ID and x.get('from')==FR]; assert len(ix)==1,ix
o=d['rounds'][ix[0]]; print('old',{k:(len(v) if isinstance(v,(str,list)) else v) for k,v in o.items()}); print('new',{k:(len(v) if isinstance(v,(str,list)) else v) for k,v in e.items()})
import difflib
for k in ('session',):
    a,b=o[k],e[k]
    for t,i1,i2,j1,j2 in difflib.SequenceMatcher(None,a.split(' '),b.split(' '),autojunk=False).get_opcodes():
        if t!='equal': print(t,'|',' '.join(a.split(' ')[i1:i2])[:260],'|→|',' '.join(b.split(' ')[j1:j2])[:260])
if '--write' in sys.argv:
    d['rounds'][ix[0]]=e
    ind=1 if raw.startswith('{\n "') else 2
    t=json.dumps(d,ensure_ascii=False,indent=ind)+('\n' if raw.endswith('\n') else '')
    open(S,'w',encoding='utf-8').write(t); print('written; indent',ind)
