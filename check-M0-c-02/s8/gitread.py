#!/usr/bin/env python3
# gitread.py <outdir> <path>...: the bytes of each path at the checkout's HEAD commit, read from the object store by python
# (read-only; no git command is run). Prints the commit id, and each path's blob id.
import zlib,sys,os,glob,struct,hashlib
R='/home/user/maps-architecture/.git'; G=R+'/objects'
packs=[]
for p in glob.glob(G+'/pack/*.idx'):
    b=open(p,'rb').read(); assert b[:4]==b'\xfftOc'
    n=struct.unpack('>I',b[8+255*4:8+256*4])[0]
    packs.append((b,n,p[:-4]+'.pack'))
def find(raw):
    for b,n,pk in packs:
        base=8+256*4; lo,hi=0,n
        while lo<hi:
            m=(lo+hi)//2
            if b[base+m*20:base+m*20+20]<raw: lo=m+1
            else: hi=m
        if lo<n and b[base+lo*20:base+lo*20+20]==raw:
            o32=base+n*20+n*4+lo*4; off=struct.unpack('>I',b[o32:o32+4])[0]
            if off&0x80000000:
                o64=base+n*20+n*4+n*4+(off&0x7fffffff)*8; off=struct.unpack('>Q',b[o64:o64+8])[0]
            return pk,off
    return None
files={}
def pdata(pk):
    if pk not in files: files[pk]=open(pk,'rb').read()
    return files[pk]
def delta(base,d):
    i=0
    def varint():
        nonlocal i; r=0; s=0
        while True:
            c=d[i]; i+=1; r|=(c&0x7f)<<s; s+=7
            if not c&0x80: return r
    varint(); n=varint(); out=bytearray()
    while i<len(d):
        c=d[i]; i+=1
        if c&0x80:
            off=0; sz=0
            for k in range(4):
                if c&(1<<k): off|=d[i]<<(8*k); i+=1
            for k in range(3):
                if c&(0x10<<k): sz|=d[i]<<(8*k); i+=1
            if sz==0: sz=0x10000
            out+=base[off:off+sz]
        else:
            out+=d[i:i+c]; i+=c
    assert len(out)==n; return bytes(out)
T={1:'commit',2:'tree',3:'blob',4:'tag'}
def at(pk,off):
    d=pdata(pk); i=off; c=d[i]; i+=1; t=(c>>4)&7
    while c&0x80: c=d[i]; i+=1
    if t==6:
        c=d[i]; i+=1; o=c&0x7f
        while c&0x80: c=d[i]; i+=1; o=((o+1)<<7)|(c&0x7f)
        bt,bd=at(pk,off-o); return bt,delta(bd,zlib.decompressobj().decompress(d[i:]))
    if t==7:
        ref=d[i:i+20]; i+=20; bt,bd=obj(ref.hex()); return bt,delta(bd,zlib.decompressobj().decompress(d[i:]))
    return T[t],zlib.decompressobj().decompress(d[i:])
def obj(h):
    p=f'{G}/{h[:2]}/{h[2:]}'
    if os.path.exists(p):
        raw=zlib.decompress(open(p,'rb').read()); hd,body=raw.split(b'\0',1); return hd.split()[0].decode(),body
    f=find(bytes.fromhex(h))
    if not f: raise SystemExit('object not held: '+h)
    return at(*f)
head=open(R+'/HEAD').read().strip()
if head.startswith('ref: '):
    ref=head[5:]
    if os.path.exists(R+'/'+ref): head=open(R+'/'+ref).read().strip()
    else: head=[l.split()[0] for l in open(R+'/packed-refs') if l.strip().endswith(ref)][0]
t,c=obj(head); assert t=='commit'
print('HEAD',head,c.split(b'\n\n',1)[1][:80].decode(errors='replace').split('\n')[0])
tree=c.split(b'\n')[0].split()[1].decode()
def entries(h):
    t,b=obj(h); assert t=='tree'; i=0; r={}
    while i<len(b):
        j=b.index(b' ',i); k=b.index(b'\0',j); r[b[j+1:k].decode()]=(b[i:j].decode(),b[k+1:k+21].hex()); i=k+21
    return r
out=sys.argv[1]
for path in sys.argv[2:]:
    h=tree
    for part in path.split('/'):
        e=entries(h)
        if part not in e: h=None; break
        h=e[part][1]
    if h is None: print('ABSENT',path); continue
    t,b=obj(h)
    assert hashlib.sha1(b'blob %d\0'%len(b)+b).hexdigest()==h
    if out!='-':
        os.makedirs(os.path.dirname(out+'/'+path),exist_ok=True); open(out+'/'+path,'wb').write(b)
    print(h,len(b),path)
