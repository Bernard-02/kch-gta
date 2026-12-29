# Flight to Kuching 貓城一日遊

瀏覽器裡的開放世界駕駛遊戲原型，場景是砂拉越古晉老城區：可以走路、騎 kapcai、把路邊的車開走。

- 線上玩：<https://bernard-02.github.io/kch-gta/>（要先在這個 repo 的 Settings → Pages 把來源設成 `main` 分支的 `/docs` 資料夾）。`docs/` 是每次發版打包好的成品，「操作說明」頁最下面會寫 vN。
- 自己在電腦上跑：用本機伺服器開 `index.html`（例如 `python3 -m http.server`）。
- 城市由 OpenStreetMap 資料生成（© OpenStreetMap contributors，ODbL）。
- 人物模型與動作來自 Microsoft Rocketbox（MIT 授權，見 `js/data/hero-LICENSE.txt`）。
- 開發說明見 `CLAUDE.md`。
