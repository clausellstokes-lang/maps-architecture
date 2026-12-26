import json,glob,sys
for f in sorted(glob.glob(sys.argv[1]+'/*.jsonl')):
    t=json.loads(open(f).readlines()[-1]); e=t.get('encl') or {}
    if t.get('thrown'): print(f.split('/')[-1],'THROWN',t['thrown'][:200]); continue
    print(f.split('/')[-1][:-6],'IN THE ENCLOSURE, OUTSIDE THE WALL',json.dumps(e.get('enOut')),'POCKETS NO ROAD REACHES',json.dumps(e.get('pocket')))
