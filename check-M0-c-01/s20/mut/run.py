import subprocess,os
D='/home/user/maps-scratch/waves/check-M0-c-01/s20'; M='/home/user/maps-scratch/waves/check-M0-c-01/m5'; T='/home/user/maps-architecture/plat'
F='/packages/layout/src/siting/bank.ts'
k='beyond(near, far, quay)).slice'
ov='!(besideDeck(a) && besideDeck(b)) ? Infinity : quayside(e, a, b)'
MU={'a-sign':(k,'beyond(near, far, -quay)).slice'),'d-L4p':(ov,'!(besideDeck(a) && besideDeck(b)) ? quayside(e, a, b) : quayside(e, a, b)'),'b-ends':(k,'beyond(far, near, quay)).slice'),'c-at-end':(k,'near).slice'),
'e-plan-order':('const [near, far, at] = own[a] === 1 ? [d.a, d.b, a] : [d.b, d.a, b];','const [near, far, at] = [d.a, d.b, a];'),'f-one-end':('!(besideDeck(a) && besideDeck(b))','!(besideDeck(a) || besideDeck(b))'),'g-twice':(k,'beyond(near, far, 2 * quay)).slice')}
src=open(T+F).read()
for i,(a,b) in MU.items():
    if os.path.exists(f'{D}/mut/{i}.rc'): continue
    assert src.count(a)==1,(i,src.count(a))
    open(M+F,'w').write(src.replace(a,b))
    with open(f'{D}/mut/{i}.log','w') as l: rc=subprocess.call(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','packages/layout/test/siting/bank.test.ts','-t','LINE 4'],cwd=M,stdout=l,stderr=subprocess.STDOUT)
    open(M+F,'w').write(src); open(f'{D}/mut/{i}.rc','w').write(f'{rc}\n')
