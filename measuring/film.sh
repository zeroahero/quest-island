# film.sh repo tag : normal-speed films, side by side
for c in in back drag; do node measure.mjs $1 $c slow=1 out=../film/$2-$c > ../film/$2-$c.json & done; wait
