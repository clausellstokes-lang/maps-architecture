import json,os,collections
D='/home/user/maps-scratch/waves/build-M0-c-05-fix-s9'
def key(n): f,s=n[:-5].rsplit('-',1); return (f,int(s))
rows=[]
for n in sorted(os.listdir(D+'/c-signs'),key=key):
    s=json.load(open(f'{D}/c-signs/{n}')); b=json.load(open(f'{D}/c-base/{n}')); t=json.load(open(f'{D}/c-tree/{n}'))
    assert s['s5']==b['s5'],n
    sg=collections.OrderedDict()
    for q in s['steps0']: sg.setdefault(q.split()[0],[]).append(q)
    post={q[0] for q in b['signs']}
    signs=set()
    if 'a' in post: signs.add('a')
    if 'b' in sg: signs.add('b')
    if 'c-twice' in sg or 'c-along' in sg: signs.add('c')
    if 'd-start' in sg or 'd-touch' in sg: signs.add('d')
    for k in 'efg':
        if k in post: signs.add(k)
    if 'h-meetings' in sg or 'h-crossing' in sg: signs.add('h')
    rb,rt=b.get('roots'),t.get('roots')
    lb={v[0] for v in b['lines'].values() if v}; lt={v[0] for v in t['lines'].values() if v}
    linesEq=b['lines']==t['lines']; setEq=lb==lt
    pb=sorted(j[3] for j in b['junctions']); pt=sorted(j[3] for j in t['junctions'])
    moved=(rb['S5']!=rt['S5']) if rb else (not linesEq or sorted((j[0],j[3]) for j in b['junctions'])!=sorted((j[0],j[3]) for j in t['junctions']))
    rows.append((key(n),'root' if moved else 'record',''.join(sorted(signs)),linesEq,setEq,len(lb-lt),len(lt-lb),len(b['lines']),len(t['lines']),len(pb),len(pt),sum(len(v) for v in b['intermediates'] ),sg,b,t))
if __name__=='__main__':
    c=collections.Counter()
    for r in rows:
        c[(r[0][0],r[1],r[2])]+=1
    for k,v in sorted(c.items()): print(k,v)
    print('--- no sign');
    for r in rows:
        if r[2]=='': print(r[0],r[1:11])
    print('--- lines move');
    for r in rows:
        if not r[3]: print(r[0],r[1:11],[q for k in('c-along','d-start','d-touch','b','c-twice','h-meetings','h-crossing') for q in r[12].get(k,[])[:3]])
