import json
r=json.load(open('/home/user/maps-scratch/waves/build-M0-e-02-s7/chain/list.json'))
fs=sorted({t['name'] for t in r['testResults']}); D='/home/user/maps-scratch/waves/build-M0-e-02-s7/chain/related/'
print(len(fs),'files')
for k in range(0,len(fs),12): open(f'{D}{k//12:03d}.txt','w').write('\n'.join(fs[k:k+12])+'\n')
