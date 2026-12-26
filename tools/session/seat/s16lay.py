import subprocess,re,sys
W='/home/user/wt-eh1'; B='b0046db9ceb1a7b7cfb377cb9206776794d2a6db'; F='25ea9cf62056a7227c4e2482ef50d9b602809aa6'; D='/home/user/maps-scratch/s16join/'
def g(*a,**k): return subprocess.run(['git','-C',W,*a],capture_output=True,text=True,**k)
names=[p for p in g('diff','--name-only',B,F,'--','plat/packages','plat/bench').stdout.split('\n') if p]
hand={'plat/packages/layout/src/growth/mainRoads.ts':'mainRoads.settled','plat/packages/layout/test/growth/s5ab/checks.ts':'checks.settled'}
for p in names:
    if p in hand: open(W+'/'+p,'w',encoding='utf-8').write(open(D+hand[p],encoding='utf-8').read()); g('add',p); print('settled',p); continue
    d=subprocess.run(['git','-C',W,'diff','--binary',B,F,'--',p],capture_output=True).stdout
    r=subprocess.run(['git','-C',W,'apply','--3way','--index','-'],input=d,capture_output=True); print('joined',p,r.returncode,r.stderr.decode()[-160:].strip())
# the notes: the round's own section goes to the end of the file
n='plat/docs/build/checks/M0-c-04-notes.md'; b=g('show',B+':'+n).stdout; f=g('show',F+':'+n).stdout
add=[l[1:] for l in g('diff','--unified=0',B,F,'--',n).stdout.split('\n') if l.startswith('+') and not l.startswith('+++')]
rem=[l for l in g('diff','--unified=0',B,F,'--',n).stdout.split('\n') if l.startswith('-') and not l.startswith('---')]
assert not rem,rem[:3]
assert f.rstrip('\n').endswith('\n'.join(add).rstrip('\n')),'the section is not at the end'
t=open(W+'/'+n,encoding='utf-8').read().rstrip('\n')+'\n'+'\n'.join(add).rstrip('\n')+'\n'; open(W+'/'+n,'w',encoding='utf-8').write(t); print('notes',len(add))
def row(path,key,after):
    src=[l for l in g('show',F+':'+path).stdout.split('\n') if l.startswith('| %s |'%key)]; assert len(src)==1,(key,len(src))
    L=open(W+'/'+path,encoding='utf-8').read().split('\n'); assert not any(l.startswith('| %s |'%key) for l in L),key
    k=[i for i,l in enumerate(L) if l.startswith('| %s |'%after)]; assert len(k)==1,(after,len(k)); L.insert(k[0]+1,src[0]); open(W+'/'+path,'w',encoding='utf-8').write('\n'.join(L)); print('row',key)
row('plat/docs/build/choices.md','C-0802','C-0801'); row('plat/CLEAN-ROOM.md','L-1352','L-1351')
f2=W+'/docs/lane-events.log'; have=open(f2,encoding='utf-8').read(); a=[l[1:] for l in g('diff',B,F,'--','docs/lane-events.log').stdout.split('\n') if l.startswith('+') and not l.startswith('+++')]
a=[l for l in a if l and l not in have]; open(f2,'w',encoding='utf-8').write(have.rstrip('\n')+'\n'+'\n'.join(a)+'\n'); print('log lines',len(a))
