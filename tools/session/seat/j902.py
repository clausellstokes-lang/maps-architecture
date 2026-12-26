import sys,json,re
R='/home/user/maps-architecture/'; OUT=[]
def one(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:100]); return t.replace(a,b)
p=R+'docs/PROGRESS.md'; L=open(p,encoding='utf-8').read().split('\n')
row=("| J902 | **THE CORE KEEPS A LINE'S OWN CORNERS: M0-a-05 S21 (child GN) AND M0-a-07 S5 (child GO) HAVE LANDED, THE 136TH AND 137TH LANDINGS.** The insertion, and the loader of a whole district, now write the `shape` row where a line has a point of its own on another line's course; in the family of tests the points lost for want of it fall from 1 425 to 0, and on four whole towns every vertex, edge and flag is equal: only rows are new. "
"**(1)** Four expectations the two checks name as missing are laid by this seat at once (L-1018), each red with its fault planted; both verdicts stay PASS. **(2)** N-s21-c2 is RULED: a row of an indexed role (`gate_opening`) holds no point of its own. The design makes an opening by splitting a plot's standing edge at the opening's two ends, never by laying a chain, and nothing in M0 writes one. "
"**(3)** A record that the head has changed since a child began is kept as the head has it when the landing form is made (tools/session/seat/landgo.sh): without that the rows it carries are claimed by nobody, as at the 135th landing and at the first run of this one. "
"| The two rounds passed their closing checks (fable, high) and the merged tree is clean: records, content scan, build, lint. The whole folders both landings reach run on the merged tree beside this row (rule J895 (8)); what they show goes into the next one. (2): the two ends of an opening are held as they are, for the edges on either side of each carry different rows. "
"| For (2) say that openings hold their points too: then `ownVertices` in insertChain.ts loses one clause, in M0-a-05 S24. |")
k=max(i for i,l in enumerate(L) if l.startswith('| J901 |')); assert row.count(' | ')==L[k].rstrip().count(' | '),(row.count(' | '),L[k].rstrip().count(' | ')); L.insert(k+1,row); OUT.append((p,'\n'.join(L)))
p=R+'docs/M0-FIX-QUEUE.md'; L=open(p,encoding='utf-8').read().split('\n')
def state(q,s):
    i=[i for i,l in enumerate(L) if l.startswith('| '+q+' |')]; assert len(i)==1,(q,i); i=i[0]; l=L[i].rstrip(); assert l.endswith(' |'); L[i]=l[:-2]+' '+s+' |'
state('Q195','STATE 2026-12-25 (J902): CLOSED by M0-a-05 S21 (the 136th landing).')
state('Q236','STATE 2026-12-25 (J902): the row is written (M0-a-05 S21, the 136th landing); CLOSED when M0-a-06 S13 lands.')
state('Q298','STATE 2026-12-25 (J902): CLOSED by M0-a-07 S5 (the 137th landing).')
OUT.append((p,'\n'.join(L)))
p=R+'docs/HANDOFF.md'; t=open(p,encoding='utf-8').read(); t=re.sub(r'2026-12-25 20:58Z \(J901\)','2026-12-25 21:15Z (J902)',t)
a=t.index('(3) THE KERNEL: child GN has M0-a-05 S21 in its closing check'); b=t.index('(4) GATES: main8 on',a)
t=t[:a]+"(3) THE KERNEL: M0-a-05 S21 and M0-a-07 S5 have LANDED (the 136th and 137th landings, J902); child GN builds M0-a-05 S22 (entry 240, five lines; LINE 5 is what the main line waits for) on its own tree of S21 (247536de2, whose numbers L-1241, L-1242, C-0711 stand on the head), then child GO's M0-a-06 S13 with M0-a-13 S4 on GN's build state 9a167e5d (its L-1240 is L-1006 here, its C-0710 is C-0579). "+t[b:]
t=one(t,'S13 lands after M0-a-05 S21 and M0-a-07 S5; M0-a-09 S23','S13 may land now that M0-a-05 S21 and M0-a-07 S5 have; M0-a-09 S23')
OUT.append((p,t))
p=R+'workflows/lane-prompts/session-seats/children/live.json'; d=json.load(open(p,encoding='utf-8')); n=0
for c in d['children']:
    if c['letter']=='GN': c['round']='M0-a-05 S21 LANDED (the 136th); builds M0-a-05 S22 (entry 240, five lines) on wip/child-a05s21-leg1 @ 247536de2; fable; NEXT 27; ids L-1243, C-0712 on'; n+=1
    if c['letter']=='GO': c['round']='M0-a-07 S5 LANDED (the 137th); M0-a-06 S13 (entry 242, NEXT 15) in its closing check, then M0-a-13 S4 (entry 243, NEXT 5), base 9a167e5d; both land together; ids L-1260, C-0730 on'; n+=1
    if c['letter']=='GZ': c['round']='M0-c-05 S9 (Q264, Q345, Q276, Q277; class 1): built, in its closing check on wip/wall-joined-2 @ ccc53f284 (fable, NEXT 10; ids L-1370, C-0820 on)'; n+=1
    if c['letter']=='GJ': c['round']='M0-c-03 S7 built and checked (two missing tests alone); writes them as S9, hands back without a second check (J890)'; n+=1
assert n==4,n; OUT.append((p,json.dumps(d,ensure_ascii=False,indent=1)))
print('dry ok')
if 'write' in sys.argv:
    for p,t in OUT: open(p,'w',encoding='utf-8').write(t)
    print('written')
