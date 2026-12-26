import json,glob
D='/home/user/maps-scratch/waves/check-M0-s-02-s2/'; W='/home/user/maps-scratch/waves/build-M0-s-02-s2/'
def rd(ps):
    r={};n=0
    for p in ps:
        for f in json.load(open(p))['testResults']:
            for a in f['assertionResults']:
                n+=a['status']=='passed'
                if a['status']=='failed': r[(f['name'].split('/plat/')[-1],a['title'])]=a['failureMessages'][0].split('\n')[0][:140]
    return r,n
tree,n1=rd([D+'replay-tree.json',D+'reloc-tree.json']); v1,n2=rd([D+'replay-v1.json',D+'reloc-v1.json']); his,_=rd(glob.glob(W+'others/*.json'))
print('tree',len(tree),'red',n1,'passed | v1',len(v1),'red',n2,'passed | builder',len(his))
print('only builder',sorted(set(his)-set(tree))); print('only mine',[(k,tree[k]) for k in sorted(set(tree)-set(his))])
print('red on v1:'); [print('  ',k,v,'| same on tree',tree.get(k)==v) for k,v in sorted(v1.items())]
s=open('/home/user/maps-architecture/plat/docs/build/checks/M0-s-02-notes.md').read()
print('reds not named in the notes',[k for k in his if k[1].replace('|','\\|') not in s or k[0] not in s])
