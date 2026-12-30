// Sơn xe: lớp nền ánh kim + lớp phủ bóng, và đổi màu sơn
import * as THREE from 'three';

export const taoSon = () => new THREE.MeshPhysicalMaterial({name: 'son', metalness: .55, roughness: .36, clearcoat: 1, clearcoatRoughness: .04, side: THREE.DoubleSide});
// ngay: đặt màu luôn, không chuyển dần
export const doiMau = (m, c, ngay) => {
  m.metalness = c.nham ? .35 : .55; m.roughness = c.nham ? .55 : .36; m.clearcoat = c.nham ? .15 : 1;
  m.userData.dich = new THREE.Color(c.hex); if (ngay) m.color.copy(m.userData.dich);
};
