import json,sys
D='/home/user/maps-scratch/waves/build-M0-c-02-s9/chain2/related'
r=json.load(open(D+'/list.json')); fs=sorted({t['name'].split('/plat/')[-1] for t in r['testResults']})
for i in range(0,len(fs),12): open(f'{D}/{i//12:02d}.files','w').write(' '.join(fs[i:i+12]))
print(len(fs),'files')
