# named.py : every test red on the tree and green on the base -> named.txt (file, title, first difference, again alone?, the patch the folder tells)
import json,glob,os,re
W='/home/user/maps-scratch/waves/gi-runs/'
def read(d):
    red,green={},set()
    for f in glob.glob(W+d+'/*.json'):
        try: r=json.load(open(f))
        except Exception: continue
        for t in r['testResults']:
            n=t['name'].split('/plat/')[-1]
            for a in t['assertionResults']:
                k=(n,a['fullName'])
                if a['status']=='failed': red[k]=re.sub(r'\x1b\[[0-9;]*m','',' '.join(a.get('failureMessages') or ['']))[:400].split('\n    at ')[0].replace('\n',' ')
                elif a['status']=='passed': green.add(k)
            if t['status']!='passed' and not any(a['status']=='failed' for a in t['assertionResults']): red[(n,'(the file itself)')]=str(t.get('message',''))[:300].replace('\n',' ')
    return red,green
T,_=read('tree'); B,bg=read('base'); A,ag=read('tree-again')
def patch(n):
    for a,b in (('kernel/test/insert/','M0-a-05 S21/S22'),('kernel/test/tx/','M0-a-06 S13'),('kernel/test/warp/','M0-a-13 S4'),('kernel/test/faces/','M0-a-07 S5'),('kernel/test/invariants/','M0-a-06 S13')):
        if a in n: return b
    return 'the folder does not tell'
rows=[]; both=0
for k,m in T.items():
    if k in B: both+=1; continue
    st='red again alone' if k in A else 'GREEN alone (load or time)' if k in ag else 'not run again yet'
    base='green on the base' if k in bg or k[1]=='(the file itself)' else 'NOT RUN on the base yet'
    rows.append((patch(k[0]),k[0],k[1],st,base,m))
rows.sort(); miss=[]
for d in ('tree','base'):
    try: j=[l.split('\t')[0] for l in open(W+d+'/jobs.tsv')]; miss.append(f"{d}: {sum(os.path.exists(W+d+'/'+x+'.json') for x in j)} of {len(j)} jobs reported")
    except OSError: miss.append(d+': not begun')
with open(W+'named.txt.new','w') as o:
    o.write(f"PLAT_FUZZ_RUNS=10; {'; '.join(miss)}; {len(T)} red on the tree, {both} of them red on the base too; {len(rows)} below\n\n")
    last=None
    for p,n,t,st,b,m in rows:
        if p!=last: o.write(f'== {p}\n'); last=p
        o.write(f'{n}\n   {t}\n   {st}; {b}\n   {m}\n')
os.replace(W+'named.txt.new',W+'named.txt')
