"""python3 nomodel.py <worktree> <row,row,...> : the seat cell of the named CLEAN-ROOM rows without a model's name"""
import re,sys
W,rows=sys.argv[1],sys.argv[2].split(','); f=W+'/plat/CLEAN-ROOM.md'; L=open(f,encoding='utf-8').read().split('\n'); n=0
for i,l in enumerate(L):
    m=re.match(r'\| (L-\d+) \| ',l)
    if m and m.group(1) in rows:
        c=l.split(' | '); a=c[1]; c[1]=re.sub(r'\((?:Claude )?(?:Fable|Opus|Sonnet|Haiku) [\d.]+,? (?:`claude-[a-z0-9-]+`, )?',r'(',a); L[i]=' | '.join(c); n+=c[1]!=a; print(m.group(1),c[1][:110])
open(f,'w',encoding='utf-8').write('\n'.join(L)); print('changed',n)
