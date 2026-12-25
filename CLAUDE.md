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
- `js/facade.js`：建築外牆貼圖圖集（十六種店面）。`js/landmarks.js`：地標。
- `js/env.js`：色調映射、光線、環境貼圖。`js/materials.js`：載入時用 canvas 生成的材質（舊灰泥、鐵捲門、木百葉、地磚、屋瓦…，部分有法線貼圖）和一層依世界座標的髒污。
- `js/shophouse.js`：店屋的立體部分（真的凹進去的五腳基、店內、凹窗與百葉、簷口、盒狀招牌、遮雨棚、冷氣、水管電線）。`js/street.js`：街道小物（護柱、花槽、路邊裝飾用的摩托車、垃圾桶、標誌桿、水溝蓋、導盲磚、車底陰影）。
- `js/scooter.js`：摩托車（kapcai）車身，七種配色，另有路邊停放用的簡化版 `parkedScooterGeometry`（還沒擺進城市）。
- `js/cars.js`：汽車車身（橫切面疊出來的殼 + 表面貼片），六種車款，lod 2/1/0。`js/vehicles.js`：車輛物理、摩托車、把車身組成可開的車。
- `js/character.js`：主角（Rocketbox 人物 + 動作混合 + 坐車時手腳 IK）。
- `tools/build_map.py`：OSM → `js/data/kuching.json`。`tools/bake_hero.py`：GLB → `js/data/hero*`。
- `tools/build.py N`：打包到 `dist/`，程式和資料都放進 `vN/`（避免瀏覽器快取），HUD 顯示「第 N 版」。目前是第 9 版。
- `tools/shot.py steps.json`：無頭 Chrome 截圖測試（見下）。

## 怎麼測
```
python3 -I tools/build.py 9          # 測試時不要改版號
python3 -I tools/shot.py steps.json  # steps = [[截圖檔名, 要執行的 JS], ...]，檔名空字串就不截圖
```
頁面裡可用：`sim(假輸入, 秒)`、`look(相機位置xyz, 看向xyz)`、`tp(x, z, yaw)`、`__kr.world / player / vehicles / char`。
截圖存在 `shots/`。每次改完都要：`node --check js/*.js`、跑一次確認主控台沒有錯誤、**用 Read 看截圖**。
工作區沒有 GPU，Chrome 用 swiftshader，跑得慢是正常的。

## 規矩
- 只有主 agent 發佈到 artifact 和改版號。子 agent 只改程式、跑測試、回報。
- 一次只做交辦的範圍，不要順手重構別的檔案。
- 新的外觀元件先在獨立場景裡擺出來截圖檢查（參考 `cars.js` 的做法），再放進城市。
- 面數有預算：整個場景目前約 111 萬三角形（第 9 版起點視角），著色器約 58 種，已經偏重，還沒在真的手機或顯示卡上量過；加東西前先想能不能省。大量重複的東西用 InstancedMesh，遠處用簡化版。
- 素材只用授權清楚的：Microsoft Rocketbox（MIT，人物與動作，`/home/claude/rocketbox` 有 clone）、Kenney / Quaternius / KayKit（CC0）。街景照片只能當參考，不能當貼圖。不做有廠牌標誌的車。
- 店名、招牌都用虛構的。

## 踩過的坑
- AnimationMixer 在動作靜止時不會每格重寫骨頭，所以對骨頭做的累加調整要自己先還原（見 `character.js` 的 `sitPose`）。
- artifact 上 `.bin` 會被當下載檔，二進位資料包成 base64 放在 `.json` 裡。
- FBX → GLB 用 `/home/claude/conv/node_modules/fbx2gltf`；Rocketbox 的動作檔即使在 `motextr_xy` 資料夾，根骨頭仍帶前進位移，烘焙時要拿掉。
- 貼片要比車殼往外推幾公釐並加 polygonOffset，不然遠看會閃。

## 使用者定下的畫面標準（2026-12-25）
- 參考圖在 `/home/claude/refs/taipei-rush-street.png`（《臺北狂飆》街景）。目標是「有點 low 但不簡陋」：寫實貼圖的人物站在店門口近看，人和建築要像同一款遊戲。
- 主角維持寫實貼圖的 Rocketbox 人物。使用者自己給過一個純色塊風格的模型（分支 `hero-glb`），看過比較後明確不要。
- 第 9 版已把起點那段海唇街做到位，其他店屋街道也跟著套用。還明顯落後的：車子（大片平面、玻璃單調）、現代大樓和古蹟建築（還是平牆畫窗）、樹（光滑的球）、沒有路人。

## 待辦（依使用者意見排序，做之前先跟主 agent 確認）
1. 地標：大伯公廟、達魯哈納橋（黃金橋）、喜來登。使用者打算用 ChatGPT + Meshy 從照片生成模型傳進來，由我們用 Blender 減面後放進去。
2. 車子拉到新街道的水準；使用者想要 Myvi、Axia、Hilux 這類常見車（不放廠牌標誌）。
3. 現代大樓、古蹟建築的立面深度和材質。
4. 路人：先把一個做好再鋪開（使用者要求）。Rocketbox 人物可用 Blender 減面做輕量版。
5. 路邊的摩托車現在只是裝飾，要能騎走（跟路邊的車一樣）。
6. 車流、斑馬線、紅綠燈、路口。
7. 警察通緝、下雨、上下車動畫、任務。
8. 在真的手機和顯示卡上量效能；Vercel 部署（repo `Bernard-02/kch-gta` 已可直接部署）。
