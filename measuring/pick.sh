d=$1; o=$2; shift 2; montage $(for i in "$@"; do ls ../film/$d/$i-*; done) -label '%f' -tile 8x -geometry 230x+3+3 $o
