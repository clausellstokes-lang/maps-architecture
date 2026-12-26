echo $$ > /home/user/maps-scratch/waves/build-M0-a-05-fix-s22/census-c.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
xargs -P 1 -L 1 bash /home/user/maps-scratch/waves/build-M0-a-05-fix-s22/census1.sh < /home/user/maps-scratch/waves/build-M0-a-05-fix-s22/census.rev
