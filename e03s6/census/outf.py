import json
for l in open('/home/user/maps-scratch/waves/e03s6/families.out'):
    x=l.rstrip('\n').split('\t')
    if len(x)==7 and x[3]=='goes on':
        o=json.loads(x[6]); print(x[1],x[2],'| after the last own water:',x[4],'| outfalls',o['mine'],'off bank',o['offCm'],'| end at edge',o['courseEndsAtEdge'],'end-own m',o['endM'],'| cells beyond',o['beyondCells'],'moved m',o['beyondMovedM'])
