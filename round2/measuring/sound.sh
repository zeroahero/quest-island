S=$(dirname $(dirname $(readlink -f $0)))
for i in 1 2 3; do for c in workon workoff; do node measure.mjs $S/base $c >>$1-a.jsonl & node measure.mjs /home/user/quest-island $c >>$1-b.jsonl & wait; done; done
