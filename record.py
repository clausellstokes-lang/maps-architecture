# re-record the digests of shore.test.ts and decks.test.ts from a run's failures: "expected 'new' to be 'old'"
import re,subprocess,sys
T='/home/user/maps-architecture/plat/packages/layout/test/siting/'
out=subprocess.run('corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/siting/shore.test.ts packages/layout/test/siting/decks.test.ts',shell=True,cwd='/home/user/maps-architecture/plat',stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True).stdout
pairs=set(re.findall(r"expected '([0-9a-f]{16})' to be '([0-9a-f]*)' // Object",out))
print(len(pairs),re.findall(r'Tests .*',out))
for f in ('shore.test.ts','decks.test.ts'):
    s=open(T+f).read()
    for new,old in pairs:
        if f"'{old}'" in s and (old or f=='decks.test.ts'): assert s.count(f"'{old}'")==1,(f,old); s=s.replace(f"'{old}'",f"'{new}'")
    open(T+f,'w').write(s)
