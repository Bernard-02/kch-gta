// 輸入：鍵盤、滑鼠拖曳、手機的浮動搖桿和按鈕
import { clamp } from './util.js';

export function createInput(ui) {
  const keys = new Set();
  const held = { b: false, c: false, h: false };
  const edge = { action: false, jump: false, reset: false, look: false };
  const look = { dx: 0, dy: 0, zoom: 0, last: -10 };
  const stick = { id: null, ox: 0, oy: 0, x: 0, y: 0 };
  let lookId = null, lx = 0, ly = 0;
  let touchMode = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  const now = () => performance.now() / 1000;
  const listeners = [];
  const input = { onFirstGesture: null, onTouchMode: null, enabled: true };   // enabled：開著頁面的時候鍵盤留給頁面用
  let gestured = false;
  const gesture = () => { if (!gestured) { gestured = true; input.onFirstGesture && input.onFirstGesture(); } };

  function setTouchMode(on) {
    if (touchMode === on) return;
    touchMode = on;
    input.onTouchMode && input.onTouchMode(on);
  }

  // ---- 鍵盤 ----
  const GAME_KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight', 'KeyF', 'KeyE', 'KeyH', 'KeyR', 'KeyC'];
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (!GAME_KEYS.includes(e.code) || !input.enabled) return;
    e.preventDefault();
    gesture();
    if (!e.repeat) {
      if (e.code === 'KeyF' || e.code === 'KeyE') edge.action = true;
      if (e.code === 'Space') edge.jump = true;
      if (e.code === 'KeyR') edge.reset = true;
      if (e.code === 'KeyC') edge.look = true;
    }
    keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => { keys.clear(); held.b = held.c = held.h = false; });

  // ---- 指標（滑鼠 / 觸控）----
  const zone = ui.zone;
  zone.addEventListener('contextmenu', (e) => e.preventDefault());
  zone.addEventListener('pointerdown', (e) => {
    gesture();
    const touch = e.pointerType !== 'mouse';
    if (touch) setTouchMode(true);
    try { zone.setPointerCapture(e.pointerId); } catch (err) { /* 沒差 */ }
    if (touch && e.clientX < window.innerWidth * 0.5 && stick.id === null) {
      stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; stick.x = stick.y = 0;
      ui.stick.style.left = e.clientX + 'px'; ui.stick.style.bottom = window.innerHeight - e.clientY - 62 + 'px';   // 搖桿平常停在左下角，手指按哪裡就跳到哪裡
      ui.knob.style.transform = 'translate(-50%,-50%)';
    } else if (lookId === null) {
      lookId = e.pointerId; lx = e.clientX; ly = e.clientY;
    }
  });
  zone.addEventListener('pointermove', (e) => {
    if (e.pointerId === stick.id) {
      const R = 58;
      let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy;
      const d = Math.hypot(dx, dy);
      if (d > R) { dx *= R / d; dy *= R / d; }
      stick.x = dx / R; stick.y = -dy / R;
      ui.knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    } else if (e.pointerId === lookId) {
      look.dx += e.clientX - lx; look.dy += e.clientY - ly;
      lx = e.clientX; ly = e.clientY;
      look.last = now();
    }
  });
  const release = (e) => {
    if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; ui.stick.style.left = ui.stick.style.bottom = ui.knob.style.transform = ''; }
    if (e.pointerId === lookId) lookId = null;
  };
  zone.addEventListener('pointerup', release);
  zone.addEventListener('pointercancel', release);
  zone.addEventListener('wheel', (e) => { e.preventDefault(); look.zoom += Math.sign(e.deltaY); }, { passive: false });

  // ---- 觸控按鈕 ----
  function bindButton(el, down, up) {
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation(); gesture();
      if (e.pointerType !== 'mouse') setTouchMode(true);
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* 沒差 */ }
      el.classList.add('on');
      down();
    });
    const end = (e) => { e.stopPropagation(); el.classList.remove('on'); up && up(); };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  bindButton(ui.btnAct, () => { edge.action = true; });
  bindButton(ui.btnB, () => { held.b = true; }, () => { held.b = false; });
  bindButton(ui.btnC, () => { held.c = true; edge.jump = true; }, () => { held.c = false; });
  bindButton(ui.btnH, () => { held.h = true; }, () => { held.h = false; });

  // 每一格讀一次
  input.read = () => {
    const k = (c) => keys.has(c);
    let mx = (k('KeyD') || k('ArrowRight') ? 1 : 0) - (k('KeyA') || k('ArrowLeft') ? 1 : 0);
    let my = (k('KeyW') || k('ArrowUp') ? 1 : 0) - (k('KeyS') || k('ArrowDown') ? 1 : 0);
    if (stick.id !== null) {
      const dead = 0.14;
      mx = Math.abs(stick.x) > dead ? stick.x : 0;
      my = Math.abs(stick.y) > dead ? stick.y : 0;
    }
    const out = {
      mx: clamp(mx, -1, 1), my: clamp(my, -1, 1),
      sprint: k('ShiftLeft') || k('ShiftRight') || held.b,
      handbrake: k('Space'), gas: held.c, brake: held.b,   // 手機：開車時大的那顆是油門、旁邊是煞車（main.js 的 tick 只在車上用）
      horn: k('KeyH') || held.h,
      action: edge.action, jump: edge.jump, reset: edge.reset, look: edge.look,
      lookDX: look.dx, lookDY: look.dy, zoom: look.zoom,
      sinceLook: lookId !== null ? 0 : now() - look.last,
      touch: touchMode,
    };
    edge.action = edge.jump = edge.reset = edge.look = false;
    look.dx = look.dy = look.zoom = 0;
    return out;
  };
  input.isTouch = () => touchMode;
  return input;
}
