import json,glob,sys,re
def load(d):
    m={}
    for f in glob.glob(d+'/**/*.json',recursive=True):
        try: j=json.load(open(f))
        except Exception: continue
        if not isinstance(j,dict): continue
        for t in j.get('testResults',[]):
            for a in t['assertionResults']:
                if a['status']=='failed': m[(t['name'].split('/test/')[-1],a['fullName'])]=(a['failureMessages'] or [''])[0]
    return m
b=load('/home/user/maps-scratch/waves/s17-base');r=load('/home/user/maps-scratch/waves/build-M0-c-04-fix-s17/near5')
print(len(b),len(r))
for k in sorted(r):
    x=b.get(k); y=r[k]
    c=lambda s:re.sub(r'\s+at .*','',s,flags=re.S)[:600] if s else s
    if x is None or c(x)!=c(y): print('==',k,'\n BASE',c(x),'\n ROUND',c(y))
