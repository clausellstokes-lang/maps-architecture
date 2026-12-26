"""python3 table.py <threadall folder> : the bound patch (one) against the same with every deck threaded (all)"""
import json,sys,glob,os,math,statistics as st
O=sys.argv[1]; T={}
ln=lambda p:sum(math.dist(a,b) for a,b in zip(p,p[1:]))/100
for f in sorted(glob.glob(O+'/all/*.json')):
    t=os.path.basename(f)[:-5]; a=json.load(open(O+'/one/'+t+'.json')); b=json.load(open(f)); k=T.setdefault(t.rsplit('-',1)[0],dict(towns=0,s3=0,moved=0,gates=0,decks=0,dead=0,left=0,newdeck=[],len=[0,0],short=[],long=[],refused=[0,0],unserved=[0,0],unl=[],ms=[[],[]],nums=[0,0],overs=[0,0]))
    k['towns']+=1; k['s3']+=a.get('d3')!=b.get('d3'); mv=a.get('d4')!=b.get('d4'); k['moved']+=mv
    was=a['decks']; dead={i for i,w in zip(was['ids'],was['was']) if not w}; k['decks']+=len(was['ids']); k['dead']+=len(dead); k['left']+=b['decks']['now'].count(False)
    for i,r in enumerate((a,b)):
        k['refused'][i]+=bool(r.get('thrown') or r['log'] or r.get('bugs')); k['ms'][i].append(r['ms'].get('S3',0)); k['unserved'][i]+=len((r.get('s4') or {}).get('unserved',[])); k['nums'][i]+=len(r.get('gates',[]))
        k['len'][i]+=sum(ln(w['pts']) for w in r.get('net',[]) if w['c'] in('primary','through'))/1000
    if (a.get('s4') or {}).get('unserved')!=(b.get('s4') or {}).get('unserved'): k['unl'].append((t,a['s4']['unserved'],b['s4']['unserved']))
    bid=lambda w:w['b'] if isinstance(w.get('b'),str) else (w['b'].get('id') or w['b'].get('site')) if isinstance(w.get('b'),dict) else None
    used={bid(w) for w in b.get('net',[]) if w['c'] in('primary','through') and w.get('b')}&dead
    if used: k['newdeck'].append((t,sorted(used)))
    A={q['o']:ln(q['pts']) for q in a.get('routes',[])}; B={q['o']:ln(q['pts']) for q in b.get('routes',[])}
    for o in A.keys()&B.keys():
        if mv and abs(A[o]-B[o])>200: (k['short'] if B[o]<A[o] else k['long']).append((t,o,round(B[o]-A[o])))
for g,k in T.items():
    print('##',g); 
    for q,v in k.items(): print(' ',q, [round(st.mean(x)) for x in v] if q=='ms' else (len(v),v) if isinstance(v,list) and q not in('refused','unserved','nums','len','overs') else v)
