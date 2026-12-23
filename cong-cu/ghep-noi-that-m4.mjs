// Ghép khoang lái BMW M (từ mô hình M8) vào M4 CSL, vì nội thất gốc của M4 chỉ là khối thô.
// Chạy sau tach-xe.mjs: node ghep-noi-that-m4.mjs <m4 vừa tách.glb> <m8 đã tách.glb> <ra.glb>
import {NodeIO, Document} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {weld, prune, dedup, meshopt, dequantize} from '@gltf-transform/functions';
import {MeshoptEncoder, MeshoptDecoder} from 'meshoptimizer';
import sharp from 'sharp';
const [,, fm4, fm8, ra] = process.argv;
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder});
const d = await io.read(fm4), s = await io.read(fm8); await d.transform(dequantize()); await s.transform(dequantize());
const DOI = {sx: .965, sy: 1, sz: 1, x: 0, y: .0, z: .035}; // M8 rộng hơn M4 một chút
const buf = d.getRoot().listBuffers()[0], sc = d.getRoot().listScenes()[0], nhom = n => sc.listChildren().find(c => c.getName() == n);

/* ---- hoa văn vẽ lại ---- */
const lat = (svg, w, h) => sharp(Buffer.from(svg)).resize(w, h).flip().webp({quality: 90}).toBuffer(); // hoa văn gốc lật dọc
const sua = async (m, f) => { const t = m.getBaseColorTexture(); return f(sharp(Buffer.from(t.getImage())), t.getSize()); };
const HV = {
  // số 8 thành số 4
  m8f92_Badge: async m => sua(m, async (a, [w, h]) => a.composite([{input: await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 440 440"><g transform="translate(0,302) scale(1,-1)"><rect x="300" y="104" width="140" height="94" fill="#808080"/><path d="M372 108h40v52h22v20h-22v18h-34v-18h-72v-24zM378 132l-34 28h34z" fill="#f2f2f2" fill-rule="evenodd"/></g></svg>`)).png().toBuffer()}]).webp({quality: 92}).toBuffer()),
  // tấm ốp xám sáng thành xám than
  m8f92_Interior: m => sua(m, async (a) => { const {data, info} = await a.ensureAlpha().raw().toBuffer({resolveWithObject: true}); for (let i = 0; i < data.length; i += 4) { const [r, g, b] = [data[i], data[i + 1], data[i + 2]], hi = Math.max(r, g, b), lo = Math.min(r, g, b); if (hi - lo < 14 && lo > 96 && hi < 175) for (let k = 0; k < 3; k++) data[i + k] = data[i + k] * .56; } return sharp(data, {raw: info}).webp({quality: 92}).toBuffer(); }),
};
HV.m8f92_InteriorA = HV.m8f92_Interior;
const MAU = {m8f92_InteriorColor2: ['#2b2b2c', .62], m8f92_InteriorColourZone: ['#3a3a3b', .68], m8f92_InteriorTillingColourZone: ['#77777a', .92], m8f92_Coloured: ['#08090a', .5], m8f92_Grille2: ['#9a9fa5', .8]};
const tt = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2).concat(1);
const vl = new Map();
async function lamVl(m) {
  const n = m.getName(); if (vl.has(n)) return vl.get(n);
  const v = d.createMaterial('nt_' + n.replace('m8f92_', '')).setBaseColorFactor(m.getBaseColorFactor()).setRoughnessFactor(m.getRoughnessFactor()).setMetallicFactor(m.getMetallicFactor()).setAlphaMode(m.getAlphaMode()).setDoubleSided(true);
  if (MAU[n]) v.setBaseColorFactor(tt(MAU[n][0])).setRoughnessFactor(MAU[n][1]);
  const t = m.getBaseColorTexture();
  if (t && n != 'm8f92_gauges_screen') { const a = HV[n] ? await HV[n](m) : t.getImage(); const x = d.createTexture(n).setImage(new Uint8Array(a)).setMimeType('image/webp'); v.setBaseColorTexture(x); for (const [i, j] of [[v.getBaseColorTextureInfo(), m.getBaseColorTextureInfo()]]) i.setWrapS(j.getWrapS()).setWrapT(j.getWrapT()); if (n == 'm8f92_screen') v.setEmissiveTexture(x).setEmissiveFactor([1, 1, 1]); }
  if (n == 'm8f92_gauges_screen') v.setBaseColorFactor([0, 0, 0, 1]).setAlphaMode('OPAQUE').setRoughnessFactor(.25); // mặt đồng hồ vẽ lúc chạy
  vl.set(n, v); return v;
}

/* ---- bỏ nội thất cũ, chép nội thất mới ---- */
for (const n of nhom('nt').listChildren()) n.dispose();
// tấm ốp cửa phẳng của mô hình gốc che mất tấm ốp mới
for (const g of ['cuaT', 'cuaP']) for (const n of nhom(g).listChildren()) for (const p of n.getMesh().listPrimitives()) {
  if (p.getMaterial().getName() != 'Material_2125684715') continue; const P = p.getAttribute('POSITION'), I = [...p.getIndices().getArray()], M = n.getWorldMatrix(), e = [], N = P.getCount(), W = [];
  for (let i = 0; i < N; i++) { P.getElement(i, e); W.push([0, 1, 2].map(k => M[k] * e[0] + M[4 + k] * e[1] + M[8 + k] * e[2] + M[12 + k])); }
  const u = W.map((_, i) => i), mp = new Map(), F = i => { while (u[i] != i) i = u[i]; return i; }; W.forEach((w, i) => { const k = w.map(v => Math.round(v * 3000)).join(); if (!mp.has(k)) mp.set(k, i); u[i] = mp.get(k); });
  for (let t = 0; t < I.length; t += 3) { const a = F(I[t]); u[F(I[t + 1])] = a; u[F(I[t + 2])] = a; }
  const h = new Map(); for (const i of I) { const q = h.get(F(i)) || h.set(F(i), {x: 0, y: 9}).get(F(i)); q.x = Math.max(q.x, Math.abs(W[i][0])); q.y = Math.min(q.y, W[i][1]); }
  const moi = I.filter(i => { const q = h.get(F(i)); return !(q.x < .79 && q.y < .4); }); console.log(g, 'bỏ', (I.length - moi.length) / 3, 'mặt tấm cửa cũ'); p.setIndices(d.createAccessor().setType('SCALAR').setArray(new Uint32Array(moi)).setBuffer(buf));
}
const cb = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><rect width="128" height="128" fill="#101214"/>${[0, 1, 2, 3].flatMap(i => [0, 1, 2, 3].map(j => `<rect x="${i * 32 + 1}" y="${j * 32 + 1}" width="30" height="30" fill="${(i + j) % 4 < 2 ? '#2f3338' : '#1b1e21'}"/>`)).join('')}</svg>`)).webp({quality: 90}).toBuffer();
const carbon = d.createMaterial('nt_carbon').setBaseColorTexture(d.createTexture('carbon').setImage(new Uint8Array(cb)).setMimeType('image/webp')).setRoughnessFactor(.32).setMetallicFactor(.1).setDoubleSided(true);
const TRONG = /Interior|gauges|screen|Badge|Grille[23]|Coloured|mirror|Light$/; let tong = 0;
for (const g of s.getRoot().listScenes()[0].listChildren()) {
  const ten = g.getName(); if (!/^(nt|cua|than)/.test(ten)) continue;
  for (const node of g.listChildren()) for (const p of node.getMesh()?.listPrimitives() || []) {
    const m = p.getMaterial(), mn = m.getName(); if (!TRONG.test(mn)) continue;
    const M = node.getWorldMatrix(), P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), U = p.getAttribute('TEXCOORD_0'), I = p.getIndices().getArray(), e = [], n = P.getCount(), W = [];
    for (let i = 0; i < n; i++) { P.getElement(i, e); W.push([0, 1, 2].map(k => M[k] * e[0] + M[4 + k] * e[1] + M[8 + k] * e[2] + M[12 + k])); }
    // chia mảnh để lọc phần nằm trong khoang lái
    const u = new Int32Array(n), mp = new Map(); for (let i = 0; i < n; i++) { const k = W[i].map(v => Math.round(v * 2000)).join(); if (!mp.has(k)) mp.set(k, i); u[i] = mp.get(k); }
    const F = i => { while (u[i] != i) i = u[i] = u[u[i]]; return i; }; for (let t = 0; t < I.length; t += 3) { const a = F(I[t]); u[F(I[t + 1])] = a; u[F(I[t + 2])] = a; }
    const mh = new Map(); for (let t = 0; t < I.length; t += 3) { const k = F(I[t]), q = mh.get(k) || mh.set(k, {t: [], a: [9, 9, 9], b: [-9, -9, -9]}).get(k); q.t.push(t); for (let j = 0; j < 3; j++) for (let c = 0; c < 3; c++) { const v = W[I[t + j]][c]; q.a[c] = Math.min(q.a[c], v); q.b[c] = Math.max(q.b[c], v); } }
    const giu = [], so4 = [], op = []; for (const q of mh.values()) { const x = Math.max(Math.abs(q.a[0]), Math.abs(q.b[0]));
      if (ten == 'than' && !(q.a[2] > -1.75 && q.b[2] < 1.1 && x < .8 && q.a[1] > .2 && q.b[1] < 1.36)) continue;
      if (/^cua/.test(ten) && (x > .95 || /mirror/.test(mn) || (mn == 'm8f92_Coloured' && x > .86))) continue;
      // chữ M8 trên ghế là khối nổi: thay số 8 bằng số 4
      const cao = q.b[1] - q.a[1]; if (mn == 'm8f92_Interior' && q.t.length == 26 && cao > .01 && cao < .0125 && q.a[1] > 1.06 && q.b[1] < 1.09) { so4.push(q); continue; }
      if (mn == 'm8f92_Coloured' && q.t.length > 400 && q.a[1] > .6 && q.b[1] < .9 && Math.abs(q.a[0] + q.b[0]) < .1) { op.push(q); continue; }
      giu.push(...q.t); }
    const them = (A, m) => { const ac = (t, a) => d.createAccessor().setType(t).setArray(a).setBuffer(buf); nhom('nt').addChild(d.createNode('').setMesh(d.createMesh('').addPrimitive(d.createPrimitive().setMaterial(m).setIndices(ac('SCALAR', new Uint32Array(A.I))).setAttribute('POSITION', ac('VEC3', new Float32Array(A.P))).setAttribute('NORMAL', ac('VEC3', new Float32Array(A.N))).setAttribute('TEXCOORD_0', ac('VEC2', new Float32Array(A.U)))))); };
    for (const q of so4) { const A = {P: [], N: [], U: [], I: []}, w = q.b[0] - q.a[0], h = q.b[1] - q.a[1]; U.getElement(I[q.t[0]], e); const uv = [e[0], e[1]];
      for (const o of [[[.62, 0], [.86, 0], [.86, 1], [.62, 1]], [[0, .2], [1, .2], [1, .42], [0, .42]], [[0, .42], [.27, .42], [.64, 1], [.36, 1]]]) { const k = A.P.length / 3; for (const [x, y] of o) { A.P.push((q.a[0] + x * w) * DOI.sx, q.a[1] + y * h, q.b[2] + .0004 + DOI.z); A.N.push(0, 0, 1); A.U.push(...uv); } A.I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
      them(A, await lamVl(m)); console.log('đã đổi 8 thành 4'); }
    for (const q of op) { const A = {P: [], N: [], U: [], I: []}; for (const t of q.t) { const T = [0, 1, 2].map(j => W[I[t + j]]), a = T[1].map((v, k) => v - T[0][k]), b = T[2].map((v, k) => v - T[0][k]), g = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]].map(Math.abs), tr = g.indexOf(Math.max(...g)), [k1, k2] = [[1, 2], [0, 2], [0, 1]][tr];
      for (let j = 0; j < 3; j++) { const w = T[j]; N.getElement(I[t + j], e); A.I.push(A.P.length / 3); A.P.push(w[0] * DOI.sx, w[1], w[2] + DOI.z); A.N.push(e[0], e[1], e[2]); A.U.push(w[k1] * 45, w[k2] * 45); } } them(A, carbon); console.log('ốp carbon', q.t.length); }
    if (!giu.length) continue; if (ten == 'than') console.log('lấy từ thân', mn, giu.length);
    const id = new Map(), A = {P: [], N: [], U: [], I: []};
    for (const t of giu) for (let j = 0; j < 3; j++) { const i = I[t + j]; let z = id.get(i); if (z == null) { z = id.size; id.set(i, z); const w = W[i]; A.P.push(w[0] * DOI.sx + DOI.x, w[1] * DOI.sy + DOI.y, w[2] * DOI.sz + DOI.z); N.getElement(i, e); A.N.push(e[0], e[1], e[2]); if (U) { U.getElement(i, e); A.U.push(e[0], e[1]); } } A.I.push(z); }
    tong += giu.length; const ac = (t, a) => d.createAccessor().setType(t).setArray(a).setBuffer(buf);
    const pr = d.createPrimitive().setMaterial(await lamVl(m)).setIndices(ac('SCALAR', new Uint32Array(A.I))).setAttribute('POSITION', ac('VEC3', new Float32Array(A.P))).setAttribute('NORMAL', ac('VEC3', new Float32Array(A.N))); if (U) pr.setAttribute('TEXCOORD_0', ac('VEC2', new Float32Array(A.U)));
    nhom(ten == 'than' ? 'nt' : ten).addChild(d.createNode('').setMesh(d.createMesh('').addPrimitive(pr)));
  }
}
await d.transform(weld(), prune({keepAttributes: false, keepLeaves: true}), dedup(), meshopt({encoder: MeshoptEncoder, level: 'medium', quantizeNormal: 12}));
await io.write(ra, d); console.log('nội thất mới', tong, 'tam giác');
