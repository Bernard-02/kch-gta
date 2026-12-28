// 腳掌配合地面高度（樓梯、斜坡、騎樓的台階）：走路的動作是在平地上錄的，上樓梯時前腳應該踩得比較高、後腳比較低。
// 做法：每一格看兩隻腳底下的地面比身體正下方高還是低，把腳踝移到那個高度，膝蓋用兩節 IK 跟著彎；
// 身體的高度跟著比較低的那隻腳。只在走路、而且站在地上的時候做。
const THREE = window.THREE;
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();

// o.legs：[[大腿, 小腿, 腳], [大腿, 小腿, 腳]]；o.hip：帶著整個上半身的那根骨頭（往下沉用）；
// o.limbIK(a, b, c, target, pole)：兩節 IK；o.root：人物的根（原點在腳底）
export function createFootIK(o) {
  const feet = o.legs.map((leg) => ({ leg, dh: 0, p: V(), q: Q() }));
  const pole = V(), fwd = V(), tgt = V(), q0 = Q();
  let shift = 0, weight = 0, lastY = NaN, lastShift = 0;
  const MAX = 0.6; // 高低差超過這個就不是台階，是牆或懸空，不去踩

  // st.groundAt(x, z)：世界座標上那一點踩得到的高度（樓梯要給一階一階的高度）；st.y：人物腳底的高度；st.on：現在要不要做
  return function plant(dt, st) {
    const k = 1 - Math.exp(-dt * 14);
    // 動作靜止時混合器不會每格重寫骨頭：上一格挪動骨盆的量如果還在，先還原
    if (o.hip.position.y === lastY) o.hip.position.y -= lastShift;
    lastY = NaN; lastShift = 0;
    weight += ((st.on ? 1 : 0) - weight) * (1 - Math.exp(-dt * 10));
    if (weight < 0.01) { shift = 0; for (const f of feet) f.dh = 0; return; }
    o.root.updateWorldMatrix(true, true);
    fwd.setFromMatrixColumn(o.root.matrixWorld, 2).normalize();
    let low = Infinity;
    for (const f of feet) {
      f.leg[2].getWorldPosition(f.p);
      f.leg[2].getWorldQuaternion(f.q);
      let dh = st.on && st.groundAt ? st.groundAt(f.p.x, f.p.z) - st.y : 0;
      if (Math.abs(dh) > MAX) dh = 0;
      f.dh += (dh - f.dh) * k; // 緩一點，踩上台階邊緣時腳不會瞬間跳
      low = Math.min(low, f.dh);
    }
    // 身體跟著比較低的那隻腳走：兩腳都踩在比較高的地方就整個人站高，一腳要往下伸就往下沉（不然腿會被拉直、腳尖懸空）
    shift += (low * 0.9 - shift) * k;
    if (Math.abs(shift * weight) > 0.002) {
      const h = o.hip, s = h.parent.getWorldScale(tgt).y || 1;
      lastShift = (shift * weight) / s;
      h.position.y += lastShift;
      lastY = h.position.y;
      h.updateWorldMatrix(false, true);
    }
    for (const f of feet) {
      const lift = f.dh * weight;
      if (Math.abs(lift) < 0.002 && Math.abs(shift * weight) < 0.002) continue;
      tgt.copy(f.p); tgt.y += lift;
      pole.copy(fwd).multiplyScalar(0.9); pole.y += 0.35; // 膝蓋朝前、略朝上彎
      o.limbIK(f.leg[0], f.leg[1], f.leg[2], tgt, pole);
      // 腳掌維持原本動作的角度（樓梯的踏面是平的）
      f.leg[2].parent.getWorldQuaternion(q0).invert();
      f.leg[2].quaternion.copy(q0.multiply(f.q));
      f.leg[2].updateWorldMatrix(false, true);
    }
  };
}
