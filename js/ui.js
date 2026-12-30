// 介面（第 37 版）：開始畫面、暫停、選項、操作說明、換角色、退出；遊戲中的街名、小地圖、時速、提示；抵達卡。
// 狀態只有一個：body[data-page]＝load 載入中｜cover 開始畫面｜fly 開場飛下來｜play 玩｜pause、options、help、look 頁面｜bye 退出了。
// main.js 照這個狀態決定要不要跑遊戲、要不要畫。
import { LANGS, PLACES, getLang, isZh, paintText, setLang, t, zh } from './i18n.js';
import { signOf } from './roadsigns.js';
const $ = (id) => document.getElementById(id);
const store = {
  get(k, d = null) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 不能存也沒關係，就是下次不記得 */ } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* 同上 */ } },
};
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const mk = (label, fn, props = {}) => { const b = el('button', { type: 'button', ...props }, label); b.addEventListener('click', fn); return b; };

export const settings = Object.assign({ vol: 7, sens: 5, gfx: 'auto' }, store.get('kr-settings', {}));

export function createUI(G) { // G：main.js 給的動作
  const body = document.body, U = { page: 'load' }, seen = new Set(store.get('kr-seen', []));
  let from = 'cover', last = null;
  const PAGES = { pause: 'pPause', options: 'pOptions', help: 'pHelp', look: 'pLook' };

  function go(page) {
    const was = U.page; U.page = page; body.dataset.page = page;
    const id = PAGES[page], box = $('pages');
    if (id && !PAGES[was]) last = document.activeElement;
    box.hidden = !id; box.scrollTop = 0;
    box.className = page === 'look' ? 'look' : from === 'cover' ? 'cover' : '';
    for (const k in PAGES) $(PAGES[k]).hidden = k !== page;
    if (page === 'pause') { paintPause(); G.map($('bigmap'), 1300); }
    if (page === 'options') paintOptions();
    if (page === 'help') paintKeys();
    if (page === 'look') paintLook();
    const cover = page === 'cover' || page === 'bye' || (from === 'cover' && (page === 'options' || page === 'help'));
    $('loading').hidden = !cover && page !== 'load'; $('loading').classList.toggle('away', page === 'fly'); $('loading').classList.toggle('under', !!id); $('loading').scrollTop = 0;
    if (page === 'cover') paintMenu();
    $('menu').hidden = page === 'bye'; $('bye').hidden = page !== 'bye';
    if (id) { const b = $(id).querySelector('button,input'); b && b.focus({ preventScroll: true }); } else if (document.activeElement && document.activeElement !== body) document.activeElement.blur();
    G.onPage(page, was);
  }
  U.go = go;
  const open = (page) => () => go(page);
  const back = () => go(from === 'cover' ? 'cover' : 'pause');
  U.cover = () => { from = 'cover'; $('loading').classList.add('ready'); go('cover'); };
  U.play = () => { from = 'play'; go('play'); };
  U.pause = () => { if (U.page === 'play') { from = 'play'; go('pause'); } };

  // ---------- 開始畫面
  const quit = () => { G.save(); go('bye'); try { window.close(); } catch (e) { /* 瀏覽器只讓程式關掉自己開的分頁，關不掉就停在道別的畫面 */ } };
  function paintMenu() {
    const has = !!G.saved();
    $('menu').replaceChildren(...[
      has && mk(t('resume'), () => { from = 'play'; G.start(true); }), mk(t(has ? 'restart' : 'go'), () => { from = 'play'; seen.clear(); store.del('kr-seen'); G.start(false); }),
      mk(t('look'), open('look')), mk(t('options'), open('options')), mk(t('help'), open('help')), mk(t('quit'), quit)].filter(Boolean));
  }
  $('btnHome').addEventListener('click', () => U.cover());

  // ---------- 暫停
  function paintPause() {
    $('pauseList').replaceChildren(mk(t('cont'), () => U.play()), mk(t('look'), open('look')), mk(t('options'), open('options')), mk(t('help'), open('help')),
      mk(t('respawn'), () => { G.respawn(); U.play(); }), mk(t('home'), () => { G.save(); U.cover(); }), mk(t('quit'), quit));
  }

  // ---------- 選項
  const save = () => { store.set('kr-settings', settings); G.apply(settings); };
  function paintOptions() {
    const pick = (list, now, fn) => el('dd', {}, ...list.map(([v, label, lang]) => { const b = mk(label, () => { fn(v); paintOptions(); $('optList').querySelector(`[data-v="${v}"]`)?.focus(); }); b.setAttribute('aria-pressed', String(v === now)); b.dataset.v = v; if (lang) b.lang = lang; return b; }));
    const slide = (k, label, max, min = 0) => { const out = el('output', {}, String(settings[k])), r = el('input', { type: 'range', min, max, step: 1, value: settings[k], ariaLabel: label }); r.addEventListener('input', () => { settings[k] = +r.value; out.textContent = r.value; save(); }); return el('dd', {}, r, out); };
    const rows = [
      [t('lang'), pick(LANGS.map(([k, n]) => [k, n, k]), getLang(), (v) => { setLang(v); hud.reset(); })],
      [t('vol'), slide('vol', t('vol'), 10)],
      [t('sens'), slide('sens', t('sens'), 10, 1)],
      [t('gfx'), pick([['auto', t('gfxAuto')], ['high', t('gfxHigh')], ['low', t('gfxLow')]], settings.gfx, (v) => { settings.gfx = v; save(); })],
    ];
    if (document.fullscreenEnabled) rows.push([t('full'), pick([['1', t('on')], ['0', t('off')]], document.fullscreenElement ? '1' : '0', (v) => full(v === '1'))]);
    $('optList').replaceChildren(...rows.flatMap(([a, b]) => [el('dt', {}, a), b]));
  }
  const full = (on) => { try { const p = on ? document.documentElement.requestFullscreen({ navigationUI: 'hide' }) : document.exitFullscreen(); p && p.catch(() => {}); return p; } catch (e) { return null; } };
  U.full = full;
  document.addEventListener('fullscreenchange', () => { if (U.page === 'options') paintOptions(); });

  // ---------- 操作說明
  function paintKeys() {
    const col = (h, rows) => el('div', {}, el('h3', {}, t(h)), el('dl', {}, ...rows.flatMap(([k, d]) => [el('dt', {}, k), el('dd', {}, t(d))])));
    $('keyList').replaceChildren(
      col('hWalk', [['W A S D', 'hMove'], ['Shift', 'hRun'], [t('space'), 'hJump'], ['F', 'hAct']]),
      col('hRide', [['W', 'hGas'], ['S', 'hBrake'], ['A D', 'hSteer'], [t('space'), 'hHand'], ['H', 'hHorn']]),
      col('hOther', [[t('kDrag'), 'hDrag'], [t('kWheel'), 'hZoom'], ['C', 'hLook'], ['R', 'hBack'], ['Esc', 'hPause']]));
  }

  // ---------- 換角色：鏡頭轉到主角正面（main.js 照 page === 'look' 擺）
  function paintLook() {
    const car = G.inCar(); $('lookNote').hidden = !car; $('lookList').hidden = car;
    $('lookList').replaceChildren(...[['B', 'look1'], ['A', 'look2']].map(([k, label]) => { const b = mk(t(label), () => { G.setLook(k); paintLook(); }); b.setAttribute('aria-current', String(G.look() === k)); return b; }));
  }
  for (const b of document.querySelectorAll('.back')) b.addEventListener('click', back);
  $('btnPause').addEventListener('click', () => U.pause());
  $('btnSkip').addEventListener('click', () => G.skip());

  // ---------- 鍵盤：Esc 暫停／返回，方向鍵在選項之間移動
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const page = U.page;
    if (page === 'fly') { if (!e.repeat && ['Escape', 'Enter', 'Space', 'KeyF'].includes(e.code)) { e.preventDefault(); G.skip(); } return; }
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (e.repeat) return;
      if (page === 'play') U.pause(); else if (page === 'pause') U.play(); else if (PAGES[page]) back();
      return;
    }
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.code];
    if (!d || page === 'play' || page === 'load' || (e.target.type === 'range' && /Left|Right/.test(e.code))) return;
    const root = PAGES[page] ? $(PAGES[page]) : $('loading'), all = [...root.querySelectorAll('button,input')].filter((b) => b.offsetParent);
    if (!all.length) return;
    e.preventDefault(); const i = all.indexOf(document.activeElement); all[(i < 0 ? (d > 0 ? 0 : -1) : i + d + all.length) % all.length].focus({ preventScroll: !PAGES[page] });
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (U.page === 'play') { G.save(); if (!window.KR_AUTO) U.pause(); } } });
  window.addEventListener('pagehide', () => { if (from === 'play' && U.page !== 'fly') G.save(); });

  // ---------- 遊戲中的字
  const hud = { kmh: -1, tip: '', act: '', mode: '', street: undefined, place: undefined, reset() { this.kmh = -1; this.tip = this.act = this.mode = ' '; this.street = this.place = undefined; } };
  U.hud = hud;
  U.nav = (st, pl) => {
    if (st !== hud.street) {
      hud.street = st; const q = st && signOf(st.n);
      $('streetName').textContent = st ? st.n.replace(/^Jalan Main Bazaar$/, 'Main Bazaar') : ''; $('streetName').classList.toggle('long', !!st && st.n.length > 17); $('streetZh').textContent = st ? zh(q.z || st.z || '') : '';
    }
    if (pl !== hud.place) { hud.place = pl; $('place').textContent = pl ? (isZh() && pl.z ? zh(pl.z) : pl.n) : ''; }
  };
  const B = { act: $('btnAct'), b: $('btnB'), c: $('btnC') };
  U.state = ({ mode, kmh, near, kerb }) => {
    const v = mode !== 'foot';
    if (mode !== hud.mode) { hud.mode = mode; body.dataset.mode = mode; B.b.textContent = t(v ? 'brake' : 'run'); B.c.textContent = t(v ? 'gas' : 'jump'); }
    if (kmh !== hud.kmh) { hud.kmh = kmh; $('kmh').replaceChildren(...String(Math.max(0, kmh)).split('').map((c) => el('i', {}, c))); }
    const act = v ? 'offAct' : near ? (near === 'scooter' ? 'ride' : 'drive') : '';
    if (act !== hud.act) { hud.act = act; B.act.textContent = act ? t(act) : ''; B.act.disabled = !act; }
    const tip = v ? 'offAct' : near ? (near === 'scooter' ? 'rideTip' : 'driveTip') : kerb ? 'kerb' : '';
    if (tip !== hud.tip) {
      hud.tip = tip; B.c.classList.toggle('nudge', tip === 'kerb'); // 手機沒有這條提示，改成讓「跳」那顆亮起來
      if (tip) { $('promptText').textContent = t(tip); $('promptKey').textContent = tip === 'kerb' ? t('space') : 'F'; $('promptKey').classList.toggle('wide', tip === 'kerb'); }
      $('prompt').hidden = !tip;
    }
  };
  let toastT = 0, cardT = 0;
  U.toast = (k) => { const e = $('toast'); e.textContent = t(k); e.hidden = false; toastT = 1.8; };
  U.hint = (on) => { $('hint').hidden = !on; };

  // ---------- 抵達卡：第一次走到的時候出現幾秒，不擋操作
  const url = (f) => (window.KR_LOAD && window.KR_LOAD.url(f)) || new URL('js/data/' + f, document.baseURI).href;
  U.tick = (dt, x, z) => {
    if (U.page !== 'play' || (window.KR_AUTO && !window.KR_CARD)) return;   // 測試拍照時不要跳出來
    if (toastT > 0 && (toastT -= dt) <= 0) $('toast').hidden = true;
    if (cardT > 0) { if ((cardT -= dt) <= 0) $('card').classList.add('off'); return; }
    if (cardT < 0 && (cardT += dt) < 0) return; cardT = 0;
    const p = PLACES.find((q) => !seen.has(q.id) && Math.hypot(q.x - x, q.z - z) < q.r); if (!p) return;
    seen.add(p.id); store.set('kr-seen', [...seen]); cardT = -60;
    const im = new Image(); im.onload = () => {
      const c = $('card'); c.style.backgroundImage = `url("${im.src}")`; c.querySelector('p').textContent = isZh() ? zh(p.zh) : ''; c.querySelector('h2').textContent = p.en.join(body.classList.contains('touch') && innerHeight < 480 ? ' ' : '\n');
      c.classList.remove('off'); cardT = 6;
    }; im.onerror = () => { cardT = 0; }; im.src = url(p.img);
  };
  // 小地圖上的自己：紅點，前面一個小尖角指著面對的方向
  U.dot = (g, x, y, h, r) => {
    g.save(); g.translate(x, y); g.rotate(Math.PI - h); g.lineJoin = 'round';
    g.beginPath(); g.moveTo(0, -r * 1.95); g.lineTo(r * 0.86, -r * 0.5); g.arc(0, 0, r, -0.54, Math.PI + 0.54); g.closePath();
    g.lineWidth = r * 0.5; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#c4261d'; g.fill(); g.restore();
  };
  U.store = store;
  paintText();
  return U;
}
