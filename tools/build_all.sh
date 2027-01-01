#!/bin/sh
# 整套地圖資料依序重跑：sh tools/build_all.sh <老街區的 OSM 檔> <擴充範圍的 OSM 檔>（要有 opencc：不加 -I 的那一支）
set -e
K=js/data/kuching.json
python3 -I tools/build_map.py "$1" $K | tail -6
python3 -I tools/build_bays.py $K | tail -1
python3 -I tools/padungan_w.py $K | tail -1
python3 -I tools/pad_blocks.py $K | tail -1
python3 -I tools/build_roads.py $K | tail -1
python3 -I tools/build_marks.py $K | tail -1
python3 -I tools/build_decks.py $K | tail -1
python3 -I tools/build_paving.py $K | tail -1
python3 tools/build_outer.py "$2" "$1" $K js/data/outer.json | grep -v '^$' | cut -c1-400
python3 -c "import json; assert 'clipped' in json.load(open('$K')), 'build_outer.py 沒有跑完'"      # 上面那一步有管線，出錯不會自己停
python3 -I tools/build_shops.py "$2" $K js/data/shops.json | tail -5
python3 -I tools/build_terrain.py $K
python3 -I tools/fix_trees.py
