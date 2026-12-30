# pair.sh <out> <slow> <w> <h> <cases...> : before and after next to each other, so both have the same luck with the computer
O=$1;SL=$2;W=$3;H=$4;shift 4;S=$(dirname $(dirname $(readlink -f $0)));for c in $*; do node measure.mjs $S/base $c slow=$SL w=$W h=$H >> $O-a.jsonl & node measure.mjs /home/user/quest-island $c slow=$SL w=$W h=$H >> $O-b.jsonl & wait; done
