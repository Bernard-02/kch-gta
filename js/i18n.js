// 介面的文字（第 37 版）：繁體中文、简体中文、English、Bahasa Melayu。新的字加在 T 裡，四種都要寫；
// 加完跑 python3 -I tools/fonts.py：介面用的中文字型只裝有用到的字（js/data/krserif.woff2），沒重跑的話新字會變成系統的字。
const T = {
  go: ['出發', '出发', 'Take off', 'Berlepas'],
  resume: ['繼續旅程', '继续旅程', 'Continue', 'Sambung'],
  restart: ['重新出發', '重新出发', 'New trip', 'Perjalanan baharu'],
  look: ['換角色', '换角色', 'Character', 'Watak'],
  options: ['選項', '选项', 'Options', 'Tetapan'],
  help: ['操作說明', '操作说明', 'Controls', 'Kawalan'],
  quit: ['退出遊戲', '退出游戏', 'Quit', 'Keluar'],
  sub: ['貓城一日遊', '猫城一日游', 'A day in Cat City', 'Sehari di Bandaraya Kucing'],
  landing: ['正在降落古晉', '正在降落古晋', 'Landing in Kuching', 'Mendarat di Kuching'],
  paused: ['暫停', '暂停', 'Paused', 'Jeda'],
  cont: ['繼續', '继续', 'Resume', 'Teruskan'],
  respawn: ['回到海唇街', '回到海唇街', 'Back to Main Bazaar', 'Balik ke Main Bazaar'],
  home: ['回到開始畫面', '回到开始画面', 'Main menu', 'Menu utama'],
  back: ['返回', '返回', 'Back', 'Kembali'],
  skip: ['跳過', '跳过', 'Skip', 'Langkau'],
  lang: ['語言', '语言', 'Language', 'Bahasa'],
  vol: ['音量', '音量', 'Volume', 'Kelantangan'],
  sens: ['視角靈敏度', '视角灵敏度', 'Camera speed', 'Kelajuan kamera'],
  gfx: ['畫質', '画质', 'Graphics', 'Grafik'],
  gfxAuto: ['自動', '自动', 'Auto', 'Auto'],
  gfxHigh: ['高', '高', 'High', 'Tinggi'],
  gfxLow: ['省電', '省电', 'Low', 'Rendah'],
  full: ['全螢幕', '全屏', 'Full screen', 'Skrin penuh'],
  on: ['開', '开', 'On', 'Hidup'],
  off: ['關', '关', 'Off', 'Mati'],
  look1: ['角色一', '角色一', 'Character 1', 'Watak 1'],
  look2: ['角色二', '角色二', 'Character 2', 'Watak 2'],
  lookCar: ['坐在車裡看不到，下車再來換。', '坐在车里看不到，下车再来换。', 'You are inside a car. Get out first to change.', 'Anda di dalam kereta. Turun dahulu untuk menukar.'],
  byeT: ['下次再飛', '下次再飞', 'See you next flight', 'Jumpa lagi'],
  byeS: ['你的位置已經記住了，可以關掉這個分頁。', '你的位置已经记住了，可以关掉这个分页。', 'Your spot is saved. You can close this tab.', 'Lokasi anda telah disimpan. Anda boleh menutup tab ini.'],
  rotate: ['請把手機橫過來', '请把手机横过来', 'Turn your phone sideways', 'Pusingkan telefon anda'],
  offAct: ['下車', '下车', 'Get off', 'Turun'],
  ride: ['騎車', '骑车', 'Ride', 'Tunggang'],
  drive: ['上車', '上车', 'Drive', 'Pandu'],
  rideTip: ['騎上摩托車', '骑上摩托车', 'Ride the kapcai', 'Tunggang kapcai'],
  driveTip: ['坐進汽車', '坐进汽车', 'Get in the car', 'Naik kereta'],
  kerb: ['跳上路墩', '跳上路墩', 'Hop the kerb', 'Lompat bebendul jalan'],
  space: ['空白鍵', '空格键', 'Space', 'Space'],
  jump: ['跳', '跳', 'Jump', 'Lompat'],
  run: ['跑', '跑', 'Run', 'Lari'],
  gas: ['油門', '油门', 'Gas', 'Minyak'],
  brake: ['煞車', '刹车', 'Brake', 'Brek'],
  horn: ['喇叭', '喇叭', 'Horn', 'Hon'],
  tooFast: ['車速太快，先減速再下車', '车速太快，先减速再下车', 'Too fast. Slow down before getting off.', 'Terlalu laju. Perlahankan dahulu sebelum turun.'],
  hint: ['W A S D 移動，拖曳滑鼠轉視角，Esc 暫停', 'W A S D 移动，拖动鼠标转视角，Esc 暂停', 'W A S D to move, drag to look around, Esc to pause', 'W A S D untuk bergerak, seret tetikus untuk melihat, Esc untuk jeda'],
  hWalk: ['走路', '走路', 'On foot', 'Berjalan'],
  hRide: ['騎車、開車', '骑车、开车', 'Riding and driving', 'Menunggang dan memandu'],
  hOther: ['其他', '其他', 'Everything else', 'Lain-lain'],
  hMove: ['移動', '移动', 'Move', 'Bergerak'],
  hRun: ['跑', '跑', 'Run', 'Lari'],
  hJump: ['跳（路邊的路墩要跳才上得去）', '跳（路边的路墩要跳才上得去）', 'Jump (you need it to get up a kerb)', 'Lompat (perlu untuk naik bebendul jalan)'],
  hAct: ['上車、下車', '上车、下车', 'Get on or off', 'Naik atau turun'],
  hGas: ['油門', '油门', 'Accelerate', 'Pecut'],
  hBrake: ['煞車、倒車', '刹车、倒车', 'Brake and reverse', 'Brek dan undur'],
  hSteer: ['轉向', '转向', 'Steer', 'Stereng'],
  hHand: ['手煞車（甩尾）', '手刹（甩尾）', 'Handbrake', 'Brek tangan'],
  hHorn: ['喇叭', '喇叭', 'Horn', 'Hon'],
  hDrag: ['轉視角', '转视角', 'Look around', 'Pandang sekeliling'],
  hZoom: ['拉近、拉遠', '拉近、拉远', 'Zoom', 'Zum'],
  hLook: ['換角色', '换角色', 'Change character', 'Tukar watak'],
  hBack: ['回到海唇街', '回到海唇街', 'Back to Main Bazaar', 'Balik ke Main Bazaar'],
  hPause: ['暫停', '暂停', 'Pause', 'Jeda'],
  kDrag: ['拖曳滑鼠', '拖动鼠标', 'Drag mouse', 'Seret tetikus'],
  kWheel: ['滾輪', '滚轮', 'Wheel', 'Roda'],
  tLeft: ['左邊搖桿', '左边摇杆', 'Left stick', 'Kayu bedik kiri'],
  tRight: ['右邊拖曳', '右边拖动', 'Drag on the right', 'Seret di kanan'],
  tBtn: ['右下按鈕', '右下按钮', 'Buttons', 'Butang'],
  tLeftS: ['走路的方向、開車的轉向', '走路的方向、开车的转向', 'Walk and steer', 'Berjalan dan stereng'],
  tBtnS: ['跳、跑、上下車；開車時是油門、煞車、喇叭', '跳、跑、上下车；开车时是油门、刹车、喇叭', 'Jump, run, get on or off; gas, brake and horn when driving', 'Lompat, lari, naik atau turun; minyak, brek dan hon semasa memandu'],
  credit: ['地圖資料：© OpenStreetMap contributors（ODbL）。人物模型與動作：Microsoft Rocketbox（MIT）。樹：ez-tree（MIT）、樹皮貼圖 Poly Haven（CC0）。字型：Imbue、思源宋體（OFL）。',
    '地图数据：© OpenStreetMap contributors（ODbL）。人物模型与动作：Microsoft Rocketbox（MIT）。树：ez-tree（MIT）、树皮贴图 Poly Haven（CC0）。字体：Imbue、思源宋体（OFL）。',
    'Map data © OpenStreetMap contributors (ODbL). Character model and motion: Microsoft Rocketbox (MIT). Trees: ez-tree (MIT), bark textures by Poly Haven (CC0). Type: Imbue, Source Han Serif (OFL).',
    'Data peta © OpenStreetMap contributors (ODbL). Model dan gerakan watak: Microsoft Rocketbox (MIT). Pokok: ez-tree (MIT), tekstur kulit kayu oleh Poly Haven (CC0). Muka taip: Imbue, Source Han Serif (OFL).'],
  eLib: ['3D 函式庫沒有載入成功，請重新整理頁面再試一次。', '3D 函数库没有载入成功，请刷新页面再试一次。', 'The 3D library did not load. Please refresh the page.', 'Pustaka 3D gagal dimuatkan. Sila muat semula halaman.'],
  eGl: ['這個瀏覽器沒有開啟 WebGL，沒辦法顯示 3D 畫面。請換一個瀏覽器試試。', '这个浏览器没有开启 WebGL，没办法显示 3D 画面。请换一个浏览器试试。', 'WebGL is off in this browser, so the 3D view cannot be shown. Please try another browser.', 'WebGL dimatikan dalam pelayar ini. Sila cuba pelayar lain.'],
  eMap: ['古晉的地圖資料沒有載入成功，請重新整理頁面再試一次。', '古晋的地图数据没有载入成功，请刷新页面再试一次。', 'The Kuching map did not load. Please refresh the page.', 'Peta Kuching gagal dimuatkan. Sila muat semula halaman.'],
  eRun: ['遊戲啟動失敗，請重新整理頁面再試一次。', '游戏启动失败，请刷新页面再试一次。', 'The game could not start. Please refresh the page.', 'Permainan gagal dimulakan. Sila muat semula halaman.'],
};
export const LANGS = [['zh-Hant', '繁體中文'], ['zh-Hans', '简体中文'], ['en', 'English'], ['ms', 'Bahasa Melayu']];
// 抵達卡：第一次走到的時候出現。x、z＝遊戲裡的座標，r＝幾公尺內算到了
export const PLACES = [
  { id: 'bazaar', img: 'card_bazaar.jpg', x: -215, z: 122, r: 95, zh: '海唇街', en: ['Main', 'Bazaar'] },
  { id: 'bridge', img: 'card_bridge.jpg', x: -462, z: -138, r: 60, zh: '黃金橋', en: ['Darul Hana', 'Bridge'] },
  { id: 'cats', img: 'card_cats.jpg', x: 356, z: 207, r: 32, zh: '貓家族雕像', en: ['Cat Family', 'Statue'] },
];
// 街名、地名的繁轉簡（tools/fonts.py 照地圖裡真的有出現的字產生）
/*S2*/const S = '亞來國圓場壽嶺廈廟廣晉會東桿橋歷漢爾獨瑪紀納總羅聖舊華萬議貓貝購車輪達郵陽頓館馬魯鳳麗麥黃', H = '亚来国圆场寿岭厦庙广晋会东杆桥历汉尔独玛纪纳总罗圣旧华万议猫贝购车轮达邮阳顿馆马鲁凤丽麦黄';/*S2*/
const hans = (s) => s.replace(/[\u4e00-\u9fff]/g, (c) => { const i = S.indexOf(c); return i < 0 ? c : H[i]; });

const KEY = 'kr-lang';
const guess = () => {
  const n = (navigator.languages && navigator.languages[0]) || navigator.language || '';
  if (/^zh/i.test(n)) return /(cn|sg|my|hans)/i.test(n) ? 'zh-Hans' : 'zh-Hant';
  return /^(ms|id)/i.test(n) ? 'ms' : /^en/i.test(n) ? 'en' : 'zh-Hant';
};
let lang = 'zh-Hant';
if (typeof document !== 'undefined') { try { lang = localStorage.getItem(KEY) || guess(); } catch (e) { lang = guess(); } }
const at = () => Math.max(0, LANGS.findIndex((l) => l[0] === lang));
export const t = (k) => T[k][at()];
export const getLang = () => LANGS[at()][0];
export const isZh = () => at() < 2;
export const zh = (s) => (at() === 1 ? hans(s || '') : s || '');       // 地圖資料裡的中文（繁體）→ 現在的字體
export function setLang(l) { lang = l; try { localStorage.setItem(KEY, l); } catch (e) { /* 不能存也沒關係 */ } paintText(); }
export function paintText(root = document) {
  document.documentElement.lang = getLang();
  root.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
  root.querySelectorAll('[data-tl]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.tl)); });
}
