D=/home/user/maps-architecture/docs/validation/rivers-2026-12-26/s9; W=/home/user/maps-scratch/s9-wt; cd $W
{ git -C $W diff; git diff --no-index /dev/null plat/packages/site/test/water/hardening-s9.test.ts; } > $D/prototype.patch
grep -c '' $D/prototype.patch; git -C $W status --short
