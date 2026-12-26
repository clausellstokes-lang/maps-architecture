import json,glob,os
W='/home/user/maps-scratch/waves/trial/'; n=0; acted=[]; N=[]
for f in sorted(glob.glob(W+'c7/*.jsonl')):
    L=open(f).readlines()
    if not L: continue
    d=json.loads(L[-1]); b=os.path.basename(f)[:-6]; n+=1
    if d.get('thrown') is not None or 'cs' not in d or d.get('log'): print('REFUSED',b,d.get('thrown'),d.get('log'))
    for k,q in enumerate(d.get('l7') or []):
        if q['small']: N.append((b,k,q['small']))
        if q['near'] or q['cut']: acted.append((b,'course',k+1,'near',q['near'],'cut',q['cut'],'least',q['least']/100,'set',q['set']/100,'took',q.get('took','NOTHING HOLDS'),'least after',q.get('after',0)/100))
print(n,'towns; line 7 asked something on',len({a[0] for a in acted}))
for a in acted: print(' ',*a)
print('pairs under 100 m:'); 
for q in N: print('  ',*q)
