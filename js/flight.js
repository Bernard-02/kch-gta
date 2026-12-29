// 開場（第 37 版）：從開始畫面那張空拍的位置飛下來，過了黃金橋、沿著河，降落在主角背後。
// 鏡頭不晃、不突然衝：整段一條平滑的曲線，慢慢起步、慢慢停。
const THREE = window.THREE;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const FROM = { pos: [-690, 60, -236], at: [-257, 53, -152], fov: 35.5 };   // 跟 tools/cover.py 的 SHOTS['cover'] 一樣，照片淡出時才對得上
const ease = (k) => { const a = 0.16; k = Math.min(1, Math.max(0, k)); const s = k * k * k * (k * (6 * k - 15) + 10); return s * (1 - a) + a * (1 - (1 - k) * (1 - k)); };

// end：{ pos, at, fov }＝主角背後的鏡頭；home＝降落在起點（走完整的航線），不然就從那個地方的上空降下來
export function createFlight(end, home, aspect) {
  const p1 = end.pos.clone(), a1 = end.at.clone(), back = p1.clone().sub(a1).setY(0).normalize();
  const wide = (f) => (aspect > 16 / 9 ? THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(f / 2)) * (16 / 9) / aspect)) : f);   // 比 16:9 寬的螢幕，照片是照寬度放的
  let P, A, T, f0;
  if (home) {
    P = [V(...FROM.pos), V(-560, 56, -160), V(-430, 44, -40), p1.clone().addScaledVector(back, 62).setY(p1.y + 20), p1.clone().addScaledVector(back, 16).setY(p1.y + 3.2), p1];
    A = [V(...FROM.at), V(-262, 44, -110), V(-240, 22, 20), a1.clone().addScaledVector(back, -34).setY(a1.y + 4), a1.clone().addScaledVector(back, -8), a1];
    T = 9.5; f0 = wide(FROM.fov);
  } else {
    P = [p1.clone().addScaledVector(back, 34).setY(p1.y + 74), p1.clone().addScaledVector(back, 16).setY(p1.y + 34), p1];
    A = [a1.clone(), a1.clone(), a1]; T = 3.6; f0 = 50;
  }
  const cp = new THREE.CatmullRomCurve3(P, false, 'centripetal'), ca = new THREE.CatmullRomCurve3(A, false, 'centripetal'), q = V(0, 0, 0);
  let t = 0;
  return {
    get k() { return Math.min(1, t / T); },
    step(dt, camera) {
      t += dt; const k = ease(t / T), u = cp.getUtoTmapping(k); cp.getPoint(u, camera.position); ca.getPoint(u, q);
      camera.lookAt(q); camera.fov = f0 + (end.fov - f0) * THREE.MathUtils.smoothstep(k, 0.35, 1); camera.updateProjectionMatrix();
      return t >= T;
    },
    target: q,
  };
}
