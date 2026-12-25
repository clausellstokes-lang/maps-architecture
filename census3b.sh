# the towns a candidate inside the plaza could reach: the small frames whole, and every S3 family again on the final sources
P=$1; O=$2; N=$3; D=/home/user/maps-scratch/waves/build-M0-c-01-s11; mkdir -p $O; echo $$ > $O.pid
{ for r in "16 40" "41 65" "66 100"; do set -- $r; echo "S3 relief60 $(seq -s" " $1 $2)"; done; for r in "21 60" "61 100"; do set -- $r; echo "S3 river $(seq -s" " $1 $2)"; echo "S3 flat $(seq -s" " $1 $2)"; done; } > $O/jobs
export P O D; cd $P
xargs -P $N -I{} bash -c 'set -- {}; node_modules/.bin/tsx --conditions=plat-source $D/probe/town2.mts $P $O "$@" >> $O/err.log 2>&1' < $O/jobs; touch $O/done
