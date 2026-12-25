import json,glob,os
D='/home/user/maps-scratch/waves/build-M0-c-05-fix-s9'
def rd(fs):
    o={}
    for f in fs:
        for t in json.load(open(f))['testResults']:
            for a in t['assertionResults']:
                if a['status']=='failed': o[(os.path.basename(t['name']),a['fullName'])]=a['failureMessages'][0].split('\n    at')[0][:260].replace('\n',' ')
    return o
t=rd(sorted(glob.glob(D+'/nb/chunk-*.json'))); b=rd([D+'/basenb.json'])
for k,v in t.items(): print('SAME' if b.get(k)==v else 'BASE-RED-OTHER' if k in b else 'NEW',k[0],k[1][-90:],'|',v[:200] if b.get(k)!=v else '','|| base',b.get(k,'')[:200] if b.get(k)!=v else '')
print('only base',[k for k in b if k not in t])
