// Ghép khoang máy cho AMG GT Black Series, vì mô hình GT không có động cơ.
// Động cơ AMG V8 và linh kiện quanh máy lấy từ mô hình G63, khay che viền khoang lấy từ mô hình M8; tất cả nắn theo mặt trong nắp capo của GT.
// Chạy sau tach-xe.mjs: node ghep-khoang-may-gt.mjs <gtbs.glb> <g63 gốc.glb> <m8 gốc.glb> <ra.glb>
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {weld, prune, dedup, meshopt, dequantize, getBounds, textureCompress} from '@gltf-transform/functions';
import {MeshoptEncoder, MeshoptDecoder} from 'meshoptimizer';
import sharp from 'sharp';
const [,, fgt, fg63, fm8, ra] = process.argv; await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder});
const d = await io.read(fgt); await d.transform(dequantize());
const buf = d.getRoot().listBuffers()[0], sc = d.getRoot().listScenes()[0];
const doc = (n, p, D = [0, 0, 0]) => { const M = n.getWorldMatrix(), P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), U = p.getAttribute('TEXCOORD_0'), e = [], W = [], V = [], T = [];
  for (let i = 0; i < P.getCount(); i++) { P.getElement(i, e); W.push([0, 1, 2].map(k => M[k] * e[0] + M[4 + k] * e[1] + M[8 + k] * e[2] + M[12 + k] + D[k])); if (N) { N.getElement(i, e); const g = [0, 1, 2].map(k => M[k] * e[0] + M[4 + k] * e[1] + M[8 + k] * e[2]), l = Math.hypot(...g) || 1; V.push(g.map(v => v / l)); } if (U) { U.getElement(i, e); T.push([e[0], e[1]]); } }
  return {W, V, T, I: p.getIndices().getArray(), m: p.getMaterial()}; };
const tenN = n => /^Object_\d+$/.test(n.getName()) ? n.getParentNode()?.getName() || '' : n.getName();
async function mo(f) { const s = await io.read(f), b = getBounds(s.getRoot().listScenes()[0]), D = [-(b.min[0] + b.max[0]) / 2, -b.min[1], -(b.min[2] + b.max[2]) / 2]; return re => s.getRoot().listNodes().filter(n => n.getMesh() && re.test(tenN(n))).flatMap(n => n.getMesh().listPrimitives().map(p => ({ten: tenN(n), ...doc(n, p, D)}))); }
const layG = await mo(fg63), layM = await mo(fm8);

/* mặt nắp capo: lưới độ cao và nửa bề rộng theo z */
const O = .02, nx = 101, nz = 105, Z0 = .3;
function matCapo(ms) { const H = new Float32Array(nx * nz).fill(-1), R = new Float32Array(nz);
  let z0 = 9, z1 = -9;
  for (const {W, I} of ms) for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [W[I[t]], W[I[t + 1]], W[I[t + 2]]], n = Math.ceil(Math.max(Math.hypot(a[0] - b[0], a[2] - b[2]), Math.hypot(a[0] - c[0], a[2] - c[2]), Math.hypot(b[0] - c[0], b[2] - c[2])) / (O * .6)) + 1;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, p = [0, 1, 2].map(k => a[k] * (1 - u - v) + b[k] * u + c[k] * v), x = Math.round(p[0] / O) + 50, z = Math.round((p[2] - Z0) / O); if (x < 0 || x >= nx || z < 0 || z >= nz) continue; H[z * nx + x] = Math.max(H[z * nx + x], p[1]); R[z] = Math.max(R[z], Math.abs(p[0])); z0 = Math.min(z0, p[2]); z1 = Math.max(z1, p[2]); } }
  for (let z = 0; z < nz; z++) if (!R[z]) R[z] = z * O + Z0 < z0 ? R.find(v => v) : 0; for (let z = 1; z < nz; z++) if (!R[z]) R[z] = R[z - 1];
  for (let l = 0; l < 60; l++) { const G = H.slice(); for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) if (H[z * nx + x] < 0) { let s = 0, k = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Z = z + b; if (X >= 0 && X < nx && Z >= 0 && Z < nz && H[Z * nx + X] > 0) { s += H[Z * nx + X]; k++; } } if (k) G[z * nx + x] = s / k; } H.set(G); }
  for (let l = 0; l < 6; l++) { const G = H.slice(); for (let z = 1; z < nz - 1; z++) for (let x = 1; x < nx - 1; x++) G[z * nx + x] = (H[z * nx + x] * 2 + H[z * nx + x - 1] + H[z * nx + x + 1] + H[z * nx + x - nx] + H[z * nx + x + nx]) / 6; H.set(G); }
  const cat = v => Math.max(0, Math.min(nz - 1.001, (v - Z0) / O));
  return {z0, z1, w: z => { const q = cat(z), i = q | 0; return R[i] + (R[i + 1] - R[i]) * (q - i); }, h: (x, z) => { const q = cat(z), i = q | 0, a = Math.max(0, Math.min(nx - 1.001, x / O + 50)), j = a | 0, f = (i, j) => H[i * nx + j]; return (f(i, j) * (1 - a + j) + f(i, j + 1) * (a - j)) * (1 - q + i) + (f(i + 1, j) * (1 - a + j) + f(i + 1, j + 1) * (a - j)) * (q - i); }}; }
const capo = sc.listChildren().find(n => n.getName() == 'capo');
const CT = matCapo(capo.listChildren().flatMap(n => n.getMesh().listPrimitives().filter(p => /PAINT/.test(p.getMaterial().getName())).map(p => doc(n, p)))), CG = matCapo(layG(/^AMG_hood_bodypaint/)), CM = matCapo(layM(/^m8f92_hood\.001_m8f92_CarPaint/));
for (const [t, c] of [['GT', CT], ['G63', CG], ['M8', CM]]) console.log(t, 'z', c.z0.toFixed(2), c.z1.toFixed(2), 'cao', [0, .25, .5, .75, 1].map(q => c.h(0, c.z0 + q * (c.z1 - c.z0)).toFixed(2)).join(' '), 'rộng', [0, .25, .5, .75, 1].map(q => c.w(c.z0 + q * (c.z1 - c.z0)).toFixed(2)).join(' '));

/* nắn: máy G63 giữ gần đúng tỉ lệ và lùi về sau; khay che M8 kéo theo cả nắp capo */
const nanG = ([x, y, z]) => { const Z = .64 + (z - .9) * 1.02, X = x * .9; return [X, CT.h(X, Z) - .022 - Math.max(.004, CG.h(x, z) - y) * .8, Z]; };
const nanM = ([x, y, z]) => { const q = (z - CM.z0) / (CM.z1 - CM.z0), Z = CT.z0 + q * (CT.z1 - CT.z0), X = x * CT.w(Math.max(CT.z0, Math.min(CT.z1, Z))) / CM.w(z) * .99; return [X, CT.h(X, Z) - .012 - (CM.h(x, z) - y), Z]; };

/* ảnh màu khay M8: vùng xám phẳng là kim loại, vùng tối là nhựa */
let ANH; { const t = layM(/^m8f92_radsupport2\.002/)[0].m.getBaseColorTexture(), {data, info} = await sharp(t.getImage()).removeAlpha().raw().toBuffer({resolveWithObject: true}), mr = Buffer.alloc(data.length);
  for (let i = 0; i < data.length; i += 3) { const v = [data[i], data[i + 1], data[i + 2]], tb = (v[0] + v[1] + v[2]) / 3, xam = Math.max(...v) - Math.min(...v) < 12, kl = xam && tb > 95 && tb < 175; for (let k = 0; k < 3; k++) data[i + k] = kl ? 172 : v[k] * .78; mr[i + 1] = kl ? 105 : 150; mr[i + 2] = kl ? 235 : 0; }
  const png = b => sharp(b, {raw: {width: info.width, height: info.height, channels: 3}}).png().toBuffer(); ANH = [await png(data), await png(mr)]; }
/* bảng tên trên tấm giữa, thay chữ của hãng độ trong mô hình gốc */
const NHAN = await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="240"><rect width="1024" height="240" fill="#0d0e0f"/><g fill="#e4e6e8" font-family="Arial" font-weight="900" font-style="italic"><text x="90" y="104" font-size="108">AMG</text><text x="440" y="100" font-size="72" letter-spacing="4">V8 BITURBO</text></g><rect y="222" width="1024" height="18" fill="#b3121d"/></svg>')).png().toBuffer();

/* mô hình GT gốc: khe gió nắp capo phải đi theo nắp; bỏ các mảnh lót thô ở đầu xe, đã có khay che mới */
{ const than = sc.listChildren().find(n => n.getName() == 'than');
  const VOM = d.createMaterial('may_vom').setBaseColorFactor([.014, .015, .016, 1]).setMetallicFactor(0).setRoughnessFactor(.75).setDoubleSided(true); // hốc bánh: nhựa đen mờ
  for (const n of than.listChildren()) for (const p of n.getMesh().listPrimitives()) { const mt = p.getMaterial().getName(); if (mt != 'Engine' && mt != 'M_Swatch') continue;
    const {W, V, T, I} = doc(n, p), u = W.map((_, i) => i), mp = new Map(); W.forEach((w, i) => { const k = w.map(v => Math.round(v * 3000)).join(); if (!mp.has(k)) mp.set(k, i); u[i] = mp.get(k); }); const F = i => { while (u[i] != i) i = u[i] = u[u[i]]; return i; }; for (let t = 0; t < I.length; t += 3) { const a = F(I[t]); u[F(I[t + 1])] = a; u[F(I[t + 2])] = a; }
    const hb = new Map(); for (const i of I) { const k = F(i), c = hb.get(k) || hb.set(k, {a: [9, 9, 9], b: [-9, -9, -9]}).get(k); W[i].forEach((v, j) => { c.a[j] = Math.min(c.a[j], v); c.b[j] = Math.max(c.b[j], v); }); }
    const giu = [], dem = [], vom = []; let bo = 0; for (let t = 0; t < I.length; t += 3) { const {a, b} = hb.get(F(I[t])), ds = [I[t], I[t + 1], I[t + 2]]; if (mt == 'Engine' && a[1] > .49 && a[2] > 1.5) bo++; else if (mt == 'M_Swatch' && a[1] > .8 && a[2] > .6 && b[2] < 1.4 && Math.max(Math.abs(a[0]), Math.abs(b[0])) < .72) dem.push(...ds); else if (ds.every(i => Math.abs(W[i][0]) < .9 && W[i][1] > .33 && W[i][1] < .8 && W[i][2] > .75 && W[i][2] < 1.95)) vom.push(...ds); else giu.push(...ds); }
    const ac = (t, a) => d.createAccessor().setType(t).setArray(a).setBuffer(buf); p.setIndices(ac('SCALAR', new Uint32Array(giu))); console.log(mt, 'bỏ', bo, '| theo capo', dem.length / 3, '| hốc bánh', vom.length / 3);
    if (vom.length) than.addChild(d.createNode('').setMesh(d.createMesh('').addPrimitive(p.clone().setMaterial(VOM).setIndices(ac('SCALAR', new Uint32Array(vom))))));
    if (dem.length) { const id = new Map(), P = [], N = [], U = [], J = dem.map(i => { if (!id.has(i)) { id.set(i, id.size); P.push(...W[i]); N.push(...(V[i] || [0, 1, 0])); U.push(...(T[i] || [0, 0])); } return id.get(i); }); capo.addChild(d.createNode('').setMesh(d.createMesh('').addPrimitive(d.createPrimitive().setMaterial(p.getMaterial()).setIndices(ac('SCALAR', new Uint32Array(J))).setAttribute('POSITION', ac('VEC3', new Float32Array(P))).setAttribute('NORMAL', ac('VEC3', new Float32Array(N))).setAttribute('TEXCOORD_0', ac('VEC2', new Float32Array(U)))))); } } }

let g = sc.listChildren().find(n => n.getName() == 'may'); if (g) { for (const c of g.listChildren()) c.dispose(); } else { g = d.createNode('may'); sc.addChild(g); }
const vl = new Map(), kho = new Map(); let tong = 0; const dem = {};
const lamVl = m => { const n = m.getName(); if (vl.has(n)) return vl.get(n); const v = d.createMaterial('may_' + n).setBaseColorFactor(m.getBaseColorFactor()).setRoughnessFactor(Math.max(.42, m.getRoughnessFactor())).setMetallicFactor(m.getMetallicFactor()).setAlphaMode(m.getAlphaMode()).setDoubleSided(true), t = m.getBaseColorTexture();
  if (t) v.setBaseColorTexture(d.createTexture(n).setImage(t.getImage()).setMimeType(t.getMimeType())); SUA(n, v); vl.set(n, v); return v; };
function SUA(n, v) { // màu và độ bóng: ốp máy đen, tấm giữa màu titan, kẹp kim loại
  if (n == 'common_black010.001' || n == 'common_black020') v.setBaseColorFactor([.012, .013, .014, 1]).setRoughnessFactor(.5); if (n == 'red_b.002') v.setBaseColorFactor([.3, .31, .32, 1]).setMetallicFactor(.9).setRoughnessFactor(.4); if (/PAINT_2_0/.test(n)) v.setAlphaMode('OPAQUE').setBaseColorFactor([.2, .21, .22, 1]).setRoughnessFactor(.48); if (n == 'm8f92') v.setBaseColorFactor([.012, .013, .014, 1]);
  if (n == 'm8f92_Engine') v.setBaseColorTexture(d.createTexture(n).setImage(ANH[0]).setMimeType('image/png')).setMetallicRoughnessTexture(d.createTexture(n + '_mr').setImage(ANH[1]).setMimeType('image/png')).setMetallicFactor(1).setRoughnessFactor(1);
  if (/PAINT_2_4/.test(n)) v.setBaseColorTexture(d.createTexture('nhan').setImage(NHAN).setMimeType('image/png')).setRoughnessFactor(.45); }
for (const [ds, nan] of [[layG(/^G-class_(engbay|engine_v8_5\.5)_/), nanG], [layM(/^m8f92_(radsupport2\.002|body\.006|radsupport_|engbaycrap)/), nanM]]) for (const {W, V, T, I, m, ten} of ds) {
  const n = W.length, u = Int32Array.from({length: n}, (_, i) => i), mp = new Map(); W.forEach((w, i) => { const k = w.map(v => Math.round(v * 3000)).join(); if (!mp.has(k)) mp.set(k, i); u[i] = mp.get(k); });
  const F = i => { while (u[i] != i) i = u[i] = u[u[i]]; return i; }; for (let t = 0; t < I.length; t += 3) { const a = F(I[t]); u[F(I[t + 1])] = a; u[F(I[t + 2])] = a; }
  const mh = new Map(); for (let t = 0; t < I.length; t += 3) { const k = F(I[t]), c = mh.get(k) || mh.set(k, {t: [], a: [9, 9, 9], b: [-9, -9, -9]}).get(k); c.t.push(t); for (let j = 0; j < 3; j++) W[I[t + j]].forEach((v, k) => { c.a[k] = Math.min(c.a[k], v); c.b[k] = Math.max(c.b[k], v); }); }
  for (const c of mh.values()) {
    if (nan == nanM ? /body/.test(ten) && c.b[2] < .7 : c.b[1] < .78) continue;
    if (nan == nanG && /engbay/.test(ten) && (c.b[0] - c.a[0] > 1.1 || (Math.min(Math.abs(c.a[0]), Math.abs(c.b[0])) > .6 && c.b[2] - c.a[2] > .5))) continue;
    if (/crap/.test(ten) && Math.min(Math.abs(c.a[0]), Math.abs(c.b[0])) < .4) continue;
    if (/engine/.test(ten) && c.a[1] > 1.155 && c.b[2] < 1.56 && c.a[2] > 1.52 && c.b[0] - c.a[0] < .04) continue; // chữ nổi của hãng độ
    if (m.getName() == 'red_b.002' && c.t.length < 4) continue; // vạch thừa ngang chữ
    const bang = /PAINT_2_4/.test(m.getName()); if (bang && !(c.a[2] > 1.5 && c.b[2] < 1.57)) continue;
    const key = m.getName(), A = kho.get(key) || kho.set(key, {m, P: [], N: [], U: [], I: []}).get(key), id = new Map(); tong += c.t.length; dem[key] = (dem[key] || 0) + c.t.length;
    for (const t of c.t) for (let j = 0; j < 3; j++) { const i = I[t + j]; let z = id.get(i); if (z == null) { z = A.P.length / 3; id.set(i, z); A.P.push(...nan(W[i])); A.N.push(...(V[i] || [0, 1, 0])); A.U.push(...(bang ? [(W[i][0] - c.a[0]) / (c.b[0] - c.a[0]), (W[i][2] - c.a[2]) / (c.b[2] - c.a[2])] : T[i] || [0, 0])); } A.I.push(z); }
  }
}
for (const A of kho.values()) { const ac = (t, a) => d.createAccessor().setType(t).setArray(a).setBuffer(buf), v = lamVl(A.m); console.log(v.getName(), dem[A.m.getName()], v.getBaseColorFactor().map(x => +x.toFixed(2)).join(), 'r', +v.getRoughnessFactor().toFixed(2), 'm', v.getMetallicFactor(), v.getAlphaMode(), v.getBaseColorTexture()?.getSize()?.join('x') || '');
  g.addChild(d.createNode('').setMesh(d.createMesh('').addPrimitive(d.createPrimitive().setMaterial(v).setIndices(ac('SCALAR', new Uint32Array(A.I))).setAttribute('POSITION', ac('VEC3', new Float32Array(A.P))).setAttribute('NORMAL', ac('VEC3', new Float32Array(A.N))).setAttribute('TEXCOORD_0', ac('VEC2', new Float32Array(A.U)))))); }
await d.transform(weld(), prune({keepAttributes: false, keepLeaves: true}), dedup(), textureCompress({encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 82}), meshopt({encoder: MeshoptEncoder, level: 'medium', quantizeNormal: 12}));
await io.write(ra, d); console.log('linh kiện', tong, 'tam giác');
