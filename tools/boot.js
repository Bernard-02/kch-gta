// 正式版的 index.html 最前面那一段（build.py 塞進去，FILES、APP_JS、WORKER_JS 換成檔案清單和程式的檔名）：頁面一打開就同時開始下載全部的檔案、畫出真的進度。
// 檔名帶內容的指紋，下載過的存進瀏覽器的 Cache Storage：下一次、下一版，沒改過的檔案直接拿來用。不能存的環境（無痕、嵌在別的頁面）就照常下載。
(function () {
  var F = FILES, base = document.baseURI, jobs = {}, total = 0, got = 0, build = 0, done = false, hits = 0;
  var store = new Promise(function (ok) {
    setTimeout(function () { ok(null); }, 700);
    try { caches.open('kuching-rush').then(ok, function () { ok(null); }); } catch (e) { ok(null); }
  });
  function url(f) { return F[f] ? new URL(F[f][0], base).href : null; }
  // 載入畫面：「正在降落古晉」，高度從一萬公尺慢慢降到零（0.6 是下載、0.4 是蓋城市）
  var lang = 'zh-Hans'; try { lang = localStorage.getItem('kr-lang') || lang; } catch (e) { /* 不能存也沒關係 */ }
  var word = { 'zh-Hant': ['正在降落古晉', '貓城一日遊'], en: ['Landing in Kuching', 'A day in Cat City'], ms: ['Mendarat di Kuching', 'Sehari di Bandaraya Kucing'] }[lang];   // 網頁原本寫的就是簡體，選過別種語言的才換
  function paint() {
    var bar = document.querySelector('#loading .bar i'), text = document.querySelector('#loading .say'), alt = document.querySelector('#loading .alt');
    if (!bar) return;
    var d = total ? Math.min(1, got / total) : 0, k = d * 0.6 + build * 0.4;
    bar.style.transform = 'scaleX(' + Math.max(0.02, k).toFixed(3) + ')';
    if (alt) alt.textContent = (Math.round((1 - Math.min(1, k)) * 100) * 100).toString().replace(/(\d)(\d{3})$/, '$1,$2') + ' m';
    if (text && word && text.textContent !== word[0]) { text.textContent = word[0]; document.querySelector('#loading [data-t=sub]').textContent = word[1]; document.documentElement.lang = lang; }
  }
  async function pull(f, again) {
    var u = url(f), size = F[f][1], n = 0, c = await store, r = null, hit = true;
    try { r = c && await c.match(u); } catch (e) { r = null; }
    try {
      if (!r) { hit = false; r = await fetch(u); if (!r.ok) throw new Error(f + ' ' + r.status); }
      var parts = [], rd = r.body && r.body.getReader ? r.body.getReader() : null;
      if (rd) for (;;) { var q = await rd.read(); if (q.done) break; parts.push(q.value); n += q.value.length; got += q.value.length; paint(); }
      else parts.push(await r.arrayBuffer());
    } catch (e) {
      got -= n;
      if (again) { got += size; paint(); throw e; } // 真的拿不到：進度照走（字型這種沒有也能玩；地圖拿不到的話 main.js 會顯示錯誤）
      await new Promise(function (ok) { setTimeout(ok, 700); }); // 網路閃一下就再試一次
      return pull(f, true);
    }
    got += size - n; paint();
    var b = new Blob(parts, { type: r.headers.get('content-type') || '' });
    if (hit) hits++; else if (c) c.put(u, new Response(b)).catch(function () {});
    return b;
  }
  for (var f in F) if (F[f][2]) total += F[f][1];
  for (var g in F) if (F[g][2]) { jobs[g] = pull(g); jobs[g].catch(function () {}); }
  document.addEventListener('DOMContentLoaded', paint);
  // 兩個背景工人（js/crew.js）也現在就開：等程式下載好才開的話，會晚半秒開工。crew.js 會來接手；條件跟那邊的 can 一樣
  var app = new URL(APP_JS, base).href, worker = new URL(WORKER_JS, base).href, team = [], can = typeof Worker === 'function' && typeof OffscreenCanvas === 'function' && typeof createImageBitmap === 'function' && !/[?&]solo\b/.test(location.search);
  if (window.name === 'kr-solo') can = false;
  try { if (sessionStorage.getItem('kr-solo')) can = false; } catch (e) { /* 不能存也沒關係 */ }
  try {
    if (can) for (var i = 0; i < 2; i++) (function () { var w = new Worker(worker + '#' + encodeURIComponent(JSON.stringify([THREE_JS, app])), { type: 'module' }); w.box = []; w.onmessage = function (e) { w.box.push(e.data); }; w.onerror = function (e) { w.bad = e.message || '?'; }; team.push(w); })();
  } catch (e) { /* 開不起來：crew.js 會再試、再不行就一條執行緒做 */ }
  window.KR_LOAD = {
    url: url,
    app: app, worker: worker, team: team, // 背景工人（js/crew.js）載入同一份程式
    get: function (f) { return jobs[f] || (F[f] ? (jobs[f] = pull(f)) : null); },
    step: function (k) { build = k; paint(); },
    // 進到遊戲以後：清掉舊版本留下來的檔案、放掉下載的那一份
    end: function () {
      if (done) return; done = true; jobs = {};
      window.KR_LOAD.stats = { hits: hits, files: Object.keys(F).length };
      store.then(function (c) { return c && c.keys().then(function (ks) { var keep = {}; for (var f in F) keep[url(f)] = 1; ks.forEach(function (k) { if (!keep[k.url]) c.delete(k); }); }); }).catch(function () {});
    },
  };
})();
