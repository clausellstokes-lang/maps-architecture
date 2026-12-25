import json,glob,os,sys
S='/home/user/maps-scratch/waves/build-M0-c-02-fix-s8/store/'
A={};B={}
for d,o in (('base',B),('after',A)):
    for f in glob.glob(S+d+'/*.json'):
        r=json.load(open(f)); o[os.path.basename(f)[:-5]]=r
ids=sorted(set(A)&set(B),key=lambda i:(i.split('_')[2],i.split('_')[0],i.split('_')[1],int(i.split('_')[3])))
def ref(r): return '; '.join(x['stage']+' '+x['code']+' '+x['detail'] for x in r['refusals'])
def ch(r): return [c for c in r['chords'] if not c['frame'] and c['to']]
def st(r): return [r.get('s3')]+[x for x in (r.get('s5') or []) if x is not None]
tot={}
print('id | refused before / after | traces moved (stage) | strips moved (wall) | chords before -> after | loose m (longest) before -> after, per wall | strip faces before -> after')
for i in ids:
    a,b=A[i],B[i]
    tr=[t['enc'][-1] for t in a['traces'] if t['line'] not in [u['line'] for u in b['traces'] if u['enc']==t['enc']]]
    sm=[]
    for k,(x,y) in enumerate(zip(st(b),st(a))):
        if x and y and x['laid']!=y['laid']: sm.append(str(k+1))
    lo=lambda r:' '.join(f"{k[-1]}:{v['m']}({v['longest']})" for k,v in r['loose'].items())
    fc=lambda r:' '.join(f"{x['faces']['inner']}/{x['faces']['outer']}" for x in st(r) if x)
    g='_'.join(i.split('_')[:3]); t=tot.setdefault(g,dict(n=0,rb=0,ra=0,tr=0,s1=0,s2=0,cb=0,ca=0,lb=0.0,la=0.0,maxl=0,slack=0,third=0,warn=0))
    t['n']+=1; t['rb']+=bool(b['refusals']); t['ra']+=bool(a['refusals']); t['tr']+=bool(tr); t['s1']+='1' in sm; t['s2']+=any(x!='1' for x in sm); t['cb']+=len(ch(b)); t['ca']+=len(ch(a))
    t['lb']+=sum(v['m'] for v in b['loose'].values()); t['la']+=sum(v['m'] for v in a['loose'].values()); t['maxl']=max([t['maxl']]+[v['longest'] for v in a['loose'].values()])
    t['slack']+=any(x['slack'] for x in a['traces']); t['third']+=a.get('third',0)>0; t['warn']+=any('W_SETBACK_LOOSE' in w for w in a['warn'].values())
    if '-q' not in sys.argv or b['refusals'] or a['refusals'] or tr or a.get('third') or any(x['slack'] for x in a['traces']):
        print(i,'|',ref(b)[:110] or '-','/',ref(a)[:110] or '-','|',','.join(tr) or '-','|',','.join(sm) or '-','|',len(ch(b)),'->',len(ch(a)),'|',lo(b),'->',lo(a),'|',fc(b),'->',fc(a),'| slack' if any(x['slack'] for x in a['traces']) else '','| third' if a.get('third') else '')
print()
for g,t in sorted(tot.items()): print(g,{k:(round(v,1) if isinstance(v,float) else v) for k,v in t.items()})
print('only one side:',len(set(A)^set(B)))
