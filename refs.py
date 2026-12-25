import json,glob
D='/home/user/maps-scratch/waves/build-M0-c-01-s11/'
import sys
st=sys.argv[1] if len(sys.argv)>1 else 'census-after'
n={}
for f in glob.glob(D+st+'/*/*.json'):
    r=json.load(open(f)); k=r['family']; a=n.setdefault(k,[0,0,0,0,0]); a[0]+=1
    s=r.get('slice') or {}; a[2]+=s.get('dropped',0); a[3]+=s.get('unserved',0); a[4]+=sum(1 for c in (s.get('nearCm') or []) if c)
    if r.get('bugs') or r.get('threw'): a[1]+=1; print(k,r['seed'],[b['stage']+' '+b['cls'] for b in r.get('bugs',[])],[d[:200] for d in r.get('details',[])],(r.get('threw') or '')[:200])
for k in sorted(n): print(k,'towns',n[k][0],'refused',n[k][1],'dropped',n[k][2],'unserved',n[k][3],'gates near',n[k][4])
