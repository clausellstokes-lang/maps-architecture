S=/home/user/maps-scratch/waves/build-M0-c-05-fix-s10
(sed 's/^/ta /' $S/towns2; sed 's/^/tb /' $S/towns2) | xargs -P 3 -I{} bash -c "bash $S/one.sh {}"
touch $S/run6.done
