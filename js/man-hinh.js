// Màn hình vẽ trong khoang lái: mặt đồng hồ BMW M (M4, M8) và màn hình đôi của AMG G 63
import * as THREE from 'three';
import {veCanvas} from './dung-chung.js';
const VN = '"Be Vietnam Pro"';

// đồng hồ kim: tâm x,y, bán kính R, n vạch lớn cách nhau `buoc`, đỏ từ vạch `do_`
function cung(q, x, y, R, n, buoc, do_, ten, so, kim = '#e2362c') {
  const k = R / 158, dau = Math.PI * .8, quet = Math.PI * 1.4; q.textAlign = 'center'; q.lineWidth = 3 * k;
  for (let i = 0; i <= n * 2; i++) { const a = dau + quet * i / (n * 2), l = (i % 2 ? 10 : 22) * k, d = i / 2 >= do_; q.strokeStyle = d ? '#e2362c' : '#dfe4e8'; q.beginPath(); q.moveTo(x + Math.cos(a) * R, y + Math.sin(a) * R); q.lineTo(x + Math.cos(a) * (R - l), y + Math.sin(a) * (R - l)); q.stroke();
    if (!(i % 2)) { q.fillStyle = d ? '#ff5a4d' : '#eef1f3'; q.font = `${22 * k}px ${VN}`; q.fillText(i / 2 * buoc, x + Math.cos(a) * (R - 42 * k), y + Math.sin(a) * (R - 42 * k) + 8 * k); } }
  q.strokeStyle = kim; q.lineWidth = 6 * k; q.beginPath(); q.moveTo(x + Math.cos(dau) * 60 * k, y + Math.sin(dau) * 60 * k); q.lineTo(x + Math.cos(dau) * (R - 6 * k), y + Math.sin(dau) * (R - 6 * k)); q.stroke();
  q.fillStyle = '#fff'; q.font = `${64 * k}px Anton`; q.fillText(so, x, y + 22 * k); q.font = `${20 * k}px ${VN}`; q.fillStyle = '#9aa3ab'; q.fillText(ten, x, y + 56 * k);
}
const vlMan = t => new THREE.MeshBasicMaterial({map: t, toneMapped: false, side: 2});

// mặt đồng hồ BMW: thay vật liệu của lưới sẵn có, trải ảnh theo mặt phẳng x-y
export function dongHoBMW(m, ten, phu) {
  const t = veCanvas(1024, 400, (q, W, H) => { q.fillStyle = '#050607'; q.fillRect(0, 0, W, H);
    cung(q, 200, 205, 158, 8, 40, 99, 'km/h', '0'); cung(q, 824, 205, 158, 8, 1, 7, 'x1000 v/ph', 'P');
    ['#4aa3df', '#1c3f94', '#d4212a'].forEach((k, i) => { q.fillStyle = k; q.beginPath(); q.moveTo(424 + i * 16, 190); q.lineTo(438 + i * 16, 190); q.lineTo(456 + i * 16, 140); q.lineTo(442 + i * 16, 140); q.fill(); });
    q.fillStyle = '#fff'; q.font = '52px Anton'; q.fillText(ten, 536, 190); q.fillStyle = '#c9cfd4'; q.font = `26px ${VN}`; q.fillText(phu, 512, 236); q.fillText('24 °C', 512, 340); });
  const g = m.geometry = m.geometry.clone(), a = g.attributes.position, uv = new Float32Array(a.count * 2); g.computeBoundingBox(); const b = g.boundingBox;
  for (let i = 0; i < a.count; i++) { uv[i * 2] = (b.max.x - a.getX(i)) / (b.max.x - b.min.x); uv[i * 2 + 1] = (a.getY(i) - b.min.y) / (b.max.y - b.min.y); }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); m.material = vlMan(t);
}

// màn hình đôi của G 63: một tấm phẳng đặt sát trước mặt kính; n: {x0, x1, y0, y1} trong hệ của xe
export function manDoiAMG(goc, kinh, {x0, x1, y0, y1}) {
  const rc = new THREE.Raycaster(), z = y => { const o = goc.localToWorld(new THREE.Vector3(x0 + .06, y, 0)), d = goc.localToWorld(new THREE.Vector3(x0 + .06, y, 1)).sub(o).normalize(); rc.set(o, d); const h = rc.intersectObject(kinh)[0]; return h ? goc.worldToLocal(h.point.clone()).z : .63; };
  const ya = y0 + .015, yb = y1 - .015, za = z(ya), zb = z(yb), Z = y => za + (zb - za) * (y - ya) / (yb - ya) - .003, W = 2048, H = Math.round(W * (y1 - y0) / (x1 - x0));
  const t = veCanvas(W, H, (q, W, H) => { q.fillStyle = '#040506'; q.fillRect(0, 0, W, H); const g = W / 2, y = H * .54, R = H * .43;
    // bên trái: đồng hồ sau vô lăng
    cung(q, 200, y, R, 8, 40, 99, 'km/h', '0', '#e8b13a'); cung(q, g - 200, y, R, 8, 1, 7, 'x1000 v/ph', 'P', '#e8b13a');
    q.textAlign = 'center'; q.fillStyle = '#fff'; q.font = `italic 700 ${H * .2}px Arial`; q.fillText('AMG', g / 2, H * .45); q.fillStyle = '#c3c9ce'; q.font = `${H * .1}px ${VN}`; q.fillText('G 63', g / 2, H * .62); q.fillText('24 °C', g / 2, H * .84); q.fillStyle = '#c81e28'; q.fillRect(g / 2 - 70, H * .5, 140, 4);
    // bên phải: bản đồ và ba ô chức năng
    q.save(); q.beginPath(); q.roundRect(g + 26, 18, g * .5, H - 36, 14); q.clip(); q.fillStyle = '#11181d'; q.fillRect(g, 0, g, H); q.strokeStyle = '#2b3a44'; q.lineWidth = 7; for (let i = 0; i < 9; i++) { q.beginPath(); q.moveTo(g + i * 80 - 60, 0); q.lineTo(g + i * 80 + 50, H); q.stroke(); } for (let i = 0; i < 3; i++) { q.beginPath(); q.moveTo(g, H * (.2 + i * .34)); q.lineTo(W, H * (.08 + i * .34)); q.stroke(); }
    q.strokeStyle = '#38a7f0'; q.lineWidth = 11; q.lineJoin = 'round'; q.beginPath(); q.moveTo(g + 40, H * .86); q.lineTo(g + 205, H * .8); q.lineTo(g + 175, H * .5); q.lineTo(g + 400, H * .43); q.lineTo(g + 440, H * .1); q.stroke(); q.fillStyle = '#fff'; q.beginPath(); q.arc(g + 205, H * .8, 13, 0, 7); q.fill(); q.restore();
    [[T('Âm thanh'), '#c81e28'], [T('Điện thoại'), '#2f9e62'], ['Xe', '#5a6670']].forEach(([s, m], i) => { const x = g + g * .57, h = (H - 36 - 20) / 3, y = 18 + i * (h + 10); q.fillStyle = '#15191c'; q.beginPath(); q.roundRect(x, y, g * .4, h, 12); q.fill(); q.fillStyle = m; q.beginPath(); q.arc(x + 42, y + h / 2, h * .28, 0, 7); q.fill(); q.fillStyle = '#eef1f3'; q.textAlign = 'left'; q.font = `${h * .42}px ${VN}`; q.fillText(s, x + 80, y + h * .65); });
    q.fillStyle = '#000'; q.fillRect(g - 5, 0, 10, H); });
  const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute([x1, y0, Z(y0), x0, y0, Z(y0), x0, y1, Z(y1), x1, y1, Z(y1)], 3)); h.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); h.setIndex([0, 1, 2, 0, 2, 3]); h.computeVertexNormals();
  const m = new THREE.Mesh(h, vlMan(t)); t.anisotropy = 8; m.name = 'man-hinh'; return m;
}
