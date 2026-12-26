import subprocess,re
W='/home/user/wt-prev'; B='270529a8de80c1ab99443b9c16bf42f93031d4d2'; C='cab35db19905b181742ab17e2c0edf23bc83efd8'
M={'L-0939':'L-1112','L-0940':'L-1113','C-0556':'C-0608'}
rx=re.compile('|'.join(re.escape(k)+r'(?!\d)' for k in M)); sub=lambda s:rx.sub(lambda q:M[q.group(0)],s)
def g(*a): return subprocess.run(['git','-C',W,*a],capture_output=True,text=True).stdout
# choices.md: HEAD's own text, the child's row at its number's place
f=W+'/plat/docs/build/choices.md'; s=g('show','HEAD:plat/docs/build/choices.md').split('\n')
row=[l for l in g('show',C+':plat/docs/build/choices.md').split('\n') if l.startswith('| C-0556 ')]; assert len(row)==1
assert not any(l.startswith('| C-0608 ') for l in s)
num=lambda l:int(re.match(r'\| C-(\d+)',l).group(1))
k=max((i for i,l in enumerate(s) if re.match(r'\| C-\d+ ',l) and num(l)<608),key=lambda i:num(s[i])); s.insert(k+1,sub(row[0])); print('choices after',s[k][:10])
open(f,'w',encoding='utf-8').write('\n'.join(s))
# CLEAN-ROOM.md
f=W+'/plat/CLEAN-ROOM.md'; s=open(f,encoding='utf-8').read().split('\n'); th=g('show',C+':plat/CLEAN-ROOM.md').split('\n'); num=lambda l:int(re.match(r'\| L-(\d+)',l).group(1))
for r in ('L-0939','L-0940'):
    t=[l for l in th if l.startswith('| %s '%r)]; assert len(t)==1; n=int(M[r][2:]); assert not any(l.startswith('| %s '%M[r]) for l in s)
    k=max((i for i,l in enumerate(s) if re.match(r'\| L-\d+ ',l) and num(l)<n),key=lambda i:num(s[i])); s.insert(k+1,sub(t[0])); print('row',M[r],'after',s[k][:9])
open(f,'w',encoding='utf-8').write('\n'.join(s))
# lane log
f=W+'/docs/lane-events.log'; have=open(f,encoding='utf-8').read(); add=[l[1:] for l in g('diff',B,C,'--','docs/lane-events.log').split('\n') if l.startswith('+') and not l.startswith('+++')]
add=[sub(l) for l in add if 'M0-e-02' in l and l not in have]; add=[l for l in add if l not in have]
open(f,'w',encoding='utf-8').write(have.rstrip('\n')+'\n'+'\n'.join(add)+'\n'); print('log lines',len(add)); print('\n'.join(x[:160] for x in add))
