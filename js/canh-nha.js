// Cảnh 1: gara thật. Ảnh chụp được chiếu lên đúng sàn, trần, cột nên khi cuộn, máy quay đi xuyên vào trong ảnh
import * as THREE from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {bong, chieuAnh, napAnh, doan, giamDan, kep, NHO, TINH} from './dung-chung.js';

// Số đo trên ảnh (rộng 1600, cao 1067): điểm tụ, tiêu cự, tỉ lệ mét
const TU = [786, 620], F = 870, CO = [1600, 1067];
const SAN = -1.235, TRAN = 2.443, XA = 20.7;
const COT = {t1: [[0, 234.17, 211.67, 773.75], 5.7], p1: [[1334.17, 232.5, 1600, 768.75], 5.7], t2: [[389.17, 435.42, 496.67, 702.92], 11.8], p2: [[1061.25, 430.42, 1168.75, 701.67], 11.8]};
const BAI = [[-3.7, 15.6, .62], [0, 12.6, 0], [3.7, 15.6, -.62]];   // chỗ đỗ: x, sâu, hướng xe

export async function canhNha(env) {
  const s = new THREE.Scene(); s.environment = env; s.environmentIntensity = 1; s.background = new THREE.Color('#e6e8ea');
  const cam = new THREE.PerspectiveCamera(46, 1, .05, 120);
  const ten = Object.keys(COT), [nen, ...cot] = await Promise.all([napAnh(`assets/gara/nen${NHO ? '-nho' : ''}.webp`), ...ten.map(t => napAnh(`assets/gara/cot-${t}.webp`))]);
  const vl = chieuAnh(nen, TU, F, CO);
  const tam = (w, h, x, y, z, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), vl); m.position.set(x, y, z); m.rotation.x = rx; s.add(m); return m; };
  tam(70, 34, 0, 8, -XA);
  tam(70, XA + 1, 0, TRAN, -XA / 2 + .5, Math.PI / 2);

  // sàn: ảnh thật cộng bóng phản chiếu của xe
  const k = NHO ? 512 : 1024;
  const san = new Reflector(new THREE.PlaneGeometry(70, XA + 1), {textureWidth: k * 1.6 | 0, textureHeight: k, clipBias: .001, multisample: NHO ? 0 : 4, shader: {
    name: 'SanAnh', uniforms: {color: {value: null}, tDiffuse: {value: null}, textureMatrix: {value: null}, anh: {value: null}, tu: {value: null}, f: {value: F}, co: {value: null}},
    vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vP; void main(){ vUv = textureMatrix*vec4(position,1.); vP = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform sampler2D tDiffuse, anh; uniform vec2 tu, co; uniform float f; varying vec4 vUv; varying vec3 vP;
      void main(){ float z = max(-vP.z, .05); vec2 a = vec2(tu.x + f*vP.x/z, tu.y - f*vP.y/z)/co; vec3 c = texture2D(anh, vec2(a.x, 1.-a.y)).rgb;
        vec2 u = vUv.xy/vUv.w; vec3 r = vec3(0.); float t = 0.;
        for (int i=-3;i<=3;i++) for (int j=-1;j<=1;j++){ float w = exp(-float(i*i)*.15-float(j*j)*.6); r += min(texture2D(tDiffuse, u+vec2(float(j)*.0016, float(i)*.0032)).rgb, vec3(1.))*w; t += w; }
        vec3 v = normalize(cameraPosition - vP); float m = .14 + .3*pow(1.-max(v.y,0.), 4.);
        gl_FragColor = vec4(mix(c, r/t, m), 1.);
        #include <colorspace_fragment>
      }`}});
  san.material.uniforms.anh.value = nen; san.material.uniforms.tu.value = new THREE.Vector2(...TU); san.material.uniforms.co.value = new THREE.Vector2(...CO);
  san.rotation.x = -Math.PI / 2; san.position.set(0, SAN, -XA / 2 + .5); s.add(san);

  // cột rời, đặt đúng độ sâu của từng hàng
  ten.forEach((t, i) => { const [[x0, y0, x1, y1], z] = COT[t], g = z / F;
    const m = new THREE.Mesh(new THREE.PlaneGeometry((x1 - x0) * g, (y1 - y0) * g), new THREE.MeshBasicMaterial({map: cot[i], transparent: true, toneMapped: false, depthWrite: false}));
    m.position.set(((x0 + x1) / 2 - TU[0]) * g, (TU[1] - (y0 + y1) / 2) * g, -z); m.renderOrder = 20 - z; s.add(m); });

  const buc = BAI.map(([x, z, q]) => { const g = new THREE.Group(); g.position.set(x, SAN, -z); g.rotation.y = q; s.add(g); return g; });
  let lx = 0, ly = 0, pc = 0, toc = 0, tt = 0;
  return {
    s, cam,
    datXe(i, xe) { const b = bong(); buc[i].add(xe.clone(), b); },
    // p: tiến độ cuộn 0..1, chuot: vị trí chuột -1..1
    capNhat(t, p, w, h, chuot) {
      const doc = w < h, dt = Math.min(.05, Math.max(.001, t - tt)); tt = t;
      toc = giamDan(toc, TINH ? 0 : kep((p - pc) / dt, -.6, .6), 7, dt); pc = p;   // tốc độ cuộn
      const q = doan(p, 0, .94), cx = TINH ? 0 : chuot.x, cy = TINH ? 0 : chuot.y;
      lx = Math.sin(q * Math.PI) * (doc ? 0 : -.75);                              // lượn nhẹ giữa hai hàng cột
      ly = Math.sin(q * Math.PI) * .22;
      cam.position.set(lx + cx * .42 * (1 - q * .35), ly - cy * .13, -.02 - q * (doc ? 5.4 : 6.5));
      cam.rotation.set(0, 0, 0);
      cam.rotation.y = -cx * .035 - lx * .07; cam.rotation.x = THREE.MathUtils.lerp(doc ? .02 : .035, doc ? -.035 : -.085, q) + cy * .015; cam.rotation.z = -toc * .02;
      cam.aspect = w / h;
      // không nhìn quá mép ảnh ở màn hình rất rộng
      const fov = (doc ? 58 : THREE.MathUtils.lerp(47, 41, q)) + Math.abs(toc) * 9, tran = 2 * Math.atan(.8 / cam.aspect) * 180 / Math.PI;
      cam.fov = Math.min(fov, tran); cam.updateProjectionMatrix();
    },
  };
}
