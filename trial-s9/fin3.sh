export PATH=/root/.local/bin:/opt/node24/bin:$PATH; T=/home/user/maps-scratch/waves/trial-s9; cd $T
bash fam.sh fin3
(for k in 1 2 3; do node reader/fz-fin3.mjs fuzz $((k*7919+11)) 20000; done > reader/f-fin3.txt 2>reader/f-fin3.err) &
python3 mut.py > log/mut3.log 2>&1; echo $? > log/mut3.rc; wait; touch fin3.done
