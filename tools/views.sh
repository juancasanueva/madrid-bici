#!/bin/sh
# The usual viewpoints, in two browsers at once, or in one with ONE=1: tools/views.sh [names...]
cd "$(dirname "$0")/.."
view() { case $1 in
  callao) echo "view=-245,1.6,-247,0,8,-230";; granvia) echo "view=180,1.6,-212,360,8,-130";; sol) echo "view=-170,1.6,135,0,10,115";;
  cibeles) echo "view=720,1.6,-112,820,6,-136";; metropolis) echo "view=515,1.6,-98,420,16,-68";; alcala) echo "view=1090,1.6,-170,1180,8,-202";;
  mayor) echo "view=-390,1.6,320,-430,8,240";; old) echo "on=Calle_de_la_Cava_Baja,3&demo=0";; mayor2) echo "on=Calle_Mayor";; malasana) echo "on=Calle_de_Fuencarral";; prado) echo "view=740,1.6,100,715,5,270";;
  gate) echo "view=1215,1.6,-212,1168,9,-198";; fountain) echo "view=784,1.7,-124,806,3,-133";; clock) echo "view=-118,1.6,135,-110,14,172";; neptune) echo "view=692,1.7,311,710,3,322";; palace) echo "view=770,1.6,-145,870,22,-102";; plaza) echo "view=-390,1.6,305,-422,8,270";; telefonica) echo "view=-30,1.6,-225,52,52,-242";; capitol) echo "view=-260,1.6,-245,-332,34,-248";;
  royal) echo "view=-880,1.6,-20,-930,14,-60";; armeria) echo "view=-1005,1.7,175,-992,18,12";; oriente) echo "view=-770,1.6,-10,-830,8,-36";; almudena) echo "view=-960,1.7,170,-1018,26,215";; cathedral) echo "view=-900,45,120,-1015,30,240";; teatro) echo "view=-800,1.6,-52,-735,12,-28";;
  francisco) echo "view=-955,1.7,815,-1005,20,838";; debod) echo "view=-1200,2.5,-668,-1285,3,-671";; cervantes) echo "view=-885,1.7,-545,-851,10,-571";; torres) echo "view=-900,1.7,-535,-790,45,-690";; congreso) echo "view=498,1.7,258,511,10,224";; museum) echo "view=812,1.7,470,848,8,494";; market) echo "view=-592,1.7,280,-565,4,300";;
  start) echo "ride=1";; ride) echo "ride=1&demo=1,0,1";; lean) echo "on=Gran_Vía&demo=1,0.6";; fly) echo "fly=0.35";; title) echo "";; sky) echo "view=-260,150,180,50,10,-210";; high) echo "view=1000,260,270,400,0,-130";; *) echo "$1";; esac; }
a=""; set -- ${@:-callao sol sky old}
i=0; for n in "$@"; do i=$((i+1)); if [ $((i%2)) = 1 ]; then A="$A $n $(view $n)${Q:+&$Q}"; else B="$B $n $(view $n)${Q:+&$Q}"; fi; done
if [ -n "$ONE" ]; then node tools/shot.mjs $A $B; else node tools/shot.mjs $A & [ -n "$B" ] && node tools/shot.mjs $B; wait; fi
set -- "$@"; uv run -q --with pillow python - "$@" <<'E'
import sys
from PIL import Image
names=sys.argv[1:]; cols=2 if len(names)>1 else 1; w,h=960,540
out=Image.new("RGB",(w*cols,h*((len(names)+cols-1)//cols)))
for i,n in enumerate(names): out.paste(Image.open(f"shots/{n}.jpg").resize((w,h),Image.LANCZOS),(i%cols*w,i//cols*h))
out.save("shots/grid.jpg",quality=88)
E
