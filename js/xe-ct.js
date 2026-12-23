// Xe bản chi tiết: mở cửa, mở capo, đổi mâm, đổi pô, xem máy
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {CT} from './du-lieu-ct.js';
import {taoMam, taoDauPo, vlMam, MAU_MAM} from './do-xe.js';
import {mayS58} from './dong-co.js';
import {dongHoBMW, manDoiAMG} from './man-hinh.js';
import {giamDan, veCanvas, TINH} from './dung-chung.js';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const GOC = ['TT', 'TP', 'ST', 'SP'];
const hopBao = o => new THREE.Box3().setFromObject(o);

export async function napChiTiet(id, son, tien) {
  const c = CT[id], g = await loader.loadAsync(`assets/models/ct/${id}.glb`, tien), P = {}, goc = new THREE.Group();
  for (const n of [...g.scene.children]) { P[n.name] = n; n.userData.bo = n.name; goc.add(n); }
  goc.traverse(o => { if (o.isMesh && o.material.name.startsWith('PAINT_')) o.material = son; });
  goc.updateMatrixWorld(true);

  /* bản lề */
  const ban = {}; // tên -> {pv, q, mo, v}
  const lap = (ten, p, q) => { if (!P[ten]) return; const pv = new THREE.Group(); pv.position.set(...p); goc.add(pv); P[ten].position.sub(pv.position); pv.add(P[ten]); ban[ten] = {pv, q, mo: 0, v: 0}; };
  for (const [t, {p, q}] of Object.entries(c.cua)) { lap(t, p, q); lap(t.slice(0, -1) + 'P', [-p[0], p[1], p[2]], [q[0], -q[1], -q[2]]); }
  lap('capo', c.capo.p, c.capo.q);

  /* mâm */
  const vm = vlMam(), banh = {}, mamGoc = [];
  for (const k of GOC) { const l = hopBao(P['lop' + k]), m = hopBao(P['mam' + k]), ph = hopBao(P['phanh' + k]), s = k[1] == 'T' ? 1 : -1;
    const tam = l.getCenter(new THREE.Vector3()), nua = (l.max.x - l.min.x) / 2, xo = nua - .012, ngoaiPhanh = s > 0 ? ph.max.x - tam.x : tam.x - ph.min.x;
    banh[k] = {tam, s, R: (m.max.y - m.min.y) / 2, xo, sau: nua * 2 - .03, lom: Math.min(.055, Math.max(.004, xo - .058 - ngoaiPhanh)), moi: null};
    P['mam' + k].traverse(o => { if (o.isMesh) mamGoc.push([o, o.material]); }); }

  /* pô */
  const poNhom = new THREE.Group(); poNhom.userData.bo = 'po'; goc.add(poNhom);
  const poBam = new THREE.Group(); poBam.userData.bo = 'po'; goc.add(poBam); // vùng bấm rộng hơn đầu pô một chút
  const anVl = new THREE.MeshBasicMaterial({colorWrite: false, depthWrite: false});
  for (const [x, y, z, r, h = 180] of c.po) { const b = new THREE.Mesh(new THREE.SphereGeometry(r * 1.5, 12, 8), anVl); b.position.set(x, y, z); poBam.add(b); }

  /* máy */
  if (c.may) { const m = mayS58(); m.name = 'may-dung'; m.userData.bo = 'may'; if (P.may) P.may.add(m); else { goc.add(m); P.may = m; } }
  P.may.visible = !!c.mayLuon;
  goc.updateMatrixWorld(true);
  let diem;
  { const rc = new THREE.Raycaster(), ds = [P.may, P.than, P.phanhTT].filter(Boolean); diem = c.diem.map(([x, z, ten, ta]) => { rc.set(new THREE.Vector3(x, 1.24, z), new THREE.Vector3(0, -1, 0)); const h = rc.intersectObjects(ds, true)[0]; return {ten, ta, p: new THREE.Vector3(x, h && h.point.y > .35 ? h.point.y : .7, z)}; }); }

  /* vỏ đuôi AMG ONE: mờ đi khi xem máy */
  const vo = []; if (P.voSau) P.voSau.traverse(o => { if (o.isMesh) { const m = o.material.clone(); m.transparent = false; vo.push([o, o.material, m]); } });
  let voMo = 0, kinhMo = 0;
  const kinh = new Map(); for (const k of ['than', 'cuaT', 'cuaP', 'cuaST', 'cuaSP']) P[k]?.traverse(o => { const m = o.material; if (o.isMesh && m.transparent && m.opacity > .3 && /window|glass|tint/i.test(m.name)) kinh.set(m, m.opacity); });

  /* khoang lái: vật liệu riêng theo bảng c.noi.vl, và nóc xe che bớt phản chiếu của phòng chụp, nhất là từ trên xuống */
  if (c.noi) { const kho = new Map(), che = m => { if (kho.has(m)) return kho.get(m); const v = m.clone(); kho.set(m, v);
      for (const [ten, mau, kl, nham, phu] of c.noi.vl || []) if (ten.test(m.name)) { if (mau != null) v.color.set(mau); if (kl != null) v.metalness = kl; if (nham != null) v.roughness = nham; if (phu != null) v.clearcoat = phu; break; }
      v.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <aomap_fragment>', `#include <aomap_fragment>
        vec3 nTg = inverseTransformDirection(normal, viewMatrix), pTg = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix);
        float cheP = mix(.55, .07, smoothstep(-.1, .55, pTg.y)) * mix(.62, 1., metalnessFactor);
        reflectedLight.indirectDiffuse *= mix(.66, .42, smoothstep(0., .9, nTg.y));
        reflectedLight.indirectSpecular *= cheP;
        reflectedLight.directSpecular *= .3; reflectedLight.directDiffuse *= .8;
        #ifdef USE_CLEARCOAT
          clearcoatSpecularIndirect *= cheP;
        #endif`); };
      v.customProgramCacheKey = () => 'che-noc'; return v; };
    for (const [k, nhom] of Object.entries(P)) if (nhom && /^(nt|than|cua)/.test(k)) nhom.traverse(m => { if (m.isMesh && (k == 'nt' ? !/screen/.test(m.material.name) : (k == 'than' ? c.noi.than : c.noi.cua).test(m.material.name))) m.material = che(m.material); }); }

  /* màn hình */
  if (c.dongHo) P.nt.traverse(m => { if (m.isMesh && /gauges_screen$/.test(m.material.name)) dongHoBMW(m, ...c.dongHo); });
  P.nt?.traverse(m => { if (m.isMesh && /^(m8f92|nt)_screen$/.test(m.material.name)) m.material = new THREE.MeshBasicMaterial({map: m.material.map, toneMapped: false}); });
  if (c.manDoi) { let kinh; P.nt.traverse(m => { if (!m.isMesh) return; if (m.material.name == 'interiordfs') kinh = m; if (/PAINT_2_7$/.test(m.material.name)) m.visible = false; }); if (kinh) P.nt.add(manDoiAMG(goc, kinh, c.manDoi)); }

  const o = {
    id, c, goc, P, diem, banh, mam: 0, mauMam: 0, po: 0,
    dangMo: t => !!ban[t]?.mo, coCua: Object.keys(ban).filter(t => t != 'capo'),
    mo(t, v = !ban[t]?.mo) { if (ban[t]) ban[t].mo = +v; }, moHet(v) { for (const t of this.coCua) ban[t].mo = +v; },
    datMam(k = this.mam, f = this.mauMam) { this.mam = k; this.mauMam = f; const q = MAU_MAM[f]; vm.color.set(q.hex || '#bcc0c4'); vm.metalness = q.m ?? 1; vm.roughness = q.r ?? .28;
      for (const g of GOC) { const b = banh[g]; P['mam' + g].visible = !k; if (b.moi) { goc.remove(b.moi); b.moi.children.forEach(m => m.geometry.dispose()); b.moi = null; } if (k) { b.moi = taoMam(k, b, vm); b.moi.position.copy(b.tam); if (b.s < 0) b.moi.rotation.y = Math.PI; b.moi.userData.bo = 'mam' + g; goc.add(b.moi); } }
      for (const [m, v] of mamGoc) m.material = q.hex ? vm : v; },
    datPo(k) { this.po = k; for (const m of [...poNhom.children]) { poNhom.remove(m); m.traverse(q => q.geometry?.dispose()); }
      if (k) for (const [x, y, z, r, h = 180] of c.po) { const d = taoDauPo(k, r, Math.min(.16, r * 3.4)), a = h * Math.PI / 180; d.rotation.y = a; d.position.set(x + Math.sin(a) * .018, y, z + Math.cos(a) * .018); poNhom.add(d); } },
    // trả về tên bộ phận dưới tia bấm
    bam(rc) { for (const h of rc.intersectObject(goc, true)) { let t = null, hien = true; for (let n = h.object; n && n != goc; n = n.parent) { if (!n.visible) hien = false; t ??= n.userData.bo; } if (hien && !(t == 'voSau' && voMo > .5)) return t; } return null; },
    capNhat(dt, xemMay, trongXe) {
      kinhMo = giamDan(kinhMo, +!!trongXe, 3, dt); for (const [m, v] of kinh) m.opacity = v + (Math.min(v, .22) - v) * kinhMo; // kính dán phim: nhìn từ trong ra thì sáng hơn
      for (const [t, b] of Object.entries(ban)) { b.v = TINH ? b.mo : giamDan(b.v, b.mo, 4.2, dt); if (Math.abs(b.v - b.mo) < 1e-4) b.v = b.mo; const e = b.v; b.pv.rotation.set(b.q[0] * e, b.q[1] * e, b.q[2] * e); }
      P.may.visible = !!c.mayLuon || ban.capo.v > .002;
      if (vo.length) { const d = xemMay ? 1 : 0; voMo = TINH ? d : giamDan(voMo, d, 4, dt); if (Math.abs(voMo - d) < .003) voMo = d; P.voSau.visible = voMo < .999; for (const [m, a, b] of vo) { if (!voMo) m.material = a; else { m.material = b; if (a.color) b.color.copy(a.color); b.transparent = true; b.depthWrite = false; b.opacity = 1 - voMo; } } }
    },
  };
  return o;
}
