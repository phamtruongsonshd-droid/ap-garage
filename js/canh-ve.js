// Cảnh 3: phòng cấu hình. Màn rèm, con số lớn, xe xoay 360 độ, và các góc xem: máy, mâm, pô, nội thất
import * as THREE from 'three';
import {taoSan, bong, khung, giamDan, veCanvas, kep, TINH} from './dung-chung.js';

export const ANH_SANG = {
  studio: {rem: '#dfe2e4', san: '#8b9196', so: '#ffffff', ei: 1},
  hoangHon: {rem: '#d9b48f', san: '#7d6a60', so: '#fff6ea', ei: .95},
  dem: {rem: '#343a42', san: '#1c2025', so: '#c9d3de', ei: .95},
};
const v3 = a => new THREE.Vector3(...a);
export function canhVe(envs, ds) {
  const s = new THREE.Scene(); s.environment = envs.studio; s.background = new THREE.Color(ANH_SANG.studio.rem);
  const cam = new THREE.PerspectiveCamera(26, 1, .1, 200);
  const rg = new THREE.PlaneGeometry(60, 16, 900, 1), p = rg.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), a = Math.sin(x * 4.3 + Math.sin(x * .9) * 1.6) * .5 + .5, b = Math.sin(x * 9.7 + 1.3) * .5 + .5;
    const v = .84 + a * .13 + b * .04; col.push(v, v, v); p.setZ(i, a * .3); }
  rg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const rem = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({vertexColors: true, toneMapped: false})); rem.position.set(0, 8, -5.5); s.add(rem);
  const so = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({transparent: true, toneMapped: false, depthWrite: false})); so.position.set(0, 2.6, -3.6); s.add(so);
  const bs = new THREE.Mesh(so.geometry, new THREE.MeshBasicMaterial({transparent: true, toneMapped: false, depthWrite: false, opacity: .3, color: 0x30363c})); bs.position.set(.1, 2.52, -4.2); s.add(bs);
  const tex = {};
  for (const x of ds) { const ve = (mo) => veCanvas(1400, 760, (c, w, h) => { c.font = '640px Anton'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; if (mo) c.filter = 'blur(22px)'; c.fillStyle = '#fff'; const m = c.measureText(x.so); const k = Math.min(1, 1300 / m.width); c.setTransform(k, 0, 0, 1, w / 2, 0); c.fillText(x.so, 0, 690); }); tex[x.id] = [ve(0), ve(1)]; }
  const san = taoSan(70, 40, {mau: ANH_SANG.studio.san, mauXa: ANH_SANG.studio.san, guong: .46, mo: .8, gan: 60, xa: 90}); san.position.z = 13.6; s.add(san);
  const ban = new THREE.Group(); s.add(ban);
  const den = new THREE.PointLight(0xffffff, 0, 6, 1.4); ban.add(den); // đèn soi khoang máy và nội thất
  const hat = new THREE.HemisphereLight(0xffffff, 0x8b9096, 0); s.add(hat); // sáng đều trong khoang lái, không tạo đốm loá
  const xe = {}, ct = {}; let hien = null, vao = 1, ht = 'studio';
  const d = {rem: new THREE.Color(ANH_SANG.studio.rem), san: new THREE.Color(ANH_SANG.studio.san), so: new THREE.Color('#fff')};
  // máy ảnh: chỗ đứng, điểm nhìn, góc mở, độ lệch nhường bảng
  const M = {p: v3([0, 1.75, 15]), t: v3([0, 1.55, 0]), f: 24, ox: 0, oy: 0}, nh = {x: 0, y: 0, dx: 0, dy: 0}, rc = new THREE.Raycaster(), tv = new THREE.Vector3(), tv2 = new THREE.Vector3(), truc = new THREE.Vector3();
  let cd = 'ngoai', phu = 'lai', soi = null, tCd = 0, W = 1, H = 1, vuaDoi = false;
  const ganNhat = (g, q) => q + Math.round((g - q) / (Math.PI * 2)) * Math.PI * 2;

  const goc = {
    may: c => c.maySau ? Math.PI + .1 : -.12, mam: () => -Math.PI / 2 + .42, po: c => c.poBen ? -Math.PI / 2 + .38 : Math.PI - .42, nt: () => -1.12,
  };
  // vị trí máy ảnh trong hệ toạ độ của xe
  const tuThe = {
    may: c => ({...c.c.anhMay, f: 29, ng: 34}),
    mam: c => { const b = c.banh.TT.tam; return {p: [b.x + 3.7, .85, b.z + 1.35], t: [b.x, .43, b.z - .12], f: 25, ng: 27}; },
    po: c => c.c.anhPo ? {...c.c.anhPo, f: 24, ng: 27} : c.c.poBen ? {p: [4.3, .8, -1.9], t: [.9, .45, -.5], f: 24, ng: 26} : {p: [1.35, .95, -5.6], t: [.1, .47, -2], f: 24, ng: 27},
    nt: c => phu == 'cua' ? c.c.anhCua ? {...c.c.anhCua, f: 34, ng: 40} : {p: [3.1, c.c.lai[1] + .5, 1.15], t: [.1, c.c.lai[1] - .38, -.1], f: 30, ng: 36} : {p: c.c[phu], t: phu == 'phu' ? [-c.c.nhin[0] * .3, ...c.c.nhin.slice(1)] : phu == 'sau' ? [0, c.c.nhin[1], 1] : c.c.nhin, f: 62, ng: 74, trong: 1},
  };

  const st = {
    s, cam, ct, goc: .72, dichGoc: .72, vt: 0, keo: false, get cheDo() { return cd; }, get phu() { return phu; },
    datXe(id, x) { const g = new THREE.Group(); g.add(x.clone(), bong()); g.visible = false; ban.add(g); xe[id] = g; if (hien == id) g.visible = true; },
    // thay xe thường bằng xe chi tiết
    datCT(id, c) { ct[id] = c; const g = xe[id]; g.remove(g.children[0]); g.add(c.goc); },
    get c() { return ct[hien]; },
    chonXe(id) { if (hien == id) return; this.xem('ngoai'); hien = id; for (const k in xe) xe[k].visible = k == id; so.material.map = tex[id][0]; bs.material.map = tex[id][1]; so.material.needsUpdate = bs.material.needsUpdate = true; vao = 0; this.dichGoc = .72; this.goc = 1.5; this.vt = 0; },
    anhSang(k) { ht = k; s.environment = envs[k]; s.environmentIntensity = ANH_SANG[k].ei; d.rem.set(ANH_SANG[k].rem); d.san.set(ANH_SANG[k].san); d.so.set(ANH_SANG[k].so); },
    xem(k, p) {
      const c = this.c; if (k != 'ngoai' && !c) return; if (k == 'nt') phu = p || 'lai';
      if (k == cd && !p) return; const cu = cd; cd = k; tCd = 0; soi = null; nh.dx = nh.dy = nh.x = nh.y = 0; this.vt = 0;
      if (c) { if (k == 'may') c.mo('capo', true); else if (cu == 'may') c.mo('capo', false);
        if (k == 'nt') c.mo('cuaT', true); else if (cu == 'nt') c.moHet(false); }
      this.dichGoc = k == 'ngoai' ? ganNhat(this.goc, .72) : ganNhat(this.goc, goc[k](c.c));
    },
    soiMay(i) { soi = i; },
    xoay(dx, dy) { if (cd == 'ngoai') { this.dichGoc += dx; return; } const t = cd == 'nt' && phu != 'cua'; nh.dx = kep(nh.dx + dx * (t ? .55 : -.6), t ? -2.6 : -.75, t ? 2.6 : .75); nh.dy = kep(nh.dy + dy * .4, t ? -.6 : -.3, t ? .55 : .3); },
    bam(x, y) { if (!this.c) return null; rc.setFromCamera({x, y}, cam); return this.c.bam(rc); },
    // toạ độ màn hình của một điểm trên xe; mat: hướng mặt để biết đang bị khuất
    chieu(q, mat) { tv.copy(q); ban.localToWorld(tv); let ro = true; if (mat) { truc.copy(mat).applyQuaternion(ban.quaternion); ro = tv2.copy(cam.position).sub(tv).normalize().dot(truc) > .12; } tv.project(cam); return {x: (tv.x + 1) / 2 * W, y: (1 - tv.y) / 2 * H, ro: ro && tv.z < 1}; },
    tia: () => new THREE.Raycaster(),
    get yen() { return tCd > .9; },
    capNhat(t, dt, w, h, lech, tren = 0) {
      W = w; H = h; const doc = w < h; vao = Math.min(1, vao + dt * 1.6); tCd += dt;
      if (!this.keo && cd == 'ngoai') { this.dichGoc += this.vt * dt; this.vt *= Math.exp(-3 * dt); }
      this.goc = giamDan(this.goc, this.dichGoc, cd == 'ngoai' ? 9 : 4.5, dt); ban.rotation.y = this.goc;
      const e = 1 - Math.pow(1 - vao, 3); ban.position.x = (1 - e) * -2.2; ban.updateMatrixWorld();
      so.scale.set(10.4, 5.65, 1); bs.scale.copy(so.scale); so.material.opacity = e; bs.material.opacity = e * .3; so.position.y = 2.5 - (1 - e) * .8; bs.position.y = so.position.y - .08;
      const k = 1 - Math.exp(-5 * dt); rem.material.color.lerp(d.rem, k); s.background.copy(rem.material.color); so.material.color.lerp(d.so, k); const u = san.material.uniforms; u.mau.value.lerp(d.san, k); u.mauXa.value.copy(u.mau.value);
      const c = this.c; for (const q in ct) if (q == hien) ct[q].capNhat(dt, cd == 'may', cd == 'nt' && phu != 'cua');
      // khi đã ngồi vào trong thì khép cửa lại
      if (cd == 'nt' && phu != 'cua' && tCd > 1.5 && c?.dangMo('cuaT')) c.moHet(false);
      let q = {p: v3([0, 1.75, 15]), t: v3([0, doc ? .9 : 1.55, 0]), f: 24, ng: doc ? 25 : 34}, trong = false;
      if (cd != 'ngoai' && c) {
        const z = tuThe[cd](c); trong = !!z.trong; q = {p: v3(z.p), t: v3(z.t), f: z.f, ng: z.ng};
        if (cd == 'may' && soi != null) { const m = c.diem[soi].p; q.t.lerp(m, .85); q.p.lerp(q.t, .4); }
        nh.x = giamDan(nh.x, nh.dx, 8, dt); nh.y = giamDan(nh.y, nh.dy, 8, dt);
        const A = trong ? q.t : q.p, B = trong ? q.p : q.t, r = tv.copy(A).sub(B); // nhìn quanh khi ngồi trong, đi vòng khi ở ngoài
        r.applyAxisAngle(truc.set(0, 1, 0), nh.x); truc.set(r.z, 0, -r.x).normalize(); r.applyAxisAngle(truc, trong ? -nh.y : -nh.y); A.copy(B).add(r); if (!trong) q.p.y = Math.max(.25, q.p.y);
        ban.localToWorld(q.p); ban.localToWorld(q.t);
      }
      khung(cam, w, h, q.f, q.ng); const f = cam.fov, ox = doc ? 0 : lech / 2, oy = doc ? h * (cd == 'ngoai' ? .2 : tren / h / 2) : 0;
      // ngồi trong xe thì bám sát hơn để không trôi ra ngoài lúc xe còn xoay
      const nhanh = TINH || cd == 'ngoai' && tCd > 2.2 ? 1 : 1 - Math.exp(-(trong ? 2.6 + tCd * 2.4 : 3.6 + Math.max(0, tCd - 1) * 4) * dt);
      M.p.lerp(q.p, nhanh); M.t.lerp(q.t, nhanh); M.f += (f - M.f) * nhanh; M.ox += (ox - M.ox) * nhanh; M.oy += (oy - M.oy) * nhanh;
      cam.near = trong ? .03 : .1; cam.position.copy(M.p); cam.lookAt(M.t); cam.fov = M.f; cam.setViewOffset(w, h, M.ox, M.oy, w, h);
      const dich = cd == 'may' ? 7 : 0; hat.intensity = giamDan(hat.intensity, cd == 'nt' ? (this.c?.c.noi ? this.c.c.noi.sang * (phu == 'cua' ? .72 : 1) : 1.5) : 0, 4, dt); den.intensity = giamDan(den.intensity, dich, 4, dt);
      if (c) den.position.set(.3, c.c.anhMay.t[1] + 1.15, c.c.anhMay.t[2] + (c.c.maySau ? -.7 : .7));
    },
  };
  return st;
}
