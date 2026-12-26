import json,sys
O='/home/user/maps-scratch/waves/trial-c01s21/'; B={r['town']:r for r in json.load(open(O+'base.count.json'))}
K=('wetm2','room','nostreet','s4un','n','gates','again','roles','bridge','over','near30','near26','apart','thrown','log','bugs')
m=0
for r in json.load(open(sys.argv[1])):
    b=B[r['town']]; same=r.get('d3')==b['d3'] and r.get('d4')==b.get('d4'); m+=not same
    if not same or len(sys.argv)>2: print(r['town'],'same' if same else 'moved',{k:(b.get(k),r.get(k)) if b.get(k)!=r.get(k) else r.get(k) for k in K if r.get(k) or b.get(k)})
print('moved',m)
