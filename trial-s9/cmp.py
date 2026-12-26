import sys,json
from sum import load,named
A=load(sys.argv[1]); B=load(sys.argv[2]); full=len(sys.argv)>3
print('compared',len(set(A)&set(B)))
old=set(l.strip() for l in open('/home/user/maps-scratch/waves/e03s6/census/old.txt')); new=set(l.strip() for l in open('/home/user/maps-scratch/waves/e03s6/census/new41.txt'))
key=lambda r:(r.get('dOut'),r.get('dL0'),r.get('refused'))
mv=[i for i in B if i in A and key(A[i])!=key(B[i])]
print('moved runs',len(mv),'L0 moved',sum(A[i]['dL0']!=B[i]['dL0'] for i in mv),'terrain moved',sum(A[i]['d']['terrain']!=B[i]['d']['terrain'] for i in mv),'by part',{k:sum(A[i]['d'][k]!=B[i]['d'][k] for i in mv) for k in A[mv[0]]['d']} if mv else '')
dr=lambda r:{(d['id'],d['reason']) for d in r['dropped']}
for i in mv:
    if dr(A[i])!=dr(B[i]): print('DROPPED',i,'gone',dr(A[i])-dr(B[i]),'new',dr(B[i])-dr(A[i]),[f['why'] for f in B[i]['fallbacks'] if (f['id'],'refused') in dr(B[i])-dr(A[i])])
    if A[i]['retried']!=B[i]['retried']: print('RETRIED',i,A[i]['retried'],B[i]['retried'])
rows=[]
for i in mv:
    a={t['id']:t for t in A[i]['t']}; b={t['id']:t for t in B[i]['t']}
    for q in sorted(set(a)|set(b)):
        if A[i]['rings'].get(q)==B[i]['rings'].get(q): continue
        tag=i.split(' ',1)[1]+'\t'+q; x=a.get(q);y=b.get(q)
        rows.append((i,q[6:],'OLD' if tag in old else 'NEW' if tag in new else '-',x and x['kept'],y and y['kept'],y and y['made'],y and round(y['kept']/y['made'],3),y and round((y['kept']+named(y))/y['made'],3),x and x['mend'][1:],y and y['mend'][1:]))
    for q in A[i]['rings']:
        if not q.startswith('water:trib') and A[i]['rings'][q]!=B[i]['rings'].get(q): print('OTHER BODY',i,q)
print('bodies moved',len(rows),{k:sum(r[2]==k for r in rows) for k in('OLD','NEW','-')})
if full:
    for r in rows: print(*r[:8],'|',(r[8] or [''])[0][30:],'=>',(r[9] or [''])[0][30:],sep=' ; ')
