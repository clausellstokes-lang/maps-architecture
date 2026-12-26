import json,sys
for f in sys.argv[1:]:
    try: d=json.load(open(f))
    except Exception as e: print(f,'-',type(e).__name__); continue
    print(f.split('/')[-1],{k:d.get(k) for k in ('seqs','removals','batches','seats','moved','refused','refusedSeq','refusedWith','refusedWithout','parties','digest','differs','midDiffers','coarseDiffers','probs','over142','orders','orderDiffers','endUnequal','rows') if d.get(k) not in (None,{},0)}, [k for k in d.get('codes',{}) if 'THROW' in k])
