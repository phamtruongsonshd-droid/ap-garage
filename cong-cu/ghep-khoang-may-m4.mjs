// Ghép linh kiện khoang máy BMW M (từ mô hình M8 gốc) vào M4 CSL, vì mô hình M4 không có khoang máy.
// Linh kiện được nắn theo mặt trong nắp capo của M4. Cụm máy S58 ở giữa dựng trong js/dong-co.js.
// Chạy sau ghep-noi-that-m4.mjs: node ghep-khoang-may-m4.mjs <m4.glb> <m8 gốc.glb> <ra.glb>
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {weld, prune, dedup, meshopt, dequantize, getBounds, textureCompress} from '@gltf-transform/functions';
import {MeshoptEncoder, MeshoptDecoder} from 'meshoptimizer';
import sharp from 'sharp';
const [,, fm4, fm8, ra] = process.argv; await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder});
const d = await io.read(fm4), s = await io.read(fm8); await d.transform(dequantize());
const buf = d.getRoot().listBuffers()[0], sc = d.getRoot().listScenes()[0], b8 = getBounds(s.getRoot().listScenes()[0]);
const D8 = [-(b8.min[0] + b8.max[0]) / 2, -b8.min[1], -(b8.min[2] + b8.max[2]) / 2];
const doc = (n, p, D = [0, 0, 0]) => { const M = n.getWorldMatrix(), P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), U = p.getAttribute('TEXCOORD_0'), e = [], W = [], V = [], T = [];
  for (let i = 0; i < P.getCount(); i++) { P.getElement(i, e); W.push([0, 1, 2].map(k => M[k] * e[0] + M[4 + k] * e[1] + M[8 + k] * e[2] + M[12 + k] + D[k])); if (N) { N.getElement(i, e); const g = [0, 1, 2].map(k => M[k] * e[0] + M[4 + k] * e[1] + M[8 + k] * e[2]), l = Math.hypot(...g) || 1; V.push(g.map(v => v / l)); } if (U) { U.getElement(i, e); T.push([e[0], e[1]]); } }
  return {W, V, T, I: p.getIndices().getArray(), m: p.getMaterial()}; };
const tenN = n => /^Object_\d+$/.test(n.getName()) ? n.getParentNode()?.getName() || '' : n.getName();
const lay8 = re => s.getRoot().listNodes().filter(n => n.getMesh() && re.test(tenN(n))).flatMap(n => n.getMesh().listPrimitives().map(p => ({ten: tenN(n), ...doc(n, p, D8)})));

/* mặt nắp capo: lưới độ cao và nửa bề rộng theo z */
const O = .02, nx = 101, nz = 90, Z0 = .6;
function matCapo(ms) { const H = new Float32Array(nx * nz).fill(-1), R = new Float32Array(nz);
  let z0 = 9, z1 = -9;
  for (const {W, I} of ms) for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [W[I[t]], W[I[t + 1]], W[I[t + 2]]], n = Math.ceil(Math.max(Math.hypot(a[0] - b[0], a[2] - b[2]), Math.hypot(a[0] - c[0], a[2] - c[2]), Math.hypot(b[0] - c[0], b[2] - c[2])) / (O * .6)) + 1;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, p = [0, 1, 2].map(k => a[k] * (1 - u - v) + b[k] * u + c[k] * v), x = Math.round(p[0] / O) + 50, z = Math.round((p[2] - Z0) / O); if (x < 0 || x >= nx || z < 0 || z >= nz) continue; H[z * nx + x] = Math.max(H[z * nx + x], p[1]); R[z] = Math.max(R[z], Math.abs(p[0])); z0 = Math.min(z0, p[2]); z1 = Math.max(z1, p[2]); } }
  for (let z = 0; z < nz; z++) if (!R[z]) R[z] = z * O + Z0 < z0 ? R.find(v => v) : 0; for (let z = 1; z < nz; z++) if (!R[z]) R[z] = R[z - 1];
  for (let l = 0; l < 60; l++) { const G = H.slice(); for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) if (H[z * nx + x] < 0) { let s = 0, k = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Z = z + b; if (X >= 0 && X < nx && Z >= 0 && Z < nz && H[Z * nx + X] > 0) { s += H[Z * nx + X]; k++; } } if (k) G[z * nx + x] = s / k; } H.set(G); }
  for (let l = 0; l < 6; l++) { const G = H.slice(); for (let z = 1; z < nz - 1; z++) for (let x = 1; x < nx - 1; x++) G[z * nx + x] = (H[z * nx + x] * 2 + H[z * nx + x - 1] + H[z * nx + x + 1] + H[z * nx + x - nx] + H[z * nx + x + nx]) / 6; H.set(G); }
  const cat = v => Math.max(0, Math.min(nz - 1.001, (v - Z0) / O));
  return {z0, z1, w: z => { const q = cat(z), i = q | 0; return R[i] + (R[i + 1] - R[i]) * (q - i); }, h: (x, z) => { const q = cat(z), i = q | 0, a = Math.max(0, Math.min(nx - 1.001, x / O + 50)), j = a | 0, f = (i, j) => H[i * nx + j]; return (f(i, j) * (1 - a + j) + f(i, j + 1) * (a - j)) * (1 - q + i) + (f(i + 1, j) * (1 - a + j) + f(i + 1, j + 1) * (a - j)) * (q - i); }}; }
const capo4 = sc.listChildren().find(n => n.getName() == 'capo');
const C4 = matCapo(capo4.listChildren().flatMap(n => n.getMesh().listPrimitives().filter(p => /PAINT/.test(p.getMaterial().getName())).map(p => doc(n, p)))), C8 = matCapo(lay8(/^m8f92_hood\.001_m8f92_CarPaint/));
console.log('capo M4 z', C4.z0.toFixed(2), C4.z1.toFixed(2), '| M8 z', C8.z0.toFixed(2), C8.z1.toFixed(2), '| cao giữa', [1, 1.4, 1.8, 2.1].map(z => C4.h(0, z).toFixed(2) + '/' + C8.h(0, z).toFixed(2)).join(' '), '| rộng', [1, 1.4, 1.8, 2.1].map(z => C4.w(z).toFixed(2) + '/' + C8.w(z).toFixed(2)).join(' '));
const kz = (C4.z1 - C4.z0) / (C8.z1 - C8.z0), HO = .012;
const nan = ([x, y, z]) => { const Z = C4.z0 + (z - C8.z0) * kz, X = x * Math.min(1.02, C4.w(Z) / C8.w(z)), t = Math.max(0, Math.min(1, (y - .35) / .35)), w = t * t * (3 - 2 * t); return [X, y + w * (C4.h(X, Z) - C8.h(x, z) - HO), Z]; };

/* ảnh màu của khoang máy: vùng xám phẳng là kim loại, vùng tối là nhựa */
let ANH = null; { const t = s.getRoot().listMaterials().find(m => m.getName() == 'm8f92_Engine').getBaseColorTexture(), {data, info} = await sharp(t.getImage()).removeAlpha().raw().toBuffer({resolveWithObject: true}), mr = Buffer.alloc(data.length);
  for (let i = 0; i < data.length; i += 3) { const v = [data[i], data[i + 1], data[i + 2]], tb = (v[0] + v[1] + v[2]) / 3, xam = Math.max(...v) - Math.min(...v) < 12, kl = xam && tb > 95 && tb < 175; for (let k = 0; k < 3; k++) data[i + k] = kl ? 172 : xam && tb < 95 ? v[k] * .82 : v[k] * .8; mr[i + 1] = kl ? 105 : 150; mr[i + 2] = kl ? 235 : 0; }
  const png = b => sharp(b, {raw: {width: info.width, height: info.height, channels: 3}}).png().toBuffer(); ANH = [await png(data), await png(mr)]; }

/* chọn và chép linh kiện */
let g = sc.listChildren().find(n => n.getName() == 'may'); if (g) { for (const c of g.listChildren()) c.dispose(); } else { g = d.createNode('may'); sc.addChild(g); }
const vl = new Map(); const lamVl = m => { const n = m.getName(); if (vl.has(n)) return vl.get(n); const v = d.createMaterial('may_' + n.replace('m8f92_', '')).setBaseColorFactor(m.getBaseColorFactor()).setRoughnessFactor(m.getRoughnessFactor()).setMetallicFactor(m.getMetallicFactor()).setAlphaMode(m.getAlphaMode()).setDoubleSided(true), t = m.getBaseColorTexture(); if (t && ANH) v.setBaseColorTexture(d.createTexture(n).setImage(ANH[0]).setMimeType('image/png')).setMetallicRoughnessTexture(d.createTexture(n + '_mr').setImage(ANH[1]).setMimeType('image/png')).setMetallicFactor(1).setRoughnessFactor(1); if (/EngineA/.test(n)) v.setBaseColorFactor([.3, .31, .32, 1]).setMetallicFactor(.8).setRoughnessFactor(.45); if (/Coloured|Tint|m8f92$/.test(n)) v.setBaseColorFactor([.012, .013, .014, 1]).setRoughnessFactor(.6); vl.set(n, v); return v; };
const kho = new Map(); let tong = 0;
const CHON = process.env.CHON ? new RegExp(process.env.CHON) : /^m8f92_(engbaycrap|engine_|radsupport2|radsupport_|radiator_x|strut_F|engineblock\.001|engineblock\.002|body\.00[56]|hood\.00[23])/;
for (const q of lay8(CHON)) {
  const {W, V, T, I, m, ten} = q, n = W.length, u = Int32Array.from({length: n}, (_, i) => i), mp = new Map(); W.forEach((w, i) => { const k = w.map(v => Math.round(v * 3000)).join(); if (!mp.has(k)) mp.set(k, i); u[i] = mp.get(k); });
  const F = i => { while (u[i] != i) i = u[i] = u[u[i]]; return i; }; for (let t = 0; t < I.length; t += 3) { const a = F(I[t]); u[F(I[t + 1])] = a; u[F(I[t + 2])] = a; }
  const mh = new Map(); for (let t = 0; t < I.length; t += 3) { const k = F(I[t]), c = mh.get(k) || mh.set(k, {t: [], a: [9, 9, 9], b: [-9, -9, -9]}).get(k); c.t.push(t); for (let j = 0; j < 3; j++) W[I[t + j]].forEach((v, k) => { c.a[k] = Math.min(c.a[k], v); c.b[k] = Math.max(c.b[k], v); }); }
  for (const c of mh.values()) {
    if (/^m8f92_body/.test(ten) && c.b[2] < .7) continue;
    if (BO(ten, c)) continue;
    const nh = /^m8f92_hood/.test(ten) ? 'capo' : 'may', key = nh + m.getName(), A = kho.get(key) || kho.set(key, {nh, m, P: [], N: [], U: [], I: []}).get(key), id = new Map(); tong += c.t.length;
    for (const t of c.t) for (let j = 0; j < 3; j++) { const i = I[t + j]; let z = id.get(i); if (z == null) { z = A.P.length / 3; id.set(i, z); A.P.push(...nan(W[i])); A.N.push(...(V[i] || [0, 1, 0])); A.U.push(...(T[i] || [0, 0])); } A.I.push(z); }
  }
}
// vùng dành cho máy S58 ở giữa: bỏ lõi máy V8 và các mảnh lọt vào
function BO(ten, {a, b}) { const x = (a[0] + b[0]) / 2, z = (a[2] + b[2]) / 2; return /engineblock/.test(ten) || (/engine_/.test(ten) && (a[2] < 1.4 || z < 1.5)) || (/engbaycrap/.test(ten) && x > -.26 && x < .17 && z < 1.46); }
for (const A of kho.values()) { const ac = (t, a) => d.createAccessor().setType(t).setArray(a).setBuffer(buf); (A.nh == 'capo' ? capo4 : g).addChild(d.createNode('').setMesh(d.createMesh('').addPrimitive(d.createPrimitive().setMaterial(lamVl(A.m)).setIndices(ac('SCALAR', new Uint32Array(A.I))).setAttribute('POSITION', ac('VEC3', new Float32Array(A.P))).setAttribute('NORMAL', ac('VEC3', new Float32Array(A.N))).setAttribute('TEXCOORD_0', ac('VEC2', new Float32Array(A.U)))))); }
await d.transform(weld(), prune({keepAttributes: false, keepLeaves: true}), dedup(), textureCompress({encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 82}), meshopt({encoder: MeshoptEncoder, level: 'medium', quantizeNormal: 12}));
await io.write(ra, d); console.log('linh kiện', tong, 'tam giác', [...kho.keys()].join(' '));
