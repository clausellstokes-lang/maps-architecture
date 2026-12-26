"""the towns whose later roads (S5b) or S5 root differ between the two sides"""
import json,glob
load=lambda d:{x['town']:x for x in (json.load(open(f)) for f in glob.glob('/home/user/maps-scratch/waves/build-M0-c-03-s8/%s/*.json'%d))}
a,b=load('s5-base'),load('s5-tree'); k=sorted(set(a)&set(b)); print(len(a),len(b),'refusals',sum(bool(a[t]['refusals']) for t in k),sum(bool(b[t]['refusals']) for t in k))
wet=lambda x:[(r['way'],r['short']) for r in x.get('s5') or [] if r['short']>100]
print('short later roads base',sum(len(wet(a[t])) for t in k),'proto',sum(len(wet(b[t])) for t in k),'of',sum(len(a[t].get('s5') or []) for t in k))
for t in k:
    s4=a[t].get('digest')!=b[t].get('digest'); s5=(a[t].get('s5')!=b[t].get('s5')); r=a[t]['roots'].get('S5')!=b[t]['roots'].get('S5')
    if s4 or s5 or r or a[t]['refusals']!=b[t]['refusals']: print(t,'S4 moved' if s4 else '','later roads moved' if s5 else '','S5 root moved' if r else '',wet(a[t]),'->',wet(b[t]),a[t]['refusals'],b[t]['refusals'])
print('wet on both',[(t,wet(b[t])) for t in k if wet(b[t])])
