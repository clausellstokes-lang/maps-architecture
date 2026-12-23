echo $$ > /home/user/maps-scratch/waves/check-M0-e-02/s6/chain/chain.pid
# check/M0-e-02-close-s6: the one chain. Steps are D/steps/NN-name.sh, run in name order, each once (its .rc beside its
# .log); re-entrant: a step with an .rc is never run again. The chain ends when D/steps.closed exists and no step is left.
D=/home/user/maps-scratch/waves/check-M0-e-02/s6/chain
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
while :; do
  next=""
  for f in $(ls $D/steps/*.sh 2>/dev/null | sort); do n=$(basename $f .sh); [ -e $D/$n.rc ] || { next=$f; break; }; done
  if [ -z "$next" ]; then [ -e $D/steps.closed ] && break; sleep 10; continue; fi
  n=$(basename $next .sh); bash $next > $D/$n.log 2>&1; echo $? > $D/$n.rc
done
touch /home/user/maps-scratch/waves/check-M0-e-02/s6/chain/chain.done
