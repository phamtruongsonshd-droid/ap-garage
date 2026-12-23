// Động cơ S58 dựng cho M4 CSL, đặt giữa linh kiện khoang máy trong m4.glb.
// Hình minh hoạ để nhận biết linh kiện, không phải bản vẽ kỹ thuật.
import * as THREE from 'three';
import {RoundedBox} from './khoi.js';
import {veCanvas} from './dung-chung.js';

const vl = (c, m, r, o = {}) => new THREE.MeshStandardMaterial({color: c, metalness: m, roughness: r, ...o});
const V = {nhom: vl(0xb4b9bd, .95, .42), nhomToi: vl(0x7a8085, .9, .5), den: vl(0x17191b, .15, .62), denBong: vl(0x101214, .3, .28), cao: vl(0x1b1d1f, 0, .82), thep: vl(0xd5d9dc, 1, .2),
  gang: vl(0x5d5a56, .7, .62), titan: vl(0x9a8468, .95, .36), do: vl(0x74090f, .25, .5), xanh: vl(0x1f56a8, .1, .5), vang: vl(0xe0a13a, .3, .5), trong: vl(0xdfe3e2, 0, .35, {transparent: true, opacity: .82}), dong: vl(0xb87a42, 1, .35), khay: vl(0x24272a, .3, .7)};
const chu = (t, w, h, nen, mau, font = 'Anton') => new THREE.MeshStandardMaterial({metalness: .3, roughness: .45, map: veCanvas(512, Math.round(512 * h / w), (c, W, H) => { c.fillStyle = nen; c.fillRect(0, 0, W, H); c.fillStyle = mau; c.font = `${H * .66}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, W / 2, H * .54, W * .92); })});

function tho() {
  const goc = new THREE.Group(); let g = null;
  const T = {
    goc,
    phan(id, x = 0, y = 0, z = 0) { g = new THREE.Group(); g.name = id; g.position.set(x, y, z); goc.add(g); return T; },
    them(m, x, y, z, rx = 0, ry = 0, rz = 0) { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; },
    hop(w, h, d, v, x, y, z, bo = .012, rx = 0, ry = 0, rz = 0) { return T.them(new THREE.Mesh(RoundedBox(w, h, d, Math.min(bo, w / 2.01, h / 2.01, d / 2.01)), v), x, y, z, rx, ry, rz); },
    // truc: 'x' | 'y' | 'z'
    tru(r, d, v, x, y, z, truc = 'y', r2 = r, n = 36) { return T.them(new THREE.Mesh(new THREE.CylinderGeometry(r2, r, d, n), v), x, y, z, truc == 'z' ? Math.PI / 2 : 0, 0, truc == 'x' ? Math.PI / 2 : 0); },
    vong(r, o, v, x, y, z, truc = 'z') { return T.them(new THREE.Mesh(new THREE.TorusGeometry(r, o, 12, 40), v), x, y, z, truc == 'y' ? Math.PI / 2 : 0, truc == 'x' ? Math.PI / 2 : 0); },
    ong(ds, r, v, n = 40) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ds.map(p => new THREE.Vector3(...p)), false, 'centripetal'), n, r, 14), v); g.add(m); return m; },
    // ống xếp cao su
    xep(a, b, r, v, n = 6) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), B.clone().sub(A).normalize()); for (let i = 0; i < n; i++) { const o = new THREE.Mesh(new THREE.TorusGeometry(r, r * .16, 8, 28), v); o.position.lerpVectors(A, B, (i + .5) / n); o.quaternion.copy(q); g.add(o); } T.ong([a, a.map((x, i) => (x + b[i]) / 2), b], r, v, 8); },
    // đai kẹp ống
    dai(p, r, huong) { const o = new THREE.Mesh(new THREE.TorusGeometry(r, .003, 8, 32), V.thep); o.position.set(...p); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...huong).normalize()); g.add(o); },
    oc(x, y, z, r = .006) { T.tru(r, .008, V.thep, x, y, z, 'y', r, 6); },
    // tăng áp: vỏ tuabin gang + vỏ nén nhôm, trục theo z
    turbo(x, y, z, k = 1, dao = 1) { T.vong(.05 * k, .026 * k, V.gang, x, y, z - .05 * k * dao); T.tru(.05 * k, .05 * k, V.gang, x, y, z - .05 * k * dao, 'z'); T.tru(.03 * k, .06 * k, V.nhomToi, x, y, z, 'z'); T.vong(.05 * k, .024 * k, V.nhom, x, y, z + .05 * k * dao); T.tru(.036 * k, .07 * k, V.nhom, x, y, z + .075 * k * dao, 'z'); T.tru(.028 * k, .008 * k, V.den, x, y, z + .112 * k * dao, 'z'); for (let i = 0; i < 6; i++) T.tru(.004 * k, .012 * k, V.thep, x + Math.cos(i * 1.047) * .042 * k, y + Math.sin(i * 1.047) * .042 * k, z + .02 * k * dao, 'z', .004 * k, 6); },
    puli(x, y, z, r) { T.tru(r, .022, V.nhomToi, x, y, z, 'z'); T.vong(r, .004, V.thep, x, y, z + .009); T.tru(r * .35, .03, V.thep, x, y, z, 'z'); for (let i = 0; i < 5; i++) T.tru(r * .13, .024, V.den, x + Math.cos(i * 1.257) * r * .66, y + Math.sin(i * 1.257) * r * .66, z + .001, 'z'); },
    ketNuoc(w, h, z, y, dau) { T.hop(w, h, .035, V.den, 0, y, z); T.hop(w - .05, h - .05, .04, chu('', 1, 1, '#1a1c1e', '#000'), 0, y, z); for (const s of [-1, 1]) { T.vong(h * .4, .008, V.den, s * w * .24, y, z - .03); for (let i = 0; i < 7; i++) T.hop(.022, h * .36, .006, V.cao, s * w * .24 + Math.cos(i * .898) * h * .2, y + Math.sin(i * .898) * h * .2, z - .03, .002, 0, .35, i * .898 - Math.PI / 2); T.tru(h * .09, .03, V.den, s * w * .24, y, z - .035, 'z'); } },
    // dầm và khay che đáy, hốc bánh
    khoang({x, z0, z1, y0, y1}) { T.hop(x * 2, .02, z1 - z0, V.khay, 0, y0, (z0 + z1) / 2, .005); T.hop(x * 2 + .3, y1 - y0, .02, V.khay, 0, (y0 + y1) / 2, z0, .005); for (const s of [-1, 1]) { T.hop(.06, .07, z1 - z0, V.khay, s * (x - .02), y0 + .12, (z0 + z1) / 2, .012); } },
  }; return T;
}

/* ---------- S58: 6 xy-lanh thẳng hàng 3.0L. Phần ống, hộp lọc và khay quanh máy là linh kiện thật trong m4.glb ---------- */
// gộp mọi khối cùng vật liệu thành một lưới để vẽ nhẹ
function gom(goc) {
  goc.updateMatrixWorld(true); const m = new Map();
  goc.traverse(o => { if (!o.isMesh) return; let g = o.geometry.clone().applyMatrix4(o.matrixWorld); if (g.index) g = g.toNonIndexed(); (m.get(o.material) || m.set(o.material, []).get(o.material)).push(g); });
  const ra = new THREE.Group();
  for (const [v, ds] of m) { const g = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(ds.reduce((s, d) => s + d.attributes.position.count, 0) * n); let i = 0; for (const d of ds) { if (d.attributes[k]) a.set(d.attributes[k].array, i); i += d.attributes.position.count * n; } g.setAttribute(k, new THREE.BufferAttribute(a, n)); } ra.add(new THREE.Mesh(g, v)); }
  return ra;
}
export function mayS58() {
  const T = tho(), cat = veCanvas(256, 256, (c, w, h) => { const d = c.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 90 + Math.random() * 130; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); });
  cat.wrapS = cat.wrapT = THREE.RepeatWrapping; cat.repeat.set(9, 9);
  const son = vl(0x1a1c1e, .35, .58, {bumpMap: cat, bumpScale: .5}), duc = vl(0x9ea3a7, .85, .5, {bumpMap: cat, bumpScale: .45}), ducToi = vl(0x565b5f, .8, .55, {bumpMap: cat, bumpScale: .5}), nhiet = vl(0xc3c6c8, .95, .34), day = vl(0x0f1011, 0, .78);
  const nhan = (t, w, h, nen, mau, x, y, z) => T.them(new THREE.Mesh(new THREE.PlaneGeometry(w, h), chu(t, w, h, nen, mau)), x, y, z, -Math.PI / 2, 0, Math.PI / 2);
  const Z = i => 1.082 + i * .065, X = .05, XL = -.145; // tâm từng xy-lanh, tâm nắp máy, tâm bộ làm mát
  T.phan('khoang'); T.khoang({x: .5, z0: .84, z1: 2.0, y0: .24, y1: .8});
  // thân máy và quy-lát: gân đứng, bu-lông
  T.hop(.3, .36, .56, ducToi, .02, .5, 1.19, .02); for (let i = 0; i < 7; i++) T.hop(.316, .32, .012, duc, .02, .5, .943 + i * .083, .004); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) T.tru(.011, .012, V.thep, .02 + s * .16, .62, Z(i), 'x', .011, 6);
  T.hop(.34, .1, .57, duc, .02, .735, 1.19, .016);
  // mặt trước: nắp xích cam, puli
  T.hop(.27, .4, .03, duc, .02, .58, 1.483, .014); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) T.tru(.007, .01, V.thep, .02 + s * .122, .42 + i * .064, 1.5, 'z', .007, 6);
  T.puli(.02, .42, 1.53, .075); T.puli(.15, .53, 1.53, .036); T.puli(-.11, .55, 1.53, .042); T.ong([[-.055, .42, 1.533], [-.154, .55, 1.533], [-.11, .594, 1.533], [.02, .55, 1.533], [.15, .568, 1.533], [.188, .53, 1.533], [.097, .42, 1.533], [.02, .343, 1.533], [-.055, .42, 1.533]], .006, V.cao, 80);
  // nắp quy-lát sơn sần, hai vai có gân, viền gioăng và bu-lông
  T.hop(.215, .012, .575, day, X, .79, 1.19, .004); T.hop(.205, .05, .565, son, X, .818, 1.19, .014); T.hop(.2, .008, .55, son, X, .846, 1.19, .004);
  for (const s of [-1, 1]) { T.hop(.05, .02, .545, son, X + s * .068, .855, 1.19, .009); for (let i = 0; i < 7; i++) { T.tru(.0115, .03, son, X + s * .102, .812, .925 + i * .0885); T.oc(X + s * .102, .83, .925 + i * .0885, .0065); } }
  for (const [s, a] of [[-1, .042], [1, .042]]) nhan('BMW M POWER', .27, .024, '#1a1c1e', '#c9cdd0', X + s * .068, .8656, 1.285);
  // sáu bobin, giắc cắm và bó dây
  for (let i = 0; i < 6; i++) { const z = Z(i); T.hop(.05, .018, .05, day, X, .856, z, .006); T.hop(.036, .016, .04, V.denBong, X, .87, z, .006); T.tru(.011, .012, V.den, X, .88, z); T.oc(X - .018, .868, z - .022, .005); T.hop(.022, .014, .018, V.den, X + .03, .87, z + .006, .003); T.hop(.008, .008, .012, V.do, X + .03, .88, z + .006, .002); T.ong([[X + .04, .87, z + .006], [X + .05, .878, z], [X + .054, .874, z - .02]], .0042, day, 8); }
  T.ong([[X + .054, .874, .93], [X + .054, .876, 1.2], [X + .054, .872, 1.45], [X + .09, .85, 1.49], [X + .13, .8, 1.5]], .0085, V.cao, 40); for (let i = 0; i < 5; i++) T.hop(.022, .006, .008, V.den, X + .054, .884, 1.115 + i * .065, .002);
  // nắp dầu, que thăm dầu
  T.tru(.03, .018, son, X - .068, .866, 1.105); T.tru(.031, .016, V.denBong, X - .068, .882, 1.105, 'y', .028, 10); T.hop(.046, .012, .009, V.denBong, X - .068, .894, 1.105, .003); T.vong(.009, .0028, V.vang, X + .125, .87, 1.02, 'x'); T.ong([[X + .125, .86, 1.02], [X + .127, .8, 1.03], [X + .13, .62, 1.06]], .005, V.nhomToi, 14);
  // ống nhiên liệu cao áp và kim phun giữa hai khối
  T.ong([[-.04, .822, .93], [-.04, .822, 1.2], [-.04, .822, 1.46]], .0085, V.thep, 8); for (let i = 0; i < 6; i++) { T.tru(.0085, .02, V.thep, -.04, .812, Z(i), 'y', .0085, 6); T.ong([[-.04, .822, Z(i)], [-.03, .838, Z(i) + .012], [-.045, .806, Z(i) + .03]], .0035, V.thep, 12); T.hop(.012, .016, .016, V.xanh, -.048, .8, Z(i) - .02, .003); }
  T.tru(.026, .05, duc, -.035, .83, .93); T.tru(.02, .012, V.thep, -.035, .86, .93, 'y', .02, 6);
  // bộ làm mát khí nạp nước-khí đặt trên cổ hút: vỏ nhôm đúc, hai đầu bình, gân, bu-lông
  T.hop(.19, .07, .4, duc, XL, .815, 1.18, .014); T.hop(.2, .01, .41, V.nhom, XL, .852, 1.18, .003); T.hop(.168, .02, .37, duc, XL, .866, 1.18, .008);
  for (const s of [-1, 1]) { T.hop(.165, .062, .055, son, XL, .82, 1.18 + s * .225, .018); for (let i = 0; i < 6; i++) { T.tru(.0085, .014, V.nhom, XL + s * .092, .854, 1.0 + i * .072); T.oc(XL + s * .092, .863, 1.0 + i * .072, .0058); } for (const x of [-.05, .05]) T.oc(XL + x, .863, 1.18 + s * .195, .0058); }
  for (let i = 0; i < 9; i++) T.hop(.152, .007, .006, V.nhom, XL, .878, 1.035 + i * .017 - .02, .002); for (let i = 0; i < 6; i++) T.hop(.152, .007, .006, V.nhom, XL, .878, 1.262 + i * .017, .002);
  T.hop(.12, .006, .075, son, XL, .878, 1.215 - .002, .002); nhan('M', .06, .05, '#1a1c1e', '#eef0f1', XL - .012, .8816, 1.213); ['#3aa0d8', '#1c4f9c', '#cf2030'].forEach((m, i) => T.hop(.012, .002, .062, vl(new THREE.Color(m), .1, .45), XL + .026 + i * .013, .882, 1.213, .0006));
  for (let i = 0; i < 6; i++) { T.ong([[XL + .05, .775, Z(i)], [-.05, .77, Z(i)], [-.02, .75, Z(i)]], .024, son, 10); T.hop(.05, .04, .062, son, XL - .02, .765, Z(i), .012); }
  T.ong([[XL - .05, .82, 1.43], [XL - .05, .82, 1.49], [XL - .02, .79, 1.55]], .014, V.cao, 14); T.ong([[XL + .04, .82, 1.43], [XL + .04, .82, 1.5], [XL + .05, .78, 1.56]], .014, V.cao, 14); T.dai([XL - .05, .82, 1.462], .0155, [0, 0, 1]); T.dai([XL + .04, .82, 1.462], .0155, [0, 0, 1]);
  // phía ống xả: hai tăng áp, cổ xả titan và tấm chắn nhiệt
  T.turbo(.245, .6, 1.07, .95); T.turbo(.245, .6, 1.36, .95); for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) T.ong([[.18, .72, Z(k * 3 + i)], [.225, .72, Z(k * 3 + i)], [.245, .65, 1.03 + k * .29]], .019, V.titan, 14);
  T.hop(.065, .008, .5, nhiet, .195, .775, 1.19, .003, 0, 0, -.45); for (let i = 0; i < 9; i++) T.hop(.05, .006, .008, nhiet, .196, .781, .985 + i * .052, .002, 0, 0, -.45); for (let i = 0; i < 3; i++) T.oc(.178, .79, 1.0 + i * .19, .006);
  for (const z of [1.1, 1.33]) { T.tru(.009, .03, V.thep, .215, .79, z, 'y', .009, 6); T.ong([[.215, .805, z], [.2, .835, z + .03], [.165, .84, z + .05], [.155, .82, z + .09]], .0045, day, 16); }
  // ống chân không và ống thông hơi vắt ngang
  T.ong([[-.03, .85, 1.0], [-.02, .872, .955], [.06, .88, .935], [.14, .86, .94], [.18, .82, .97]], .009, V.cao, 26); T.ong([[XL + .05, .85, .96], [-.03, .866, .94], [.0, .86, .96]], .007, V.cao, 14);
  const m = gom(T.goc); return m;
}
