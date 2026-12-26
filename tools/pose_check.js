// 量主角姿勢用的小工具（測試頁面裡執行，不是遊戲的一部分）。換了人物模型之後用它確認手腳有沒有對到位。
// 用法：tools/shot.py 的步驟裡先放 ["", <這個檔案的內容> + "; 1"]，之後任何一步呼叫 JSON.stringify(MEAS())。
// 回傳（公尺、度；高度都是相對於人腳下或車子的高度）：
//   soleL / soleR 鞋底最低點；headTop 頭頂；elbow / knee 手肘、膝蓋的角度；ankle 腳踝高度
//   坐車時另外有：wrist 手腕離錨點多遠、ankleUp / ankleOff 腳踝比錨點高多少／離多遠、armUse 肩到手腕的距離 ÷ 手臂全長（1 = 伸直）
// 第 13 版量到的數字（造型 B）：站著鞋底 0～0.002；摩托車 手肘 113°/101°、鞋底 0.303；汽車 手肘 92°/84°、鞋底 0.341
window.MEAS = () => {
  const k = __kr, T = THREE, v = new T.Vector3(), out = {};
  k.char.root.updateWorldMatrix(true, true);
  const base = k.player.vehicle ? k.player.vehicle.y || 0 : k.player.y;
  const meshes = [];
  k.char.root.traverse((o) => { if (o.isSkinnedMesh) { let vis = true; for (let p = o; p; p = p.parent) if (!p.visible) vis = false; if (vis) meshes.push(o); } });
  const low = { L: 9, R: 9 }, top = { y: -9 }, mx = new T.Matrix4(), p = new T.Vector3();
  for (const m of meshes) {
    const g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, pa = g.attributes.position, n = pa.count, bones = m.skeleton.bones;
    const mats = bones.map((b, i) => new T.Matrix4().multiplyMatrices(b.matrixWorld, m.skeleton.boneInverses[i]).multiply(m.bindMatrix));
    for (let i = 0; i < n; i++) {
      let bi = 0, bw = -1, sum = 0;
      for (let c = 0; c < 4; c++) { const w = sw.array[i * 4 + c]; sum += w; if (w > bw) { bw = w; bi = si.array[i * 4 + c]; } }
      const name = bones[bi].name;
      const foot = /Foot|Toe/.test(name), head = /Head/.test(name);
      if (!foot && !head) continue;
      p.fromBufferAttribute(pa, i); v.set(0, 0, 0);
      for (let c = 0; c < 4; c++) { const w = sw.array[i * 4 + c] / sum; if (w > 0) v.addScaledVector(new T.Vector3().copy(p).applyMatrix4(mats[si.array[i * 4 + c]]), w); }
      if (foot) { const s = /_L_|_L$/.test(name) ? 'L' : 'R'; if (v.y < low[s]) low[s] = v.y; }
      else if (v.y > top.y) top.y = v.y;
    }
  }
  out.soleL = +(low.L - base).toFixed(3); out.soleR = +(low.R - base).toFixed(3); out.headTop = +(top.y - base).toFixed(3);
  const N = k.char.lookB.bones, B = k.char.bones, isB = k.char.look === 'B';
  const wp = (o) => o.getWorldPosition(new T.Vector3());
  const ang = (a, b, c) => { const p = wp(b), d0 = wp(a).sub(p).normalize(), d1 = wp(c).sub(p).normalize(); return Math.round(Math.acos(d0.dot(d1)) * 180 / Math.PI); };
  for (const s of ['L', 'R']) {
    const arm = isB ? [N['UpperArm_' + s], N['Forearm_' + s], N['Hand_' + s]] : [B[`Bip01_${s}_UpperArm`], B[`Bip01_${s}_Forearm`], B[`Bip01_${s}_Hand`]];
    const leg = isB ? [N['Thigh_' + s], N['Shin_' + s], N['Foot_' + s]] : [B[`Bip01_${s}_Thigh`], B[`Bip01_${s}_Calf`], B[`Bip01_${s}_Foot`]];
    out['elbow' + s] = ang(...arm); out['knee' + s] = ang(...leg);
    out['ankle' + s] = +(wp(leg[2]).y - base).toFixed(3);
    const an = k.player.vehicle && k.player.vehicle.anchors;
    if (an) {
      out['wrist' + s] = +wp(arm[2]).distanceTo(wp(an['hand' + s])).toFixed(3);
      out['ankleUp' + s] = +(wp(leg[2]).y - wp(an['foot' + s]).y).toFixed(3);
      out['ankleOff' + s] = +wp(leg[2]).distanceTo(wp(an['foot' + s])).toFixed(3);
      const sh = wp(arm[0]), l = wp(arm[0]).distanceTo(wp(arm[1])) + wp(arm[1]).distanceTo(wp(arm[2]));
      out['armUse' + s] = +(sh.distanceTo(wp(arm[2])) / l).toFixed(3);
    }
  }
  return out;
};;
