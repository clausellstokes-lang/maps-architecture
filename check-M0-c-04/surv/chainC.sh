echo $$ > /home/user/maps-scratch/waves/check-M0-c-04/surv/chainC.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
python3 /home/user/maps-scratch/waves/check-M0-c-04/surv/extra2.py > /home/user/maps-scratch/waves/check-M0-c-04/surv/extra2.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-04/surv/extra2.rc
touch /home/user/maps-scratch/waves/check-M0-c-04/surv/chainC.done
