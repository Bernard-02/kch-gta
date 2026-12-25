// 聲音：用 Web Audio 合成引擎聲和喇叭，不需要音檔
export function createAudio() {
  let ctx = null, master, eng1, eng2, engGain, filter, hornGain, horn1, horn2;
  let muted = false;
  try { muted = localStorage.getItem('kr-muted') === '1'; } catch (e) { /* 沒有儲存空間也能玩 */ }

  function start() {
    if (ctx || muted) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 400;
      engGain = ctx.createGain();
      engGain.gain.value = 0;
      eng1 = ctx.createOscillator(); eng1.type = 'sawtooth';
      eng2 = ctx.createOscillator(); eng2.type = 'square';
      eng1.connect(filter); eng2.connect(filter);
      filter.connect(engGain); engGain.connect(master);
      hornGain = ctx.createGain();
      hornGain.gain.value = 0;
      horn1 = ctx.createOscillator(); horn1.type = 'square';
      horn2 = ctx.createOscillator(); horn2.type = 'square';
      horn1.connect(hornGain); horn2.connect(hornGain); hornGain.connect(master);
      for (const o of [eng1, eng2, horn1, horn2]) o.start();
    } catch (e) { ctx = null; }
  }

  return {
    start,
    get muted() { return muted; },
    toggle() {
      muted = !muted;
      try { localStorage.setItem('kr-muted', muted ? '1' : '0'); } catch (e) { /* 忽略 */ }
      if (muted && ctx) { ctx.close(); ctx = null; } else start();
      return muted;
    },
    // kind: 'scooter' | 'car' | null；speed01: 0~1；throttle: 0~1
    engine(kind, speed01, throttle, horn) {
      if (!ctx) return;
      const t = ctx.currentTime;
      if (!kind) {
        engGain.gain.setTargetAtTime(0, t, 0.08);
        hornGain.gain.setTargetAtTime(0, t, 0.02);
        return;
      }
      // 假的換檔：轉速在每一檔裡爬升，換檔時掉下來
      const g = Math.min(3.999, speed01 * 4);
      const rpm = 0.22 + 0.78 * (g < 1 ? g : 0.35 + 0.65 * (g - Math.floor(g)));
      const base = kind === 'scooter' ? 62 : 42;
      const f = base + rpm * (kind === 'scooter' ? 190 : 120);
      eng1.frequency.setTargetAtTime(f, t, 0.05);
      eng2.frequency.setTargetAtTime(f * 0.5, t, 0.05);
      filter.frequency.setTargetAtTime(260 + rpm * 900 + throttle * 500, t, 0.06);
      engGain.gain.setTargetAtTime(0.035 + rpm * 0.04 + throttle * 0.035, t, 0.08);
      horn1.frequency.value = kind === 'scooter' ? 620 : 410;
      horn2.frequency.value = kind === 'scooter' ? 625 : 515;
      hornGain.gain.setTargetAtTime(horn ? 0.09 : 0, t, 0.015);
    },
  };
}
