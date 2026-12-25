S=/home/user/maps-scratch/waves/build-M0-b-03-s10; echo $$ > $S/chain3.pid
until [ -e $S/chain2.done ]; do sleep 5; done
python3 $S/mutants2.py layout >> $S/mut2.txt 2>&1
python3 $S/mutants2.py river M1a >> $S/mut2.txt 2>&1
python3 $S/mutants2.py towns >> $S/mut2.txt 2>&1
python3 $S/mutants2.py river M1b >> $S/mut2.txt 2>&1
touch $S/chain3.done
