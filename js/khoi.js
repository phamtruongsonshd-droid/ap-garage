// Hộp bo cạnh nhẹ, ít tam giác
import * as THREE from 'three';
export function RoundedBox(w, h, d, r) {
  const a = w / 2 - r, b = h / 2 - r, s = new THREE.Shape(); r = Math.max(.0005, r);
  s.moveTo(-a, -b - r); s.lineTo(a, -b - r); s.absarc(a, -b, r, -Math.PI / 2, 0); s.lineTo(a + r, b); s.absarc(a, b, r, 0, Math.PI / 2); s.lineTo(-a, b + r); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.lineTo(-a - r, -b); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5);
  const v = Math.min(r * .5, d * .2), g = new THREE.ExtrudeGeometry(s, {depth: d - v * 2, bevelEnabled: true, bevelSize: v, bevelThickness: v, bevelOffset: -v, bevelSegments: 2, curveSegments: 4});
  g.translate(0, 0, -d / 2 + v); return g;
}
