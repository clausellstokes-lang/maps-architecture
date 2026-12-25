import json,glob,sys
def reds(d):
    r={};n=0
    for f in sorted(glob.glob(d+'/*.json')):
        for t in json.load(open(f))['testResults']:
            for a in t['assertionResults']:
                n+=1
                if a['status']=='failed': r[('packages/'+t['name'].split('/packages/',1)[1],a['fullName'])]=(a['failureMessages'] or [''])[0].split('\n')[0][:220]
    return n,r
W='/home/user/maps-scratch/waves/'
n0,b=reds(W+'check-M0-c-03/s7/'+sys.argv[1]); n1,t=reds(W+'build-M0-c-03-s9/'+sys.argv[1])
print(n0,len(b),'->',n1,len(t),'new',[k for k in t if k not in b],'gone',[k for k in b if k not in t],'other words',[(k,b[k],t[k]) for k in t if k in b and b[k]!=t[k]])
