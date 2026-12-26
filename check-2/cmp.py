import json,glob,re,os,sys
def reds(pat):
    r={}
    for f in glob.glob(pat):
        try: j=json.load(open(f))
        except Exception: continue
        for t in j.get('testResults',[]):
            for a in t['assertionResults']:
                if a['status']=='failed': r[(os.path.basename(t['name']),a['fullName'])]=re.sub(r'\x1b\[[0-9;]*m','',a['failureMessages'][0]).split('\n')[0][:260]
    return r
B='/home/user/maps-scratch/batch/'
me=reds(sys.argv[1]); c1=reds(B+'near-check-1/*.json'); b1=reds(B+'near-build-1/*.json')
base=re.sub(r'\s+',' ',re.sub(r'\x1b\[[0-9;]*m','',open(B+'reds-j3e.txt').read()))
lad=reds(B+'logs/ladders-base.json')
print(len(me),len(c1),len(b1))
for k,v in sorted(me.items()):
    n=k in lad or (k[1] in base or k[1].split(' ',3)[-1] in base)
    w=re.sub(r'\s+',' ',v)
    ok=(k in lad and lad[k]==v) or w[:110] in base
    if not ok or k not in c1: print('??' , k, v,'| in base name',n,'| in c1',k in c1, c1.get(k)==v)
print('gone vs c1',[k for k in c1 if k not in me])
