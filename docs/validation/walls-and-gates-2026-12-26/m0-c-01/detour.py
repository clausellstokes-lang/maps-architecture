"""python3 detour.py <folder> <count.json> : how far the bridge's road runs from its front place to the deck over the straight way, second looks and first ones"""
import json,math,sys
O='/home/user/maps-scratch/waves/trial-c01s21/'
B={r['town']:r for r in json.load(open(O+'base.count.json'))}; out=[]
for r in json.load(open(sys.argv[2])):
  if r.get('bridge') in(None,'none'): continue
  d=json.load(open(sys.argv[1]+'/'+r['town']+'.json')); q=[x for x in d['routes'] if x['o']==0][0]; pts=q['pts'][q['pick']:]
  k=[x for x in d['decks'] if x[0]==r['bridge']][0]; m=((k[1][0]+k[2][0])/2,(k[1][1]+k[2][1])/2)
  i=min(range(len(pts)),key=lambda i:math.dist(pts[i],m)); L=sum(math.dist(a,b) for a,b in zip(pts[:i],pts[1:i+1])); S=math.dist(pts[0],m)
  out.append((round((L-S)/100),r['town'],round(L/100),round(S/100),'second' if B[r['town']]['bridge']=='none' else 'square' if B[r['town']]['bridge'] is None else 'first'))
out.sort(reverse=True); print(len(out)); [print(x) for x in out[:22]]
