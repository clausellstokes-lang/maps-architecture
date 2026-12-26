import json,os
P='/home/user/maps-architecture/plat/'; D='/home/user/maps-scratch/waves/build-M0-b-03-s13/final/'
fs=sorted(os.path.relpath(t['name'],P) for t in json.load(open(D+'related/list.json'))['testResults'])
near=json.load(open(D+'near.json'))
own=[f for f in fs if f in near]; rest=[f for f in fs if f not in near]
# files that are never reached by an import but belong to the round's folders are in near already
for name,l in (('related',own),('others',rest)):
    for k in range(0,len(l),12): open(f'{D}{name}/c.{k//12:02d}','w').write('\n'.join(l[k:k+12])+'\n')
print(len(fs),len(own),len(rest)); open(D+'lists.done','w').write('')
