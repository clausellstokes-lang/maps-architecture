import json,os
B='/home/user/maps-scratch/waves/build-M0-c-05-fix-s10/'
exec(open(B+'ana.py').read().split('A,B=sys.argv')[0])
B='/home/user/maps-scratch/waves/build-M0-c-05-fix-s10/'
part={'flat-1':'way:19','flat-149':'way:65','flat-45':'way:178','flat-53':'way:312','flat-59':'way:22','flat-65':'way:96','plain-11':'way:78','river-8':'way:205'}
rj=[[0,0],[0,0]]
for f in sorted(os.listdir(B+'c-town')):
    if f[:5] in('flat6','flat8','river6','river8') : continue
    if not os.path.exists(B+'c-base/'+f): continue
    a,b=(json.load(open(B+f'c-{m}/{f}')) for m in ('base','town'))
    for i,x in enumerate((a,b)):
        rj[i][0]+=sum(1 for g in x['rungs'] for q in g if q.startswith('reject')); rj[i][1]+=sum((g or {}).get('W_END_UNMARKED',0) for g in x['intermediates'])
    if f[:-5] in part:
        ra,rb=read(a),read(b); w=part[f[:-5]]
        # by place: an end beside a way is the same if its street has the same line
        la={str(a['lines'][x[0]]):x for x in ra['beside10']}; lb={str(b['lines'][x[0]]):x for x in rb['beside10']}
        print(f[:-5],'beside 5/10',len(ra['beside5']),len(ra['beside10']),'>',len(rb['beside5']),len(rb['beside10']),'gone',[v for k,v in la.items() if k not in lb],'new',[v for k,v in lb.items() if k not in la],'| the street ends',[s[1:4] for g in b['streets'] for s in g if s[0]==w],[x for x in rb['beside10'] if x[0]==w])
print('F-NUM rejects, unmarked: base',rj[0],'tree',rj[1])
