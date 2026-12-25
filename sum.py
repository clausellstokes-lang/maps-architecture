import json,glob,sys,collections
D='/home/user/maps-scratch/waves/build-M0-c-01-s9/'
def load(d):
    o={}
    for f in glob.glob(D+d+'/*/*.json'):
        r=json.load(open(f)); o[(r['family'],r['seed'])]=r
    return o
a,b=load(sys.argv[1]),load(sys.argv[2])
fam=sorted({k[0] for k in a}|{k[0] for k in b})
bad=lambda r:[x['stage']+' '+x['cls'] for x in r.get('bugs',[])]+(['THREW '+r['threw'][:200]] if r.get('threw') else [])
for f in fam:
    A={k:r for k,r in a.items() if k[0]==f}; B={k:r for k,r in b.items() if k[0]==f}
    both=set(A)&set(B)
    print(f,'before',len(A),'after',len(B),'refused before',sum(1 for k in both if bad(A[k])),'after',sum(1 for k in both if bad(B[k])))
    for k in sorted(both):
        if bad(A[k]) or bad(B[k]): print('   ',k[1],bad(A[k]),A[k].get('details'),'->',bad(B[k]),B[k].get('details'))
    S=[B[k]['slice'] for k in B if B[k].get('slice')]; SA=[A[k]['slice'] for k in A if A[k].get('slice')]
    if S: print('   after: worst outline corner',max((s['corners']['worst'],k) for k,s in ((k[1],B[k]['slice']) for k in B if B[k].get('slice'))),'over60',sum(1 for s in S if s['corners']['n']),'| before over60',sum(1 for s in SA if s['corners']['n']),'| land off',sum(1 for s in S if s['landCells']!=s['askedCells']),'dropped',sum(s['dropped'] for s in SA),'->',sum(s['dropped'] for s in S),'unserved',sum(s['unserved'] for s in SA),'->',sum(s['unserved'] for s in S))
