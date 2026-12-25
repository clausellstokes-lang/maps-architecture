import json,glob,sys
W='/home/user/maps-scratch/waves/build-M0-c-02-s16/'; d=sys.argv[1]; out={}
for f in sorted(glob.glob(W+d+'/*.json')):
    r=json.load(open(f))
    for t in r['testResults']:
        n=t['name'].split('/packages/layout/')[-1]
        for a in t['assertionResults']:
            if a['status']=='failed': out[n+' > '+a['fullName']]=(a['failureMessages'] or [''])[0].split('\n')[0][:200]
if len(sys.argv)>2:
    o=json.load(open(W+sys.argv[2])); 
    for k in sorted(set(o)|set(out)): 
        if k not in o or k not in out or o[k]!=out[k]: print('DIFF',k,'|',o.get(k),'|',out.get(k))
    print(len(o),len(out))
else:
    json.dump(out,open(W+d+'-reds.json','w'))
    for k,v in out.items(): print(k[:170],'|',v[:110])
    print(len(out))
