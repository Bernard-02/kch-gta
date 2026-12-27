# 古晉狂飆（Kuching Rush）— 交接說明

給接手這個專案的任何 agent 看。動手前先讀完。

## 這是什麼
瀏覽器裡的 GTA 式開放世界遊戲，仿《臺北狂飆》，場景是砂拉越古晉老城區（之後擴到其他馬來西亞城市）。
可以走路、搶摩托車和汽車。主線任務還沒定。之後要部署到使用者的 GitHub + Vercel。

## 使用者的標準（最重要）
- 畫面要「精緻的 low poly」：至少 PS2 版 GTA 的水準，不能是幾個基本形狀拼起來的東西。
- 要像古晉、像馬來西亞：照真實地圖，車是當地常見車型的樣子，人物要有華人、馬來人、印度人、原住民。
- 使用者不寫程式，只看成果。每次交付前自己看截圖檢查，不要等他發現問題。
- 回覆用繁體中文，白話，不講技術細節。

## 技術
- Three.js r149 UMD（全域 `THREE`，從 jsDelivr 載入），自己的程式是 ES modules，沒有打包工具。
- `THREE.ColorManagement.legacyMode = false`、`outputEncoding = sRGBEncoding`、ACES 色調映射（曝光、太陽、天空的數值都在 `js/env.js`，顏色都是配合它調的；新東西的顏色要在這個光線下看過）。場景有環境貼圖（`scene.environment`），車漆和玻璃會反射。
- 座標：資料是（東, 北）公尺；世界 x = 東、z = −北、y 向上。朝向 h：前方 = (sin h, cos h)。模型朝 +Z，模型的左邊是 +X。右駕、靠左行駛。

## Blender（工作區裡有，無介面）
- 已裝 `bpy` 5.3（`python3 -I your_script.py`，腳本裡 `import bpy`）。測過可用：匯入 FBX / GLB、減面（保留蒙皮權重，7,440 → 2,975 面）、Cycles(CPU) 烘焙環境光遮蔽、輸出 GLB、算小張預覽圖。範例見 `tools/blender_smoke.py`。
- 用途：把使用者提供的模型（任何格式）減面成 low poly、幫路人做輕量版、替地標烘焙陰影、需要時輸出 `.blend` 給使用者在他自己的 Blender 裡修改。
- 工作區連不上模型／材質網站（Sketchfab、Poly Haven、ambientCG…），外部素材要請使用者下載後傳進對話。

## 檔案
- `index.html`：HUD 和載入畫面。整個 repo 根目錄可以直接當靜態網站部署（Vercel 不需要建置步驟）。
- `js/data/`：地圖、人物模型、貼圖。程式用 `new URL('data/…', import.meta.url)` 讀取。
- `js/main.js`：主迴圈、輸入→物理→動作→鏡頭→介面。`window.__kr` 是測試入口。
- `js/world.js`：從 `js/data/kuching.json` 生成城市（路、路緣、人行道、建築、招牌、路燈、路邊停車、碰撞、小地圖）。檔案很大，同時只能有一個人改。
  - 路面不是一條一條畫的：`tools/build_roads.py` 先把所有的路合成一整片（`D.surf`，三角形）並算出連續的路緣石線（`D.kerbs`，路面在左手邊），遊戲直接照畫。**改了路的資料（或重跑 `build_map.py`）之後一定要重跑 `python3 -I tools/build_roads.py js/data/kuching.json`**。
  - `world.roadDist(x, z)`：離車道邊緣多遠（負的在路上，路口補的柏油也算）。`world.onRoad(x, z)`：在不在柏油上。`world.kerbCross(x0, z0, x1, z1)`：這一步有沒有壓過路緣石（車子用它來顛一下、掉速，見 `vehicles.js`）。
  - 走路的人碰到路緣石（使用者叫它「路墩」）：它是 15 公分高的矮牆，**走不過去、要跳**（使用者 2026-12-26 要求：「應該也會有阻力，需要跳才能夠站上去」）。`world.kerbBlock(x0, z0, x1, z1)` 不讓人比原本更靠近路緣石中線（最近 38 公分）；`world.kerbTop(x, z, 半寬)` 回傳那一點是不是在路緣石上面（是就 0.15）。只有 `main.js` 的 `stepFoot` 會問（腳高過 12 公分就不擋，所以跳起來過得去、落在上面就站在上面、從騎樓 14 公分高的地板走出來也不擋）；車子不看這個。這兩個不在 `world.groundAt` 裡，因為車子和鏡頭也用 `groundAt`。
  - `world.anim`：每格呼叫的動畫清單 `(time, dt) => {}`。`world.parked`：路邊停著、可以開走的車和摩托車（摩托車的 `kind` 是 `'scooter'`）。
- `js/facade.js`：建築外牆貼圖圖集（十六種店面）。`js/landmarks.js`：地標。
- `js/temple.js`：大伯公廟。模型是使用者給的（原檔 `assets/temple/Kuching_Temple_v2.glb`，ChatGPT 生成：13 個部件、6.2 萬面、頂點色 + 5 張貼圖），用 `tools/bake_static.py` 轉成 `js/data/temple*`（位置和 UV 壓成 16 位元、沒有法線所以用 flatShading）。開場後在背景載入（`world.templeReady`），不擋開場。
  - 重新轉檔：`python3 -I tools/bake_static.py assets/temple/Kuching_Temple_v2.glb js/data temple --drop "Street apron" --detail "Festival,Lanterns and trim,Carved stonework,Incense burner,Street lamps" --far assets/temple/Kuching_Temple_v2_far.glb`
  - 擺放位置和朝向在檔案最上面的 `TEMPLE`。碰撞和地面高度是照模型手寫的（`setupTemple`）：2.8 公尺高的平台、兩側樓梯走得上去、大殿前的圓形台階、欄杆、柱子、香爐。模型自帶的馬路（Street apron）沒有用。
  - 之後的地標照這個做法：`world.addGround(fn)` 登記走得上去的高度、`world.addKeepOut(fn)` 讓路燈護柱花槽不要長在範圍裡、有高度範圍的牆用 `world.addSeg(..., tall, y0, y1)`（街上的人車和平台上的人各碰各的牆，鏡頭也照高度判斷）。
- `js/env.js`：色調映射、光線、環境貼圖。`js/materials.js`：載入時用 canvas 生成的材質（舊灰泥、鐵捲門、木百葉、地磚、屋瓦…，部分有法線貼圖）和一層依世界座標的髒污。
- `js/shophouse.js`：店屋的立體部分（真的凹進去的五腳基、店內、凹窗與百葉、簷口、盒狀招牌、遮雨棚、冷氣、水管電線）。`js/street.js`：街道小物（護柱、花槽、路邊裝飾用的摩托車、垃圾桶、標誌桿、水溝蓋、導盲磚、車底陰影）。
- `js/scooter.js`：摩托車（kapcai）車身，七種配色，另有路邊停放用的簡化版 `parkedScooterGeometry`。
- `js/trees.js`：樹（2 種雨樹、3 種行道樹、2 種椰子樹；葉片、風、影子、近／中／遠三段細緻度，最遠是面向鏡頭的貼片）。模型由 `tools/bake_trees.mjs` + `tools/bake_trees.py` 離線生成（用 ez-tree，MIT），資料在 `js/data/tree*`。
- `js/cloth.js`：會飄的布（大旗、燈桿旗），飄動在頂點著色器裡算；`WIND` 這個 uniform 可以接給別的東西（燈籠、遮雨棚還沒接）。
- `js/cars.js`：汽車車身（橫切面疊出來的殼 + 表面貼片），六種車款，lod 2/1/0。`js/vehicles.js`：車輛物理、摩托車、把車身組成可開的車。
- `js/character.js`：主角。走、跑、衝刺、站、坐的動作和坐車時的手腳 IK 都算在一副「動作骨架」（Rocketbox，`Bip01_*`）上；主角有兩種造型，`char.setLook('A'|'B')`，按 C 或說明面板「換角色」切換（記在 localStorage `kr-look-2`，預設 B；主角模型大改版時把這個名字換掉，使用者才不會打開還停在舊造型）。
  - A = Rocketbox 人物（動作骨架自己的網格）。B = 使用者的模型（`assets/hero/Kuching_Player_v2.glb`，ChatGPT 生成的第二版：45 根骨頭含手指、1.75 萬面、一張 2048 貼圖；第一版 `Kuching_Player.glb` 手腳偏短，留著備查），用 `tools/bake_player.py` 轉成 `js/data/hero2*`；B 每格從動作骨架轉姿勢過來（`retarget`），所以不用另外做動作。**之後的新角色、路人只要骨架是同一套（Hips / Spine / Head / UpperArm / Forearm / Hand / Thigh / Shin / Foot ＋手指）就能照 B 的做法直接用。**
  - B 坐車另算：手掌握在桿子上（`HOLD`、`GRIP`），錨點是 A 的手腕位置，不要為了 B 去移錨點。腳踝放多高、上身要不要多往前傾，是照模型自己的腳踝高度和手臂長度算的（`FEET.sole`、`ARM_REF`），換模型不用重調。戴安全帽時 B 用 drawRange 不畫鴨舌帽。模型自帶的出拳動作在 `char.lookB.clips`，還沒接進遊戲。
  - `bake_player.py` 轉檔時會順手修三個小地方並印出來：肩膀上袖子頂端的小開口（凸出肩線）、脖子比下巴底下亮（加一段下巴陰影）、貼圖沒用到的黑色區域（填上旁邊的顏色）。第一版模型要加 `--fix-sides`（它的貼圖只畫了正背面）。
  - 換模型後用 `tools/pose_check.js`（`MEAS()`）量站姿、坐摩托車、坐汽車時的鞋底高度、手腕離錨點多遠、手肘膝蓋角度，再看截圖。
- `js/footik.js`：腳掌配合地面高度（樓梯、台階）。兩種造型各在自己的腿上做；樓梯要給一階一階的高度：`world.groundAt(x, z, y, true)`（第四個參數），平常樓梯是斜坡。
- `tools/build_map.py`：OSM → `js/data/kuching.json`。`tools/build_roads.py`：路口整理（見上）。`tools/bake_hero.py`：GLB → `js/data/hero*`。`tools/bake_player.py`：使用者的角色 GLB → `js/data/hero2*`。`tools/bake_static.py`：靜態模型（地標）GLB → `js/data/<名稱>*`，可以指定不要的節點（`--drop`）和離遠就不畫的小東西（`--detail`）。
- `tools/build.py N`：打包到 `dist/`，程式和資料都放進 `vN/`（避免瀏覽器快取），HUD 顯示「第 N 版」。目前是第 16 版。**正式發版加 `--docs`**：同一份成品也寫進 `docs/`（進 git），GitHub Pages 公開的就是這個資料夾。測試時不要加。
- `tools/shot.py steps.json`：無頭 Chrome 截圖測試（見下）。`tools/flicker_check.js`：一格一格比畫面、找會閃的地方（用法寫在檔案開頭）。`tools/pose_check.js`：量人物姿勢。

## 怎麼測
```
python3 -I tools/build.py 16         # 測試時不要改版號、不要加 --docs
python3 -I tools/shot.py steps.json  # steps = [[截圖檔名, 要執行的 JS], ...]，檔名空字串就不截圖
```
頁面裡可用：`sim(假輸入, 秒)`、`look(相機位置xyz, 看向xyz)`、`tp(x, z, yaw)`、`__kr.world / player / vehicles / char`。
截圖存在 `shots/`。每次改完都要：`node --check js/*.js`、跑一次確認主控台沒有錯誤、**用 Read 看截圖**、會動的東西再用 `tools/flicker_check.js` 掃一次（見「踩過的坑」）。
工作區沒有 GPU，Chrome 用 swiftshader，跑得慢是正常的。

## 發版（只有主 agent 做）
1. `python3 -I tools/build.py N --docs` → 跑最後一輪檢查 → `git commit`。
2. 更新 artifact（`dist/` 裡的 `index.html` + `vN/*`，取代舊檔）。
3. `git push origin lead:main`。GitHub Pages 會自己重新部署 `docs/`，大約一分鐘。
- 使用者看成果的兩個地方：Claude 裡的 artifact，和 <https://bernard-02.github.io/kch-gta/>（2026-12-27 起；Pages 要使用者自己在 repo 的 Settings → Pages 選 `main` / `/docs` 才會開，我這邊的 GitHub 權限碰不到 Pages 設定）。兩邊左上角的「第 N 版」要一樣。
- 使用者的流程：在網址上玩 → 回到對話裡說要改什麼（最好附截圖）→ 我改完發版 → 他重新整理網頁、看版號有沒有變。
- 模擬 GitHub Pages 的子路徑測試：`cp -r docs /tmp/pages/kch-gta` 後 `KR_ROOT=/tmp/pages KR_PATH=kch-gta/ python3 -I tools/shot.py steps.json`。

## 規矩
- 只有主 agent 發佈到 artifact 和改版號。子 agent 只改程式、跑測試、回報。
- 一次只做交辦的範圍，不要順手重構別的檔案。
- 新的外觀元件先在獨立場景裡擺出來截圖檢查（參考 `cars.js` 的做法），再放進城市。
- 面數有預算：整個場景目前約 92 萬三角形、750 次繪製（第 10 版起點視角），著色器約 58 種，已經偏重，還沒在真的手機或顯示卡上量過；加東西前先想能不能省。大量重複的東西用 InstancedMesh，遠處用簡化版。
- 素材只用授權清楚的：Microsoft Rocketbox（MIT，人物與動作，`/home/claude/rocketbox` 有 clone）、Kenney / Quaternius / KayKit（CC0）。街景照片只能當參考，不能當貼圖。不做有廠牌標誌的車。
- 店名、招牌都用虛構的。

## 踩過的坑
- AnimationMixer 在動作靜止時不會每格重寫骨頭，所以對骨頭做的累加調整要自己先還原（見 `character.js` 的 `sitPose`）。
- artifact 上 `.bin` 會被當下載檔，二進位資料包成 base64 放在 `.json` 裡。
- FBX → GLB 用 `/home/claude/conv/node_modules/fbx2gltf`；Rocketbox 的動作檔即使在 `motextr_xy` 資料夾，根骨頭仍帶前進位移，烘焙時要拿掉。
- 貼片要比車殼往外推幾公釐並加 polygonOffset，不然遠看會閃。
- 路不能一條一條各畫各的：兩條路在路口分岔、匯合的地方會留下沒蓋到的三角形（露出地磚），各自的路緣石也會斷成碎塊卡在路口中間。使用者抱怨過兩次，現在由 `tools/build_roads.py` 合成整片路面。
- 碰撞用的圓要登記到它蓋到的每一格（`addCircle`），只登記圓心那格的話，站在隔壁格的人查不到它，會直接走進去。
- **截圖看不出「閃」。** 第 9～13 版主角腳下那塊柔和的陰影每 12 格少畫一格（每秒閃五次），使用者回報「角色下面的 shadow 一直爆閃」才發現：`street.js` 的 `world.updateShade(movers)` 每格帶著 movers 呼叫，但 `updateParked`（每 12 格一次）也會呼叫它、不帶 movers，那一格就沒有主角那一塊。現在 `updateShade` 會記住上一次的 movers。**凡是「每格更新」和「隔幾格更新」兩條路都會改到的東西，兩條路畫出來的要一樣。**
- 會動的畫面要用 `tools/flicker_check.js` 一格一格比（`FLICK.still`、`FLICK.move`）：站著、走、跑、騎車、開車都掃過才算檢查完。鏡頭完全靜止時搶深度的面不會閃，要在「剛停下來、鏡頭還在微微收尾」的那一秒掃（走幾步 → 停 0.8 秒 → `FLICK.still(26)`）。
- 用程式拼方塊生成的模型（ChatGPT 給的大伯公廟）到處有「同一個平面上疊兩片不同顏色的面」：牆上的飾帶、地磚邊的壓頂石、屋脊。深度一樣，誰蓋誰每格不一定，鏡頭一動就閃（樓梯旁的紅牆上緣整條在閃）。`bake_static.py` 的 `lift_coplanar` 會把小的那一塊往外推 6 公釐；之後的地標模型轉檔時看它印出來推了幾塊。
- 使用者傳檔案時可能選錯：2026-12-25 說是「大伯公廟」的 `Kuching_01.glb` 其實是之前那個人物模型（MD5 相同）。收到模型先看內容（節點名稱、面數、有沒有貼圖）再動手。

## 使用者定下的畫面標準（2026-12-25）
- 參考圖在 `/home/claude/refs/taipei-rush-street.png`（《臺北狂飆》街景）。目標是「有點 low 但不簡陋」：寫實貼圖的人物站在店門口近看，人和建築要像同一款遊戲。
- 主角要寫實貼圖的人物。使用者給過一個純色塊風格的模型（分支 `hero-glb`），看過比較後明確不要；2026-12-26 又給了一個寫實貼圖的新角色（造型 B，橘帽、貓咪 T 恤），現在預設用它，舊的 Rocketbox 主角（造型 A）還留著可以切換，等使用者比較後決定。同一天使用者照我給的中文修改提示詞請 ChatGPT 改了第二版（手腳加長到正常比例、貼圖側面畫滿、貼圖 2048），第 13 版起用第二版。
- 第 9 版已把起點那段海唇街做到位，其他店屋街道也跟著套用。還明顯落後的：車子（大片平面、玻璃單調）、現代大樓和古蹟建築（還是平牆畫窗）、樹（光滑的球）、沒有路人。

## 第 10 版做了什麼（2026-12-25）
- 路口：整片路面 + 連續的圓弧路緣石，不再露出地磚、路口中間沒有碎路緣石。
- 車子壓過路緣石會顛一下、掉速（慢慢蹭上去會被擋得比較明顯）；護柱、花槽、路邊的車和摩托車都擋得住人和車。
- 旗子會飄（大旗、每根燈桿上的旗），影子跟著動。
- 樹換成真的樹。使用者提過 Unreal 的免費素材（Quixel Megascans，在 Fab 上免費、石頭地面等掃描素材可用在任何引擎）：但樹（Megaplants、Megascans 樹木包）限定在 Unreal 裡用，樹種也是歐洲的，而且工作區連不上 Fab，所以這版的樹是自己生成的熱帶樹種。
- 路邊的 415 台摩托車可以騎走（車頭朝馬路）。起點的摩托車車頭略朝馬路斜出去，前方 36 公尺的路邊不停車。

## 第 11 版做了什麼（2026-12-26）
- 大伯公廟換成使用者給的模型（見 `js/temple.js`）：弧形龍壁畫擋土牆、欄杆、大殿、偏殿、亭子、燈籠。可以從兩側樓梯走上平台、走到大殿門口；車撞不進擋土牆，摩托車騎得上樓梯。
- 廟有遠景版：約 150 公尺外換成減面過的版本（6 萬面 → 7 千面，`tools/blender/temple_far.py` 用 Blender 減面，`bake_static.py --far` 一起打包），600 公尺外不畫。起點視角只多 7 千面。

## 第 12 版做了什麼（2026-12-26）
- 新主角（造型 B）：使用者用 ChatGPT 做的角色，跟舊主角可以切換（C 鍵、說明面板的按鈕）。
- 腳掌配合樓梯：上下大伯公廟的樓梯時腳會踩在每一階上，不再陷進台階裡。
- 使用者轉述 ChatGPT 的建議（人物 → 骨架 → 動畫系統 → 走路／駕駛／戰鬥狀態，加 IK）。已經有的：走跑跳、坐車時手握方向盤／把手、腳踩踏板（IK）、共用骨架。還沒有的：開門上下車的動作、戰鬥（出拳、受傷、倒地）、拿手機。

## 第 13 版做了什麼（2026-12-26）
- 主角（造型 B）換成使用者給的第二版模型：上臂 29、前臂 26、大腿 42、小腿 40 公分（第一版 23／24／34／38），站姿手垂到大腿中段、騎車時手肘自然彎著（第一版手臂要伸直才握得到把手）。
- 坐車的腳踝高度和前傾角度改成照模型比例算；轉檔時修掉肩膀上的小凸角、脖子和下巴之間的色差。
- 量過：走路 2 秒 5.8 公尺、衝刺 2 秒 11.3 公尺（從站著起跑；跟第 12 版一樣）、起點視角 92.9 萬面／754 次繪製／57 種著色器（只比第 12 版多 1,800 面）。
- 這個模型還看得出來的毛病（都在原檔裡，轉檔不好修，已經告訴使用者）：耳朵是一片扁平的圓片、從側面和背面看偏大；後腦勺和下顎偏方；鞋面的鞋帶貼圖被拉花；手指是一節一節的。

## 第 14 版做了什麼（2026-12-26）
- 修掉主角腳下陰影每秒閃五次的問題（原因見「踩過的坑」；從第 9 版就有，是我的程式錯，跟使用者的模型無關）。
- 大伯公廟：同平面重疊的面（93 塊）往外推 6～12 公釐，樓梯旁紅牆上緣、平台邊、屋脊不再閃。
- 用 `flicker_check.js` 掃過：起點站著／走／衝刺、騎摩托車、汽車停著、廟的樓梯和平台六個視角，都沒有閃的區塊。
- 已知還沒處理：主角站在廟的平台或樓梯上時，腳下那塊柔和的陰影畫不出來（它畫在街道的高度、被平台蓋住），只剩太陽的影子。

## 第 15 版做了什麼（2026-12-26）
- 走路碰到路緣石會被擋住，要跳（空白鍵／手機的「跳」）才過得去；跳得剛好會站在上面，可以沿著走，走下來不用跳。被擋住時畫面下方會提示「空白鍵 跳上路墩」。
- 正面頂著牆、護柱、路緣石時人會停下來站著，不再原地踏步；斜著走照舊沿著滑。
- 走下 15 公分左右的落差（路緣石、騎樓地板）改成很快地降下去，不是瞬間掉一截。
- 車子、摩托車不受影響（照舊壓過去顛一下）。

## 第 16 版做了什麼（2026-12-27）
- 遊戲內容沒變。加了 `docs/`（給 GitHub Pages）、說明面板補上 OpenStreetMap 的資料來源標示（公開上線需要）。
- 使用者 2026-12-26 的決定：先把地圖做完善，人物和任務晚點；不換 Unreal，維持現在的做法（線上、low poly）。

## 待辦（依使用者意見排序，做之前先跟主 agent 確認）
1. 地標：達魯哈納橋（黃金橋）、喜來登。使用者可以再請 ChatGPT 生成模型，收到後照大伯公廟的流程（先看內容確認是對的檔案 → Blender 算預覽圖 → `bake_static.py` → 手寫碰撞）。另外兩間廟（鳳山寺、上帝廟）還是紅方塊加綠屋頂。
2. 車子拉到新街道的水準；使用者想要 Myvi、Axia、Hilux 這類常見車（不放廠牌標誌）。
3. 現代大樓、古蹟建築的立面深度和材質。
4. 路人：先把一個做好再鋪開（使用者要求）。現在有現成的路：請使用者照新主角（第二版）的格式再生成幾個角色（華人、馬來人、印度人、原住民），用 `bake_player.py` 轉檔、照造型 B 的做法帶動；遠處要減面版。路人要會處理路緣石（主角是要跳才過得去；路人至少要走缺口、或自動抬腳跨過去，不能穿過去）。第二版的格式已經驗證過可以直接用（骨架名稱、比例、貼圖都對），給 ChatGPT 的提示詞照它寫，只換長相和衣服。
5. 人物動作：上下車（開門、坐進去）、出拳（B 自帶的動作還沒接）、受傷倒地。
6. 車流、斑馬線、紅綠燈。
7. 燈籠、遮雨棚跟著風擺動（接 `cloth.js` 的 `WIND`）；人行道做成真的高起來（現在只有路緣石高起來）。
8. 警察通緝、下雨、任務。
9. 在真的手機和顯示卡上量效能；Vercel 部署（repo `Bernard-02/kch-gta` 已可直接部署）。
