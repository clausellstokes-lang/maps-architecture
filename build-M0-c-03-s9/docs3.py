f='/home/user/maps-architecture/plat/docs/build/checks/M0-c-03-notes.md'; s=open(f).read()
assert s.count('@@NEAR@@')==1
s=s.replace('@@NEAR@@',"""**NEAR** (`packages/layout/test/backbone`, full strength, `near.sh`, seed 697821214, the closing check's seed, on the final bytes): 14 files, 173 green and 23 red, by name and with the same words the 23 that stand on the base. **The four neighbour folders** (10 runs, seed 326566654): 88 files, 966 green and 42 red,
the 42 of the closing check's run by name. RELATED@1000 is not run (the round's entry). No test of the folder reads sources from disk (J812).

**Gates** (after the last edit): `install --frozen-lockfile` 0; `lint` 0 (probe-red ok); `build` 0; `corepack pnpm scan` 0 unreviewed.""")
open(f,'w').write(s)
