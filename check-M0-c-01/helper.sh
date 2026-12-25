echo $$ > /home/user/maps-scratch/waves/check-M0-c-01/helper.pid
D=/home/user/maps-scratch/waves/check-M0-c-01
P=/home/user/maps-architecture/plat
export D P
cd $P
# the census jobs from the last to the first, one process: the chain's own xargs runs them from the first with two (the budget printed 2 when it began);
# a record that exists is not derived again, so the two meet in the middle
tac $D/census.jobs | xargs -P 1 -I{} bash -c 'set -- {}; s=$1; shift; TWICE=$([ "$s" = own-s3 ] && echo 1 || echo 0) nice -n 5 $P/node_modules/.bin/tsx --conditions=plat-source $D/probe/town.mts $P $D/census/$s "$@" >> $D/census-helper.log 2>&1'
echo $? > $D/helper.rc
touch $D/helper.done
