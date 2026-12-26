import json,os
S='/home/user/maps-scratch/waves/build-M0-c-05-fix-s10/'
m=[]
for f in sorted(os.listdir(S+'c-town')):
    if json.load(open(S+'c-base/'+f)).get('s5')!=json.load(open(S+'c-town/'+f)).get('s5'): m.append(f[:-5].rsplit('-',1))
print(*[f'{a}:{b}' for a,b in m])
