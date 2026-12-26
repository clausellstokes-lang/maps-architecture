# shot.sh <name> <ROOT> '<job>' [half]: svg and png under pic/
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s16
cd "$D/mirror" && ROOT=$2 node_modules/.bin/tsx --conditions=plat-source "$D/probe/pic.mts" "$D/pic/$1.svg" "$3" $4 && google-chrome --headless=new --no-sandbox --disable-gpu --hide-scrollbars --window-size=1200,1200 --screenshot="$D/pic/$1.png" "file://$D/pic/$1.svg" > /dev/null 2>&1; ls -la "$D/pic/$1.png" | awk '{print $5, $9}'
