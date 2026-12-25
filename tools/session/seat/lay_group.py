"""after nextlink.py: GD's lane lines of its first check, the row and the log line of the joint edit (worktree argv[1], lane argv[2])"""
import re,subprocess,sys
W,LANE=sys.argv[1],sys.argv[2]; R='/home/user/maps-architecture'
rd=lambda p:open(f'{W}/{p}',encoding='utf-8').read()
def wr(p,t): open(f'{W}/{p}','w',encoding='utf-8').write(t)
t=rd('plat/CLEAN-ROOM.md'); ids=[int(x) for x in re.findall(r'^\| L-(1\d{3}) ',t,re.M)]; gd=[l for l in t.split('\n') if re.match(r'\| L-1\d{3} \| check/M0-c-01-close-s7 ',l)]; assert len(gd)==1
gdid=gd[0].split(' ')[1]; new=f'L-{max(ids)+1}'
row=(f"| {new} | {LANE} (the managing session) | 2026-12-25 | the joint tree of the wall group after its first link: the head of the managing branch merged into M0-c-01 S9's build (J878); in packages/layout/test/siting/kept-arrays.ts two cures of one false alarm joined: a write to `x` or `y` counts only where the property is a number (S9) and is not the first value of a new object's own (session/scan-own-fields-1); the row and the notes section of M0-c-01 S7's closing check taken over as {gdid} | M0-c-01's notes and landed records on both trees, the four files that met, docs/HANDOFF.md | no source changed; nothing outside docs/ and plat/ opened |")
assert row.count(' | ')==5,row.count(' | ')
L=t.split('\n'); i=max(k for k,l in enumerate(L) if re.match(r'\| L-1\d{3} ',l)); L.insert(i+1,row); wr('plat/CLEAN-ROOM.md','\n'.join(L))
d=subprocess.run(['git','-C',R,'diff','-U0','e464be87','c44aa8c2','--','docs/lane-events.log'],capture_output=True,text=True).stdout
add=[l[1:] for l in d.split('\n') if l.startswith('+') and not l.startswith('+++') and ' check/M0-c-01-close-s7 ' in l]
t=rd('docs/lane-events.log'); add=[l.replace('L-0964',gdid) for l in add if l not in t]
now=subprocess.run(['date','-u','+%Y-%m-%d %H:%M'],capture_output=True,text=True).stdout.strip()
add.append(f"{now} {LANE} LANDED plat/packages/layout/test/siting/kept-arrays.ts plat/docs/build/checks/M0-c-01-notes.md plat/docs/build/checks/M0-c-01-s7.md plat/CLEAN-ROOM.md ({new}, {gdid}) — the joint tree after the chain's first link (J878)")
wr('docs/lane-events.log',t.rstrip('\n')+'\n'+'\n'.join(add)+'\n'); print(new,gdid,'log lines',len(add))
