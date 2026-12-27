// 地標建築：照真實外觀用程式蓋的（使用者 2026-12-27：「有名的建築的外觀你自己去找、自己做，不需要 ChatGPT 給模型」；六成像就好）。
// 參考照片在 /home/claude/refs/landmarks/（維基共享資源的搜尋結果截圖，只當參考、不當貼圖）。
// 每個地標一個檔案放在 js/lm/，輸出 default function build(site, kit)。零件和座標的規矩見 js/lmkit.js 開頭。
// 先在獨立的預覽頁看過（tools/lm_shot.py "<建築名稱>"）再放進城市。
import { createKit } from './lmkit.js';
import squareTower from './lm/square_tower.js';

// 名稱要跟 kuching.json 裡 buildings[].n 一樣。face：正面朝哪——{ to: [東, 北] } 朝著那個點（資料座標）
export const LANDMARKS = {
  'Kuching Square Tower': { build: squareTower, face: { to: [-470, 20] } },   // 門朝南（朝舊法院、海唇街口），背後是河
};

export function createLandmarks(world, env) {
  const kit = createKit(world, env);
  return {
    kit,
    has: (b) => !!(b.n && LANDMARKS[b.n]),
    // 蓋這一棟。回傳 true = 這棟由地標程式負責（碰撞也是），world.js 不用再照一般建築畫
    build(b, poly) {
      const L = b.n && LANDMARKS[b.n];
      if (!L) return false;
      L.build(kit.site(b, poly, L.face), kit);
      return true;
    },
    makeAtlas: kit.makeAtlas,
  };
}
