// 古晉地標：州議會大廈、達魯哈納橋、貓雕像、亞答街牌坊、大旗桿、路牌等
import { mat, rod, canvasTexture } from './util.js';
const THREE = window.THREE;

function taperRod(a, b, r0, r1, material, seg = 10) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, A.distanceTo(B), seg), material);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  m.castShadow = true;
  return m;
}
const M = (geo, material, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };

// 一隻坐著招手的貓
function makeCat(color, accent = 0xc9211e) {
  const g = new THREE.Group(), fur = mat(color, { roughness: 0.6 }), dark = mat(0x1a1a1c), pink = mat(0xe89aa0);
  const body = M(new THREE.SphereGeometry(0.5, 18, 14), fur, 0, 0.56, 0);
  body.scale.set(0.9, 1.1, 0.85);
  g.add(body);
  const haunch = M(new THREE.SphereGeometry(0.4, 14, 10), fur, 0, 0.36, -0.12);
  haunch.scale.set(1.25, 0.85, 1.1);
  g.add(haunch);
  const head = M(new THREE.SphereGeometry(0.36, 18, 14), fur, 0, 1.32, 0.06);
  head.scale.set(1.08, 0.95, 0.95);
  g.add(head);
  for (const s of [1, -1]) {
    const ear = M(new THREE.ConeGeometry(0.13, 0.26, 4), fur, s * 0.2, 1.66, 0.04);
    ear.rotation.y = Math.PI / 4;
    g.add(ear);
    g.add(M(new THREE.SphereGeometry(0.045, 8, 6), dark, s * 0.14, 1.38, 0.37));
    g.add(M(new THREE.CylinderGeometry(0.1, 0.11, 0.5, 8), fur, s * 0.17, 0.26, 0.3));
    const paw = M(new THREE.SphereGeometry(0.12, 8, 6), fur, s * 0.17, 0.06, 0.36);
    paw.scale.set(1, 0.6, 1.3);
    g.add(paw);
  }
  g.add(M(new THREE.SphereGeometry(0.035, 6, 5), pink, 0, 1.28, 0.4));
  const muzzle = M(new THREE.SphereGeometry(0.13, 10, 8), fur, 0, 1.24, 0.3);
  muzzle.scale.set(1.3, 0.8, 0.8);
  g.add(muzzle);
  // 舉起來的手
  g.add(rod([0.3, 0.8, 0.2], [0.42, 1.36, 0.3], 0.09, fur));
  const hand = M(new THREE.SphereGeometry(0.12, 8, 6), fur, 0.43, 1.42, 0.31);
  g.add(hand);
  // 尾巴、項圈
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.07, 6, 12, Math.PI * 1.1), fur);
  tail.position.set(-0.3, 0.42, -0.42);
  tail.rotation.set(Math.PI / 2, 0, 0.6);
  g.add(tail);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.035, 6, 16), mat(accent));
  collar.position.set(0, 1.04, 0.03);
  collar.rotation.x = Math.PI / 2;
  g.add(collar);
  return g;
}

function sarawakFlag() {
  return canvasTexture(512, 256, (g, w, h) => {
    g.fillStyle = '#ffd100';
    g.fillRect(0, 0, w, h);
    // 左上到右下的斜帶：上半黑、下半紅
    g.save();
    g.translate(w / 2, h / 2);
    g.rotate(Math.atan2(h, w));
    const band = h * 0.36, far = w;
    g.fillStyle = '#17110e';
    g.fillRect(-far, -band / 2, far * 2, band / 2);
    g.fillStyle = '#c8102e';
    g.fillRect(-far, 0, far * 2, band / 2);
    g.restore();
    // 九角星
    g.fillStyle = '#ffd100';
    g.beginPath();
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 24 : 58;
      g.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r);
    }
    g.closePath();
    g.fill();
  });
}

export function buildLandmarks(scene, world, D, api) {
  const { Batch, addWalls, unflat, centroid, COL, CELL, bridge, BRIDGE_H, domes } = api;
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a41c, metalness: 0.55, roughness: 0.36, side: THREE.DoubleSide });
  const white = mat(0xf4f1e6, { roughness: 0.6 });

  // ---------- 砂拉越州議會大廈：九角星平面 + 金色傘形屋頂 ----------
  if (D.special.dun) {
    const poly = unflat(D.special.dun.p), c = centroid(poly);
    const floors = [{ h: 4.6, cell: () => CELL.HG }];
    for (let i = 0; i < 6; i++) floors.push({ h: 4.2, cell: () => CELL.HU });
    const H = 4.6 + 6 * 4.2;
    const cream = COL('#efe6cf');
    addWalls(poly, { seed: 1, bayW: 6, floors, tint: () => cream });
    for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; world.addSeg(a[0], -a[1], b[0], -b[1], true); }
    const B = new Batch();
    const rings = [[1.12, 0], [0.9, 7], [0.66, 17], [0.43, 29], [0.22, 41], [0.08, 52], [0.012, 60]];
    const at = (k, y) => poly.map((p) => [c[0] + (p[0] - c[0]) * k, H + y, -(c[1] + (p[1] - c[1]) * k)]);
    for (let r = 0; r < rings.length - 1; r++) {
      const lo = at(...rings[r]), hi = at(...rings[r + 1]);
      for (let i = 0; i < poly.length; i++) { const j = (i + 1) % poly.length; B.quad(lo[i], lo[j], hi[j], hi[i]); }
    }
    const roof = new THREE.Mesh(B.build(), gold);
    roof.castShadow = true;
    scene.add(roof);
    scene.add(taperRod([c[0], H + 58, -c[1]], [c[0], H + 78, -c[1]], 0.9, 0.12, gold));
    // 屋簷下的一圈柱廊
    const ring = mat(0xf2ead6, { roughness: 0.7 });
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], x = c[0] + (p[0] - c[0]) * 1.08, z = -(c[1] + (p[1] - c[1]) * 1.08);
      scene.add(taperRod([x, 0, z], [x, H, z], 0.9, 0.8, ring, 8));
      world.addCircle(x, z, 1);
    }
  }

  // ---------- 達魯哈納橋：S 形人行橋、兩座斜塔和鋼索 ----------
  {
    const B = new Batch(), deckC = COL('#b79b78'), fascia = COL('#d9a41c'), rail = COL('#f4f1e6');
    const samples = bridge.samples, N = samples.length - 1, W = bridge.w, at = bridge.sample;
    const P = (p, side, off, dy) => [p.x + p.nx * side * off, p.y + dy, p.z + p.nz * side * off];
    for (let i = 0; i < N; i++) {
      const a = samples[i], b = samples[i + 1], h = W / 2;
      B.quad(P(a, -1, h, 0.02), P(b, -1, h, 0.02), P(b, 1, h, 0.02), P(a, 1, h, 0.02), null, deckC);
      B.quad(P(a, 1, h + 0.2, -0.7), P(b, 1, h + 0.2, -0.7), P(b, -1, h + 0.2, -0.7), P(a, -1, h + 0.2, -0.7), null, fascia);
      for (const s of [1, -1]) {
        B.quad(P(a, s, h + 0.2, -0.7), P(b, s, h + 0.2, -0.7), P(b, s, h + 0.2, 0.12), P(a, s, h + 0.2, 0.12), null, fascia);
        B.quad(P(a, s, h, 0.02), P(b, s, h, 0.02), P(b, s, h, 1.15), P(a, s, h, 1.15), null, rail);
        B.quad(P(a, s, h + 0.2, 0.12), P(b, s, h + 0.2, 0.12), P(b, s, h, 0.12), P(a, s, h, 0.12), null, fascia);
      }
    }
    const deck = new THREE.Mesh(B.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide }));
    deck.castShadow = deck.receiveShadow = true;
    scene.add(deck);
    // 橋墩
    for (let s = 40; s < bridge.len - 30; s += 46) {
      const p = at(s);
      if (p.y > 1.5) scene.add(taperRod([p.x, -1.6, p.z], [p.x, p.y - 0.7, p.z], 0.7, 0.5, white, 8));
    }
    // 斜塔 + 鋼索
    const cablePts = [];
    [[0.3, 1], [0.7, -1]].forEach(([f, side]) => {
      const s0 = bridge.len * f, p = samples[Math.round(N * f)];
      const base = [p.x + p.nx * side * 7, -1.5, p.z + p.nz * side * 7];
      const top = [p.x - p.nx * side * 3.5, p.y + 40, p.z - p.nz * side * 3.5];
      scene.add(taperRod(base, top, 1.3, 0.4, white, 10));
      scene.add(M(new THREE.SphereGeometry(0.9, 10, 8), gold, top[0], top[1], top[2]));
      for (let k = -8; k <= 8; k++) {
        if (!k) continue;
        const q = at(Math.max(4, Math.min(bridge.len - 4, s0 + k * 9)));
        const qi = samples[Math.round((q.s / bridge.len) * N)];
        cablePts.push(top[0], top[1], top[2], q.x - qi.nx * side * W / 2, q.y + 1.1, q.z - qi.nz * side * W / 2);
      }
    });
    const cg = new THREE.BufferGeometry();
    cg.setAttribute('position', new THREE.Float32BufferAttribute(cablePts, 3));
    scene.add(new THREE.LineSegments(cg, new THREE.LineBasicMaterial({ color: 0xf2efe6 })));
  }

  // ---------- 清真寺的圓頂 ----------
  for (const [x, y, z, r] of domes) {
    const dome = M(new THREE.SphereGeometry(r, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), gold, x, y, z);
    scene.add(dome);
    scene.add(taperRod([x, y + r, z], [x, y + r + 4, z], 0.25, 0.05, gold, 6));
    scene.add(taperRod([x + r * 1.5, -1.4, z - r * 0.8], [x + r * 1.5, y + r * 1.9, z - r * 0.8], 1.1, 0.7, white, 8));
    scene.add(M(new THREE.ConeGeometry(1.1, 3.4, 8), gold, x + r * 1.5, y + r * 1.9 + 1.7, z - r * 0.8));
  }

  // ---------- 亞答街牌坊 ----------
  if (D.special.gate) {
    const poly = unflat(D.special.gate.p), c = centroid(poly);
    let best = 0, dir = [1, 0];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L > best) { best = L; dir = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; }
    }
    const Wd = Math.max(11.5, best + 1.5), g = new THREE.Group();
    g.position.set(c[0], 0, -c[1]);
    g.rotation.y = Math.atan2(dir[1], dir[0]);
    const red = mat(0xc0281f, { roughness: 0.5 }), granite = mat(0x9a5846, { roughness: 0.55 }), planter = mat(0x2f9a5a, { roughness: 0.7 }), lantern = mat(0xd2281e, { roughness: 0.5, emissive: 0x3a0806 }), green = mat(0x2f7d4f, { roughness: 0.6 }), ridge = mat(0x1f5d3a), gd = mat(0xe0a11b, { metalness: 0.4, roughness: 0.4 });
    for (const s of [1, -1]) {
      g.add(M(new THREE.CylinderGeometry(0.45, 0.5, 6.8, 12), granite, s * (Wd / 2 - 0.5), 3.4, 0));
      g.add(M(new THREE.BoxGeometry(2.0, 0.8, 2.6), planter, s * (Wd / 2 - 0.5), 0.4, 0));
      const ln = M(new THREE.SphereGeometry(0.42, 12, 9), lantern, s * (Wd / 2 - 1.5), 5.0, 0.9);
      ln.scale.y = 0.84;
      g.add(ln);
      const tipL = M(new THREE.BoxGeometry(1.6, 0.3, 2.9), green, s * (Wd / 2 + 1.4), 8.05, 0);
      tipL.rotation.z = s * 0.42;
      g.add(tipL);
    }
    g.add(M(new THREE.BoxGeometry(Wd + 0.6, 0.9, 0.8), red, 0, 6.6, 0));
    g.add(M(new THREE.BoxGeometry(Wd + 0.6, 0.3, 0.9), gd, 0, 5.95, 0));
    g.add(M(new THREE.BoxGeometry(Wd + 2.6, 0.34, 3.0), green, 0, 7.7, 0));
    g.add(M(new THREE.BoxGeometry(Wd + 1.4, 0.5, 0.7), ridge, 0, 8.1, 0));
    g.add(M(new THREE.BoxGeometry(5.4, 1.3, 0.7), red, 0, 8.6, 0));
    g.add(M(new THREE.BoxGeometry(7.2, 0.32, 2.6), green, 0, 9.4, 0));
    g.add(M(new THREE.BoxGeometry(6.2, 0.45, 0.6), ridge, 0, 9.78, 0));
    g.add(M(new THREE.SphereGeometry(0.34, 10, 8), gd, 0, 10.3, 0));
    const board = canvasTexture(512, 160, (cx, w, h) => {
      cx.fillStyle = '#12305c'; cx.fillRect(0, 0, w, h);
      cx.strokeStyle = '#e0a11b'; cx.lineWidth = 10; cx.strokeRect(8, 8, w - 16, h - 16);
      cx.fillStyle = '#f2c94c'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      cx.font = '900 104px "Noto Serif TC", "Songti TC", "PMingLiU", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", serif';
      cx.fillText('親 善 門', w / 2, h / 2 + 6);
    });
    for (const s of [1, -1]) {
      const b = M(new THREE.PlaneGeometry(4.6, 1.44), mat(0xffffff, { map: board, roughness: 0.5 }), 0, 8.6, s * 0.37);
      if (s < 0) b.rotation.y = Math.PI;
      b.castShadow = false;
      g.add(b);
    }
    scene.add(g);
    const ux = Math.cos(g.rotation.y), uz = -Math.sin(g.rotation.y);
    for (const s of [1, -1]) world.addCircle(c[0] + ux * s * (Wd / 2 - 0.5), -c[1] + uz * s * (Wd / 2 - 0.5), 0.8);
  }

  // ---------- 貓雕像、大旗桿、KUCHING 字牌、紀念碑 ----------
  let catN = 0;
  for (const p of D.pois) {
    const x = p.x, z = -p.y;
    if (p.k === 'cat') {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      if (catN++ === 0) {
        // 大白貓
        g.add(M(new THREE.CylinderGeometry(1.7, 1.9, 1.3, 20), mat(0xe9e4d6), 0, 0.65, 0));
        g.add(M(new THREE.CylinderGeometry(1.75, 1.75, 0.16, 20), mat(0xc9211e), 0, 1.0, 0));
        const cat = makeCat(0xf6f4ee);
        cat.scale.setScalar(2.3);
        cat.position.y = 1.3;
        g.add(cat);
        world.addCircle(x, z, 1.9);
      } else {
        // 貓家族
        g.add(M(new THREE.CylinderGeometry(3.3, 3.5, 0.6, 24), mat(0xd9d4c6), 0, 0.3, 0));
        const big = makeCat(0xf6f4ee);
        big.scale.setScalar(1.7);
        big.position.y = 0.6;
        g.add(big);
        [[0xe8a34a, 1.9, 0.6], [0x2a2a2e, -1.9, 0.5], [0xb9bcc0, 0.6, 2.1], [0xf0d9b0, -0.7, 2.0]].forEach(([col, cx, cz], i) => {
          const k = makeCat(col, 0x2460c8);
          k.scale.setScalar(0.85 + (i % 2) * 0.15);
          k.position.set(cx, 0.6, cz);
          k.rotation.y = (i - 1.5) * 0.4;
          g.add(k);
        });
        world.addCircle(x, z, 3.5);
      }
      scene.add(g);
    } else if (p.k === 'flag') {
      const Hp = 82;
      scene.add(taperRod([x, 0, z], [x, Hp, z], 0.7, 0.28, mat(0xe6e6e2, { metalness: 0.5, roughness: 0.4 }), 10));
      scene.add(M(new THREE.CylinderGeometry(2.6, 3, 1, 16), mat(0xd9d4c6), x, 0.5, z));
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(20, 10, 10, 1), new THREE.MeshStandardMaterial({ map: sarawakFlag(), side: THREE.DoubleSide, roughness: 0.8 }));
      const pos = flag.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 0.55) * 0.7);
      flag.geometry.computeVertexNormals();
      flag.position.set(x + 10.3, Hp - 6, z);
      scene.add(flag);
      world.addCircle(x, z, 3);
    } else if (p.k === 'sign') {
      const tex = canvasTexture(1024, 200, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.font = '900 176px "Arial Black", Arial, sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        const cols = ['#c8102e', '#ffd100', '#17110e', '#c8102e', '#ffd100', '#17110e', '#c8102e'];
        'KUCHING'.split('').forEach((ch, i) => {
          g.fillStyle = cols[i];
          g.fillText(ch, 90 + i * 140, h / 2 + 8);
          g.lineWidth = 6; g.strokeStyle = '#ffffff'; g.strokeText(ch, 90 + i * 140, h / 2 + 8);
        });
      });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(13, 2.54), new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.6 }));
      m.position.set(x, 1.9, z);
      scene.add(m);
      scene.add(M(new THREE.BoxGeometry(13.4, 0.6, 1.2), mat(0xd9d4c6), x, 0.3, z));
      world.addSeg(x - 6.7, z, x + 6.7, z, false);
    } else if (p.k === 'memorial') {
      scene.add(M(new THREE.BoxGeometry(3, 1, 3), mat(0xcfc9ba), x, 0.5, z));
      scene.add(taperRod([x, 1, z], [x, 7, z], 0.75, 0.3, mat(0xbdb6a6), 4));
      world.addCircle(x, z, 2);
    }
  }

  // ---------- 路牌（藍底白字）----------
  {
    const byName = new Map();
    for (const r of D.roads) {
      if (!r.n) continue;
      const cur = byName.get(r.n);
      if (!cur || r.p.length > cur.p.length) byName.set(r.n, r);
    }
    const poleMat = mat(0x8a8f94, { metalness: 0.4, roughness: 0.5 });
    for (const r of byName.values()) {
      const line = unflat(r.p);
      const tex = canvasTexture(512, 128, (g, w, h) => {
        g.fillStyle = '#0c5aa6'; g.fillRect(0, 0, w, h);
        g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.strokeRect(7, 7, w - 14, h - 14);
        g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
        if (r.z) {
          g.font = '700 46px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
          g.fillText(r.n, w / 2, 44, w - 40);
          g.font = '700 38px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
          g.fillText(r.z, w / 2, 92, w - 40);
        } else {
          g.font = '700 58px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
          g.fillText(r.n, w / 2, h / 2 + 3, w - 40);
        }
      });
      const plateMat = mat(0xffffff, { map: tex, roughness: 0.5 });
      for (const end of [0, 1]) {
        const i = end ? line.length - 2 : 0, a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 0.5) continue;
        const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, t = end ? Math.max(0, L - 5) : Math.min(L, 5);
        const px = a[0] + ux * t - uy * (r.w / 2 + 0.9), py = a[1] + uy * t + ux * (r.w / 2 + 0.9);
        if (Math.abs(px) > D.hx - 4 || Math.abs(py) > D.hy - 4 || world.resolveCircle(px, -py, 0.6, null).hit) continue;
        const g = new THREE.Group();
        g.position.set(px, 0, -py);
        g.rotation.y = Math.atan2(uy, ux);
        g.add(M(new THREE.CylinderGeometry(0.05, 0.05, 3.1, 6), poleMat, 0, 1.55, 0));
        for (const s of [1, -1]) {
          const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.475), plateMat);
          pl.position.set(0, 2.82, s * 0.03);
          if (s < 0) pl.rotation.y = Math.PI;
          g.add(pl);
        }
        scene.add(g);
        world.addCircle(px, -py, 0.12);
      }
    }
  }
}
