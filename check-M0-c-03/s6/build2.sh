S=/home/user/maps-scratch/waves/check-M0-c-03/s6
for m in tree base; do cd $S/$m/plat; corepack pnpm build > $S/$m-build.log 2>&1; echo $? > $S/$m-build.rc; done; touch $S/build2.done
