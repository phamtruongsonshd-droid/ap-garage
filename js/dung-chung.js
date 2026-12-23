// Các khối dùng chung: sàn gương, bóng đổ dưới xe, chữ và logo 3D
import * as THREE from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js';

export const kep = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const doan = (v, a, b) => { const t = kep((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const giamDan = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const NHO = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
export const TINH = matchMedia('(prefers-reduced-motion: reduce)').matches;

const SHADER = {
  name: 'SanGuong',
  uniforms: {
    color: {value: null}, tDiffuse: {value: null}, textureMatrix: {value: null},
    mau: {value: new THREE.Color()}, mauTrong: {value: new THREE.Color()}, mauXa: {value: new THREE.Color()},
    ranh: {value: -999}, guong: {value: .5}, mo: {value: 1}, gon: {value: 0}, gan: {value: 20}, xa: {value: 60},
  },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vP;
    void main(){ vUv = textureMatrix * vec4(position,1.); vP = (modelMatrix*vec4(position,1.)).xyz;
    gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec3 mau, mauTrong, mauXa; uniform float ranh, guong, mo, gon, gan, xa;
    varying vec4 vUv; varying vec3 vP;
    float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    void main(){
      float ngoai = smoothstep(ranh-.02, ranh+.02, vP.z);
      if (ranh < -900.) ngoai = 1.;
      vec3 nen = mix(mauTrong, mau, ngoai);
      float g = n(vP.xz*vec2(1.6,5.))*.6 + n(vP.xz*vec2(4.,11.))*.4 - .5;
      vec2 uv = vUv.xy/vUv.w + vec2(g*.012, g*.03)*gon*ngoai;
      vec3 r = vec3(0.); float t = 0.;
      for (int i=-3;i<=3;i++) for (int j=-1;j<=1;j++) {
        float w = exp(-float(i*i)*.16-float(j*j)*.6);
        r += texture2D(tDiffuse, uv + vec2(float(j)*.0016, float(i)*.0026)*mo).rgb*w; t += w; }
      r /= t;
      vec3 v = normalize(cameraPosition - vP);
      float f = guong*(.55 + .75*pow(1.-max(v.y,0.), 3.));
      vec3 c = mix(nen, r, clamp(f,0.,.92));
      float d = distance(cameraPosition.xz, vP.xz);
      c = mix(c, mauXa, smoothstep(gan, xa, d));
      gl_FragColor = vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export function taoSan(rong, sau, o = {}) {
  const k = NHO ? 512 : 1024;
  const s = new Reflector(new THREE.PlaneGeometry(rong, sau), {textureWidth: k * 1.6 | 0, textureHeight: k, clipBias: .001, shader: SHADER, multisample: NHO ? 0 : 4});
  s.rotation.x = -Math.PI / 2;
  const u = s.material.uniforms;
  for (const [a, b] of Object.entries(o)) u[a].value = a.startsWith('mau') ? new THREE.Color(b) : b;
  return s;
}

const cvs = (w, h, ve) => { const c = document.createElement('canvas'); c.width = w; c.height = h; ve(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const veCanvas = cvs;

const bongTex = cvs(256, 512, (c, w, h) => { c.filter = 'blur(26px)'; c.fillStyle = '#000'; c.beginPath(); c.roundRect(62, 74, w - 124, h - 148, 40); c.fill(); });
const bongVl = new THREE.MeshBasicMaterial({map: bongTex, transparent: true, depthWrite: false, opacity: .78, toneMapped: false, color: 0x14171a});
export function bong() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 6.6), bongVl);
  m.rotation.x = -Math.PI / 2; m.position.y = .012; m.renderOrder = 1; return m;
}

export const vangVl = new THREE.MeshStandardMaterial({color: 0xe0a13a, metalness: .9, roughness: .28, emissive: 0x7a4a08, emissiveIntensity: .35});
export async function logo3D(cao = 1, day = .12, vl = vangVl) {
  const d = await new SVGLoader().loadAsync('assets/logo/AP-den.svg');
  const g = new THREE.ExtrudeGeometry(d.paths.flatMap(p => p.toShapes()), {depth: day * 945 / cao, bevelEnabled: false, curveSegments: 20});
  g.center(); const k = cao / 945; g.scale(k, -k, k);
  // lật trục y làm đảo mặt, đảo lại thứ tự đỉnh
  const p = g.attributes.position, nl = g.attributes.normal;
  for (let i = 0; i < p.count; i += 3) for (const a of [p, nl]) {
    const x = a.getX(i), y = a.getY(i), z = a.getZ(i);
    a.setXYZ(i, a.getX(i + 2), a.getY(i + 2), a.getZ(i + 2)); a.setXYZ(i + 2, x, y, z); }
  g.computeVertexNormals();
  return new THREE.Mesh(g, vl);
}

// Ảnh thật: nạp ảnh và chiếu lên hình khối từ đúng chỗ máy ảnh đã đứng (gốc toạ độ)
export async function napAnh(u) { const t = await new THREE.TextureLoader().loadAsync(u); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
export const chieuAnh = (anh, tu, f, co) => new THREE.ShaderMaterial({side: THREE.DoubleSide,
  uniforms: {anh: {value: anh}, tu: {value: new THREE.Vector2(...tu)}, f: {value: f}, co: {value: new THREE.Vector2(...co)}},
  vertexShader: `varying vec3 vP; void main(){ vP = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vP,1.); }`,
  fragmentShader: `uniform sampler2D anh; uniform vec2 tu, co; uniform float f; varying vec3 vP;
    void main(){ float z = max(-vP.z, .05); vec2 a = vec2(tu.x + f*vP.x/z, tu.y - f*vP.y/z)/co;
      gl_FragColor = vec4(texture2D(anh, vec2(a.x, 1.-a.y)).rgb, 1.);
      #include <colorspace_fragment>
    }`});

// Máy ảnh giữ đủ bề ngang khi màn hình dọc
export function khung(cam, w, h, fov, ngangToiThieu) {
  cam.aspect = w / h;
  const ng = THREE.MathUtils.degToRad(ngangToiThieu) / 2;
  const doc = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(ng) / cam.aspect));
  cam.fov = Math.max(fov, Math.min(doc, 95)); cam.updateProjectionMatrix();
}
export const chuan = (mau, r = .7, m = 0) => new THREE.MeshStandardMaterial({color: mau, roughness: r, metalness: m});
export const phang = mau => new THREE.MeshBasicMaterial({color: mau, toneMapped: false});
export const hop = (w, h, d, vl, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), vl); m.position.set(x, y, z); return m; };
