#!/usr/bin/env python3
# blobid.py <file>...: each file's git blob id and whether the object store of the checkout holds it (loose file or pack index). No git command.
import hashlib,sys,os,glob,struct,bisect
G='/home/user/maps-architecture/.git/objects'
idx=[]
for p in glob.glob(G+'/pack/*.idx'):
    b=open(p,'rb').read()
    assert b[:4]==b'\xfftOc'
    n=struct.unpack('>I',b[8+255*4:8+256*4])[0]
    idx.append((b,n))
def held(h):
    if os.path.exists(f'{G}/{h[:2]}/{h[2:]}'): return 'loose'
    raw=bytes.fromhex(h)
    for b,n in idx:
        lo,hi=0,n
        base=8+256*4
        while lo<hi:
            m=(lo+hi)//2; s=b[base+m*20:base+m*20+20]
            if s<raw: lo=m+1
            else: hi=m
        if lo<n and b[base+lo*20:base+lo*20+20]==raw: return 'pack'
    return 'NOT HELD'
for f in sys.argv[1:]:
    d=open(f,'rb').read()
    h=hashlib.sha1(b'blob %d\0'%len(d)+d).hexdigest()
    print(h, held(h), f)
