cd /home/user/maps-scratch/spec-wt/plat
for v in A B C D ABCD ${EXTRA}; do git checkout -q packages; python3 ../../probe/proto.py $v; npx tsx --conditions=plat-source bench/src/profile/zz-build.ts ../../probe/$v.mjs 2>&1 | grep -v warn; done; git checkout -q packages; ls -la ../../probe/*.mjs
