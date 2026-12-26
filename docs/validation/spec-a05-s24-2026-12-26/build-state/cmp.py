import json,sys,glob
rows={}
for f in sys.argv[1:]:
    for l in open(f):
        r=json.loads(l); rows[r['c']]=r
same=late=0;moved=[];new=[];lost=[];workd=[];bad=[];walk=[];ref=[];com=[];cb=ct=0;chains=0;textd=[]
K=('print','dig','bits','journal','placed','warn')
for c in sorted(rows):
    div=False
    for b,t in zip(rows[c]['base'],rows[c]['tree']):
        chains+=1
        cb+=b['counted'];ct+=t['counted']
        if t['bad']: bad.append((c,t['way'],t['bad']))
        if t['walk']: walk.append((c,t['way'],t['walk']))
        if 'third' in t: (com if t['ok'] else ref).append((t['work'],t['third'],c,t['way'],t['ok1'],t['ok2']))
        if div: late+=1; continue
        if b['ok'] and t['ok']:
            d=[k for k in K if b[k]!=t[k]]
            if d: moved.append((c,t['way'],d)); div=True
            else: same+=1
            if b['work']!=t['work'] or b['counts']!=t['counts']: workd.append((c,t['way'],b['work'],t['work']))
        elif not b['ok'] and not t['ok']:
            if b['code']!=t['code']: textd.append((c,t['way'],b['code'],t['code']))
            d=[k for k in K if b[k]!=t[k]]
            if d: moved.append((c,t['way'],'REFUSED',d)); div=True
            else: same+=1
        elif t['ok']: new.append((c,t['way'],t['work'],t.get('third'))); div=True
        else: lost.append((c,t['way'])); div=True
print('cases',len(rows),'chains',chains,'same',same,'moved',moved,'new',len(new),'lost',lost,'after',late)
print('work of a commit differs',workd,'text differs',textd); print('bad',bad,'walk',walk); print('counted base',cb,'tree',ct)
for n in new: print('  NEW',*n)
print('refused: dearest in all',max(ref,default=None),'\n   by third',max(((r[1],r[0])+r[2:] for r in ref),default=None))
print('third attempts that commit',sorted(((r[1],r[0])+r[2:] for r in com if not r[5]),reverse=True)[:8])
print('second attempts that commit',sum(1 for r in com if r[5] and not r[4]))
