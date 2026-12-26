"""faces.py <dir>: coarse faces above top + floor, inside and outside, by town"""
import json,sys,glob,os,collections
def load(D):
    return {json.load(open(f))['name']:f for f in glob.glob(D+'/*.json')}
def info(f):
    d=json.load(open(f)); 
    if 'band' not in d: return d,None
    lim=d['band'][0]+d['band'][1]
    return d,dict(lim=lim,top=d['band'][1],inn=[x for x in d['faces'] if x['inside'] and x['ha']>lim],out=[x for x in d['faces'] if not x['inside'] and x['ha']>lim],mid=[x for x in d['faces'] if x['inside'] and x['ha']<=lim])
if __name__=='__main__':
    D=sys.argv[1]; n=t=tw=tm=tw2=0; fam=collections.Counter(); famt=collections.Counter()
    for nm in open('/home/user/maps-scratch/waves/trial-s12/all.txt').read().split('\n'):
        import re
        f=D+'/'+re.sub('[^A-Za-z0-9]+','-',nm)+'.json'
        if not nm or not os.path.exists(f): continue
        d,i=info(f); t+=1
        k=nm.split()[0]+(' test' if 'test=' in nm else ''); famt[k]+=1
        if i is None: print(nm,'NO BAND',d.get('error','')[:100],d.get('bugs')); continue
        if i['mid']: tm+=1
        if i['inn']: n+=len(i['inn']); tw+=1; fam[k]+=1; tw2+=sum(x['ha']>2*i['top'] for x in i['inn'])
        if '-v' in sys.argv and (i['inn'] or i['out']): print(nm,'lim %.1f'%i['lim'],'in',[x['ha'] for x in i['inn']],'out',[x['ha'] for x in i['out']])
    print('towns',t,'with',tw,'faces',n,'above twice',tw2,'towns with a face between top and limit',tm,dict(fam),dict(famt))
