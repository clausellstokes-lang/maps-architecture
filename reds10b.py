import json,glob
def reds(d):
    o={};n=0
    for f in glob.glob(d+'/*.json'):
        j=json.load(open(f))
        for t in j['testResults']:
            for a in t['assertionResults']:
                n+=1
                if a['status']=='failed': o[(t['name'].split('/test/')[1],a['title'])]=(a['failureMessages'] or [''])[0].split('\n')[0][:420]
    return o,n
b,nb=reds('/home/user/maps-scratch/waves/build-M0-c-01-s11/near10'); a,na=reds('/home/user/maps-scratch/waves/build-M0-c-01-s11/near10b')
print('base',len(b),'of',nb,'now',len(a),'of',na)
print('GONE'); [print('  ',k) for k in sorted(set(b)-set(a))]
print('NEW'); [print('  ',k,'|',a[k]) for k in sorted(set(a)-set(b))]
import sys
if len(sys.argv)>1:
    print('CHANGED REASON')
    for k in sorted(set(a)&set(b)):
        if a[k]!=b[k]: print('  ',k[0],'|',k[1][:90],'\n        ',b[k][:150],'\n     -> ',a[k][:150])
