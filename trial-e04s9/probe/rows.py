import json,glob,collections
D='/home/user/maps-scratch/waves/trial-e04s9/'; T={}
for v in('0','ABFD'):
    k=collections.Counter(); bad=[]
    for f in sorted(glob.glob(D+'rows2/*.json')):
        r=json.load(open(f))
        for l in r['vs'][v]['lanes']:
            k[l[0]]+=1
            if l[2]>0.05*l[1]: bad.append((r['name'],l))
    print(v,'towns',len(glob.glob(D+'rows2/*.json')),'lanes',dict(k),'with more than a twentieth of the length bare on both sides',bad)
