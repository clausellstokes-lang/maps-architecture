import json,os
B='/home/user/maps-scratch/waves/build-M0-c-05-fix-s10/'; Tr='/home/user/maps-scratch/waves/trial-s10/'
exec(open(B+'ana.py').read().split('A,B=sys.argv')[0])
B='/home/user/maps-scratch/waves/build-M0-c-05-fix-s10/'
ten=['flat-1','flat-31','flat-45','flat-53','flat-58','flat-59','flat-65','flat-149','plain-11','river-8']
import functools
def tot(d,names):
    t={}
    for n in names:
        for k,v in read(json.load(open(d+n+'.json'))).items(): t[k]=t.get(k,0)+(v if isinstance(v,(int,float)) else len(v))
    return {k:round(v,1) for k,v in t.items()}
print('tree==trial line:',all(json.load(open(B+'c-tree/'+f))['s5']==json.load(open(Tr+'c-line/'+f))['s5'] for f in os.listdir(B+'c-tree') if f.endswith('.json')))
for n,dd in (('base',B+'c-base/'),('small',Tr+'c-small/'),('line',B+'c-tree/'),('final',B+'c-town/')): print('ten',n,tot(dd,ten))
