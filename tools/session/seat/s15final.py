"""the rows and notes of M0-c-04 S15 and M0-e-04 S8 (as built) on the integration tree"""
import re,subprocess
W='/home/user/wt-prev'; H='925e9923ad226df69800f45796788256a38f2dd7'; G='9e407e4fd0f7dd6e66e2cad97932fa60578d7069'
g=lambda *a:subprocess.run(['git','-C',W,*a],capture_output=True,text=True).stdout
# choices: both sides kept, then GX's row
p=W+'/plat/docs/build/choices.md'; t=open(p,encoding='utf-8').read()
n=len(re.findall(r'<<<<<<< ',t)); t=re.sub(r'<<<<<<< [^\n]*\n(.*?)(?:\|\|\|\|\|\|\| [^\n]*\n.*?)?=======\n(.*?)>>>>>>> [^\n]*\n',lambda m:m.group(1)+m.group(2),t,flags=re.S); print('choices blocks',n,'left',t.count('<<<<'))
row=[l for l in g('show',G+':plat/docs/build/choices.md').split('\n') if l.startswith('| C-0791 ')]; assert len(row)==1
L=t.split('\n'); k=[i for i,l in enumerate(L) if l.startswith('| C-0790 ')]; assert len(k)==1 and not any(l.startswith('| C-0791 ') for l in L); L.insert(k[0]+1,row[0])
ids=[l.split(' ')[1] for l in L if l.startswith('| C-')]; assert len(ids)==len(set(ids)),[i for i in ids if ids.count(i)>1]; print('C-0860' in ids,'C-0791' in ids,'C-0801' in ids,len(ids)); open(p,'w',encoding='utf-8').write('\n'.join(L))
# notes: ours, then theirs
p=W+'/plat/docs/build/checks/M0-c-04-notes.md'; t=open(p,encoding='utf-8').read()
m=re.findall(r'<<<<<<< [^\n]*\n(.*?)(?:\|\|\|\|\|\|\| [^\n]*\n.*?)?=======\n(.*?)>>>>>>> [^\n]*\n',t,flags=re.S); print('notes blocks',[(len(a.split('\n')),len(b.split('\n')),a[:80],b[:80]) for a,b in m])
t=re.sub(r'<<<<<<< [^\n]*\n(.*?)(?:\|\|\|\|\|\|\| [^\n]*\n.*?)?=======\n(.*?)>>>>>>> [^\n]*\n',lambda m:m.group(1)+m.group(2),t,flags=re.S); open(p,'w',encoding='utf-8').write(t)
# ledger rows
f=W+'/plat/CLEAN-ROOM.md'; L=open(f,encoding='utf-8').read().split('\n'); num=lambda l:int(re.match(r'\| L-(\d+)',l).group(1))
for C,r in ((G,'L-1331'),(H,'L-1430')):
    x=[l for l in g('show',C+':plat/CLEAN-ROOM.md').split('\n') if l.startswith('| %s '%r)]; assert len(x)==1 and not any(l.startswith('| %s '%r) for l in L)
    n=int(r[2:]); k=max((i for i,l in enumerate(L) if re.match(r'\| L-\d+ ',l) and num(l)<n),key=lambda i:num(L[i])); L.insert(k+1,x[0]); print('row',r,'after',L[k][:9])
open(f,'w',encoding='utf-8').write('\n'.join(L))
# lane log
f=W+'/docs/lane-events.log'; have=open(f,encoding='utf-8').read(); add=[]
for B,C in (('aabcd91ab',G),('1a18eb3a2',H)):
    for l in g('diff',B,C,'--','docs/lane-events.log').split('\n'):
        if l.startswith('+') and not l.startswith('+++') and l[1:] and l[1:] not in have and l[1:] not in add: add.append(l[1:])
print('log lines',len(add)); [print(' ',a[:170]) for a in add]; open(f,'w',encoding='utf-8').write(have.rstrip('\n')+'\n'+'\n'.join(add)+'\n')
