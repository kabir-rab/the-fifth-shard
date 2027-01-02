#!/bin/sh
# Builds, then runs the browser tests. All of them, or name some: sh tests/run.sh inv coop
T=$(cd "$(dirname "$0")" && pwd)
ALL="joined world helm gettip ench pettalk capes master petlive pets locks creator leave save name exit pz tut hud all smooth v10 coop join inv inv2 inv3 ach av film mimic sets helptut owl dailyui bosshero refine charscreen petswap perks menuart heroes screens shapes journey sharegame bosscore ending unlock guest book"
sh "$T/build.sh" || exit 1
cd "$T/.out"
bad=0
for t in ${*:-$ALL}; do
  timeout 290 node $t.js > out_$t.txt 2>&1; code=$?
  if [ $code -ne 0 ] || grep -q '^FAIL' out_$t.txt || grep '^errors' out_$t.txt | grep -qvx 'errors \[\]'; then echo "FAIL $t (exit $code, see tests/.out/out_$t.txt)"; bad=1; else echo "ok   $t"; fi
done
exit $bad
