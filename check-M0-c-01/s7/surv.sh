# the survivors' own probes: M14 on the tie sites (mc), M18 on the off-midpoint calls (md), then M19 on the river sweep 1-400 (md); each restored and compared
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-01/s7; T=/home/user/maps-architecture/plat
python3 $D/mutants.py restore $D/mc/plat; python3 $D/mutants.py apply M14 $D/mc/plat && bash $D/probe2.sh mc own2 tie 3,5 tie-M14; python3 $D/mutants.py restore $D/mc/plat
python3 $D/mutants.py restore $D/md/plat; python3 $D/mutants.py apply M18 $D/md/plat && bash $D/probe2.sh md own2 offmid 3,5,11 offmid-M18; python3 $D/mutants.py restore $D/md/plat
python3 $D/mutants.py apply M19 $D/md/plat && bash $D/probe2.sh md own sweep river,1,400 river-M19; python3 $D/mutants.py restore $D/md/plat
for m in mc md; do for f in gates lattice levelset routes slice types; do cmp $D/$m/plat/packages/layout/src/siting/$f.ts $T/packages/layout/src/siting/$f.ts || echo "NOT RESTORED $m $f"; done; done
echo restored-and-compared
touch $D/store2/surv.done
