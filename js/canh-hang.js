// Cảnh 2: năm xe xếp hàng, lần lượt chạy vào từ bên trái
import * as THREE from 'three';
import {taoSan, bong, khung, napAnh, giamDan, TINH} from './dung-chung.js';

export async function canhHang(env, soXe) {
  const s = new THREE.Scene(); s.environment = env; s.background = new THREE.Color('#e3e5e7');
  const cam = new THREE.PerspectiveCamera(24, 1, .1, 200);
  // phông là ảnh gara thật (cùng ảnh với trang chủ), đường chân trời đặt ngang tầm máy quay
  const mau = new THREE.Color(), TL = .0285, CAT = 677;
  const phong = new THREE.Mesh(new THREE.PlaneGeometry(1600 * TL, CAT * TL), new THREE.MeshBasicMaterial({toneMapped: false}));
  phong.position.set((800 - 786) * TL, CAT * TL / 2, -7); s.add(phong);
  const anh = await napAnh('assets/gara/phong.webp'); phong.material.map = anh;
  const san = taoSan(120, 60, {mau: '#d3d5d8', mauXa: '#e2e3e6', guong: .34, mo: 1.6, gan: 34, xa: 44}); san.position.z = 23; s.add(san);
  const KC = 5.05, oX = i => (i - (soXe - 1) / 2) * KC;
  const vien = Array.from({length: soXe}, (_, i) => { const v = new THREE.Mesh(new THREE.RingGeometry(2.42, 2.47, 90), new THREE.MeshBasicMaterial({color: 0xf4f5f6, toneMapped: false, transparent: true, opacity: .8})); v.rotation.x = -Math.PI / 2; v.position.set(oX(i), .015, 0); s.add(v); return v; });
  const xe = [];
  const v3 = new THREE.Vector3(); let camX = 0, nx = 0, ny = 0;
  return {
    s, cam, oX, chon: 2, tro: -1,
    datXe(i, x) { const g = new THREE.Group(); g.add(x.clone(), bong()); g.position.x = -34; g.rotation.y = 1.02; g.visible = false; s.add(g); xe[i] = {g, t: 0}; },
    capNhat(t, dt, thay, w, h, chuot = {x: 0, y: 0}, lech = 0) {
      const doc = w < h * 1.05;
      camX = giamDan(camX, doc ? oX(this.chon) : 0, 5, dt);
      nx = TINH ? 0 : chuot.x * 1.5 + lech * 2.4; ny = TINH ? 0 : -chuot.y * .25;
      cam.position.set(camX + nx, 1.75 + ny, 36); cam.lookAt(camX, doc ? 1.9 : 2.1, 0); khung(cam, w, h, doc ? 20 : 16, doc ? 11.5 : 42);
      for (let i = 0; i < soXe; i++) { const x = xe[i]; if (!x) continue;
        if (thay) x.t += dt;
        const k = TINH ? 1 : Math.max(0, Math.min(1, (x.t - (soXe - 1 - i) * .16) / 1.7)), e = 1 - Math.pow(1 - k, 4);
        x.g.visible = k > 0; x.g.position.x = THREE.MathUtils.lerp(oX(i) - 32, oX(i), e);
        const dich = 1.02 - (1 - e) * -.5 + (this.tro == i ? -.32 : 0); x.g.rotation.y = giamDan(x.g.rotation.y, dich, 6, dt);
        x.g.position.z = giamDan(x.g.position.z, this.tro == i ? .9 : 0, 6, dt);
        const v = vien[i].material; v.color.lerp(mau.set(this.tro == i ? '#e0a13a' : '#f4f5f6'), 1 - Math.exp(-8 * dt)); x.xong = k > .8;
      }
    },
    choNhan(i, w, h) { v3.set(oX(i), 0, 2.2).project(cam); const x = (v3.x + 1) / 2 * w, y = (1 - v3.y) / 2 * h;
      v3.set(oX(i) + KC / 2, 0, 2.2).project(cam); const x2 = (v3.x + 1) / 2 * w; v3.set(oX(i), 2.1, 0).project(cam);
      return {x, y, rong: (x2 - x) * 2, tren: (1 - v3.y) / 2 * h, xong: !!xe[i]?.xong}; },
  };
}
