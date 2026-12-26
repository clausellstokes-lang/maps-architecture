echo $$ > /home/user/maps-scratch/waves/c04s15/mutchain.pid
( python3 /home/user/maps-scratch/waves/c04s15/tools/mut.py /home/user/maps-scratch/waves/selfcheck-build-M0-c-04-fix-s15/plat/ 1a,1b,1c,1d,1e,1f,1g,1h,1i,1j,2a,2b,2c,2d,2e,2f,2g,4c,4d > /home/user/maps-scratch/waves/c04s15/mut-a.log 2>&1 ) &
( python3 /home/user/maps-scratch/waves/c04s15/tools/mut.py /home/user/maps-scratch/waves/selfcheck-build-M0-c-04-fix-s15/b/plat/ 3a,3b,3c,3d,3e,3f,3g,3h,3i,3j,3k,3l,3m,3n,4a,4b,4e,4g > /home/user/maps-scratch/waves/c04s15/mut-b.log 2>&1 ) &
( python3 /home/user/maps-scratch/waves/c04s15/tools/mut.py /home/user/maps-scratch/waves/selfcheck-build-M0-c-04-fix-s15/c/plat/ 4f,4h,4i,4j,4k,4l,4m,4n,4o,4p,4q,4r,4s,4t,4u,4v,4w,4x,4y,4z > /home/user/maps-scratch/waves/c04s15/mut-c.log 2>&1 ) &
wait
touch /home/user/maps-scratch/waves/c04s15/mut.done
