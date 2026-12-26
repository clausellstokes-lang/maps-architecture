import sys,hashlib
for p in sys.argv[1:]:
    b=open(p,'rb').read(); print(hashlib.sha1(b'blob %d\0'%len(b)+b).hexdigest()[:8],p)
