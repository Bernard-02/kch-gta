// 背景工人的開頭（js/crew.js 開的）：把工人的環境弄得跟網頁差不多——有 window、有 document.createElement('canvas')——再載入 three.js 和同一份程式。
// 網址 # 後面：[three.js 的網址, 程式的網址]
self.window = self;
self.KR_WORKER = true;
self.KR_INBOX = [];
self.onmessage = (e) => self.KR_INBOX.push(e.data); // 程式還沒載好就寄來的先收著
self.document = {
  fonts: self.fonts, baseURI: self.location.href,
  createElement() { const c = new OffscreenCanvas(1, 1), get = c.getContext.bind(c); c.getContext = (kind, o) => get(kind, { willReadFrequently: true, ...o }); return c; }, // 畫完一定會把像素讀出來，叫它不要放在顯示卡上
};
const [three, app] = JSON.parse(decodeURIComponent(self.location.hash.slice(1)));
import(three).then(() => import(app)).catch((e) => self.postMessage({ fail: String(e) }));
