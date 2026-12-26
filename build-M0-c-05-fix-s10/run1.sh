S=/home/user/maps-scratch/waves/build-M0-c-05-fix-s10
(sed 's/^/tree /' $S/towns; sed 's/^/chk /' $S/towns) | xargs -P 3 -I{} bash -c "bash $S/one.sh {}"
touch $S/run1.done
