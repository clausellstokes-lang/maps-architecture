import json
D='/home/user/maps-scratch/waves/build-M0-c-04-fix-s14/probe/'
J=json.load(open(D+'ref1.json'))
json.dump([dict(o,between=True) for o in J],open(D+'ref1b.json','w'))
