import json,glob,os,collections
W='/home/user/maps-scratch/waves/build-M0-s-02-s2'
def rd(p):
    j=json.load(open(p)); 
    for f in j['testResults']:
        n=f['name'].split('/plat/')[-1]
        bad=[(a['title'],a['failureMessages'][0]) for a in f['assertionResults'] if a['status']=='failed']
        yield n,sum(a['status']=='passed' for a in f['assertionResults']),bad,f['status'],f.get('message','')
files={};P=0
for p in sorted(glob.glob(W+'/others/*.json')):
    rc=p[:-5]+'.rc'; assert os.path.exists(rc),p
    for n,k,b,s,m in rd(p): assert n not in files,n; files[n]=(b,s,m); P+=k
print(len(files),'files',P,'passed',sum(len(v[0]) for v in files.values()),'red')
print('suite errors',[(n,v[2][:200]) for n,v in files.items() if v[1]=='failed' and not v[0]])
base={}
for p in glob.glob(W+'/baserun/*.json'):
    for n,k,b,s,m in rd(p): base[n]=([x[0] for x in b],k,s)
for n,(b,s,m) in sorted(files.items()):
    if b:
        print('##',n,len(b),'base red:',base.get(n))
        for t,msg in b: print('   -',t[:90],'=>',' / '.join(msg.split('\n')[:3])[:330])
