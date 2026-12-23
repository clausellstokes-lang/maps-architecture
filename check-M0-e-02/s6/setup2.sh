S=/home/user/maps-scratch/waves/check-M0-e-02/s6
BASE=/home/user/maps-scratch/waves/check-M0-e-03/s7/mA/plat
for m in m1 m2 m3 mB; do bash $S/mkmirror.sh $m; done
for f in packages/site/src/hydro/index.ts packages/site/src/hydro/params.ts packages/site/src/hydro/strategy.ts; do cp $BASE/$f $S/mB/plat/$f; done
touch $S/setup2.done
