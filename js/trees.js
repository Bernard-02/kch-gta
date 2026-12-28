// 樹：離線長好的雨樹、小行道樹、棕櫚（tools/bake_trees.*），三層遠近版本，會隨風動，葉子會投下有洞的影子。
// 每棵樹依距離用：近（完整）→ 中（葉卡少而大）→ 遠（面向鏡頭的看板）。交界處用網點淡入淡出，不會突然跳。
// 影子一律由「中」版本投，所以轉鏡頭、換版本時地上的影子不會變。
const THREE = window.THREE;
const url = (f) => new URL('data/' + f, import.meta.url);

const NEAR = 44, NEAR_BAND = 3.5, MID = 105, MID_BAND = 9; // 公尺
const NEAR_TRIS = 100000, MID_TRIS = 95000;                 // 四周（不只畫面內）最多用掉的三角形，超過就把界線拉近

export async function loadTrees() {
  const [head, mesh, ...img] = await Promise.all([
    fetch(url('trees.json')).then((r) => r.json()), fetch(url('trees_mesh.json')).then((r) => r.json()),
    ...['tree_leaves.jpg', 'tree_leaves_a.png', 'tree_far.jpg', 'tree_far_a.png'].map((f) => new THREE.TextureLoader().loadAsync(url(f).href)),
  ]);
  img.forEach((t, i) => {
    if (i % 2) t.format = THREE.RedFormat; // 遮罩只要一個通道，省顯示記憶體
    else t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
  });
  const bin = atob(mesh.b64), by = new Uint8Array(bin.length);
  for (let i = 0; i < by.length; i++) by[i] = bin.charCodeAt(i);
  return { head, buf: by.buffer, img };
}

// 一個版本的幾何：前段是一般網格（枝幹、棕櫚葉），後段是葉卡（四角，uv 和索引是固定樣式）
function build(g, leaf, atlas, buf) {
  const nv = g.n + g.nc * 4, P = new Int16Array(buf, g.p, nv * 3), N = new Int8Array(buf, g.nr, g.n * 4), NU = new Uint8Array(buf, g.nr, g.n * 4);
  const U = new Uint16Array(buf, g.uv, g.n * 2), A = new Uint8Array(buf, g.a, g.n * 2), I = new Uint16Array(buf, g.i, g.ni);
  const CN = new Int8Array(buf, g.cn, g.nc * 12), CB = new Uint8Array(buf, g.cb, g.nc * 3);
  const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), uv = new Float32Array(nv * 2), aux = new Uint8Array(nv * 4);
  const idx = new Uint16Array(g.ni + g.nc * 6);
  for (let i = 0; i < pos.length; i++) pos[i] = P[i] / 32767 * g.s;
  for (let i = 0; i < g.n; i++) {
    nor[i * 4] = N[i * 4]; nor[i * 4 + 1] = N[i * 4 + 1]; nor[i * 4 + 2] = N[i * 4 + 2];
    uv[i * 2] = U[i * 2] / 65535; uv[i * 2 + 1] = U[i * 2 + 1] / 65535;
    aux[i * 4] = NU[i * 4 + 3]; aux[i * 4 + 1] = A[i * 2]; aux[i * 4 + 2] = (A[i * 2 + 1] & 127) * 2; aux[i * 4 + 3] = A[i * 2 + 1] & 128 ? 200 : 0; // 棕櫚葉 200、葉卡 255
  }
  idx.set(I);
  for (let c = 0; c < g.nc; c++) {
    const v0 = g.n + c * 4, m = CB[c * 3 + 2], [tx, ty, tw, th] = leaf[m >> 1], flip = m & 1;
    for (let k = 0; k < 4; k++) {
      const v = v0 + k, r = k & 1 ? 1 : 0, u = flip ? 1 - r : r, t = k > 1 ? 1 : 0;
      for (let j = 0; j < 3; j++) nor[v * 4 + j] = CN[(c * 4 + k) * 3 + j];
      uv[v * 2] = (tx + 2 + u * (tw - 4)) / atlas[0]; uv[v * 2 + 1] = 1 - (ty + 2 + (1 - t) * (th - 4)) / atlas[1];
      aux[v * 4] = CB[c * 3]; aux[v * 4 + 1] = t * 76; aux[v * 4 + 2] = CB[c * 3 + 1] * 2; aux[v * 4 + 3] = 255;
    }
    idx.set([v0, v0 + 1, v0 + 2, v0 + 1, v0 + 3, v0 + 2], g.ni + c * 6);
  }
  return geometry(pos, nor, uv, aux, idx);
}
function geometry(pos, nor, uv, aux, idx) {
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  o.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
  o.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  o.setAttribute('aux', new THREE.BufferAttribute(aux, 4, true));
  o.setIndex(new THREE.BufferAttribute(idx, 1));
  return o;
}

// ------------------------------------------------------------ 著色器
// aux = [遮蔽, 擺動量, 每片葉子的亂數, 1=葉子 0=樹皮]
const WIND = `
  vec3 kI = instanceMatrix[3].xyz;
  float kPh = dot(kI.xz, vec2(0.13, 0.19)), kGust = 0.62 + 0.38 * sin(uTime * 0.41 + kPh * 0.35);
  float kSw = pow(max(position.y - 0.8, 0.0) / 8.0, 1.5) * 0.16 * kGust;
  vec3 kOff = vec3(sin(uTime * 0.95 + kPh), 0.0, 0.6 * sin(uTime * 0.77 + kPh * 1.7)) * kSw;
  float kR = aux.z * 6.2832 + kPh;
  kOff.y += aux.y * kGust * (0.16 * sin(uTime * 1.45 + kR) + 0.05 * sin(uTime * 4.3 + kR * 3.0));
  kOff.xz += aux.y * kGust * vec2(0.11 * sin(uTime * 1.9 + kR * 2.0), 0.09 * cos(uTime * 2.3 + kR));
  transformed += (vec4(kOff, 0.0) * instanceMatrix).xyz / dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz);`;
// 淡入淡出：同一個網點圖樣，一邊消失多少另一邊就出現多少
const FADE = `
  { float kN = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    if (kN < vFade.x || kN >= vFade.y) discard; }`;
const FADE_V = `
  { float kD = distance((modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xz, uEye.xz);
    vFade = vec2(1.0 - clamp((kD - uRange.x + uRange.y) / uRange.y, 0.0, 1.0), 1.0 - clamp((kD - uRange.z + uRange.w) / uRange.w, 0.0, 1.0)); }`;
// 遮罩：縮小時補償變淡，再收斂成一個像素寬的邊，配合 alphaToCoverage 得到平滑的葉緣
const EDGE = `
  { vec2 kT = vUv * uAtlas; float kL = 0.5 * log2(max(max(dot(dFdx(kT), dFdx(kT)), dot(dFdy(kT), dFdy(kT))), 1.0));
    kA *= 1.0 + min(kL, 5.0) * 0.17;
    kA = clamp((kA - 0.5) / max(fwidth(kA), 0.05) + 0.5, 0.0, 1.0); }`;
// 葉子的受光：背光面會透光（偏黃綠），明暗交界比較柔
const LEAF_LIGHT = `
  float kLeaf = 1.0;
  void RE_Direct_Leaf(const in IncidentLight directLight, const in GeometricContext geometry, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
    if (kLeaf < 0.5) { RE_Direct_Physical(directLight, geometry, material, reflectedLight); return; }
    float nl = dot(geometry.normal, directLight.direction);
    float fr = clamp(nl * 0.8 + 0.2, 0.0, 1.0), bk = clamp(0.3 - nl * 0.7, 0.0, 1.0);
    float thru = pow(clamp(dot(-geometry.viewDir, directLight.direction), 0.0, 1.0), 3.0);
    vec3 c = BRDF_Lambert(material.diffuseColor);
    reflectedLight.directDiffuse += directLight.color * c * (vec3(fr) + vec3(1.2, 1.0, 0.3) * (bk * 0.65 + thru * 0.8));
  }
  #undef RE_Direct
  #define RE_Direct RE_Direct_Leaf`;

// 輸出的透明度只拿來算覆蓋率，不能真的寫進畫布（不然會透出網頁底色）
const KEEP_A = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };

export function treeMaterials(data) {
  const { head, img } = data, U = { uTime: { value: 0 }, uEye: { value: new THREE.Vector3() } };
  const solid = (range) => {
    const m = new THREE.MeshStandardMaterial({ map: img[0], alphaMap: img[1], roughness: 0.92, metalness: 0, side: THREE.DoubleSide, alphaToCoverage: true, ...KEEP_A });
    m.userData.range = range;
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U, { uRange: { value: range }, uAtlas: { value: new THREE.Vector2(...head.atlas) } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aux; uniform float uTime; uniform vec3 uEye; uniform vec4 uRange; varying vec4 vAux; varying vec2 vFade; varying float vTone;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n vAux = aux;${WIND}${FADE_V}
          vTone = 0.5 + 0.5 * sin(dot(kI.xz, vec2(1.7, 2.3)));`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vAux; varying vec2 vFade; varying float vTone; uniform vec2 uAtlas;')
        .replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>' + LEAF_LIGHT)
        .replace('#include <map_fragment>', `${FADE}\n kLeaf = step(0.5, vAux.w);\n#include <map_fragment>
          float kG = diffuseColor.g;
          if (kLeaf > 0.5) diffuseColor.rgb *= (0.42 + 0.58 * vAux.x) * (0.86 + 0.28 * vAux.z) * mix(vec3(1.02, 1.0, 0.98), vec3(1.16, 1.05, 0.86), vTone) * (0.92 + 0.16 * fract(vTone * 7.3));
          else diffuseColor.rgb *= vAux.x * (0.9 + 0.2 * vTone);`)
        .replace('#include <alphamap_fragment>', `float kA = texture2D(alphaMap, vUv).r;${EDGE}
          if (kLeaf < 0.5) kA = 1.0;
          else kA *= smoothstep(0.12, 0.38, abs(dot(normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))), normalize(vViewPosition)))); // 剛好側面對著鏡頭的葉卡淡掉，不然是一條線
          if (kA < 0.25) discard;`)
        .replace('#include <normal_fragment_maps>', `
          if (kLeaf > 0.5) normal = normalize(vNormal); // 葉子兩面用同一個法線，樹冠才像一整團
          else { // 樹皮凹凸：直接用顏色的明暗當高低
            vec2 dx = dFdx(vUv), dy = dFdy(vUv);
            vec2 dH = vec2(texture2D(map, vUv + dx).g - kG, texture2D(map, vUv + dy).g - kG) * 0.05 * faceDirection;
            vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx);
            float det = dot(sx, r1); normal = normalize(abs(det) * normal - sign(det) * (dH.x * r1 + dH.y * r2)); }`)
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nif (kLeaf > 0.5) { material.specularColor = vec3(0.0); material.specularF90 = 0.0; }')
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nif (kLeaf > 0.5) reflectedLight.indirectDiffuse *= vec3(1.3, 1.35, 1.1); // 葉子之間互相反光')
        .replace('#include <output_fragment>', '#include <output_fragment>\ngl_FragColor.a = kA;');
    };
    m.customProgramCacheKey = () => 'tree-solid';
    return m;
  };
  // 影子：看遮罩的洞；葉子往樹冠裡面推一點，外層的葉子才不會被自己的影子弄髒
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaMap: img[1], side: THREE.DoubleSide });
  depth.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aux; uniform float uTime; varying float vK; varying float vK2;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n vK = aux.w; vK2 = aux.w > 0.9 ? step(0.54, fract(aux.z * 13.7)) : 0.0; // 闊葉樹少投幾片，地上才有光斑
${WIND}`)
      .replace('#include <project_vertex>', '#include <project_vertex>\n gl_Position.z += aux.w * 0.5 * projectionMatrix[2][2] * -1.0;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vK; varying float vK2;')
      .replace('#include <alphamap_fragment>', 'if (vK > 0.5 && (vK2 > 0.0 || texture2D(alphaMap, vUv).r < 0.5)) discard;');
  };
  // 遠景看板
  const far = new THREE.MeshStandardMaterial({ map: img[2], alphaMap: img[3], roughness: 1, metalness: 0, alphaToCoverage: true, ...KEEP_A });
  const farRange = new THREE.Vector4(0, 1, 1e6, 1);
  far.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uRange: { value: farRange }, uAtlas: { value: new THREE.Vector2(img[2].image.width, img[2].image.height) }, uGrid: { value: new THREE.Vector3(...head.far) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 cell; uniform vec3 uGrid; uniform float uTime; uniform vec3 uEye; uniform vec4 uRange; varying vec2 vFade; varying float vTone;')
      .replace('#include <uv_vertex>', `
        vec2 kV = uEye.xz - instanceMatrix[3].xz; kV /= max(length(kV), 0.001); // 往鏡頭的方向
        float kView = mod(floor((atan(kV.x, kV.y) - cell.y) / 6.2831853 * uGrid.z + 0.5) + uGrid.z * 4.0, uGrid.z) + cell.x * uGrid.z;
        vec2 kC = vec2(mod(kView, uGrid.x), floor(kView / uGrid.x + 0.001));
        vUv = vec2((kC.x + uv.x) / uGrid.x, 1.0 - (kC.y + 1.0 - uv.y) / uGrid.y);`)
      .replace('#include <beginnormal_vertex>', 'vec3 kRt = vec3(kV.y, 0.0, -kV.x); vec3 objectNormal = normalize(kRt * (uv.x - 0.5) * 1.7 + vec3(0.0, mix(-1.7, 1.35, uv.y), 0.0) + vec3(kV.x, 0.0, kV.y) * 0.55);')
      .replace('#include <begin_vertex>', `vec3 transformed = kRt * position.x * cell.z + vec3(0.0, position.y * cell.w, 0.0);
        vec3 kI = instanceMatrix[3].xyz; float kPh = dot(kI.xz, vec2(0.13, 0.19));
        transformed.xz += kRt.xz * position.y * position.y * 0.12 * sin(uTime * 0.95 + kPh);
        vTone = 0.5 + 0.5 * sin(dot(kI.xz, vec2(1.7, 2.3)));${FADE_V}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vFade; varying float vTone; uniform vec2 uAtlas;')
      .replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>' + LEAF_LIGHT)
      .replace('#include <map_fragment>', `${FADE}\n#include <map_fragment>
        kLeaf = step(diffuseColor.r * 1.04, diffuseColor.g); // 樹幹、枯葉不透光
        if (kLeaf > 0.5) diffuseColor.rgb *= mix(vec3(1.02, 1.0, 0.98), vec3(1.16, 1.05, 0.86), vTone) * (0.92 + 0.16 * fract(vTone * 7.3)) * 0.95;`)
      .replace('#include <alphamap_fragment>', `float kA = texture2D(alphaMap, vUv).r;${EDGE}\n if (kA < 0.25) discard;`)
      .replace('#include <normal_fragment_maps>', 'if (kLeaf < 0.5) normal = normalize(vViewPosition); // 樹幹當成面向鏡頭')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor = vec3(0.0); material.specularF90 = 0.0;')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nif (kLeaf > 0.5) reflectedLight.indirectDiffuse *= vec3(1.3, 1.35, 1.1); // 葉子之間互相反光')
        .replace('#include <output_fragment>', '#include <output_fragment>\ngl_FragColor.a = kA;');
  };
  far.customProgramCacheKey = () => 'tree-far';
  const near = new THREE.Vector4(-10, 1, NEAR, NEAR_BAND), mid = new THREE.Vector4(NEAR, NEAR_BAND, MID, MID_BAND);
  return { U, near, mid, farRange, nearMat: solid(near), midMat: solid(mid), depth, far };
}

// 樹穴：鋪面上的方形土坑，四周一圈矮石條
function pitGeometry(head) {
  const p = [], n = [], u = [], a = [], ix = [], [W, H] = head.atlas;
  const quad = (v, nn, tile, us, vs, ao) => {
    const k = p.length / 3, [x, y, w, h] = tile;
    v.forEach((q, i) => { p.push(...q); n.push(...nn.map((c) => c * 127), 0); const s = i === 1 || i === 2 ? us : 0, t = i > 1 ? vs : 0; u.push((x + 4 + s * (w - 8)) / W, 1 - (y + 4 + t * (h - 8)) / H); a.push(ao * 255, 0, 128, 0); });
    ix.push(k, k + 1, k + 2, k, k + 2, k + 3);
  };
  const R = 0.78, I = 0.64, T = 0.075, S = 0.035;
  quad([[-I, S, I], [I, S, I], [I, S, -I], [-I, S, -I]], [0, 1, 0], head.soil, 1, 0.7, 1);
  for (let k = 0; k < 4; k++) {
    const c = [1, 0, -1, 0][k], s = [0, 1, 0, -1][k], f = (x, y, z) => [x * c + z * s, y, -x * s + z * c], st = head.stone;
    quad([f(-R, T, R), f(R, T, R), f(I, T, I), f(-I, T, I)], [0, 1, 0], st, 0.9, 0.12, 1);
    quad([f(-R, 0, R), f(R, 0, R), f(R, T, R), f(-R, T, R)], f(0, 0, 1), st, 0.9, 0.08, 0.8);
    quad([f(I, S, I), f(-I, S, I), f(-I, T, I), f(I, T, I)], f(0, 0, -1), st, 0.9, 0.05, 0.6);
  }
  return geometry(new Float32Array(p), new Int8Array(n), new Float32Array(u), new Uint8Array(a), new Uint16Array(ix));
}

// 測試或擺樣品用：某一種樹的某個版本
export function treeGeometry(data, name, lod) {
  const t = data.head.trees.find((x) => x.name === name);
  return build(t.lods[lod], t.leaf, data.head.atlas, data.buf);
}

// paved(x, z)：這裡是不是鋪面（要不要樹穴）
export async function buildTrees(scene, world, trees, { hash, addCircle, paved }) {
  const data = await loadTrees(), t0 = performance.now(), { head } = data;
  const M = treeMaterials(data), BASE = [0.3, 0.45, 0.25]; // 碰撞半徑（× 縮放）
  const kinds = [0, 1, 2].map((k) => head.trees.map((t, i) => (t.kind === k ? i : -1)).filter((i) => i >= 0));
  const items = trees.map(([x, y, kind, s, vi], i) => { // vi：指定同一種樹裡的第幾個造型（不給就照編號亂數挑）
    const h = hash(i * 7 + kind), v = kinds[kind][(vi === undefined ? hash(i * 31 + 5) : vi) % kinds[kind].length], t = head.trees[v], z = -y, rot = (h % 628) / 100;
    addCircle(x, z, BASE[kind] * s);
    const sy = s * (0.94 + ((h >>> 9) % 100) / 100 * 0.12), c = Math.cos(rot) * s, n = Math.sin(rot) * s;
    const gy = world.hAt ? world.hAt(x, z) - (world.terrain && !world.terrain.flatAt(x, z, 1) ? 0.12 : 0) : 0; // 腳下的地面；斜坡上往下種一點，樹頭低的那一側才不會懸空
    return { x, z, gy, v, rot, m: [c, 0, -n, 0, 0, sy, 0, 0, n, 0, c, 0, x, gy, z, 1], R: t.r * s, H: t.h * sy, rad: Math.hypot(t.r * s, t.h * sy / 2), pit: paved(x, z), s };
  });
  const inst = (geo, mat, n) => {
    const im = new THREE.InstancedMesh(geo, mat, Math.max(1, n));
    im.frustumCulled = false; im.count = 0; im.receiveShadow = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    im.userData.sig = 0;
    scene.add(im);
    return im;
  };
  const sets = head.trees.map((t, v) => {
    const n = items.filter((i) => i.v === v).length, g = t.lods.map((l) => build(l, t.leaf, head.atlas, data.buf)), tris = g.map((q) => q.index.count / 3);
    const near = inst(g[0], M.nearMat, Math.min(n, 80)), mid = inst(g[1], M.midMat, n);
    mid.castShadow = true; mid.customDepthMaterial = M.depth;
    // 「中」這組的實例：前面是畫面上要畫的，後面是只投影子的；畫主畫面時只畫前面那段
    mid.onBeforeRender = () => { mid.count = mid.userData.main; };
    return { near, mid, tris, N: [], A: [], B: [] };
  });
  const pits = items.filter((i) => i.pit), pit = pits.length ? inst(pitGeometry(head), M.nearMat, pits.length) : null;
  // 看板：每棵一片，全部一次畫完（面向鏡頭在著色器裡做）
  const quad = new THREE.PlaneGeometry(2, 1).translate(0, 0.5, 0);
  const cells = new Float32Array(items.length * 4), cellA = new THREE.InstancedBufferAttribute(cells, 4).setUsage(THREE.DynamicDrawUsage);
  quad.setAttribute('cell', cellA);
  const far = inst(quad, M.far, items.length);
  far.receiveShadow = false;

  const fill = (im, list) => {
    const a = im.instanceMatrix.array, n = Math.min(list.length, im.instanceMatrix.count);
    let sig = n + 1;
    for (let i = 0; i < n; i++) sig = (Math.imul(sig, 31) + list[i].id + 7) | 0;
    if (sig !== im.userData.sig) { im.userData.sig = sig; for (let i = 0; i < n; i++) a.set(list[i].m, i * 16); im.instanceMatrix.needsUpdate = true; }
    return n;
  };
  items.forEach((it, i) => { it.id = i; it.far = it.m.slice(); it.far.splice(0, 12, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0); });

  const fr = new THREE.Frustum(), pm = new THREE.Matrix4(), sph = new THREE.Sphere(), last = new THREE.Matrix4(), ax = new THREE.Vector3(), ay = new THREE.Vector3(), az = new THREE.Vector3(), sunLast = new THREE.Vector3(1e9, 0, 0);
  const order = items.slice(), stat = { near: 0, mid: 0, far: 0, cast: 0, r0: NEAR, r1: MID };
  const assign = (cam) => {
    const e = cam.matrixWorld.elements, cx = e[12], cz = e[14];
    M.U.uEye.value.set(cx, e[13], cz);
    fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    // 依距離累計面數，決定近、中兩條界線（連續變化，不會一下子跳）
    for (const it of items) it.d = Math.hypot(it.x - cx, it.z - cz);
    order.sort((a, b) => a.d - b.d);
    let r0 = NEAR, r1 = MID, q0 = 0, q1 = 0;
    for (const it of order) {
      if (it.d > MID) break;
      const t = sets[it.v].tris;
      if (r0 === NEAR && it.d < NEAR) { q0 += t[0]; if (q0 > NEAR_TRIS) r0 = Math.max(it.d, 10); }
      if (it.d > r0 - NEAR_BAND) { q1 += t[1]; if (q1 > MID_TRIS) { r1 = Math.max(it.d, r0 + MID_BAND); break; } }
    }
    M.near.z = M.mid.x = r0; M.mid.z = M.farRange.x = r1; M.farRange.y = MID_BAND;
    // 影子範圍（光的方向看過去的方框）
    const sun = world.sun, sc = sun && sun.shadow.camera, sp = sun ? sun.target.position : null;
    if (sun) { az.copy(sun.position).sub(sp).normalize(); ax.set(0, 1, 0).cross(az).normalize(); ay.crossVectors(az, ax); }
    for (const s of sets) { s.N.length = s.A.length = s.B.length = 0; }
    let nf = 0;
    const fa = far.instanceMatrix.array, pl = [];
    for (const it of order) {
      sph.center.set(it.x, it.gy + it.H / 2, it.z); sph.radius = it.rad + 0.6;
      const vis = fr.intersectsSphere(sph) && !(it.d > 25 && world.cull && world.cull.enabled && world.cull.hidden(it.x - it.R, it.x + it.R, it.z - it.R, it.z + it.R, it.gy + it.H * 1.04)), s = sets[it.v];
      let cast = false;
      if (sun && it.d < 190) { const dx = it.x - sp.x, dy = it.gy + it.H / 2 - sp.y, dz = it.z - sp.z; cast = Math.abs(dx * ax.x + dy * ax.y + dz * ax.z) < sc.right + it.rad && Math.abs(dx * ay.x + dy * ay.y + dz * ay.z) < sc.top + it.rad; }
      if (vis && it.d < r0) s.N.push(it);
      if (vis && it.d < r1 && it.d > r0 - NEAR_BAND) s.A.push(it); else if (cast) s.B.push(it);
      if (vis && it.pit && it.d < 60) pl.push(it);
      if (vis && it.d > r1 - MID_BAND) { fa.set(it.far, nf * 16); cells[nf * 4] = it.v; cells[nf * 4 + 1] = it.rot; cells[nf * 4 + 2] = it.R; cells[nf * 4 + 3] = it.H; nf++; }
    }
    far.count = nf; far.instanceMatrix.needsUpdate = cellA.needsUpdate = true;
    stat.near = stat.mid = stat.cast = 0; stat.far = nf; stat.r0 = r0; stat.r1 = r1;
    for (const s of sets) {
      s.near.count = fill(s.near, s.N);
      s.mid.userData.main = s.A.length;
      for (const it of s.B) s.A.push(it);
      s.mid.userData.all = fill(s.mid, s.A);
      stat.near += s.near.count; stat.mid += s.mid.userData.main; stat.cast += s.B.length;
    }
    if (pit) pit.count = fill(pit, pl.map((it) => (it.pm = it.pm || { id: it.id, m: world.groundMatrix ? world.groundMatrix(new THREE.Matrix4(), it.x, world.hAt(it.x, it.z), it.z, 0).elements.slice() : [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, it.x, 0, it.z, 1] })));
  };
  const prev = scene.onBeforeRender;
  scene.onBeforeRender = (r, sn, cam, rt) => {
    if (prev) prev(r, sn, cam, rt);
    pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    if (!pm.equals(last) || (world.sun && !world.sun.target.position.equals(sunLast))) { last.copy(pm); if (world.sun) sunLast.copy(world.sun.target.position); assign(cam); }
    for (const s of sets) s.mid.count = s.mid.userData.all; // 影子先畫，全部都要
  };
  world.anim.push((t) => { M.U.uTime.value = t % 3600; });
  world.trees = { items, stat, sets, far, materials: M, data, setupMs: Math.round(performance.now() - t0) };
  return world.trees;
}
