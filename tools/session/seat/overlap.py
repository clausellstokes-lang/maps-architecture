import subprocess,json,sys
R='/home/user/maps-architecture'
def g(*a): return subprocess.run(['git','-C',R,*a],capture_output=True,text=True).stdout
L=json.load(open(R+'/workflows/lane-prompts/session-seats/children/live.json',encoding='utf-8'))
want=set(sys.argv[1:])
for c in L['children']:
    if c.get('state') or (want and c['letter'] not in want): continue
    b='origin/'+c['branch']; mb=g('merge-base','HEAD',b).strip()
    if not mb: print(c['letter'],'no base'); continue
    theirs=set(x for x in g('diff','--name-only',mb,b,'--','plat').split('\n') if x); ours=set(x for x in g('diff','--name-only',mb,'HEAD','--','plat').split('\n') if x)
    led={'plat/CLEAN-ROOM.md','plat/docs/build/choices.md'}
    both=sorted(x for x in theirs&ours if x not in led and '/landed/' not in x)
    src=[x for x in theirs if '/src/' in x]; t=[x for x in theirs if '/test/' in x]
    k=g('grep','-l','kerbExact',b,'--','plat/packages/*/src','plat/packages/*/test','plat/packages/*/*/src').split()
    print(f"{c['letter']} base {mb[:8]} src {len(src)} test {len(t)} | both: {[x.replace('plat/','') for x in both]} | kerbExact in {len(k)}")
