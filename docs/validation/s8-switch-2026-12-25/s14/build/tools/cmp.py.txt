import json,glob,os,sys
a,b=sys.argv[1:3]; tot=[0]*6
rem={}; land={}; codes={}
for f in sorted(glob.glob(b+'/*.jsonl')):
    n=os.path.basename(f)[:-6]; x=json.loads(open(f'{a}/{n}.jsonl').readline())['s8']; y=json.loads(open(f).readline())['s8']
    la={json.dumps(w) for w in x['lanes']}; lb={json.dumps(w) for w in y['lanes']}; ka={json.dumps(w['kerb']) for w in x['blocks']}; kb={json.dumps(w['kerb']) for w in y['blocks']}
    if la!=lb or ka!=kb: tot[4]+=1
    tot[0]+=len(la&lb); tot[1]+=len(la); tot[2]+=len(ka&kb); tot[3]+=len(ka)
    if len(sys.argv)>3 and (la^lb or ka^kb): print(n,'lanes -',sorted(la-lb)[:3],'+',sorted(lb-la)[:3],'blocks',len(ka-kb),len(kb-ka))
    for side,s in (('a',x),('b',y)):
        for d in s['dis']:
            for r in d['rungs']:
                w=r.get('why'); 
                if w: codes.setdefault(w.split(' ')[0],{'a':0,'b':0})[side]+=1
print('lanes kept',tot[0],'of',tot[1],'blocks kept',tot[2],'of',tot[3],'towns that differ',tot[4])
print({k:v for k,v in sorted(codes.items())})
