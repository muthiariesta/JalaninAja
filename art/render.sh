#!/bin/sh
# Butuh Python 3.13: pip install bpy pillow
set -e
cd "$(dirname "$0")" && mkdir -p render/ikon render/lapis
PY=${PY:-python}
$PY icons.py 1 render/ikon ${IKON}
$PY icons.py .8 render/lapis jalan
for k in cerah hujan malam; do for v in motor angkot mobil bus sedan awan; do $PY scenes.py sprite $v render/lapis/$v-$k.png 1 $k; done; done
$PY scenes.py sprite awan render/lapis/awan-badai.png 1 badai
for k in cerah berawan hujan badai malam; do $PY scenes.py weather $k render/lapis/depan-$k.png 1 depan; done
for k in cerah berawan hujan badai malam malam-hujan; do $PY scenes.py weather $k render/cuaca-$k.png 1; done
for k in rider van; do $PY scenes.py solo $k render/$k.png 1 latar; $PY scenes.py jalan $k render/lapis/$k .7; done
$PY hero.py render/hero.png 1
$PY hero.py render/lapis/hero .6 0 1
for k in macet banjir tutup longsor kecelakaan; do $PY scenes.py icon $k render/laporan-$k.png 1; done
for k in peta favorit kunci rencana warrior; do $PY scenes.py obj $k render/objek-$k.png 1; done
$PY export.py
