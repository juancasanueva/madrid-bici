#!/bin/sh
# The usual viewpoints, in two browsers at once: tools/views.sh [names...]
cd "$(dirname "$0")/.."
view() { case $1 in
  callao) echo "view=-545,1.6,-97,-300,8,-80";; granvia) echo "view=-120,1.6,-62,60,8,20";; sol) echo "view=-470,1.6,285,-300,10,265";;
  cibeles) echo "view=420,1.6,38,520,6,14";; metropolis) echo "view=215,1.6,52,120,16,82";; alcala) echo "view=790,1.6,-20,880,8,-52";;
  mayor) echo "view=-690,1.6,470,-730,8,390";; old) echo "on=Calle_de_la_Cava_Baja,3&demo=0";; mayor2) echo "on=Calle_Mayor";; malasana) echo "on=Calle_de_Fuencarral";; prado) echo "view=440,1.6,250,415,5,420";;
  gate) echo "view=915,1.6,-62,868,9,-48";; fountain) echo "view=484,1.7,26,506,3,17";; clock) echo "view=-418,1.6,285,-410,14,322";; neptune) echo "view=392,1.7,461,410,3,472";; palace) echo "view=470,1.6,5,570,22,48";; plaza) echo "view=-690,1.6,455,-722,8,420";; telefonica) echo "view=-330,1.6,-75,-248,52,-92";; capitol) echo "view=-560,1.6,-95,-632,34,-98";;
  start) echo "ride=1";; ride) echo "ride=1&demo=1,0,1";; lean) echo "on=Gran_Vía&demo=1,0.6";; fly) echo "";; sky) echo "view=-560,150,330,-250,10,-60";; high) echo "view=700,260,420,100,0,20";; *) echo "$1";; esac; }
a=""; set -- ${@:-callao sol sky old}
i=0; for n in "$@"; do i=$((i+1)); if [ $((i%2)) = 1 ]; then A="$A $n $(view $n)${Q:+&$Q}"; else B="$B $n $(view $n)${Q:+&$Q}"; fi; done
node tools/shot.mjs $A & [ -n "$B" ] && node tools/shot.mjs $B; wait
set -- "$@"; uv run -q --with pillow python - "$@" <<'E'
import sys
from PIL import Image
names=sys.argv[1:]; cols=2 if len(names)>1 else 1; w,h=960,540
out=Image.new("RGB",(w*cols,h*((len(names)+cols-1)//cols)))
for i,n in enumerate(names): out.paste(Image.open(f"shots/{n}.jpg").resize((w,h),Image.LANCZOS),(i%cols*w,i//cols*h))
out.save("shots/grid.jpg",quality=88)
E
