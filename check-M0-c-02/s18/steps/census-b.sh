. /home/user/maps-scratch/waves/check-M0-c-02/s18/steps/common.sh
$S/ck/towns.sh cb census-b $S/towns-all.txt "$(budget)"
n=$(cat $S/census-b/*.rc | grep -c '^0$'); echo "towns with exit 0: $n of $(wc -l < $S/towns-all.txt)"
[ "$n" = 299 ]
