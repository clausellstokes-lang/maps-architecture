S=/home/user/maps-scratch/waves/build-M0-c-05-fix-s10
until [ -e $S/mut.done ]; do sleep 3; done
printf '%s\n' "flat6:1 flat6:45 flat6:53" "flat6:59 flat6:65 flat6:149" "river6:8 river8:8" "flat8:149 flat8:45" | xargs -P 3 -I{} bash -c "bash $S/one.sh town {}"
touch $S/run7b.done
