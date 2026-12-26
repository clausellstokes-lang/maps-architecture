# deduce.py: on which of the 583 towns the last way can act at all, read off the stored runs of the bound alone. It acts only where nothing within the bound
# takes a plain district under 1 000 m2. Such a one either stands at the end or went later; every walk takes the smallest first, so one that went later is out of order in the merge log.
import json,glob
D='/home/user/maps-scratch/waves/trial-e04s10/'; R={}
for s in('all','hq'):
    for f in glob.glob(D+s+'/*.json'):
        r=json.load(open(f)); R[r['name']]=r['vs']['I']
st=[];late=[];cnt=[]
for n,x in R.items():
    st+=[(n,w[2],w[1],'outside' if w[6] else 'inside',w[10]) for w in x['rows'] if w[2]<1001]
    last=0
    for m in x['merges']:
        if m[4]=='count':
            if m[3]<1001: cnt.append((n,m))
            continue
        if m[3]<1001 and m[3]<last: late.append((n,m))
        last=max(last,m[3])
print('towns',len(R)); print('stand under 1 000 m2',*st,sep='\n  '); print('went out of order',late,'went by the count step',cnt)
