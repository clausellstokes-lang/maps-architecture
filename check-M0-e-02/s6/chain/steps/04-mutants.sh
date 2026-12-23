S=/home/user/maps-scratch/waves/check-M0-e-02/s6
N=$(python3 /home/user/maps-architecture/tools/test_budget.py --mutants); echo "mutants at once: $N"
python3 $S/mutants.py --list | cut -f1 | xargs -P $N -I{} bash $S/mutrun.sh {}
for id in $(python3 $S/mutants.py --list | cut -f1); do echo "$id rc $(cat $S/mut/$id.rc)"; done
