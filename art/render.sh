#!/bin/sh
# Butuh Python 3.13: pip install bpy pillow
set -e
cd "$(dirname "$0")" && mkdir -p render
python hero.py render/hero.png 1
for k in cerah berawan hujan badai malam malam-hujan; do python scenes.py weather $k render/cuaca-$k.png 1; done
for k in macet banjir tutup longsor kecelakaan; do python scenes.py icon $k render/laporan-$k.png 1; done
for k in peta favorit kunci rencana warrior; do python scenes.py obj $k render/objek-$k.png 1; done
python scenes.py solo rider render/masuk.png 1
python scenes.py solo van render/daftar.png 1
mkdir -p render/ikon && python icons.py 1 render/ikon
python export.py
