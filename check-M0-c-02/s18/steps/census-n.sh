. /home/user/maps-scratch/waves/check-M0-c-02/s18/steps/common.sh
$S/ck/towns.sh cn census-n $S/towns-new.txt "$(budget)"
python3 $S/measure.py $S/census-b $S/replay-new.jsonl $S/census-n > $S/measure2.txt 2>&1
python3 $S/measure-town.py $S/census-b $S/census-n > $S/measure-town.txt 2>&1
