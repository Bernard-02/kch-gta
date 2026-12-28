#!/bin/sh
# 整套地圖資料依序重跑：sh tools/build_all.sh <OSM 檔>
set -e
K=js/data/kuching.json
python3 -I tools/build_map.py "$1" $K | tail -6
python3 -I tools/build_bays.py $K | tail -1
python3 -I tools/build_roads.py $K | tail -1
python3 -I tools/build_marks.py $K | tail -1
python3 -I tools/build_decks.py $K | tail -1
python3 -I tools/build_paving.py $K | tail -1
python3 -I tools/build_shops.py "$1" $K js/data/shops.json | tail -1
python3 -I tools/build_terrain.py $K
