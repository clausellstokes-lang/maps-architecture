import json,glob,sys
D='/home/user/maps-scratch/waves/build-e04s8/'
hits=[json.load(open(f)) for f in glob.glob(D+'chord-tree/*.json')]; base={json.load(open(f))['name']:json.load(open(f)) for f in glob.glob(D+'chord-base/*.json')}
g=[(r['name'],c) for r in hits for c in r.get('chords',[])]
bad=[(n,c) for n,c in g if c[1]!=1]; T=sorted({n for n,_ in bad})
bb=[(n,c) for n,r in base.items() for c in r.get('chords',[]) if c[1]!=1]
print(len(hits),'towns run;',sum(bool(r.get('chords')) for r in hits),'with a water gate;',len(g),'gates; parted',len(bad),'in',len(T),'towns; base on those',len(base),'parted',bb); print(T); print(bad)
