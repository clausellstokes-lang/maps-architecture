echo $$ > /home/user/maps-scratch/waves/check-M0-c-03/chain2.pid
# chain2.sh — re-entry 1: the mutant sweep alone (the first chain's runner truncated each mirror file before it read it, so no mutant ran).
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
python3 /home/user/maps-scratch/waves/check-M0-c-03/mut/mutants.py run > /home/user/maps-scratch/waves/check-M0-c-03/mutants2.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-03/mutants2.rc
touch /home/user/maps-scratch/waves/check-M0-c-03/chain2.done
