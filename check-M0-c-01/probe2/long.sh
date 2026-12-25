echo $$ > /home/user/maps-scratch/waves/check-M0-c-01/probe2/long.pid
D=/home/user/maps-scratch/waves/check-M0-c-01
P=/home/user/maps-architecture/plat
export D P
cd $P
printf '%s\n' 'river 18 104 105' 'relief60 9 15 88' 'rivert 130 131 132 133' | xargs -P 3 -I{} bash -c 'set -- {}; nice -n 5 $P/node_modules/.bin/tsx --conditions=plat-source $D/probe/long.mts $P "$@" > $D/probe2/long-$1.json 2> $D/probe2/long-$1.err; echo $? > $D/probe2/long-$1.rc'
touch $D/probe2/long.done
