"""python3 j3bcmp.py <before folder> <after folder> : towns S1 to S5 laid on two trees, by eye: walls, gates, later roads, streets outside"""
import json,sys,glob,os
A,B=sys.argv[1:3]
def rd(p):
    try: return json.loads(open(p,encoding='utf-8').read().strip().split('\n')[-1])
    except Exception as e: return None
n=0
for f in sorted(glob.glob(B+'/*.jsonl')):
    k=os.path.basename(f)[:-6]; a,b=rd(A+'/'+k+'.jsonl'),rd(f); n+=1
    if b is None: print(k,'NO RESULT'); continue
    def s(d):
        if d is None: return 'none'
        return 'walls %d gates %s water %s unserved %s fail %s'%(len(d['walls']),'/'.join(str(len(w['main'])) for w in d['walls']),'/'.join(str(len(w['water'])) for w in d['walls']),len((d['s3'] or {}).get('unserved') or []),d.get('failures'))
    if s(a)!=s(b): print(k,'|',s(a),'->',s(b))
print(n,'towns')
