import json,glob,sys
D='/home/user/maps-scratch/waves/build-M0-c-01-fix-s18/'
def load(p):
    r={}
    for f in sorted(glob.glob(D+p)):
        for l in open(f):
            x=json.loads(l); r[json.dumps(x['o'],sort_keys=True)]=x
    return r
b=load('c0/base-*.jsonl'); n=load(sys.argv[1]+'/new-*.jsonl')
same=diff=0; ub=un=0
for k,x in n.items():
    o={a:v for a,v in x['o'].items() if a not in('limitM','between')}; y=b.get(json.dumps(o,sort_keys=True))
    if y is None: continue
    if 'threw' in x or 'threw' in y: print('THREW',k,x.get('threw','')[:200],'| base',y.get('threw','')[:200]); continue
    bank='lineNear' in x
    if x['bugs'] or y['bugs']: print('BUGS',k,x['bugs'],'base',y['bugs'])
    if bank: 
        un+=len(x['s4']['unserved']) if x.get('s4') else 0; ub+=len(y['s4']['unserved']) if y.get('s4') else 0
        if x.get('s4') and x['s4']['unserved']: print('unserved with bank',k,x['s4']['unserved'],x['s4']['rl'],'base',y.get('s4',{}).get('unserved'))
        if x['wallNear']<1490 or x['lineOver'] or x['wallOver'] or x['farSel'] or x['onQuay'] or x['crossing']: print('BANK?',k,{a:x[a] for a in('lineNear','wallNear','lineOver','wallOver','farSel','onQuay','crossing')})
        if not x['course']['laid']: print('course',k,x['course']['why'],'base',y['course']['why'])
        continue
    if x['d']==y['d']: same+=1
    else: diff+=1; print('DIFFERS',k)
    if x.get('s4')!=y.get('s4'): print('S4 differs',k,x['s4'],'BASE',y['s4'])
print('no bank: same',same,'differ',diff,'| bank towns unserved',un,'base',ub)
