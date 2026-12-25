T='/home/user/maps-architecture/plat/'
N=T+'docs/build/checks/M0-a-08-notes.md'; C=T+'docs/build/choices.md'; L=T+'CLEAN-ROOM.md'
def rd(p): return open(p,encoding='utf-8').read()
def wr(p,s): open(p,'w',encoding='utf-8').write(s)
# the ids: the round's own rows and its own notes section; the checker's text stays as it was written
n=rd(N); i=n.index('## Hardening round S7 — the closing checker')
h=n[:i]; assert h.count('C-0646')==1 and h.count('L-1172')==1
n=h.replace('C-0646','C-0660').replace('L-1172','L-1190')+n[i:]
c=rd(C).split('\n'); k=[j for j,x in enumerate(c) if x.startswith('| C-0646 |')]; assert len(k)==1 and sum('C-0646' in x for x in c)==1 and not any(x.startswith(('| C-0660','| C-0661')) for x in c)
c[k[0]]=c[k[0]].replace('C-0646','C-0660')
l=rd(L).split('\n'); k=[j for j,x in enumerate(l) if x.startswith('| L-1172 |')]; assert len(k)==1 and not any(x.startswith(('| L-1190','| L-1192')) for x in l)
l[k[0]]=l[k[0]].replace('C-0646','C-0660').replace('L-1172','L-1190')
D='/home/user/maps-scratch/waves/build-M0-a-08-s8/'
row=[x for x in rd(D+'choices-row.md').split('\n') if x][0]; led=[x for x in rd(D+'ledger-row.md').split('\n') if x][0]
def after(a,start,r):
  j=max(j for j,x in enumerate(a) if x.startswith(start)); a.insert(j+1,r)
after(c,'| C-0660 |',row); after(l,'| L-1191 |',led)
wr(N,n.rstrip('\n')+'\n\n'+rd(D+'notes.md').strip('\n')+'\n'); wr(C,'\n'.join(c)); wr(L,'\n'.join(l))
