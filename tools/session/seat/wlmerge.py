"""wlmerge.py <worktree> : settle what conflicts when the working line is merged INTO the integration tree (rows of the ledgers from both sides, sorted by number inside a hunk; the allow list in the working line's form with the tree's own text; the records are laid again by hand; the bundle is made anew)"""
import re,sys,json,subprocess
W=sys.argv[1]; key=lambda l:int(re.match(r'\| [LC]-(\d+) ',l).group(1))
for p in ('plat/CLEAN-ROOM.md','plat/docs/build/choices.md'):
    L=open(W+'/'+p,encoding='utf-8').read().split('\n'); out=[]; h=None; n=0
    for l in L:
        if l.startswith('<<<<<<< '): h=([],[]); s=0
        elif l=='=======' and h is not None: s=1
        elif l.startswith('>>>>>>> ') and h is not None:
            rows=[x for x in h[0]+h[1] if x.strip()]; assert all(re.match(r'\| [LC]-\d+ ',x) for x in rows),p
            out+=sorted(rows,key=key); n+=1; h=None
        elif h is not None: h[s].append(l)
        else: out.append(l)
    ids=[re.match(r'\| ([LC]-\d+) ',l).group(1) for l in out if re.match(r'\| [LC]-\d+ ',l)]
    d={i for i in ids if ids.count(i)>1} if len(ids)!=len(set(ids)) else set()
    print(p.split('/')[-1],'hunks',n,'rows',len(ids),'twice',sorted(d)); open(W+'/'+p,'w',encoding='utf-8').write('\n'.join(out))
p='plat/packages/testkit/baselines/denylist-allow.json'
raw=lambda s:subprocess.run(['git','-C',W,'show',':%d:%s'%(s,p)],capture_output=True,text=True).stdout
a,b,o=raw(2),raw(3),raw(1); A,B,O=map(json.loads,(a,b,o))
who=lambda e:(e['check'],e['file'],(e.get('reason') or '')[:60])
base={who(e):e['text'] for e in O}; ours={who(e):e['text'] for e in A}; t=b; n=0
for e in B:
    if ours.get(who(e),base.get(who(e)))!=base.get(who(e)):
        x,y=json.dumps(e['text'],ensure_ascii=False),json.dumps(ours[who(e)],ensure_ascii=False); assert t.count(x)==1,(who(e),t.count(x)); t=t.replace(x,y); n+=1
new=[e for e in A if who(e) not in base]; assert not new,('entries only the tree has',[who(e) for e in new])
json.loads(t); open(W+'/'+p,'w',encoding='utf-8').write(t); print('allow list: texts of the tree taken',n)
