// Mâm và đầu pô dựng bằng hình khối, vừa khít kích thước đo từ từng xe
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {veCanvas} from './dung-chung.js';

export const MAM = dich([
  {ten: 'Nguyên bản', ta: 'Mâm theo xe'},
  {ten: '5 chấu kép', ta: 'Thể thao, dễ vệ sinh'},
  {ten: '10 chấu mảnh', ta: 'Kiểu rèn nguyên khối, thoáng phanh'},
  {ten: 'Lưới chữ Y', ta: 'Phong cách xe đua GT'},
  {ten: '7 chấu bản to', ta: 'Kiểu monoblock cổ điển'},
  {ten: 'Quạt gió', ta: 'Cánh kín, hút gió làm mát phanh'},
]);
export const MAU_MAM = dich([
  {ten: 'Mặc định', hex: null}, {ten: 'Bạc phay', hex: '#c9cdd1', m: 1, r: .24}, {ten: 'Đen bóng', hex: '#121417', m: .5, r: .2},
  {ten: 'Đồng', hex: '#8a5a34', m: .9, r: .34}, {ten: 'Vàng', hex: '#c99a3c', m: .95, r: .28}, {ten: 'Trắng', hex: '#eceeef', m: .1, r: .35},
]);
export const PO = dich([
  {ten: 'Nguyên bản', ta: 'Đầu pô theo xe', mau: 'linear-gradient(90deg,#5b6167,#c3c8cc)'},
  {ten: 'Titan cháy xanh', ta: 'Nhẹ, đổi màu theo nhiệt', mau: 'linear-gradient(90deg,#b9a27c,#7a4e8f 45%,#2f63c0 72%,#5fb4d8)'},
  {ten: 'Sợi carbon', ta: 'Vỏ carbon, lõi inox', mau: 'repeating-linear-gradient(45deg,#15171a 0 4px,#33383d 4px 8px)'},
  {ten: 'Inox vát chéo', ta: 'Miệng cắt xéo, đánh bóng', mau: 'linear-gradient(90deg,#8d9398,#f4f6f7 50%,#9aa0a5)'},
  {ten: 'Đen viền đồng', ta: 'Phủ gốm đen mờ', mau: 'linear-gradient(90deg,#17191c 78%,#b5793f 78%)'},
]);

/* ---------- mâm ---------- */
// một nan: các mặt cắt {r bán kính, a góc, w bề rộng, x mặt ngoài, d bề dày}
function nan(st, vat = .7) {
  const mep = [[-1, -1], [-1, -.16], [-vat, 0], [vat, 0], [1, -.16], [1, -1]], gs = [], n = st.length;
  const diem = (i, k) => { const s = st[i], [u, v] = mep[k], p = st[Math.min(n - 1, i + 1)], q = st[Math.max(0, i - 1)];
    let ty = p.r * Math.sin(p.a) - q.r * Math.sin(q.a), tz = p.r * Math.cos(p.a) - q.r * Math.cos(q.a); const l = Math.hypot(ty, tz) || 1; ty /= l; tz /= l;
    return [s.x + v * s.d, s.r * Math.sin(s.a) + tz * u * s.w / 2, s.r * Math.cos(s.a) - ty * u * s.w / 2]; };
  for (let k = 0; k < mep.length - 1; k++) { const P = [], I = [];
    for (let i = 0; i < n; i++) P.push(...diem(i, k), ...diem(i, k + 1));
    for (let i = 0; i < n - 1; i++) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); gs.push(g); }
  return mergeGeometries(gs);
}
const tienDeu = (n, f) => Array.from({length: n}, (_, i) => f(i / (n - 1)));
const tru = (r, d, x, n = 40, vat = .003) => { const g = new THREE.LatheGeometry([[0, x], [r - vat, x], [r, x - vat], [r, x - d]].map(([a, b]) => new THREE.Vector2(a, b)), n).toNonIndexed(); g.rotateZ(-Math.PI / 2); g.computeVertexNormals(); return g; };
const sach = g => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k); return g; };

let logoVl; // vẽ lúc cần để chắc chắn font đã tải xong
const taoLogo = () => logoVl ??= new THREE.MeshStandardMaterial({roughness: .4, metalness: .2, map: veCanvas(128, 128, (c, w) => { c.fillStyle = '#121417'; c.fillRect(0, 0, w, w); c.fillStyle = '#e0a13a'; c.font = '62px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AP', w / 2, w / 2 + 4); })});
const ocVl = new THREE.MeshStandardMaterial({color: 0x2a2d31, metalness: .9, roughness: .35});

// R bán kính vành, xo mặt ngoài (tính từ tâm bánh), sau bề sâu lòng vành, lom độ lõm
export function taoMam(kieu, {R, xo, sau, lom}, vl) {
  const gs = [], fx = r => xo - .012 - lom * Math.pow(1 - Math.min(1, r / (R - .02)), 1.5);
  const ph = [[R, xo - .004], [R - .003, xo], [R - .012, xo], [R - .017, xo - .006], [R - .021, xo - .03], [R - .03, xo - .055], [R - .036, xo - sau * .6], [R - .02, xo - sau]];
  const v = new THREE.LatheGeometry(ph.map(([a, b]) => new THREE.Vector2(a, b)), 72); v.rotateZ(-Math.PI / 2); gs.push(sach(v));
  const r0 = .045, r1 = R - .016, N = 14, them = (st, t) => gs.push(sach(nan(st, t)));
  const V = Math.PI * 2;
  if (kieu == 1) for (let i = 0; i < 5; i++) for (const s of [-1, 1]) them(tienDeu(N, t => { const r = r0 + (r1 - r0) * t; return {r, a: i * V / 5 + s * (.2 - .045 * t) * (1 - .25 * (1 - t)), w: .023 + .012 * t * t, x: fx(r), d: .034}; }));
  if (kieu == 2) for (let i = 0; i < 10; i++) them(tienDeu(N, t => { const r = r0 + (r1 - r0) * t; return {r, a: i * V / 10, w: .02 + .014 * Math.pow(t, 4), x: fx(r), d: .032}; }), .55);
  if (kieu == 3) for (let i = 0; i < 10; i++) { const m = R * .56; them(tienDeu(8, t => { const r = r0 + (m - r0) * t; return {r, a: i * V / 10, w: .021, x: fx(r), d: .032}; }));
    for (const s of [-1, 1]) them(tienDeu(10, t => { const r = m - .006 + (r1 - m + .006) * t; return {r, a: i * V / 10 + s * (V / 20) * Math.pow(t, .8), w: .017 + .004 * t, x: fx(r), d: .03}; })); }
  if (kieu == 4) for (let i = 0; i < 7; i++) them(tienDeu(N, t => { const r = r0 + (r1 - r0) * t; return {r, a: i * V / 7, w: .048 + .034 * Math.pow(t, 2.2), x: fx(r), d: .036}; }), .78);
  if (kieu == 5) for (let i = 0; i < 14; i++) them(tienDeu(N, t => { const r = r0 + .03 + (r1 - r0 - .03) * t; return {r, a: i * V / 14 + .42 * t * t, w: r * V / 14 * (.8 - .08 * t), x: fx(r) - .004, d: .012}; }), .9);
  gs.push(sach(tru(.068, .05, fx(.03) + .004)));
  const g = new THREE.Group(), geo = mergeGeometries(gs), chinh = new THREE.Mesh(geo, vl); chinh.name = 'chinh'; g.add(chinh);
  const nap = new THREE.Mesh(new THREE.CircleGeometry(.027, 32).rotateY(Math.PI / 2), taoLogo()); nap.position.x = fx(.03) + .006; g.add(nap);
  const oc = []; for (let i = 0; i < 5; i++) { const o = sach(new THREE.CylinderGeometry(.0085, .0085, .016, 6).rotateZ(Math.PI / 2)); o.translate(fx(.03) + .006, Math.sin(i * V / 5 + .3) * .049, Math.cos(i * V / 5 + .3) * .049); oc.push(o); }
  g.add(new THREE.Mesh(mergeGeometries(oc), ocVl)); return g;
}
export const vlMam = () => new THREE.MeshPhysicalMaterial({color: 0xc9cdd1, metalness: 1, roughness: .24, clearcoat: .6, clearcoatRoughness: .12, side: THREE.DoubleSide});

// hình nhỏ minh hoạ cho nút chọn mâm
export function hinhMam(k) {
  const p = (r, a) => `${(24 + r * Math.sin(a)).toFixed(1)} ${(24 - r * Math.cos(a)).toFixed(1)}`, V = Math.PI * 2; let d = '', w = 2.4;
  if (k == 0) for (let i = 0; i < 6; i++) d += `M${p(4, i * V / 6)}L${p(19, i * V / 6)}`;
  if (k == 1) for (let i = 0; i < 5; i++) for (const s of [-.16, .16]) d += `M${p(5, i * V / 5 + s)}L${p(19, i * V / 5 + s)}`;
  if (k == 2) { w = 1.8; for (let i = 0; i < 10; i++) d += `M${p(4, i * V / 10)}L${p(19, i * V / 10)}`; }
  if (k == 3) { w = 1.6; for (let i = 0; i < 10; i++) d += `M${p(4, i * V / 10)}L${p(11, i * V / 10)}L${p(19, (i + .5) * V / 10)}M${p(11, i * V / 10)}L${p(19, (i - .5) * V / 10)}`; }
  if (k == 4) { w = 4.6; for (let i = 0; i < 7; i++) d += `M${p(5, i * V / 7)}L${p(18.5, i * V / 7)}`; }
  if (k == 5) { w = 3.4; for (let i = 0; i < 12; i++) d += `M${p(7, i * V / 12)}Q${p(13, i * V / 12 + .1)} ${p(18.5, i * V / 12 + .42)}`; }
  return `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" stroke-width="3"/><path d="${d}" stroke-width="${w}"/><circle cx="24" cy="24" r="3.6" fill="currentColor" stroke="none"/></svg>`;
}

/* ---------- đầu pô: trục +Z hướng ra ngoài, miệng ở z = 0 ---------- */
const carbonTex = veCanvas(64, 64, (c, w) => { c.fillStyle = '#0f1113'; c.fillRect(0, 0, w, w); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const s = w / 4, g = c.createLinearGradient(i * s, j * s, i * s + ((i + j) % 2 ? s : 0), j * s + ((i + j) % 2 ? 0 : s)); g.addColorStop(0, '#2c3035'); g.addColorStop(.5, '#4a5057'); g.addColorStop(1, '#1b1e21'); c.fillStyle = g; c.fillRect(i * s + .5, j * s + .5, s - 1, s - 1); } });
carbonTex.wrapS = carbonTex.wrapT = THREE.RepeatWrapping; carbonTex.repeat.set(10, 5);
const VL = {
  1: new THREE.MeshPhysicalMaterial({vertexColors: true, metalness: 1, roughness: .26, iridescence: .5, side: 2}),
  2: new THREE.MeshPhysicalMaterial({map: carbonTex, metalness: .3, roughness: .45, clearcoat: 1, clearcoatRoughness: .06, side: 2}),
  3: new THREE.MeshStandardMaterial({color: 0xe6e9eb, metalness: 1, roughness: .1, side: 2}),
  4: new THREE.MeshStandardMaterial({color: 0x17191c, metalness: .5, roughness: .62, side: 2}),
  dong: new THREE.MeshStandardMaterial({color: 0xb5793f, metalness: 1, roughness: .25, side: 2}),
  long: new THREE.MeshStandardMaterial({color: 0x0a0b0c, metalness: .4, roughness: .8, side: 2}),
};
const nhiet = [[0, '#c4ad86'], [.35, '#b98a55'], [.55, '#7d4a88'], [.75, '#2c58bd'], [.92, '#4fa8d6'], [1, '#a9cfdc']].map(([t, c]) => [t, new THREE.Color(c)]);
export function taoDauPo(kieu, r, L = .16) {
  const g = new THREE.Group(), ro = r * 1.13, ri = r * .9, v2 = a => a.map(([x, y]) => new THREE.Vector2(x, y));
  const tien = (ph, vl) => { const h = new THREE.LatheGeometry(v2(ph), 48, 0, Math.PI * 2); h.rotateX(Math.PI / 2);
    if (kieu == 3) { const p = h.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setZ(i, z + p.getY(i) * .42 * Math.max(0, 1 + z / L)); } h.computeVertexNormals(); }
    if (vl == VL[1]) { const p = h.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const t = 1 + p.getZ(i) / L; let k = 1; while (k < nhiet.length - 1 && nhiet[k][0] < t) k++; const [a, A] = nhiet[k - 1], [b, B] = nhiet[k], m = A.clone().lerp(B, Math.min(1, Math.max(0, (t - a) / (b - a)))); c.push(m.r, m.g, m.b); } h.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); }
    const o = new THREE.Mesh(h, vl); g.add(o); return o; };
  const vo = tienDeu(10, t => [ro * (.94 + .06 * t), -L + (L - .008) * t]);
  tien([...vo, [ro + .001, -.004], [ro - .002, 0], [ri + .001, -.001], [ri, -.006]], VL[kieu]);
  tien([[ri, -.004], [ri * .97, -L * .9]], kieu == 2 ? VL[3] : VL.long);
  if (kieu == 4) tien([[ro + .0015, -.02], [ro + .0025, -.005], [ro - .001, .0015], [ri, -.001], [ri, -.006]], VL.dong);
  const day = new THREE.Mesh(new THREE.CircleGeometry(ri, 32), VL.long); day.position.z = -L * .8; g.add(day); return g;
}
