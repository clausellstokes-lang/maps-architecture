import json,glob
D='/home/user/maps-scratch/waves/'
def reds(d):
    r={};ran=set()
    for f in glob.glob(d+'/*.json'):
        for t in json.load(open(f))['testResults']:
            n=t['name'].split('/plat/')[-1]
            for a in t['assertionResults']:
                if a['status']!='pending': ran.add((n,a['fullName']))
                if a['status']=='failed': r[(n,a['fullName'])]=(a['failureMessages'] or [''])[0].split('\n')[0][:260]
    return r,ran
b,rb=reds(D+'build-M0-c-01-s11/near10b'); t,rt=reds(D+'build-M0-c-03-s7/neigh10')
print(len(rt),'ran',len(t),'red')
print('NEW'); [print(' ',k,v) for k,v in sorted(t.items()) if k not in b]
print('GONE'); [print(' ',k) for k in sorted(b) if k in rt and k not in t]
print('SAME but other words'); [print(' ',k,'\n    ',b[k],'\n    ',v) for k,v in sorted(t.items()) if k in b and b[k]!=v]
