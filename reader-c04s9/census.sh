cd /home/user/maps-scratch/waves/reader-c04s9
for v in base2 w; do ./run.sh $v s5ab river30:default:9 $(cat f240.txt); done
for v in base2 w; do ./run.sh $v s5ab $(for s in $(seq 1 15); do echo r3000:default:$s; done); done
for v in base2 w; do ./run.sh $v s5ab $(for s in $(seq 1 15); do echo river:default:$s; done); done
./run.sh w s5ab $(for s in 2 3 4 5 6 7 8 10 13 14; do echo r60:default:$s; done)
./run.sh base2 s5ab $(for s in 2 3 4 5 6 7 8 10 13 14; do echo r60:default:$s; done)
