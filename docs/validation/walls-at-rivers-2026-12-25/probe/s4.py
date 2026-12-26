import json,sys
for l in open(sys.argv[1]):
    n=l.split()[0]; d=json.loads(open(f'/home/user/maps-scratch/out/fig/{n}.jsonl').readlines()[-1]); W=d.get('walls',[]); st=d.get('strips') or [None,None]
    sh=d.get('shared'); print(n,'b',d.get('boundM'),d['log'],d['thrown'][:120],'SHARED',[(round(x['lengthCm']/100),x['angles']) for x in sh] if isinstance(sh,list) else sh,'| gates',[(w['main'],w.get('n')) for w in W],'+',d.get('sharedGates'),'| off',[w['off'] for w in W],'| area/ask',[round(w['areaHa']/w['askHa'],2) for w in W if w.get('askHa')],'| least gap',[w['gap'] for w in W[1:]],'loose',[[round(x['lengthCm']) for x in s['loose']] if s else None for s in st[:2]],[w['course'] for w in W if w['course']])
