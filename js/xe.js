// Nạp mô hình xe, chỉnh vật liệu, đổi màu sơn, tạo bản phản chiếu dưới sàn
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

export async function napXe(cfg, onProgress) {
  const g = await loader.loadAsync(`assets/models/${cfg.id}.glb`, onProgress);
  const goc = g.scene;
  const vl = new Set();
  goc.traverse(o => { if (o.isMesh) (vl.add(o.material), o.frustumCulled = true); });
  const son = [];
  for (const m of vl) {
    const ten = m.name.toLowerCase();
    if (m.name.startsWith('PAINT_')) { son.push(m); continue; }
    cfg.chinh?.(m, ten);
    m.envMapIntensity = 1;
  }
  // sơn xe: lớp nền ánh kim + lớp phủ bóng
  const ps = new THREE.MeshPhysicalMaterial({
    name: 'son', color: cfg.mau[0].hex, metalness: .55, roughness: .36,
    clearcoat: 1, clearcoatRoughness: .04, side: THREE.DoubleSide });
  goc.traverse(o => { if (o.isMesh && son.includes(o.material)) o.material = ps; });
  const xe = new THREE.Group();
  xe.add(goc);
  xe.userData = {son: ps, cfg};
  return xe;
}

export const doiMau = (xe, c) => {
  const m = xe.userData.son;
  m.metalness = c.nham ? .35 : .55; m.roughness = c.nham ? .55 : .36; m.clearcoat = c.nham ? .15 : 1;
  xe.userData.dich = new THREE.Color(c.hex);
};
