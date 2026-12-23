// Ánh sáng studio: các hộp sáng mềm để thân xe có vệt phản chiếu dài như ảnh chụp
import * as THREE from 'three';
export function moiTruong(renderer, kieu = 'studio') {
  const K = {
    studio: {nen: 0x9a9da1, san: 0x55585c, den: 0xffffff, m: 7},
    hoangHon: {nen: 0x8a6a58, san: 0x3b2c28, den: 0xffc48a, m: 6},
    dem: {nen: 0x14181f, san: 0x07090c, den: 0xbfd4ff, m: 6},
  }[kieu];
  const s = new THREE.Scene();
  const hop = new THREE.Mesh(new THREE.BoxGeometry(24, 10, 24),
    [K.nen, K.nen, K.nen, K.san, K.nen, K.nen].map(c => new THREE.MeshBasicMaterial({color: c, side: THREE.BackSide})));
  hop.position.y = 4; s.add(hop);
  const den = (w, h, p, r, k = 1) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({color: new THREE.Color(K.den).multiplyScalar(K.m * k), side: THREE.DoubleSide}));
    m.position.set(...p); m.rotation.set(...r); s.add(m);
  };
  for (const x of [-5, 0, 5]) den(1.5, 16, [x, 8.6, 0], [Math.PI / 2, 0, 0], x ? .8 : 1.1);
  den(14, 2.2, [0, 4.5, 11.5], [0, 0, 0], .7);
  den(14, 1.2, [0, 5, -11.5], [0, 0, 0], .6);
  den(10, 1.4, [11.5, 3.6, 0], [0, Math.PI / 2, 0], .7);
  den(10, 1.4, [-11.5, 3.6, 0], [0, Math.PI / 2, 0], .7);
  const p = new THREE.PMREMGenerator(renderer);
  const t = p.fromScene(s, .025).texture; p.dispose();
  return t;
}
