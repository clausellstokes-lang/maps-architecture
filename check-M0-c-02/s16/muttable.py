import os,re,glob
D='/home/user/maps-scratch/waves/check-M0-c-02/s16/mut'
def short(l):
    f,rest=l.split(' > ',1); name,msg=(rest.split(' || ',1)+[''])[:2]
    name=name.replace("LINE 3: a gate whose straight side the laws cut is put again on the sides that are there ","").replace("LINE 1: the course follows a curved shore by the shore's own corners ","").replace("LINE 2: a bank the edge comes back to stands for the edge in the band ","")
    m=re.match(r'([A-Za-z0-9\-]+(?: has its course)?)[:,]',name)
    key=name.split(':')[0][:46] if ':' in name[:50] else name[:46]
    return f.replace('.test.ts','')+': '+key, msg
for p in sorted(glob.glob(D+'/*.rc')):
    mid=os.path.basename(p)[:-3]; rc=open(p).read().strip()
    reds=[l for l in open(D+'/'+mid+'.reds').read().split('\n') if l] if os.path.exists(D+'/'+mid+'.reds') else []
    timed=[l for l in reds if 'timed out' in l.lower()]
    keys=[]
    for l in reds:
        k,_=short(l)
        if k not in keys: keys.append(k)
    print(f"{mid} | rc {rc} | {'SURVIVED' if rc.startswith('0 ') else 'red'}{' TIMEOUT!' if timed else ''} | "+'; '.join(keys))
