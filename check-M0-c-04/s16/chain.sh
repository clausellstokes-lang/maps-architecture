echo $$ > /home/user/maps-scratch/waves/check-M0-c-04/s16/chain.pid
# One chain, re-entrant: the steps of steps.tsv (name <TAB> command) one after another; a step with its .rc is never run again.
# Steps may be appended while it runs; it ends when steps.closed exists and every step has its .rc.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s16
export D
cd "$D/mirror" || exit 2
i=1
while :; do
  line=$(sed -n "${i}p" "$D/steps.tsv")
  if [ -z "$line" ]; then
    if [ -e "$D/steps.closed" ]; then break; fi
    sleep 15; continue
  fi
  name=$(printf '%s' "$line" | cut -f1); cmd=$(printf '%s' "$line" | cut -f2-)
  if [ ! -f "$D/$name.rc" ]; then
    echo "$(date '+%H:%M:%S') start $name" >> "$D/chain.progress"
    ( cd "$D/mirror" && bash -c "$cmd" ) > "$D/$name.log" 2>&1
    echo $? > "$D/$name.rc"
    echo "$(date '+%H:%M:%S') end $name rc=$(cat "$D/$name.rc")" >> "$D/chain.progress"
  fi
  i=$((i+1))
done
touch /home/user/maps-scratch/waves/check-M0-c-04/s16/chain.done
