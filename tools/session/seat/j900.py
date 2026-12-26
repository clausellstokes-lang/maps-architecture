import sys
R='/home/user/maps-architecture/'; J3=sys.argv[1]; assert len(J3)==40; OUT=[]
def one(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:100]); return t.replace(a,b)
p=R+'docs/PROGRESS.md'; L=open(p,encoding='utf-8').read().split('\n')
row=("| J900 | **THE CHECK OF THE LATER WALLS' ROUND (M0-c-04 S9) IS READ: THE SOURCE STANDS, ONE TEST WAS MISSING AND IS LAID.** 193 towns on the final bytes: the 28 that could not be drawn are 4, the checker's own forty went from 2 to none, no town is refused that the base draws; roads, gates and walls equal the builder's records on all 153 compared. **(1)** The one failing line is a missing test (nothing held that a gate takes the crossing of its own road): laid by this seat on the integration tree (L-1206), red with the fault planted; by J890 (1) no further round. **(2)** N-91 RULED: 'no outward corner over 60 degrees' is asked of the WALL as laid; of the rounded edge a wall is laid about only away from water. On eight wet towns the edge has such a corner at the bank and on the seven at CITY the wall about it has none, and it is the wall that is drawn; the river's rounds (M0-c-01 S18, M0-c-04 S14) move these edges anyway. Class 3, a word in checks.ts when it first runs on a wet town. **(3)** N-90 becomes Q358 and N-89 becomes Q359, both class 2; relief-3000 31's two gates 9.7 m apart go to Q299's list, relief-3000 39 and 40 (one road more unserved) to Q321's. **(4)** testkit's edge/standing.test.ts is red at three named seeds on the chain's base as well (3370761151, 4289703501, 2606651115; N-93): read with M0-x-05's and M0-x-06's rows on the last tree. **(5)** M0-c-04 S16 gains a clause: where two walls share a line, the land lost between them is asked for again, once, so that the walled land is what was asked within 3 %; a growth under 2 between two walls is a hand setting of older tests, never drawn, and S16's bars hold for 2 to 5; METROPOLIS' last step of 1.47 is M1's to look at before it is drawn with S16 | Child GW's hand-back (wip/child-c04s9 @ 35222aee0) and `checks/M0-c-04-s9.md`; J890 (1); J897 (1) said the hectares grow elsewhere, and the owner was told so | Say that a corner of the edge at the water is to be cut as well, or that a town with a shared wall may stay up to a tenth smaller |")
k=max(i for i,l in enumerate(L) if l.startswith('| J899 |')); assert row.count(' | ')==L[k].rstrip().count(' | '); L.insert(k+1,row); OUT.append((p,'\n'.join(L)))
p=R+'docs/M0-FIX-QUEUE.md'; L=open(p,encoding='utf-8').read().split('\n')
def state(q,s):
    k=[i for i,l in enumerate(L) if l.startswith('| %s |'%q)]; assert len(k)==1,q; r=L[k[0]].rstrip(); assert r.endswith('|'); L[k[0]]=r[:-1].rstrip()+' '+s+' |'
state('Q299',"STATE 2026-12-25 (J900): the check of M0-c-04 S9 names one more pair, relief-3000 31, gate:9 and gate:10 9.7 m apart, two older roads; read on the chain's last tree.")
state('Q321',"STATE 2026-12-25 (J900): the check of M0-c-04 S9: relief-3000 39 (stage 3) and 40 (stage 2) leave one road more unserved than the base; counted again on GX's tree.")
k=max(i for i,l in enumerate(L) if l.startswith('| Q357 |'))
q1="| Q358 | CLASS 2: one town. The course of a later wall makes an outward corner of 67 degrees where no crossing is near: relief-60 `coarse` 17, at (-69686, 55134), 51 m before a gate it moved 46 m in along way:5, `held` empty; the edge's sharpest turn there is 44 degrees. (`coarse` 16 has 62 at a bank point; river 34 a water gate 12.5 degrees outward, held by name.) | the closing check of M0-c-04 S9 (N-90) | the halving loop of the course, or the gate's slide in, told apart on this town | M0-c-02's next round, after the chain | OPEN; looked at once more on the chain's last tree |"
q2="| Q359 | CLASS 2: six of 145 later walls read. A road shares a stretch of 4 to 21 m with a later wall (relief-3000 16, 29, 40; relief-60 64; at the test size 16, 36); none passes through it off a gate. | the closing check of M0-c-04 S9 (N-89) | M0-c-04 S16 LINE 4 keeps later roads 45 m off a wall's foot but at their gate; what is left is counted then | child GY's S16, counted on the chain's last tree | OPEN |"
for q in (q1,q2): assert q.count(' | ')==5,q.count(' | ')
L[k+1:k+1]=[q1,q2]; OUT.append((p,'\n'.join(L)))
p=R+'docs/HANDOFF.md'; t=open(p,encoding='utf-8').read()
t=one(t,'2026-12-25 20:15Z (J899)','2026-12-25 20:35Z (J900)')
import re
m=re.findall(r'wip/wall-joined-3` @ [0-9a-f]{7,40}',t); print('J3 named',len(m),m[:3])
for x in set(m): t=t.replace(x,'wip/wall-joined-3` @ '+J3[:9])
OUT.append((p,t))
import json
p=R+'workflows/lane-prompts/session-seats/children/live.json'; d=json.load(open(p,encoding='utf-8')); n=0
for c in d['children']:
    if c['letter']=='GW': c['state']="done: M0-c-04 S9 built and checked (one missing test, laid by the managing session on J3); wip/child-c04s9 @ 35222aee0"; n+=1
assert n==1; OUT.append((p,json.dumps(d,ensure_ascii=False,indent=1)))
print('dry ok')
if 'write' in sys.argv:
    for p,t in OUT: open(p,'w',encoding='utf-8').write(t)
    print('written')
