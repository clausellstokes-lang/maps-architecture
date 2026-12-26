import json,glob,re,sys
B='/home/user/maps-scratch/waves/build-M0-c-05-fix-s10/'
def g(ds):
    r={}
    for d in ds:
        for f in glob.glob(B+d+'/chunk-*.json'):
            for t in json.load(open(f))['testResults']:
                for a in t['assertionResults']:
                    if a['status']=='failed': r[(t['name'].split('/plat/')[-1],a['fullName'])]=re.sub(r'\s+at .*','',re.sub(r'/home/\S+/plat/','',' '.join(m.split('\n    at ')[0] for m in a['failureMessages'])))
    return r
a,b=g(sys.argv[1].split(',')),g(sys.argv[2].split(','))
print(len(a),'red on the tree',len(b),'on the base; not on the base:',[k for k in a if k not in b],'other words:',[(k,a[k][:200],b[k][:200]) for k in a if k in b and a[k]!=b[k]])
