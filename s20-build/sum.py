import json,sys,glob,os
B='/home/user/maps-scratch/waves/s20-build/'
def load(d):
    o={}
    for f in glob.glob(B+d+'/*.json'):
        r=json.load(open(f)); o[r['name']]=r
    return o
n=load(sys.argv[1]); b=load(sys.argv[2]) if len(sys.argv)>2 else {}
def show(o,t):
    print('==',t,len(o))
    print(' refused:',{k:r['refused'] for k,r in o.items() if r['refused']})
    print(' warned:',{k:r['warnings'] for k,r in o.items() if any(r['warnings'].values())})
    print(' roads',sum(r.get('roads',0) for r in o.values()),'picks',sum(r.get('picks',0) for r in o.values()),'unserved',{k:r['unserved'] for k,r in o.items() if r.get('unserved')})
    print(' near<60:',{k:[x for x in r['near'] if x is not None and x<60] for k,r in o.items() if any(x is not None and x<60 for x in r.get('near',[]))})
    print(' parts>1:',{k:r['parts'] for k,r in o.items() if len(r.get('parts',[]))>1}, 'notInOutline',{k:r['notInOutline'] for k,r in o.items() if r.get('notInOutline')})
    g=[(k,r['gates']) for k,r in o.items() if r.get('gates')]
    print(' watergates',sum(len(x) for _,x in g),'split',sum(1 for _,x in g for y in x if y!=1),[k for k,x in g if any(y!=1 for y in x)])
    op={k:round(sum(v[0] for q,v in r.get('open',{}).items() if not q.startswith(('wall_strip','plaza','water','setback'))),3) for k,r in o.items()}
    print(' open inside:',{k:v for k,v in op.items() if v>0.0005}, set(q for r in o.values() for q in r.get('open',{})))
show(n,sys.argv[1])
if b:
    show(b,sys.argv[2])
    c=[k for k in n if k in b]
    print('walled differ',[k for k in c if n[k].get('walled')!=b[k].get('walled')])
    print('last same',[k for k in c if n[k].get('lastDigest')==b[k].get('lastDigest')])
    print('far',{k:(b[k].get('farHa'),n[k].get('farHa')) for k in sorted(c) if n[k].get('farHa') is not None})
    print('order moved',{k:([x[0] for x in b[k]['outside']],[x[0] for x in n[k]['outside']]) for k in c if n[k].get('outside') and [x[0] for x in b[k]['outside']]!=[x[0] for x in n[k]['outside']]})
    print('nd differ',{k:(b[k].get('nd'),n[k].get('nd')) for k in c if n[k].get('nd')!=b[k].get('nd')})
