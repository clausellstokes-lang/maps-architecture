cd /home/user/maps-scratch/waves/build-M0-b-03-s13/probe/plat
C=/home/user/maps-scratch/waves/build-M0-b-03-s13/census
t() { node --conditions=plat-source --import tsx bench/test/zz/towns.mts "$1" "$2" "$C/$3" "$4" "$5" >> "$C/$3.log" 2>&1; }
( t flat 1-3 city.jsonl new s9; t river 1-3 city.jsonl new s9; t relief-60 2-5 city.jsonl new s9; t relief-60c 18,39 city.jsonl new s9; t relief-3000 1,3,7 city.jsonl new s9; t relief-3000c 49 city.jsonl new s9; t fusion 3 city.jsonl new s9 ) &
( t flat 4-6 city.jsonl new s9; t river 4-6 city.jsonl new s9; t relief-60 6-9 city.jsonl new s9; t relief-60c 89,100 city.jsonl new s9; t relief-3000 16,26,98 city.jsonl new s9; t relief-3000c 100 city.jsonl new s9 ) &
wait
touch $C/city.done
( for f in new arena; do t flat@t 1-10 pairs.jsonl $f s9; t river@t 1-10 pairs.jsonl $f s9; done ) &
( for f in new arena; do t relief-60@t 1-10 pairs.jsonl $f s9; t fusion@t 1-10 pairs.jsonl $f s9; done ) &
wait
touch $C/pairs.done
