# the towns a candidate inside the plaza could reach: the small frames whole, and every S3 family again on the final sources
P=$1; O=$2; N=$3; D=/home/user/maps-scratch/waves/build-M0-c-01-s11; mkdir -p $O; echo $$ > $O.pid
{ for a in $(seq 1 100 901); do echo "S3 smallriver $(seq -s' ' $a $((a+99)))"; done; for a in 1 101 201; do echo "S3 rivert $(seq -s' ' $a $((a+99)))"; done; for a in 1 41 106 171 236; do echo "S3 relief60t $(seq -s' ' $a $((a+64)))"; done; echo "S3 flat $(seq -s' ' 1 20) 101 202 303"; echo "S3 river $(seq -s' ' 1 20) 101 202 303 190 413"; for f in flat240 flat300 flat400; do echo "S3 $f $(seq -s' ' 1 20)"; done; echo "S3 flat240 $(seq -s' ' 21 30)"; echo "S3 relief60 $(seq -s' ' 1 15)"; echo "S3 relief3000 $(seq -s' ' 1 15) 27 96"; } > $O/jobs
export P O D; cd $P
xargs -P $N -I{} bash -c 'set -- {}; node_modules/.bin/tsx --conditions=plat-source $D/probe/town2.mts $P $O "$@" >> $O/err.log 2>&1' < $O/jobs; touch $O/done
