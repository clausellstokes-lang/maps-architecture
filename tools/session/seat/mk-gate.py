"""mk-gate.py <gate name, main9> <full commit> <first number, 27> "<which landings>" [<since, f5194b3e>] : the three create_session inputs of one gate in three containers, written to $OUT (default /home/user/maps-scratch) as g<number>-create.json; SEAT=<your session id> names another parent; prints NEAR and SOURCES. Pattern: the inputs of gate main8 (g24-create.json)"""
import sys,os,json,subprocess,re
name,commit,first,what=sys.argv[1:5]; since=sys.argv[5] if len(sys.argv)>5 else 'f5194b3eb4b02bc2ce334e5222a1a1a26c267f8f'
R='/home/user/maps-architecture'; g=lambda *a:subprocess.run(['git','-C',R,*a],capture_output=True,text=True,check=True).stdout
assert re.fullmatch('[0-9a-f]{40}',commit)
files=[f for f in g('diff','--name-only',since,commit,'--','plat').split('\n') if f]
tree=set(g('ls-tree','-r','--name-only',commit,'--','plat').split('\n'))
src=sorted(f[5:] for f in files if f in tree and (re.match(r'plat/packages/[^/]+/(src|data)/',f) or re.match(r'plat/bench/src/',f)))
near=set()
for f in files:
    m=re.match(r'plat/((?:packages/[^/]+|bench)/test/(?:[^/]+/)*)[^/]+$',f)
    if m and any(t.startswith('plat/'+m.group(1)) and t.endswith('.test.ts') for t in tree): near.add(m.group(1).rstrip('/'))
for f in src:
    m=re.match(r'(packages/[^/]+|bench)/src/([^/]+)/',f)
    if m and any(t.startswith('plat/%s/test/%s/'%m.groups()) and t.endswith('.test.ts') for t in tree): near.add('%s/test/%s'%m.groups())
near=sorted(n for n in near if not any(n!=o and n.startswith(o+'/') for o in near))
H=os.path.dirname(os.path.abspath(__file__)); O=os.environ.get('OUT','/home/user/maps-scratch'); os.makedirs(O,exist_ok=True)
base=json.load(open(H+'/gate-create.json'))
if os.environ.get('SEAT'): base['prompt']=re.sub(r'PARENT = .*','PARENT = '+os.environ['SEAT'],base['prompt'])
print('NEAR',len(near),','.join(near)); print('SOURCES',len(src),' '.join(src))
for i in (1,2,3):
    c=dict(base); no=int(first)+i-1; part='%s-p%dof3'%(name,i)
    c['title']='Maps gate child G%d: %s @ %s (%s)'%(no,part,commit[:8],what); c['tags']=['maps-m0-gate','wave-2026-12-26']
    p=base['prompt']; p=re.sub(r'gate child G\d+','gate child G%d'%no,p); p=re.sub(r'NAME = .*','NAME = '+part,p); p=re.sub(r'COMMIT = .*','COMMIT = '+commit,p)
    p=re.sub(r'NEAR = .*',lambda m:'NEAR = '+','.join(near),p); p=re.sub(r'SOURCES = .*',lambda m:'SOURCES = '+' '.join(src),p); c['prompt']=p
    json.dump(c,open(O+'/g%d-create.json'%no,'w'),ensure_ascii=False,indent=1)
