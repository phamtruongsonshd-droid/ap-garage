// Chụp hình sản phẩm cho mục Phụ tùng từ chính mô hình 3D của web, lưu vào assets/phu-tung/
// Cách chạy: npx http-server ap-garage -p 8127   rồi   node ap-garage/cong-cu/chup-san-pham.mjs [tên hình...]
import {createRequire} from 'module';
import {writeFileSync, mkdirSync} from 'fs';
const {chromium} = createRequire(import.meta.url)('playwright');
const ra = new URL('../assets/phu-tung/', import.meta.url); mkdirSync(ra, {recursive: true});
const chon = process.argv.slice(2), b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']}), p = await b.newPage();
p.on('console', m => m.type() == 'log' && console.log(m.text())); p.on('pageerror', e => console.error(e.message));
await p.route('**/chup.html', async r => { const t = await (await fetch('http://localhost:8127/index.html')).text(); r.fulfill({contentType: 'text/html', body: `<!doctype html><link rel=stylesheet href=css/style.css>${t.match(/<script type="importmap">.*?<\/script>/s)[0]}`}); });
await p.goto('http://localhost:8127/chup.html');
const hinh = await p.evaluate(async chon => {
  const nap = u => import(new URL(u, location.href).href);
  const THREE = await import('three'), {taoMam, taoDauPo, vlMam, MAU_MAM} = await nap('js/do-xe.js'), {moiTruong} = await nap('js/moi-truong.js'), {napChiTiet} = await nap('js/xe-ct.js'), {veCanvas} = await nap('js/dung-chung.js');
  await document.fonts.load('66px Anton', 'AP');
  const rd = new THREE.WebGLRenderer({alpha: true, antialias: true, preserveDrawingBuffer: true}); rd.setSize(960, 720); rd.toneMapping = THREE.NeutralToneMapping; rd.toneMappingExposure = 1.05; rd.setClearColor(0, 0);
  const env = moiTruong(rd), kq = {}, G = () => new THREE.Group();
  const chup = (ten, o, huong, le = 1.12, phan = 1) => { const s = new THREE.Scene(); s.environment = env; s.environmentIntensity = phan; s.add(o); const den = new THREE.DirectionalLight(0xffffff, 1.6); den.position.set(2, 4, 3); s.add(den); o.updateMatrixWorld(true);
    // canh máy ảnh cho vật vừa khít khung, tính theo từng đỉnh
    const cam = new THREE.PerspectiveCamera(20, 4 / 3, .01, 100), h = new THREE.Box3().setFromObject(o, true), t = h.getCenter(new THREE.Vector3()), v = new THREE.Vector3(...huong).normalize(), q = new THREE.Vector3(), D = [];
    o.traverse(m => { if (!m.isMesh) return; const a = m.geometry.attributes.position, b = Math.max(1, a.count / 4000 | 0); for (let i = 0; i < a.count; i += b) D.push(new THREE.Vector3().fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld)); });
    let d = h.getSize(q).length() * 3; for (let k = 0; k < 6; k++) { cam.position.copy(t).addScaledVector(v, d); cam.lookAt(t); cam.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const e of D) { q.copy(e).project(cam); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
      const r = new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, 0), z = d * Math.tan(Math.PI / 18); t.addScaledVector(new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), r.x * z * 4 / 3).addScaledVector(new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion), r.y * z); d *= Math.max(x1 - x0, y1 - y0) / 2 * le; }
    cam.position.copy(t).addScaledVector(v, d); cam.lookAt(t); rd.render(s, cam); kq[ten] = rd.domElement.toDataURL('image/webp', .86); };
  const can = t => !chon.length || chon.includes(t);
  for (const k of [1, 2, 3, 4, 5]) for (const m of [1, 2, 3, 4, 5]) { if (!can('mam-' + k)) continue; // mỗi kiểu mâm chụp đủ 5 màu
    const vl = vlMam(), q = MAU_MAM[m]; vl.color.set(q.hex); vl.metalness = q.m; vl.roughness = q.r; const g = taoMam(k, {R: .265, xo: .13, sau: .25, lom: .05}, vl), a = g.children[0].geometry.attributes.position;
    for (let i = 0; i < a.count; i++) { const r = Math.hypot(a.getY(i), a.getZ(i)); if (r > .2652) { a.setY(i, a.getY(i) * .247 / r); a.setZ(i, a.getZ(i) * .247 / r); } } // đầu nan không chọc ra ngoài vành
    chup(`mam-${k}-${m}`, g, [1, .12, .5]); }
  for (const k of [1, 2, 3, 4]) if (can('po-' + k)) { const g = G(); for (const x of [-.066, .066]) { const d = taoDauPo(k, .05, .17); d.position.x = x; g.add(d); } chup('po-' + k, g, [.75, .42, 1], 1.2); }
  const thep = new THREE.MeshStandardMaterial({color: 0xb9bec3, metalness: 1, roughness: .3}), den2 = new THREE.MeshStandardMaterial({color: 0x24272b, metalness: .4, roughness: .55}), oc = new THREE.MeshStandardMaterial({color: 0xe0a13a, metalness: .9, roughness: .3});
  if (can('dia-phanh')) { const g = G(), lo = (s, x, y, r) => s.holes.push(new THREE.Path().absarc(x, y, r, 0, Math.PI * 2)), V = Math.PI * 2;
    for (const z of [0, -.021]) { const s = new THREE.Shape().absarc(0, 0, .2, 0, V); lo(s, 0, 0, .115); for (let i = 0; i < 12; i++) for (let j = 0; j < 5; j++) { const a = (i + j * .17) * V / 12, r = .128 + j * .0148; lo(s, r * Math.cos(a), r * Math.sin(a), .0042); }
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, {depth: .009, bevelEnabled: false, curveSegments: 64}), thep); m.position.z = z; g.add(m); }
    for (let i = 0; i < 48; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.075, .003, .014), den2), a = i * V / 48; m.position.set(.157 * Math.cos(a), .157 * Math.sin(a), -.006); m.rotation.z = a + .25; g.add(m); }
    const s = new THREE.Shape().absarc(0, 0, .092, 0, V); lo(s, 0, 0, .036); for (let i = 0; i < 5; i++) lo(s, .06 * Math.cos(i * V / 5), .06 * Math.sin(i * V / 5), .0075);
    const mat = new THREE.Mesh(new THREE.ExtrudeGeometry(s, {depth: .006, bevelSize: .002, bevelThickness: .002, bevelSegments: 3, curveSegments: 64}), den2); mat.position.z = .036; g.add(mat);
    const vo = new THREE.Mesh(new THREE.LatheGeometry([[.093, .042], [.1, .034], [.104, .006], [.121, .004], [.121, -.004]].map(e => new THREE.Vector2(...e)), 96).rotateX(Math.PI / 2), Object.assign(den2.clone(), {side: 2})); g.add(vo);
    for (let i = 0; i < 10; i++) { const o = new THREE.Mesh(new THREE.CylinderGeometry(.0052, .0052, .008, 6).rotateX(Math.PI / 2), oc), a = (i + .5) * V / 10; o.position.set(.1125 * Math.cos(a), .1125 * Math.sin(a), .009); g.add(o); }
    chup('dia-phanh', g, [.62, .2, 1]); }
  if (can('ma-phanh')) { const g = G(), cung = (a, r0, r1, bo) => { const s = new THREE.Shape(); s.absarc(0, 0, r1, Math.PI / 2 + a, Math.PI / 2 - a, true); s.absarc(0, 0, r0, Math.PI / 2 - a * bo, Math.PI / 2 + a * bo, false); return s; }, kh = (s, d, vl) => new THREE.Mesh(new THREE.ExtrudeGeometry(s, {depth: d, bevelSize: .0015, bevelThickness: .0015, bevelSegments: 3, curveSegments: 40}), vl);
    const ma = new THREE.MeshStandardMaterial({color: 0x4a4744, roughness: .95});
    for (const [x, y, z, q] of [[-.012, 0, 0, 0], [.045, .012, -.06, -.16]]) { const m = G(); m.add(kh(cung(.42, .118, .19, 1.02), .005, den2)); for (const s of [-1, 1]) { const n = kh(cung(.185, .126, .184, 1), .011, ma); n.rotation.z = s * .198; n.position.z = .007; m.add(n); } m.position.set(x, y, z); m.rotation.y = q; g.add(m); }
    chup('ma-phanh', g, [.45, .4, 1], 1.2); }
  if (can('capo')) { const c = await napChiTiet('m8', new THREE.MeshPhysicalMaterial()), g = G(); c.P.capo.parent.updateMatrixWorld(true); g.add(c.P.capo); g.updateMatrixWorld(true);
    const tx = veCanvas(64, 64, (x, w) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 4 < 2 ? '#6a7178' : '#15181b'; x.fillRect(i * 16, j * 16, 16, 16); } }); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.anisotropy = 16;
    const vl = new THREE.MeshPhysicalMaterial({map: tx, metalness: 0, roughness: .6, clearcoat: .55, clearcoatRoughness: .1, side: 2});
    g.traverse(m => { if (!m.isMesh) return;  const a = (m.geometry = m.geometry.clone()).attributes.position, uv = [], q = new THREE.Vector3(); for (let i = 0; i < a.count; i++) { q.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); uv.push(q.x * 7, q.z * 7); } m.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); m.material = vl; });
    chup('capo', g, [.5, 1.1, 1.1], 1.12, .16); }
  return kq;
}, chon);
for (const [t, d] of Object.entries(hinh)) { const f = Buffer.from(d.split(',')[1], 'base64'); writeFileSync(new URL(t + '.webp', ra), f); console.log(t, (f.length / 1024 | 0) + ' KB'); }
await b.close();
