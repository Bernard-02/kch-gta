// 讀檔：地圖、模型、貼圖、字型都從這裡拿。
// 正式版：頁面最前面的一小段程式（tools/boot.js，build.py 塞進 index.html 的 window.KR_LOAD）一打開就同時開始下載全部的檔案，
// 檔名帶著內容的指紋（d/kuching-1a2b3c4d.json），下載過、沒改過的檔案存在瀏覽器裡，換新版本也不用再下載。
// 開發時（直接開 index.html）沒有那一段，就從 js/data/ 讀。
const THREE = window.THREE;
const L = window.KR_LOAD;

export const url = (f) => (L && L.url(f)) || new URL('data/' + f, import.meta.url).href;

// 背景工人（js/crew.js）裡面：檔案由畫面那邊下載好交過來（give），這裡等它。null = 下載失敗
const box = new Map();
const slot = (f) => { let q = box.get(f); if (!q) { q = {}; q.got = new Promise((ok) => { q.ok = ok; }); box.set(f, q); } return q; };
export const give = (f, b) => slot(f).ok(b);

// 檔案的內容（Blob）。already = 頁面已經在下載的那一份
export async function blob(f) {
  if (window.KR_WORKER) { const b = await slot(f).got; if (!b) throw new Error(f); return b; }
  const already = L && L.get(f);
  if (already) return already;
  const r = await fetch(url(f));
  if (!r.ok) throw new Error(f + ' ' + r.status);
  return r.blob();
}
export const json = async (f) => JSON.parse(await (await blob(f)).text());

// 貼圖（跟 TextureLoader 載出來的一樣，圖已經解碼好）
export async function texture(f) {
  const u = URL.createObjectURL(await blob(f)), img = new Image();
  img.src = u;
  try { await (img.decode ? img.decode() : new Promise((ok, no) => { img.onload = ok; img.onerror = no; })); } catch (e) { await new Promise((ok, no) => { if (img.complete && img.naturalWidth) ok(); else { img.onload = ok; img.onerror = () => no(new Error(f)); } }); }
  const t = new THREE.Texture(img);
  t.needsUpdate = true;
  img.onload = null;
  URL.revokeObjectURL(u);
  return t;
}

// 招牌和介面用的窄體字（Barlow Condensed，OFL 授權）。載不到就用系統字
export async function fonts() {
  if (!window.FontFace || !document.fonts) return;
  await Promise.all([[500, 'barlow-500.woff2'], [700, 'barlow-700.woff2']].map(async ([w, f]) => {
    try { const face = new FontFace('Barlow Condensed', await (await blob(f)).arrayBuffer(), { weight: String(w) }); document.fonts.add(await face.load()); } catch (e) { /* 用系統字 */ }
  }));
}

// 載入畫面：k = 蓋城市做到哪裡（0～1）。讓瀏覽器有空把進度畫出來再繼續（分頁在背景時不等）
// 背景工人蓋城市的時候（js/crew.js）：畫面這邊自己的工作只佔前面三成（own = 0.3，只報到「鋪馬路」），後面照工人回報的進度走
let own = 1;
export const stepShare = (v) => { own = v; };
export async function step(k, text) {
  if (window.KR_WORKER) return void self.postMessage({ step: k, text });
  performance.mark?.('kr:' + Math.round(k * 100));
  if (!L) return;
  if (own === 1 || k < 0.2) L.step(k * own, text);
  await new Promise((ok) => { const t = setTimeout(ok, 60); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); ok(); }, 0)); });
}
