echo $$ > /home/user/maps-scratch/waves/check-M0-c-01/probe2/run.pid
D=/home/user/maps-scratch/waves/check-M0-c-01
P=/home/user/maps-architecture/plat
export D P
cd $P
printf '%s\n' 'smallriver 670' 'smallriver 631' 'rivert 130' 'relief60 88' 'river 18' 'relief60 15' 'relief60 9' | xargs -P 3 -I{} bash -c 'set -- {}; nice -n 5 $P/node_modules/.bin/tsx --conditions=plat-source $D/probe/open.mts $P $1 $2 > $D/probe2/$1-$2.json 2> $D/probe2/$1-$2.err; echo $? > $D/probe2/$1-$2.rc'
touch $D/probe2/run.done
