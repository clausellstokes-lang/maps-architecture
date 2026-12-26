import json,glob
for f in sorted(glob.glob('/home/user/maps-scratch/waves/build-a06s15/out/v6m-*.json')):
    try: d=json.load(open(f))
    except Exception: continue
    bad={k:v for k,v in d.get('probs',{}).items() if k not in ('unequal as laid','as laid','before any removal')}
    print(f.split('/')[-1][4:-5], d.get('seqs'), d.get('removals',d.get('batches')), 'refused', d.get('refused') if not isinstance(d.get('refused'),dict) else sum(d['refused'].values()), d.get('refusedSeq'), d.get('refusedWith'), 'seats', d.get('seats',d.get('moved')),'digest', d.get('digest'), d.get('midDiffers'), d.get('orderDiffers'), d.get('r142'), 'BAD' if bad else '', bad, [k for k in d.get('codes',{}) if 'THROW' in k])
