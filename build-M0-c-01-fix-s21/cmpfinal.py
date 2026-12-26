import json,sys,glob,csv
F='/home/user/maps-architecture/docs/validation/walls-and-gates-2026-12-26/m0-c-01/'
ref={r['town']:r for r in csv.DictReader(open(F+(sys.argv[2] if len(sys.argv)>2 else 'final.tsv')),delimiter='\t')}
n=d=0
for f in glob.glob(sys.argv[1]+'/*.json'):
    r=json.loads(open(f).readline()); t=f.split('/')[-1][:-5]; n+=1
    if (r.get('d3') or '')!=ref[t]['d3'] or (r.get('d4') or '')!=(ref[t]['d4'] or ''): d+=1; print(t,r.get('d3'),ref[t]['d3'],r.get('d4'),ref[t]['d4'],r.get('thrown'))
print(n,'towns',d,'differ')
