// Tách mô hình GLB gốc thành các cụm bấm được: cửa, capo, mâm, lốp, phanh, pô, máy, nội thất, thân
// Dùng: node tach-xe.mjs <id> <thư mục GLB gốc> <ra.glb> [soTamGiac]
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {weld, prune, dedup, textureCompress, meshopt, getBounds} from '@gltf-transform/functions';
import {MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier} from 'meshoptimizer';
import sharp from 'sharp';

// c: hộp bao của mảnh (toạ độ gốc, đã xoay đầu xe về +Z). x dương là bên trái xe.
const ben = c => (c.a[0] + c.b[0]) / 2 > 0 ? 'T' : 'P';
const goc = c => ((c.a[2] + c.b[2]) / 2 > 0 ? 'T' : 'S') + ben(c);
const tam = (c, k) => (c.a[k] + c.b[k]) / 2, rong = (c, k) => c.b[k] - c.a[k];

const XE = {
  m8: {f: 'bmw_m8_f92_coupe_competition', son: ['m8f92_CarPaint'], nhom(n, m, c) {
    n = n.replace('m8f92_', '').replace(/\.\d+$/, '');
    if (/^#|m5f90|decals|manhart|_dark$|_gold$|_alu$|_p$|headlight_[LR][23]|mirror_[LR](2|_blk|_cf)$|mirrortrim_._blk|trim_cf$|roof_black|fender_[LR](_cs)?$|keyvany_(fender|m8|diffuser_extra)|muffler_[LR](_cf)?$|^bumper_R$|lip_a|grille_[bcd]$|logo_F_c|wb_logo|caliper_[FR]$|swaybar|steeringbox|fueltank|tubs_wide|halfshaft|driveshaft|^diff|transfer|lowerarm|upperarm|tierod|subframe|spring_R|shock_R/.test(n)) return;
    if (/^Wheel_\d+_tire/.test(n)) return 'lop' + goc(c);
    if (/^Wheel/.test(n)) return 'mam' + goc(c);
    if (/^(brakedisc|Caliper|caliper|hub)/.test(n)) return /^(caliper|hub)/.test(n) ? 'than' : 'phanh' + goc(c);
    if (/^(door|mirror)/.test(n)) return 'cua' + ben(c);
    if (/^hood/.test(n)) return 'capo';
    if (/muffler|^exhaust/.test(n)) return 'po';
    if (/^(eng|radsupport2|strut_F)/.test(n)) return 'may';
    if (/^(seat|dash|steer|gauges|int|Interior|brakepedal|gaspedal|sunvisor|shifter)/.test(n)) return 'nt';
    return 'than';
  }},
  g63: {f: 'mersedes-benz_g63_amg', son: ['bodypaint'], tach: n => /engine_v8/.test(n), nhom(n, m, c) {
    // bỏ chữ của hãng độ trên nắp máy
    if (/engine_v8/.test(n) && c.a[1] > 1.1 && Math.abs(tam(c, 0)) < .11 && rong(c, 0) < .05 && rong(c, 2) < .03 && Math.abs(tam(c, 2) - 1.535) < .02) return;
    n = n.replace('G-class_', '');
    if (/^(leaf|link|lowera|lowerl|lowerm|upper|hub|kingpin|shock|swaybar|tierod|ujoint|trackbar|steeringlink|steeringbox|pitman|propshaft|draglink|axle|beam|halfshaft|subframe|coilover_R)|rocket|temp_|brabus_screen|Music|needle/.test(n) || /^(fender_[LR]|signal_[LR])$/.test(n)) return;
    if (/^Object_4/.test(n)) return 'lop' + goc(c);
    if (/^AMG_wheels/.test(n)) return 'mam' + goc(c);
    if (/^_wheel/.test(n)) return 'phanh' + goc(c);
    if (/^(F[LR]_door|doorglass_F|mirror)/.test(n)) return 'cua' + ben(c);
    if (/^(R[LR]_door|doorglass_R)/.test(n)) return 'cuaS' + ben(c);
    if (/^AMG_hood/.test(n)) return 'capo';
    if (/sidepipe|exhaust/.test(n)) return 'po';
    if (/^(eng|v8)/.test(n)) return 'may';
    if (/^AMG_(driver|passanger|rear_seats|interior|gauges|screen)|steeringwheel|shifter|signalstalk/.test(n)) return 'nt';
    return 'than';
  }},
  one: {f: '2022__mercedes-amg_project_one', son: ['amgprojone_paint'], tach: n => /body\.0/.test(n), nhom(n, m, c) {
    n = n.replace('amgprojone_', '');
    if (/^body/.test(n) && ((/paint/.test(m) && c.a[2] < -2 && c.b[2] > .4) || (/carbon$/.test(m) && c.b[1] > 1.08) || (/carbon5/.test(m) && c.a[2] < -2.05 && c.b[1] > .9))) return 'voSau';
    if (/^tire/.test(n)) return 'lop' + goc(c);
    if (/^rim/.test(n)) return (/plastic2/.test(m) ? 'phanh' : 'mam') + goc(c);
    if (/^door/.test(n)) return 'cua' + ben(c);
    if (/^tailgate/.test(n)) return 'capo';
    if (/^steer/.test(n) || /interior|belt|stitches|trim001|symbol/.test(m)) return 'nt';
    if (/^body/.test(n) && !/paint|clearglass/.test(m) && c.a[2] > -1.8 && c.b[2] < -.4 && Math.abs(tam(c, 0)) < .5 && c.a[1] > .2 && rong(c, 0) < 1) return 'may';
    return 'than';
  }},
  gtbs: {f: '2021_mercedes-amg_gt_black_series', son: ['M_CarPaint_Max'], tach: () => true, nhom(n, m, c) {
    const x = Math.abs(tam(c, 0)), z = tam(c, 2);
    if (n == 'Object_35' || n == 'Object_38' || n == 'Object_41' || n == 'Object_44') return 'mam' + goc(c);
    if (m == 'Engine' && c.a[2] > .55 && c.b[2] < 1.72) return;
    if (m == 'Material.006' || m == 'Material.003') return 'lop' + goc(c);
    if (/^etk/.test(m)) return 'phanh' + goc(c);
    if (!(m == 'M_Swatch' && c.b[2] < .95 && c.b[1] > .7) && /^(M_CarPaint|Gloss_Carbon|M_Swatch|Engine)/.test(m) && c.a[2] > .3 && c.a[1] > .44 && c.b[1] < .78 && c.b[0] < .77 && c.a[0] > -.77 && c.b[2] < 2.1) return m == 'Engine' && rong(c, 1) > .12 ? 'than' : 'capo';
    if (/^Grilleb/.test(m) && c.a[1] > .66 && c.a[2] > .6 && c.b[2] < 1.3 && x < .65) return 'capo';
    // cửa: tấm sơn, kính bên, gương, tay nắm
    if (c.a[2] > -.95 && c.b[2] < .5 && x > .6 && c.a[1] > .12 && m != 'Interior') return 'cua' + ben(c);
    if (/^Interior/.test(m)) return 'nt';
    return 'than';
  }},
  m4: {f: 'bmw_m4csl', son: ['Car_Paint'], giuSon: true, muot: 38, yaw: -90,
    vl(n, m, c) { // nội thất gốc chỉ có một vật liệu: chia lại theo chỗ
      if (!/^interior/.test(n)) return; const z = tam(c, 2);
      if (c.a[2] > .42 && c.b[2] < .57 && c.a[1] > .78 && c.b[1] < 1.13) return ['vo-lang', '#0c0d0f', .85];
      if (c.a[2] > .17 && c.b[2] > 1) return ['taplo', '#181a1d', .78];
      if (c.b[2] < .66 && rong(c, 0) < .6 && c.a[1] < 1.2 && z < .4) return rong(c, 0) > .3 && z > -.25 ? ['ghe', '#303439', .62] : ['ghe-vien', '#17191c', .7];
      return ['noi-that', '#1f2226', .8];
    }, tach: n => /Circle.065/.test(n) ? 'tam' : true, nhom(n, m, c) {
    const x = Math.abs(tam(c, 0)), z = tam(c, 2);
    if (/^(Circle.0(68|70)|Object442|Line005)$/.test(n)) {
      // lốp và gai lốp nằm ngoài bán kính vành
      const zt = z > 0 ? 1.65 : -1.25, xa2 = Math.max(Math.hypot(c.a[1] - .34, c.a[2] - zt), Math.hypot(c.b[1] - .34, c.b[2] - zt));
      if (m == 'Car_plastic_dark') return (xa2 > .4 || rong(c, 2) > .6 || Math.hypot(tam(c, 1) - .34, z - zt) > .285 ? 'lop' : 'mam') + goc(c);
      return (/2125659471|logo/.test(m) ? 'mam' : 'phanh') + (z > 0 ? 'T' : 'S') + ben(c);
    }
    if (/^(Plane.0(39|33|42|43|44)|rchk|Circle.053|Plane.065|Circle.057)/.test(n)) return 'cua' + ben(c);
    if (n == 'Circle.065') return z > -.42 ? 'cua' + ben(c) : 'nt';
    if (n == 'Circle.051' && z > -.2) return 'cua' + ben(c);
    if (/^Circle.0(30|03|04)$/.test(n)) return 'capo';
    if (n == 'Circle.023') return 'po';
    if (/^interior/.test(n)) return 'nt';
    return 'than';
  }},
};

const [,, id, thuMuc, ra, dich = '320000'] = process.argv, cfg = XE[id];
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder});
const d = await io.read(thuMuc + '/' + cfg.f + '.glb'), r = d.getRoot(), sc = r.listScenes()[0];
const w = (cfg.yaw || 0) * Math.PI / 180, co = Math.cos(w), si = Math.sin(w);
const xoay = d.createNode('xoay').setRotation([0, Math.sin(w / 2), 0, Math.cos(w / 2)]);
for (const n of sc.listChildren()) xoay.addChild(n); sc.addChild(xoay);
const bb = getBounds(sc), doi = [-(bb.min[0] + bb.max[0]) / 2, -bb.min[1], -(bb.min[2] + bb.max[2]) / 2];

const kho = new Map(); // nhóm|vật liệu -> mảng dữ liệu
const bo = {}, vlMoi = {};
for (const node of r.listNodes()) {
  const mesh = node.getMesh(); if (!mesh) continue;
  const M = node.getWorldMatrix(), ten = node.getParentNode()?.getName() || node.getName();
  const tenG = /^Object_\d+$/.test(node.getName()) ? node.getName() : ten;
  const det = M[0] * (M[5] * M[10] - M[6] * M[9]) - M[4] * (M[1] * M[10] - M[2] * M[9]) + M[8] * (M[1] * M[6] - M[2] * M[5]);
  for (const p of mesh.listPrimitives()) {
    const P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), U = p.getAttribute('TEXCOORD_0'), U1 = p.getAttribute('TEXCOORD_1'), C = p.getAttribute('COLOR_0');
    const n = P.getCount(), I = p.getIndices() ? p.getIndices().getArray() : Uint32Array.from({length: n}, (_, i) => i), m = p.getMaterial(), e = [];
    const W = new Float32Array(n * 3), V = new Float32Array(n * 3);
    // ma trận pháp tuyến = nghịch đảo chuyển vị
    const K = [M[5] * M[10] - M[6] * M[9], M[6] * M[8] - M[4] * M[10], M[4] * M[9] - M[5] * M[8], M[2] * M[9] - M[1] * M[10], M[0] * M[10] - M[2] * M[8], M[1] * M[8] - M[0] * M[9], M[1] * M[6] - M[2] * M[5], M[2] * M[4] - M[0] * M[6], M[0] * M[5] - M[1] * M[4]];
    for (let i = 0; i < n; i++) {
      P.getElement(i, e); for (let k = 0; k < 3; k++) W[i * 3 + k] = M[k] * e[0] + M[4 + k] * e[1] + M[8 + k] * e[2] + M[12 + k];
      if (N) { N.getElement(i, e); const g = [0, 1, 2].map(k => (K[k * 3] * e[0] + K[k * 3 + 1] * e[1] + K[k * 3 + 2] * e[2]) * Math.sign(det)), l = Math.hypot(...g) || 1; for (let k = 0; k < 3; k++) V[i * 3 + k] = g[k] / l; }
    }
    // chia mảnh liền khối
    const manh = new Map();
    const kt = cfg.tach?.(node.getName());
    if (kt == 'tam') for (let t = 0; t < I.length; t += 3) manh.set(t, [t]);
    else if (kt) {
      const u = new Int32Array(n), mp = new Map();
      for (let i = 0; i < n; i++) { const k = `${Math.round(W[i * 3] * 5e3)},${Math.round(W[i * 3 + 1] * 5e3)},${Math.round(W[i * 3 + 2] * 5e3)}`; if (!mp.has(k)) mp.set(k, i); u[i] = mp.get(k); }
      const F = i => { while (u[i] != i) i = u[i] = u[u[i]]; return i; };
      for (let t = 0; t < I.length; t += 3) { const a = F(I[t]); u[F(I[t + 1])] = a; u[F(I[t + 2])] = a; }
      for (let t = 0; t < I.length; t += 3) { const k = F(I[t]); (manh.get(k) || manh.set(k, []).get(k)).push(t); }
    } else manh.set(0, Array.from({length: I.length / 3}, (_, i) => i * 3));
    for (const tg of manh.values()) {
      const c = {a: [9, 9, 9], b: [-9, -9, -9]};
      for (const t of tg) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) { const v = W[I[t + j] * 3 + k]; c.a[k] = Math.min(c.a[k], v); c.b[k] = Math.max(c.b[k], v); }
      const nh = cfg.nhom(tenG, m.getName(), c); if (!nh) { bo[ten] = 1; continue; }
      const v = cfg.vl?.(tenG, m.getName(), c), mm = v ? (vlMoi[v[0]] ??= d.createMaterial(v[0]).setBaseColorFactor([1, 3, 5].map(i => (parseInt(v[1].slice(i, i + 2), 16) / 255) ** 2.2).concat(1)).setRoughnessFactor(v[2]).setMetallicFactor(0).setDoubleSided(true)) : m;
      const kh = nh + '|' + mm.getName(), q = kho.get(kh) || kho.set(kh, {nh, m: mm, P: [], N: [], U: [], U1: [], C: [], I: [], n: 0, cu: !!U, cu1: !!U1, cc: !!C}).get(kh);
      if (U) q.cu = true; if (U1) q.cu1 = true; if (C) q.cc = true;
      const id2 = new Map();
      for (const t of tg) for (const j of det < 0 ? [0, 2, 1] : [0, 1, 2]) {
        const i = I[t + j]; let z = id2.get(i);
        if (z === undefined) {
          z = q.n++; id2.set(i, z);
          for (let k = 0; k < 3; k++) { q.P.push(W[i * 3 + k] + doi[k]); q.N.push(V[i * 3 + k]); }
          if (U) { U.getElement(i, e); q.U.push(e[0], e[1]); } else q.U.push(0, 0);
          if (U1) { U1.getElement(i, e); q.U1.push(e[0], e[1]); } else q.U1.push(0, 0);
          if (C) { C.getElement(i, e); q.C.push(e[0], e[1], e[2], e[3] ?? 1); } else q.C.push(1, 1, 1, 1);
        }
        q.I.push(z);
      }
    }
  }
}
// bánh đang đánh lái thì xoay thẳng lại: tìm góc làm lốp hẹp nhất
for (const g of ['TT', 'TP', 'ST', 'SP']) {
  const lop = [...kho.values()].filter(q => q.nh == 'lop' + g); if (!lop.length) continue;
  const hb = [9, -9, 9, -9]; for (const q of lop) for (let i = 0; i < q.P.length; i += 3) { hb[0] = Math.min(hb[0], q.P[i]); hb[1] = Math.max(hb[1], q.P[i]); hb[2] = Math.min(hb[2], q.P[i + 2]); hb[3] = Math.max(hb[3], q.P[i + 2]); }
  const cx = (hb[0] + hb[1]) / 2, cz = (hb[2] + hb[3]) / 2; let tot = [9, 0];
  for (let a = -16; a <= 16; a += .25) { const co = Math.cos(a * Math.PI / 180), si = Math.sin(a * Math.PI / 180); let lo = 9, hi = -9; for (const q of lop) for (let i = 0; i < q.P.length; i += 3) { const x = (q.P[i] - cx) * co + (q.P[i + 2] - cz) * si; if (x < lo) lo = x; if (x > hi) hi = x; } if (hi - lo < tot[0] - 1e-4) tot = [hi - lo, a]; }
  if (Math.abs(tot[1]) < 1) continue; console.log('xoay thẳng bánh', g, tot[1]);
  const co = Math.cos(tot[1] * Math.PI / 180), si = Math.sin(tot[1] * Math.PI / 180);
  for (const q of kho.values()) if (/^(lop|mam|phanh)/.test(q.nh) && q.nh.endsWith(g)) for (const [A, ox, oz] of [[q.P, cx, cz], [q.N, 0, 0]]) for (let i = 0; i < A.length; i += 3) { const x = A[i] - ox, z = A[i + 2] - oz; A[i] = x * co + z * si + ox; A[i + 2] = -x * si + z * co + oz; }
}
// dựng lại cây gọn
const son = m => cfg.son.includes(m.getName());
for (const n of sc.listChildren()) sc.removeChild(n);
for (const n of r.listNodes()) n.dispose(); for (const m of r.listMeshes()) m.dispose();
const buf = r.listBuffers()[0], tong = [...kho.values()].reduce((s, q) => s + q.I.length / 3, 0), ti = Math.min(1, dich / tong), nut = {}, sl = {};
for (const q of kho.values()) {
  let I = new Uint32Array(q.I); let P = new Float32Array(q.P), N = new Float32Array(q.N); const nho = q.I.length < 1500;
  if (cfg.muot) { // tính lại pháp tuyến, chỉ làm mượt chỗ gập dưới góc cho phép
    const co = Math.cos(cfg.muot * Math.PI / 180), nT = I.length / 3, F = new Float32Array(nT * 3), S = new Float32Array(nT), mp = new Map(), key = new Uint32Array(q.n), ds = [];
    for (let i = 0; i < q.n; i++) { const k = Math.round(P[i * 3] * 5e3) + ',' + Math.round(P[i * 3 + 1] * 5e3) + ',' + Math.round(P[i * 3 + 2] * 5e3); let z = mp.get(k); if (z === undefined) { z = ds.length; mp.set(k, z); ds.push([]); } key[i] = z; }
    for (let t = 0; t < nT; t++) { const [a, b, c] = [I[t * 3] * 3, I[t * 3 + 1] * 3, I[t * 3 + 2] * 3], u = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], v = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1e-12; F.set(n.map(x => x / l), t * 3); S[t] = l; for (let j = 0; j < 3; j++) ds[key[I[t * 3 + j]]].push(t); }
    const P2 = new Float32Array(nT * 9), N2 = new Float32Array(nT * 9);
    for (let t = 0; t < nT; t++) for (let j = 0; j < 3; j++) { const i = I[t * 3 + j]; let x = 0, y = 0, z = 0; for (const o of ds[key[i]]) if (F[o * 3] * F[t * 3] + F[o * 3 + 1] * F[t * 3 + 1] + F[o * 3 + 2] * F[t * 3 + 2] > co) { x += F[o * 3] * S[o]; y += F[o * 3 + 1] * S[o]; z += F[o * 3 + 2] * S[o]; } const l = Math.hypot(x, y, z) || 1, k = (t * 3 + j) * 3; P2.set([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], k); N2.set([x / l, y / l, z / l], k); }
    const U2 = []; if (q.cu) for (const i of I) U2.push(q.U[i * 2], q.U[i * 2 + 1]); else U2.length = 0;
    const m2 = new Map(), Pg = [], Ng = [], Ug = [], I2 = new Uint32Array(nT * 3); // gộp lại đỉnh trùng
    for (let i = 0; i < nT * 3; i++) { const k = [0, 1, 2].map(j => Math.round(P2[i * 3 + j] * 1e4)).join() + '|' + [0, 1, 2].map(j => Math.round(N2[i * 3 + j] * 200)).join() + (q.cu ? '|' + U2[i * 2].toFixed(4) + ',' + U2[i * 2 + 1].toFixed(4) : ''); let z = m2.get(k); if (z === undefined) { z = m2.size; m2.set(k, z); for (let j = 0; j < 3; j++) { Pg.push(P2[i * 3 + j]); Ng.push(N2[i * 3 + j]); } Ug.push(q.cu ? U2[i * 2] : 0, q.cu ? U2[i * 2 + 1] : 0); } I2[i] = z; }
    P = new Float32Array(Pg); N = new Float32Array(Ng); q.U = Ug; q.n = m2.size; q.cu1 = q.cc = false; I = I2;
  }
  if (ti < 1 && !nho && !(cfg.giuSon && son(q.m))) {
    // hàn điểm trùng trước khi giảm lưới
    const mp = new Map(), re = new Uint32Array(q.n); for (let i = 0; i < q.n; i++) { const k = [0, 1, 2].map(j => Math.round(P[i * 3 + j] * 1e4)).join() + '|' + [0, 1, 2].map(j => Math.round(N[i * 3 + j] * 20)).join() + '|' + Math.round(q.U[i * 2] * 2e3) + ',' + Math.round(q.U[i * 2 + 1] * 2e3); if (!mp.has(k)) mp.set(k, i); re[i] = mp.get(k); }
    I = I.map(i => re[i]);
    const s = son(q.m);
    [I] = MeshoptSimplifier.simplifyWithAttributes(I, P, 3, N, 3, [.5, .5, .5], null, Math.floor(I.length * (s ? Math.min(1, ti * 1.5) : ti) / 3) * 3, s ? .0006 : .0025, ['Permissive']);
  }
  const ac = (t, a) => d.createAccessor().setType(t).setArray(a).setBuffer(buf), pr = d.createPrimitive().setMaterial(q.m).setIndices(ac('SCALAR', I)).setAttribute('POSITION', ac('VEC3', P)).setAttribute('NORMAL', ac('VEC3', N));
  if (q.cu) pr.setAttribute('TEXCOORD_0', ac('VEC2', new Float32Array(q.U))); if (q.cu1) pr.setAttribute('TEXCOORD_1', ac('VEC2', new Float32Array(q.U1)));
  if (q.cc) pr.setAttribute('COLOR_0', ac('VEC4', new Float32Array(q.C)));
  nut[q.nh] ??= (() => { const g = d.createNode(q.nh); sc.addChild(g); return g; })();
  nut[q.nh].addChild(d.createNode('').setMesh(d.createMesh('').addPrimitive(pr)));
  sl[q.nh] = (sl[q.nh] || 0) + I.length / 3;
}
for (const m of r.listMaterials()) if (son(m)) m.setName('PAINT_' + m.getName());
await d.transform(weld(), prune({keepAttributes: false, keepLeaves: true}), dedup(),
  textureCompress({encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 80}),
  meshopt({encoder: MeshoptEncoder, level: 'medium', quantizeNormal: 12}));
await io.write(ra, d);
console.log(id, Math.round(tong), '->', Math.round(Object.values(sl).reduce((a, b) => a + b)), 'lượt vẽ', kho.size, JSON.stringify(Object.fromEntries(Object.entries(sl).map(([k, v]) => [k, Math.round(v)]))));
