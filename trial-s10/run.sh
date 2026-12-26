W=/home/user/maps-scratch/waves/trial-s10
one(){ m=$1; shift; mkdir -p $W/c-$m; cd /home/user/maps-scratch/s10-$m/plat/packages/layout && timeout 900 corepack pnpm exec tsx --conditions=plat-source census-s9/census.ts $W/c-$m "$@" >> $W/$m.log 2>&1; }
export -f one; export W
xargs -P 2 -I{} bash -c 'one {}' < $W/jobs
echo rc $? > $W/run.done
