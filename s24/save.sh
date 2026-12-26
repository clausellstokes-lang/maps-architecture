#!/bin/bash
# saves the prototype (as patches) and the probes into the spec folder
F=/home/user/maps-architecture/docs/validation/spec-a05-s24-2026-12-26; P=/home/user/maps-scratch/spec-wt
mkdir -p $F/proto $F/probes $F/measured
git -C $P diff -- plat/packages/kernel/src > $F/proto/src.diff
git -C $P diff -- plat/packages/kernel/test > $F/proto/test.diff
cp $P/plat/packages/kernel/test/insert/step3-5/zz{12,geo,sound}.test.ts $F/probes/
for x in pair census dbl two shape rules self pts; do [ -f $P/plat/packages/kernel/test/insert/step3-5/zz$x.test.ts ] && cp $P/plat/packages/kernel/test/insert/step3-5/zz$x.test.ts $F/probes/; done
cp /home/user/maps-scratch/docs/validation/spec-a05-residual-2026-12-22/probes/zzlib.ts $F/probes/zzlib.ts
true
