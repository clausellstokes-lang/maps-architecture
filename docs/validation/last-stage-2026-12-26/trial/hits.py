import json,glob,sys
for f in sorted(glob.glob(sys.argv[1]+'/**/*.json*',recursive=True)):
    for l in open(f):
        try: d=json.loads(l)
        except Exception: continue
        if not isinstance(d,dict): continue
        def walk(o,t):
            if isinstance(o,dict):
                for k,v in o.items():
                    if k in sys.argv[2:] and v: print(d.get('town'),k,str(v)[:230])
                    elif isinstance(v,dict): walk(v,t)
        walk(d,0)
