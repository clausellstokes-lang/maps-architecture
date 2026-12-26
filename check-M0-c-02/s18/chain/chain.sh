echo $$ > /home/user/maps-scratch/waves/check-M0-c-02/s18/chain/chain.pid
S=/home/user/maps-scratch/waves/check-M0-c-02/s18; D=$S/chain
step() { [ -f "$D/$1.rc" ] && return 0; bash "$S/steps/$1.sh" > "$D/$1.log" 2>&1; echo $? > "$D/$1.rc"; }
step census-b
step replay
step measure1
step census-n
step times
step pinsbase
step fuzz
step steady
step gates
step scan1000
step nearfull
step near10
step mutants
step nearfull-base
touch /home/user/maps-scratch/waves/check-M0-c-02/s18/chain/chain.done
