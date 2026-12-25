import json,os
D='/home/user/maps-scratch/waves/build-M0-c-01-s11/'
mv={}
for fam in sorted(os.listdir(D+'census-3')):
    p=D+'census-3/'+fam
    if not os.path.isdir(p): continue
    same=0; m=[]
    for f in os.listdir(p):
        q=D+'census-after/'+fam+'/'+f
        if not os.path.exists(q): continue
        a=json.load(open(p+'/'+f)); b=json.load(open(q))
        if a.get('digest')==b.get('digest') and a.get('digest'): same+=1
        else: m.append(int(f[:-5]))
    print(fam,'same',same,'moved',len(m),sorted(m)[:40]); mv[fam]=sorted(m)
json.dump(mv,open(D+'moved.json','w'))
