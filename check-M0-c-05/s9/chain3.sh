echo $$ > /home/user/maps-scratch/waves/check-M0-c-05/s9/chain3.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-05/s9
S=packages/layout/test/growth/s5cd
job() { # <name> <command...>
  local n=$1; shift
  [ -f "$D/j/$n.rc" ] && return 0
  bash -c "$*" > "$D/j/$n.log" 2>&1; echo $? > "$D/j/$n.rc"
}
export -f job; export D S
cd $D || exit 2
xargs -d '\n' -P 2 -I{} bash -c '{}' < $D/j/jobs3.txt
touch $D/chain3.done
