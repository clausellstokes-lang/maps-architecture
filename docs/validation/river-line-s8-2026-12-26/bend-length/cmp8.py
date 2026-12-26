import json,glob,sys,statistics as st,math
L=lambda t:{d['id']:d for f in glob.glob(f'L{t}-?.jsonl') for d in map(json.loads,open(f))}
A,B=L(sys.argv[1]),L(sys.argv[2]); J={r['id']:r for r in json.load(open(f'bends-{sys.argv[1]}.json'))}
cl=lambda i:'off map' if not J[i]['mid'] else 'small' if J[i].get('small') else '<25' if J[i]['mid']<25 else '25-43' if J[i]['mid']<43 else '>43'
from collections import Counter
mv=[i for i in A if A[i]['dB']!=B[i]['dB']]; print('moved',len(mv),dict(Counter(map(cl,mv))),'25-43 moved:',[(i,round(J[i]['mid']),B[i]['main'].get('sp')) for i in mv if cl(i)=='25-43'][:12])
print('thrown',[(i,B[i].get('thrown') or B[i].get('refused')) for i in B if B[i].get('thrown') or B[i].get('refused')],'fit lost',[i for i in A if A[i]['rivers'][0]['fits'] and not B[i]['rivers'][0]['fits']],'core lost',[i for i in A if A[i]['rivers'][0]['reachesCore'] and not B[i]['rivers'][0]['reachesCore']],'fit won',[i for i in A if not A[i]['rivers'][0]['fits'] and B[i]['rivers'][0]['fits']],'msH',[round(st.mean(d['msH'] for d in D.values())) for D in(A,B)])
