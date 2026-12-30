# all.sh <repo> <tag> : every case, two at a time
R=$1;T=$2;shift 2
for sz in "412 915" "360 640"; do for sl in 4 6; do for c in in back drag side talkin talkout snipe; do set -- $sz; echo "$c slow=$sl w=$1 h=$2"; done; done; done | xargs -P 2 -L 1 node measure.mjs $R > $T.jsonl 2>$T.err
for mb in 48 24; do for c in in back drag; do echo "$c slow=4 gpu=1 mb=$mb"; done; done | xargs -P 1 -L 1 node measure.mjs $R > $T-gpu.jsonl 2>>$T.err
for c in in back; do echo "$c slow=4 gpu=1"; done | xargs -P 1 -L 1 node measure.mjs $R >> $T-gpu.jsonl 2>>$T.err
