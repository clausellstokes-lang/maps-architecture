import json,sys,colorsys
f,out=sys.argv[1],sys.argv[2]; box=[float(x)*100 for x in sys.argv[3:7]] if len(sys.argv)>6 else None
key='sim' if 'sim' in sys.argv else 'owner'
d=json.load(open(f)); e=d['ex'];F=e['faces'];cl=e['claimable']
P={h:(x,y) for h,o,x,y in e['half']}
own=d[key]; fl=d['report']['bandHa'][0]*1e8
ar={}
for i,o in enumerate(own):
  if o>=0: ar[o]=ar.get(o,0)+F[i]['a']
ins=[i for i in range(len(F)) if F[i]['side']=='inside']
if not box:
  xs=[P[h][0] for i in ins for r in e['rings'][i] for h in r];ys=[P[h][1] for i in ins for r in e['rings'][i] for h in r]
  box=[min(xs),min(ys),max(xs),max(ys)]
W=box[2]-box[0];H=box[3]-box[1];S=1600/W
s=['<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="%d" style="background:#fff">'%(H*S)]
def pt(p): return '%.1f,%.1f'%((p[0]-box[0])*S,(box[3]-p[1])*S)
for i in ins:
  o=own[i]
  if o>=0:
    r,g,b=colorsys.hls_to_rgb((o*0.381966)%1,.75 if ar[o]>=fl else .45,.6 if ar[o]>=fl else 1); c='rgb(%d,%d,%d)'%(r*255,g*255,b*255)
  elif F[i]['water']: c='#9cf'
  elif cl[i]: c='#000'
  else: c='#ddd'
  s.append('<path fill-rule="evenodd" fill="%s" d="%s"/>'%(c,' '.join('M'+' L'.join(pt(P[h]) for h in r)+'Z' for r in e['rings'][i])))
for h,rs in e['roles']:
  if h not in P or h^1 not in P: continue
  k={x.split(':')[0] for x in rs}; c=None;w=1
  if any(x.startswith('way:through') or x.startswith('way:primary') for x in rs): c,w='#a00',3
  elif 'way' in k: c,w='#e80',1.5
  if k&{'wall','wall_gate'}: c,w='#000',4
  elif 'setback' in k and not c: c,w='#777',1
  if c: s.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="%s" stroke-width="%s"/>'%(*pt(P[h]).split(','),*pt(P[h^1]).split(','),c,w))
s.append('</svg>'); open(out,'w').write('<html><body style="margin:0">'+''.join(s)+'</body></html>')
