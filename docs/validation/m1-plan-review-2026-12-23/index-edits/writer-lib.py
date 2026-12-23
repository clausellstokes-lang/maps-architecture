"""collects the entries; checks their quoted old texts against the plan and the code"""
import sys; sys.dont_write_bytecode=True
import json,glob,os,re
REPO='/home/user/maps-architecture/'
F=REPO+'docs/build-prep/M1/'
IX=json.load(open(F+'M1-index.json')); I={i['id']:i for i in IX['items']}
W={};WG={}
for p in sorted(glob.glob(F+'work/*.json')):
    for x in json.load(open(p))['items']: W[x['id']]=x; WG[x['id']]=os.path.basename(p)
C=[]
def E(ids,sev,items,file,title,evidence,change,olds=(),keep=()):
    """olds: (kind,where,field,text): kind w=work item field, i=index item field, f=file under the plan folder, r=file under the repo"""
    C.append(dict(ids=ids.split('+'),sev=sev,items=items,file=file,title=title.strip(),evidence=evidence.strip(),change=change.strip(),olds=list(olds)))
def get(d,path):
    for k in re.findall(r'[A-Za-z_]+|\[\d+\]',path):
        d=d[int(k[1:-1])] if k.startswith('[') else d[k]
    return d
def full(a): return a if a.startswith('M1-') else 'M1-'+a
def check(verbose=False):
    bad=0
    for c in C:
        for o in c['olds']:
            kind=o[0]
            try:
                if kind=='w': t=get(W[full(o[1])],o[2])
                elif kind=='i': t=get(I[full(o[1])],o[2])
                elif kind=='f': t=open(F+o[1]).read()
                elif kind=='r': t=open(REPO+o[1]).read()
                elif kind=='x': t=json.dumps(get(IX,o[1]),ensure_ascii=False)
                else: raise Exception(kind)
            except Exception as e:
                print('BAD',c['ids'],o[:3],repr(e)); bad+=1; continue
            t=t if isinstance(t,str) else json.dumps(t,ensure_ascii=False)
            n=t.count(o[-1])
            if n!=1: print('COUNT',n,c['ids'],o); bad+=1
            # the old text must also stand in the change, so that the reader sees it
            if o[-1] not in c['change']: print('NOT QUOTED',c['ids'],o[-1][:120]); bad+=1
    return bad
