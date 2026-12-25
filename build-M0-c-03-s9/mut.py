import subprocess,shutil,filecmp,time
T='/home/user/maps-architecture/plat'; M='/home/user/maps-scratch/waves/selfcheck-build-M0-c-03-fix-s9/plat'; D='/home/user/maps-scratch/waves/build-M0-c-03-s9'
f='packages/layout/src/backbone/stage.ts'
src=open(f'{T}/{f}').read()
F="lattice.spacingCm).find((e) => !faces"
R="""        routes.push(part);
        outwards.push({ ordinal: g.ordinal, nodes: [r.nodes[gi], ...nodes] });
      }
"""
muts={'X-1':(F,"lattice.spacingCm).filter((_e, _i, all) => !faces.some((ring) => segmentMeetsRing(ring, last.at, all[all.length - 1].at))).find((e) => !faces"),
'X-2':(R,"""        routes.push(part);
      }
      outwards.push({ ordinal: g.ordinal, nodes: [r.nodes[gi], ...nodes] });
""")}
for n,(a,b) in muts.items():
    assert src.count(a)==1,(n,src.count(a))
    open(f'{M}/{f}','w').write(src.replace(a,b))
    t=time.time()
    with open(f'{D}/{n}.log','w') as o: rc=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--reporter=verbose','packages/layout/test/backbone/outward.test.ts'],cwd=M,stdout=o,stderr=subprocess.STDOUT).returncode
    shutil.copyfile(f'{T}/{f}',f'{M}/{f}')
    print(n,'rc',rc,'restored',filecmp.cmp(f'{T}/{f}',f'{M}/{f}',shallow=False),round(time.time()-t),flush=True)
open(f'{D}/mut.done','w').write('')
