"""The finished round M0-c-02 S8 (child GD) joined on the integration tree: its code stands there already (02ddea2d2); its notes, verdict, rows and records come in, renumbered."""
import subprocess,re
W='/home/user/wt-c05s8-c'; B='02ddea2d2'; C='555181c60ced7707a1e684fd8b694c1d58365f6e'
def g(*a,**k): return subprocess.run(['git','-C',W,*a],capture_output=True,**k)
show=lambda p,c=C:g('show',c+':'+p).stdout.decode()
ids={'C-0567':'C-0610','C-0566':'C-0601','L-0963':'L-1102','L-0964':'L-1104','L-0965':'L-1174','L-0966':'L-1175'}
def re_id(t):
    t=re.sub(r'\bN-(8[2-9]|9[0-9]|10[0-4])\b',lambda m:'N-%d'%(int(m.group(1))+48),t)
    t=re.sub(r'\b(N-1[345]\d)( – )(8[2-9]|9[0-9]|10[0-4])\b',lambda m:m.group(1)+m.group(2)+str(int(m.group(3))+48),t)
    return re.sub('|'.join(ids),lambda m:ids[m.group(0)],t)
tree=lambda p:open(W+'/'+p,encoding='utf-8').read()
for a in ('C-0610','L-1174','L-1175'): assert not any(l.startswith('| '+a+' ') for p in ('plat/CLEAN-ROOM.md','plat/docs/build/choices.md') for l in tree(p).split('\n')),a
N='plat/docs/build/checks/M0-c-02-notes.md'
old,new=show(N,B),show(N); i=new.index('\n## Hardening round S8 (lane `build/M0-c-02-fix-s8`'); part=new[i:]
assert old.rstrip('\n') in new and len(new[:i])>=len(old.rstrip('\n'))-5,(len(old),i)
extra=new[len(old.rstrip('\n')):i].strip(); print('between the old end and S8:',repr(extra[:200]))
part=re_id(part); part=re.sub(r'(?m)^(8[2-9]|9[0-9]|10[0-4])\. \*\*N-',lambda m:str(int(m.group(1))+48)+'. **N-',part)
cur=tree(N); assert 'N-130' not in cur; open(W+'/'+N,'w',encoding='utf-8').write(cur.rstrip('\n')+'\n'+part.rstrip('\n')+'\n')
V='plat/docs/build/checks/M0-c-02-s8.md'; open(W+'/'+V,'w',encoding='utf-8').write(re_id(show(V)))
p='plat/docs/build/choices.md'; r=[l for l in show(p).split('\n') if l.startswith('| C-0567 ')]; assert len(r)==1; L=tree(p).split('\n')
k=max((j for j,l in enumerate(L) if re.match(r'\| C-06\d\d ',l) and int(l[4:8])<610),key=lambda j:int(L[j][4:8])); L.insert(k+1,re_id(r[0])); open(W+'/'+p,'w',encoding='utf-8').write('\n'.join(L)); print('choice after',L[k][:8])
p='plat/CLEAN-ROOM.md'; L=tree(p).split('\n'); T=show(p).split('\n')
for o,n in (('L-0965','L-1174'),('L-0966','L-1175')):
    r=[l for l in T if l.startswith('| '+o+' ')]; assert len(r)==1
    k=max((j for j,l in enumerate(L) if re.match(r'\| L-\d+ ',l) and int(l[4:8])<int(n[2:])),key=lambda j:int(L[j][4:8])); L.insert(k+1,re_id(r[0])); print(n,'after',L[k][:8])
open(W+'/'+p,'w',encoding='utf-8').write('\n'.join(L))
d=g('diff','--binary',B,C,'--','plat/packages').stdout; r=subprocess.run(['git','-C',W,'apply','--3way','--index','-'],input=d,capture_output=True); print('tests',r.returncode,r.stderr.decode()[:200])
have=tree('docs/lane-events.log'); add=[l[1:] for l in g('diff',B,C,'--','docs/lane-events.log').stdout.decode().split('\n') if l.startswith('+') and not l.startswith('+++') and l[1:]]
add=[l for l in add if l not in have]; open(W+'/docs/lane-events.log','w',encoding='utf-8').write(have.rstrip('\n')+'\n'+'\n'.join(add)+'\n'); print('log',len(add))
print('left:',sorted(set(re.findall(r'\b(?:L-096[3-6]|C-056[67])\b',part+re_id(show(V))))), 'numbers',re.findall(r'(?m)^(\d+)\. \*\*N-(\d+)',part)[:1],re.findall(r'(?m)^(\d+)\. \*\*N-(\d+)',part)[-1:])
