import json,sys
W=['buildOverlay','insertChain','attempt','rewalk','query','gridCandidates','orient2d','faceWalk','pointLocate','segmentDepartureBound','distToRing','footOn','boundaryCrossings','levelSet','solve','legal','tryInsert','removeEdges','rollback','reoffset']
for f in sys.argv[1:]:
    d=json.load(open(f)); print('##',f)
    ks=['S3wall','S4 rest','S5b','S5a','S5c','S5d']
    print(''.ljust(22),*[k.rjust(12) for k in ks])
    for w in W: print(w.ljust(22),*[str(d.get(k,{}).get(w,0)).rjust(12) for k in ks])
