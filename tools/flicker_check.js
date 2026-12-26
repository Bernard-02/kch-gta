// 找「閃」用的小工具（測試頁面裡執行，不是遊戲的一部分）。截圖看不出會閃的東西，要一格一格比。
// 用法：tools/shot.py 的步驟裡先放 ["", <這個檔案的內容> + "; 1"]，之後：
//   JSON.stringify(FLICK.still(24))            站著不動連續畫 24 格，回傳畫面上哪幾塊在兩格之間差最多（會動的旗子樹葉差一點點是正常的，突然亮一格才是問題）
//   JSON.stringify(FLICK.move({my:1}, 72))     照這個輸入連續走 72 格，回傳每一格跟上一格差多少；每隔固定幾格冒一次高峰＝有東西照那個節奏閃
// still 之後畫面上會留一張熱度圖（紅色越亮＝閃越兇），接著那一步截圖就看得到。
// 第 13 版以前主角腳下那塊柔和的陰影每 12 格少畫一格（每秒閃五次），就是用這個抓出來、確認修好的。
window.FLICK = (() => {
  const k = __kr, gl = k.renderer.getContext(), cv = k.renderer.domElement, W = cv.width, H = cv.height;
  const grab = () => { k.render(); const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); const l = new Uint8Array(W * H); for (let i = 0, j = 0; i < l.length; i++, j += 4) l[i] = (px[j] * 2 + px[j + 1] * 5 + px[j + 2]) >> 3; return l; };
  const B = 16, bw = Math.ceil(W / B), bh = Math.ceil(H / B);
  const blocks = (a, b) => { const out = new Float32Array(bw * bh); for (let y = 0; y < H; y++) { const r = (y / B | 0) * bw; for (let x = 0; x < W; x++) out[r + (x / B | 0)] += Math.abs(a[y * W + x] - b[y * W + x]); } for (let i = 0; i < out.length; i++) out[i] /= B * B; return out; };
  function still(frames = 24, input = {}) {
    let prev = grab(); const worst = new Float32Array(bw * bh), when = new Int16Array(bw * bh), per = [];
    for (let f = 0; f < frames; f++) { sim(input, 1 / 60); const cur = grab(), d = blocks(prev, cur); let s = 0; for (let i = 0; i < d.length; i++) { s += d[i]; if (d[i] > worst[i]) { worst[i] = d[i]; when[i] = f; } } per.push(+(s / d.length).toFixed(2)); prev = cur; }
    let ov = document.getElementById('flick');
    if (!ov) { ov = document.createElement('canvas'); ov.id = 'flick'; ov.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:99999;pointer-events:none'; document.body.appendChild(ov); }
    ov.width = bw; ov.height = bh; const c = ov.getContext('2d'), im = c.createImageData(bw, bh);
    const top = [];
    for (let i = 0; i < worst.length; i++) { const yb = bh - 1 - (i / bw | 0), xb = i % bw, o = (yb * bw + xb) * 4, a = Math.min(1, worst[i] / 24); im.data[o] = 255; im.data[o + 1] = 40; im.data[o + 2] = 0; im.data[o + 3] = worst[i] > 3 ? 60 + a * 180 : 0; if (worst[i] > 6) top.push([+worst[i].toFixed(1), xb * B, yb * B, when[i]]); }
    c.putImageData(im, 0, 0);
    top.sort((a, b) => b[0] - a[0]);
    return { perFrame: per.join(','), blocksOver6: top.length, top: top.slice(0, 14) };
  }
  function move(input, frames = 72) {
    let prev = grab(); const d = [];
    for (let f = 0; f < frames; f++) { sim(input, 1 / 60); const cur = grab(); let s = 0; for (let i = 0; i < cur.length; i += 3) s += Math.abs(cur[i] - prev[i]); d.push(s / (cur.length / 3)); prev = cur; }
    const sorted = [...d].sort((a, b) => a - b), med = sorted[d.length >> 1] || 1e-6;
    const spikes = d.map((v, i) => [i, +(v / med).toFixed(2)]).filter(([i, r]) => r > 1.6 && d[i] > (d[i - 1] || 0) * 1.4 && d[i] > (d[i + 1] || 0) * 1.25);
    return { median: +med.toFixed(2), spikes, series: d.map((v) => v.toFixed(1)).join(',') };
  }
  const clear = () => { const ov = document.getElementById('flick'); if (ov) ov.remove(); };
  return { still, move, clear };
})();
