import re
W='/home/user/maps-scratch/waves/build-M0-c-02-s16/'
T='/home/user/maps-architecture/plat/packages/layout/test/enceinte/repair.test.ts'
s=open(T).read(); log=open(W+'repair-base.log').read()
for got,name in re.findall(r"expected '([0-9a-f]{16})' to be '@([^@]+)@'",log): s=s.replace(f'@{name}@',got)
open(T,'w').write(s); print(re.findall(r"@[A-Za-z0-9-]+@",s))
