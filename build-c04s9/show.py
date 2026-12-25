import json,sys
D='/home/user/maps-scratch/waves/build-c04s9/out/'
for f in sys.argv[1:]:
    r=json.load(open(D+f+'.json')); print(r['town'],r['ok'],r.get('why',''),r['nudges'])
    for s in r.get('stages',[]):
        print(' ',{k:v for k,v in s.items() if k not in('gate',)}); 
        for g in s.get('gate',[]): print('     ',g)
