import json,glob,sys
D='/home/user/maps-scratch/waves/build-M0-c-03-s7/'
def reds(ds):
    r={};ran=set()
    for d in ds:
        for f in sorted(glob.glob(D+d)):
            for t in json.load(open(f))['testResults']:
                n=t['name'].split('/plat/')[-1]
                for a in t['assertionResults']:
                    k=(n,a['fullName']); ran.add(k); r.pop(k,None)
                    if a['status']=='failed': r[k]=(a['failureMessages'] or [''])[0].split('\n')[0][:220]
    return r,ran
old=sys.argv[1].split(','); new=sys.argv[2].split(',')
b,rb=reds(old); t,rt=reds(new)
print(len(rb),len(b),'->',len(rt),len(t))
print('NEW'); [print(' ',k,v) for k,v in sorted(t.items()) if k not in b]
print('GONE'); [print(' ',k) for k in sorted(b) if k in rt and k not in t]
print('OTHER WORDS'); [print(' ',k,'\n    ',b[k],'\n    ',v) for k,v in sorted(t.items()) if k in b and b[k]!=v]
