import * as THREE from 'three';
import {XE, NGUON} from './du-lieu.js';
import {taoSon, doiMau} from './xe.js';
import {moiTruong} from './moi-truong.js';
import {kep, giamDan, NHO, TINH} from './dung-chung.js';
import {canhVe} from './canh-ve.js';
import {napChiTiet} from './xe-ct.js';
import {MAM, MAU_MAM, PO, hinhMam} from './do-xe.js';
import {CT} from './du-lieu-ct.js';
import {cuaHang} from './cua-hang.js';
import {danhMuc} from './danh-muc.js';
import {datLich} from './dat-lich.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const theo = Object.fromEntries(XE.map(x => [x.id, x]));

/* ---------- nội dung ---------- */
$('#nguon').innerHTML = NGUON.map(([t, a, u]) => `<li>${T`${`<a href="${u}" target="_blank" rel="noopener">${t}</a>`}, tác giả ${a}, giấy phép ${`<a href="https://creativecommons.org/licenses/by/4.0/deed.${TIENG}" target="_blank" rel="noopener">CC BY 4.0</a>`}, đã nén và đổi màu sơn.`}</li>`).join('');

/* ---------- ảnh động trang chủ ---------- */
{ const b = $('#dung-phim'); // dừng: ẩn GIF, để lộ ảnh tĩnh nằm dưới. Máy đặt chế độ giảm chuyển động thì dừng sẵn
  const dat = d => { b.classList.toggle('dung', d); $('#phim').hidden = d; b.setAttribute('aria-label', d ? T('Phát ảnh động') : T('Dừng ảnh động')); };
  b.onclick = () => dat(!$('#phim').hidden); dat(TINH); }

/* ---------- dựng 3D ---------- */
const man = $('#man-cho');
const baoLoi = m => { man.classList.add('hong'); man.innerHTML = `<p>${m}</p>`; };
let rd;
try { rd = new THREE.WebGLRenderer({canvas: $('#khung3d'), antialias: true, powerPreference: 'high-performance'}); }
catch (e) { baoLoi(T('Trình duyệt này chưa bật đồ hoạ 3D (WebGL). Bạn hãy bật tăng tốc phần cứng hoặc mở bằng Chrome, Edge bản mới.')); throw e; }
rd.toneMapping = THREE.NeutralToneMapping; rd.toneMappingExposure = 1.05; rd.setScissorTest(true); rd.setClearColor(0x000000, 0);
let W = 0, H = 0;
const doCo = () => { W = innerWidth; H = $('.man').clientHeight; rd.setPixelRatio(Math.min(devicePixelRatio, NHO ? 1.5 : 1.75)); rd.setSize(W, innerHeight, false); };
addEventListener('resize', doCo); doCo();

const envs = {studio: moiTruong(rd), hoangHon: moiTruong(rd, 'hoangHon'), dem: moiTruong(rd, 'dem')};
await document.fonts.load('640px Anton', 'AMG');
const ve = canhVe(envs, XE);
const xe = {}; // id -> vật liệu sơn của xe đã tải
// vẽ thử vào 1 điểm ảnh để card đồ hoạ nạp sẵn xe, lúc hiện ra không bị khựng
const lamNong = () => { rd.setViewport(0, 0, 1, 1); rd.setScissor(0, 0, 1, 1); rd.render(ve.s, ve.cam); };

/* ---------- phòng cấu hình ---------- */
const chonMau = {}; let dangXem = null;
const chonXe = $('#chon-xe select'); chonXe.innerHTML = XE.map(x => `<option value="${x.id}">${x.ten}</option>`).join('');
chonXe.onchange = () => { xemXe(chonXe.value); const d = docDo(); ve.c?.datMam(d.mam, d.mauMam); ve.c?.datPo(d.po); };
function xemXe(id) {
  const x = theo[id]; dangXem = id; ve.chonXe(id);
  $('#ten').textContent = x.ten;
  $('#thong-so').innerHTML = x.thongSo.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('#mau').innerHTML = x.mau.map((m, i) => `<button type="button" role="radio" style="--m:${m.hex}" data-i="${i}" aria-label="${m.ten}" title="${m.ten}"></button>`).join('');
  cho = null; chonXe.value = id; baoTai(''); datMau(chonMau[id] ?? 0); nutLuu(); veNut(); if (bat) nap(id);
}
function datMau(i) { const m = theo[dangXem].mau[i]; chonMau[dangXem] = i; $('#ten-mau').textContent = m.ten;
  $$('#mau button').forEach((b, k) => chonNut(b, k == i)); if (xe[dangXem]) doiMau(xe[dangXem], m); nutLuu(); }
const chonNut = (b, d) => { b.setAttribute('aria-checked', d); b.tabIndex = d ? 0 : -1; };
$('#mau').onclick = e => { const b = e.target.closest('button'); if (b) datMau(+b.dataset.i); };
const datSang = k => { ve.anhSang(k); $$('#sang button').forEach(b => chonNut(b, b.dataset.s == k)); };
$('#sang').onclick = e => { const b = e.target.closest('button'); if (b) datSang(b.dataset.s); };
for (const n of ['#mau', '#sang']) $(n).addEventListener('keydown', e => { const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]; if (!d) return; e.preventDefault(); const b = [...$(n).children], k = (b.indexOf(document.activeElement) + d + b.length) % b.length; b[k].click(); $(n).children[k].focus(); });

const vk = $('#vung-keo'); let x0 = 0, t0 = 0;
let bx = 0, by = 0, bt = 0, y0k = 0;
vk.onpointerdown = e => { ve.keo = true; x0 = bx = e.clientX; y0k = by = e.clientY; bt = performance.now(); t0 = performance.now(); ve.vt = 0; vk.setPointerCapture(e.pointerId); };
vk.onpointermove = e => { if (!ve.keo) return; const n = performance.now(), d = (e.clientX - x0) * (NHO ? .011 : .0075); ve.xoay(d, (e.clientY - y0k) * .006); if (ve.cheDo == 'ngoai') ve.vt = kep(d / Math.max(.008, (n - t0) / 1000), -6, 6); x0 = e.clientX; y0k = e.clientY; t0 = n; };
vk.onpointerup = vk.onpointercancel = e => { if (performance.now() - t0 > 90) ve.vt = 0; ve.keo = false; if (e.type == 'pointerup' && Math.hypot(e.clientX - bx, e.clientY - by) < 7 && performance.now() - bt < 500) nhanBam ? nhanBam.click() : bamXe(e); nhanBam = null; };
// vuốt bắt đầu từ chấm tròn hay nhãn trên xe thì vẫn xoay được
let nhanBam = null;
for (const s of ['#diem', '#chu-thich']) {
  $(s).onpointerdown = e => { const b = e.target.closest('button'); if (b) { nhanBam = b; vk.onpointerdown(e); } };
  $(s).addEventListener('click', e => { if (e.isTrusted) e.stopPropagation(); }, true); // đã xử lý ở pointerup, bỏ cú click trình duyệt gửi thêm
}
vk.onkeydown = e => { const d = {ArrowLeft: -.35, ArrowRight: .35}[e.key]; if (d) { ve.xoay(d, 0); e.preventDefault(); } };

/* ---------- garage đã lưu ---------- */
let luu = []; try { luu = JSON.parse(localStorage.apGarage || '[]').filter(l => theo[l.id]?.mau[l.mau]); } catch {}
const ghi = () => { try { localStorage.apGarage = JSON.stringify(luu); } catch {} veGara(); nutLuu(); };
const cauHinh = () => ({id: dangXem, mau: chonMau[dangXem], ...(chonDo[dangXem] || {mam: 0, mauMam: 0, po: 0})});
const daCo = () => { const c = cauHinh(); return luu.some(l => Object.keys(c).every(k => (l[k] || 0) == c[k])); };
const taDo = l => [l.mam || l.mauMam ? l.mauMam ? T`mâm ${MAM[l.mam || 0]?.ten.toLowerCase()} màu ${MAU_MAM[l.mauMam]?.ten.toLowerCase()}` : T`mâm ${MAM[l.mam]?.ten.toLowerCase()}` : '', l.po ? T`pô ${PO[l.po]?.ten.toLowerCase()}` : ''].filter(Boolean).map(t => ', ' + t).join('');
function nutLuu() { $('#luu span').textContent = daCo() ? T('Đã lưu, mở garage') : T('Lưu vào garage'); }
function veGara() { $('#dem').hidden = !luu.length; $('#dem').textContent = luu.length; $('#chep').hidden = !luu.length;
  $('#ds-gara').innerHTML = luu.length ? luu.map((l, i) => { const x = theo[l.id], m = x.mau[l.mau]; return `<li><i style="--m:${m.hex}"></i><span><b>${x.ten}</b><small>${m.ten}${taDo(l)}</small></span><button type="button" data-x="${i}" aria-label="${T`Xem lại ${x.ten} màu ${m.ten}`}">${T('Xem')}</button><button type="button" data-i="${i}" aria-label="${T`Bỏ ${x.ten} màu ${m.ten}`}">${T('Bỏ')}</button></li>`; }).join('') : `<li class="trong">${T('Chưa có xe nào. Vào phần Xe 3D, chọn xe rồi bấm “Lưu vào garage”.')}</li>`; }
$('#luu').onclick = () => { if (!daCo()) { luu.push(cauHinh()); ghi(); } gara.showModal(); };
const gara = $('#gara'); $('#nut-gara').onclick = () => gara.showModal(); $('#dong').onclick = () => gara.close(); gara.onclick = e => { if (e.target == gara) gara.close(); };
$('#ds-gara').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x) { moLuu(luu[+b.dataset.x]); return; } luu.splice(+b.dataset.i, 1); ghi(); };
function moLuu(l) { gara.close(); chonMau[l.id] = l.mau; chonDo[l.id] = {mam: MAM[l.mam] ? l.mam : 0, mauMam: MAU_MAM[l.mauMam] ? l.mauMam : 0, po: PO[l.po] ? l.po : 0}; xemXe(l.id); const d = chonDo[l.id]; ve.c?.datMam(d.mam, d.mauMam); ve.c?.datPo(d.po); $('#cau-hinh').scrollIntoView(); }
$('#chep').onclick = async () => { const t = luu.map(l => T`${theo[l.id].ten}, màu ${theo[l.id].mau[l.mau].ten}${taDo(l)}`).join('\n'); let ok = true; try { await navigator.clipboard.writeText(t); } catch { ok = false; } $('#chep').textContent = ok ? T('Đã sao chép') : T('Trình duyệt chặn sao chép'); setTimeout(() => $('#chep').textContent = T('Sao chép danh sách'), 1800); };

/* ---------- khám phá xe: cửa, mâm, pô, máy, nội thất ---------- */
const chonDo = {}, dangTai = {}; let cho = null;
const docDo = () => chonDo[dangXem] ??= {mam: 0, mauMam: 0, po: 0};
const baoTai = t => $('#tai-ct').textContent = t;
// mỗi xe 3-5 MB nên chỉ tải khi khách xem tới đúng xe đó
const loiTai = {}; let bat = false;
function nap(id) {
  if (xe[id] || dangTai[id] || loiTai[id]) return; dangTai[id] = 1; const son = taoSon(), dau = document.body.classList.contains('dang-nap'); if (!dau) baoTai(T('Đang tải xe…'));
  napChiTiet(id, son, e => { const p = Math.min(.96, e.loaded / (e.total || 45e5)); man.style.setProperty('--p', p); if (!dau && id == dangXem) baoTai(T`Đang tải xe ${Math.round(p * 100)}%`); }).then(async c => {
    c.P.may.visible = true; await rd.compileAsync(c.goc, ve.cam, ve.s).catch(() => {}); const d = chonDo[id]; if (d) { c.datMam(d.mam, d.mauMam); c.datPo(d.po); }
    xe[id] = son; doiMau(son, theo[id].mau[chonMau[id] ?? 0], true); ve.datXe(id, c); lamNong();
    if (id == dangXem) { document.body.classList.remove('dang-nap'); baoTai(''); veNut(); if (cho) { const k = cho; cho = null; vao(k); } }
  }).catch(e => { console.error(e); dangTai[id] = 0; loiTai[id] = 1; if (id != dangXem) return; if (document.body.classList.contains('dang-nap')) baoLoi(T('Không tải được mô hình xe. Bạn kiểm tra mạng rồi tải lại trang nhé.')); else baoTai(T('Chưa tải được xe. Bấm một nút bên trên để thử lại.')); });
}
function vao(k, phu) {
  if (!ve.c) { cho = k; loiTai[dangXem] = 0; bat = true; nap(dangXem); return; }
  if (k == 'cua') { if (ve.cheDo != 'ngoai') ve.xem('ngoai'); const c = ve.c; c.moHet(!c.coCua.some(t => c.dangMo(t))); veNut(); return; }
  ve.xem(ve.cheDo == k && !phu ? 'ngoai' : k, phu); veNut();
}
function bamXe(e) {
  const r = vk.getBoundingClientRect(), t = ve.bam((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); if (!t) return;
  if (t.startsWith('cua') && ve.cheDo != 'may') { if (ve.cheDo == 'ngoai') { ve.c.mo(t); veNut(); } return; }
  const k = /^(mam|lop|phanh)/.test(t) ? 'mam' : {po: 'po', capo: 'may', may: 'may', nt: 'nt'}[t]; if (k && k != ve.cheDo && ve.cheDo != 'nt' && !(ve.cheDo == 'may' && t == 'capo')) vao(k);
}
const nutChon = (ds, dang, ten, f) => ds.map((x, i) => `<button type="button" role="radio" data-${ten}="${i}" aria-checked="${i == dang}" tabindex="${i == dang ? 0 : -1}">${f(x, i)}</button>`).join('');
function veNut() {
  const c = ve.c, k = ve.cheDo, n = $('#ngu-canh'), t = CT[dangXem]; $('#bang').dataset.che = k; $('#cau-hinh').dataset.che = k;
  const moCua = !!c?.coCua.some(q => c.dangMo(q));
  $$('#kham-pha button').forEach(b => { const q = b.dataset.k, d = q == 'cua' ? moCua && k == 'ngoai' : q == k; b.setAttribute('aria-pressed', d); if (q == 'cua') b.lastChild.textContent = moCua && k == 'ngoai' ? T('Đóng cửa') : T('Mở cửa'); if (q == 'may') b.lastChild.textContent = t.maySau ? T('Xem máy') : T('Mở capo'); });
  const dong = k != 'ngoai'; $('#co-ban').hidden = dong; n.hidden = !dong; $('#ve-ngoai').hidden = !dong; $('#chon-xe').hidden = dong;
  const d = docDo();
  if (k == 'mam') n.innerHTML = `<p class="nh">${T('Kiểu mâm')} <span>${MAM[d.mam].ten}</span></p><div class="luoi-mam" role="radiogroup" aria-label="${T('Kiểu mâm')}">${nutChon(MAM, d.mam, 'mam', (x, i) => hinhMam(i) + `<b>${x.ten}</b>`)}</div><p class="ta">${MAM[d.mam].ta}.</p><p class="nh">${T('Màu mâm')} <span>${MAU_MAM[d.mauMam].ten}</span></p><div class="mau-mam" role="radiogroup" aria-label="${T('Màu mâm')}">${MAU_MAM.map((x, i) => `<button type="button" role="radio" data-mau="${i}" aria-checked="${i == d.mauMam}" tabindex="${i == d.mauMam ? 0 : -1}" aria-label="${x.ten}" title="${x.ten}" style="--m:${x.hex || 'linear-gradient(135deg,#d7dadd 50%,#2a2d31 50%)'}"></button>`).join('')}</div>`;
  if (k == 'po') n.innerHTML = `<p class="nh">${T('Loại pô')}</p><div class="ds-po" role="radiogroup" aria-label="${T('Loại pô')}">${nutChon(PO, d.po, 'po', x => `<i style="--m:${x.mau}"></i><span><b>${x.ten}</b><small>${x.ta}</small></span>`)}</div>`;
  if (k == 'may') n.innerHTML = `<p class="nh">${t.tenMay}</p>${t.veMay ? `<p class="ta">${t.veMay === true ? T('Khoang máy này là hình minh hoạ dựng lại.') : t.veMay}</p>` : ''}<ol class="ds-may">${c.diem.map((x, i) => `<li><button type="button" data-may="${i}" aria-expanded="false"><i>${i + 1}</i>${x.ten}</button><p>${x.ta}</p></li>`).join('')}</ol>`;
  if (k == 'nt') n.innerHTML = `<p class="nh">${T('Chỗ ngồi')}</p><div class="ds-ghe" role="radiogroup" aria-label="${T('Chỗ ngồi')}">${[['lai', T('Ghế lái')], ['phu', T('Ghế phụ')], ['sau', T('Hàng sau')], ['cua', T('Ngoài cửa')]].filter(([q]) => q == 'cua' || t[q]).map(([q, x]) => `<button type="button" role="radio" data-ghe="${q}" aria-checked="${q == ve.phu}" tabindex="${q == ve.phu ? 0 : -1}">${x}</button>`).join('')}</div><p class="ta">${T('Kéo trên màn hình để nhìn quanh khoang lái.')}</p>`;
  if (k == 'mam' && d.mam || k == 'po' && d.po) n.insertAdjacentHTML('beforeend', `<button type="button" class="mua" data-mua="${k}">${k == 'mam' ? T('Đặt bộ mâm này') : T('Đặt đầu pô này')}</button>`);
  veChuThich(k == 'may' ? c.diem : []); nutLuu();
}
$('#kham-pha').onclick = e => { const b = e.target.closest('button'); if (b) vao(b.dataset.k); };
$('#ve-ngoai').onclick = () => { vao(ve.cheDo); $('#kham-pha button').focus({preventScroll: true}); };
addEventListener('keydown', e => { if (e.key == 'Escape' && !document.querySelector('dialog[open]') && ve.cheDo != 'ngoai') vao(ve.cheDo); });
$('#ngu-canh').onclick = e => { const b = e.target.closest('button'); if (!b || !ve.c) return; const s = b.dataset, d = docDo();
  if (s.mua) { hangHoa.moTuXe(dangXem, s.mua, d); return; }
  if (s.mam || s.mau) { if (s.mam) d.mam = +s.mam; else d.mauMam = +s.mau; ve.c.datMam(d.mam, d.mauMam); }
  if (s.po) { d.po = +s.po; ve.c.datPo(d.po); }
  if (s.ghe) ve.xem('nt', s.ghe);
  if (s.may) { chonMay(+s.may); return; }
  const o = Object.keys(s)[0], v = s[o]; veNut(); $(`#ngu-canh [data-${o}="${v}"]`)?.focus({preventScroll: true}); };
$('#ngu-canh').addEventListener('keydown', e => { const g = e.target.closest('[role=radiogroup]'), h = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]; if (!g || !h) return; e.preventDefault(); const b = [...g.children]; b[(b.indexOf(e.target.closest('button')) + h + b.length) % b.length].click(); });
let mayDang = null;
function chonMay(i) { mayDang = mayDang === i ? null : i; ve.soiMay(mayDang); $$('.ds-may button').forEach((b, k) => { b.setAttribute('aria-expanded', k === mayDang); if (k === mayDang) b.parentElement.scrollIntoView({block: 'nearest', behavior: 'smooth'}); }); nhan.forEach((n, k) => n.b.classList.toggle('dang', k === mayDang)); }

/* chú thích động cơ: chữ xếp hai cột, có đường dẫn tới linh kiện */
let nhan = []; const ct = $('#chu-thich'), cs = ct.querySelector('svg');
function veChuThich(ds) { mayDang = null; ct.querySelectorAll('button').forEach(b => b.remove()); cs.innerHTML = ''; ct.classList.toggle('hien-ct', !!ds.length);
  nhan = ds.map((x, i) => { const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.innerHTML = `<i>${i + 1}</i><span>${x.ten}</span>`; b.onclick = () => chonMay(i); ct.append(b); const l = document.createElementNS('http://www.w3.org/2000/svg', 'path'); cs.append(l); return {b, l, x, y: null}; }); }
/* điểm bấm nổi trên xe */
const DIEM = [['cua', T('Cửa'), [1, 0, 0]], ['mam', T('Mâm'), [1, 0, 0]], ['po', T('Pô'), null], ['may', T('Capo'), null], ['nt', T('Nội thất'), null]].map(([k, ten, m]) => { const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.innerHTML = `<i></i><span>${ten}</span>`; b.onclick = () => vao(k); $('#diem').append(b); return {k, b, m}; });
const q3 = new THREE.Vector3(), m3 = new THREE.Vector3();
function veDiem() {
  const c = ve.c, ngoai = c && ve.cheDo == 'ngoai' && ve.yen;
  const ben = Math.sin(ve.goc) > 0 ? -1 : 1; // bên thân xe đang quay về phía người xem
  for (const {k, b} of DIEM) { let hien = ngoai;
    if (ngoai) { const {c: x, banh} = c, sau = !!x.poBen, P = x.po[0], w = banh.TT.tam, d = x.cua.cuaT.p;
      if (k == 'cua') { q3.set(ben * (d[0] + .06), d[1] + .08, d[2] - .62); m3.set(ben, 0, 0); hien = !c.coCua.some(t => c.dangMo(t)); }
      if (k == 'mam') { q3.set(ben * (w.x + .16), w.y, w.z); m3.set(ben, 0, 0); }
      if (k == 'po') { q3.set(sau ? ben * P[0] : P[0], P[1], P[2]); m3.set(sau ? ben : 0, 0, sau ? 0 : -1); }
      if (k == 'may') { const h = x.capo.p; q3.set(0, h[1] + (x.maySau ? -.08 : -.05), h[2] + (x.maySau ? -.7 : .62)); m3.set(0, .5, x.maySau ? -.86 : .86); }
      if (k == 'nt') { q3.set(ben * .5, x.lai[1] + .02, x.lai[2] + .12); m3.set(ben, .1, 0); }
      const p = ve.chieu(q3, m3); hien &&= p.ro; b.style.transform = `translate(${p.x}px,${p.y}px)`; }
    b.classList.toggle('xong', !!hien); }
  if (nhan.length) {
    const rong = W >= 1000 && W > H, cot = [[], []], phai = W - (W < H ? 0 : $('#bang').offsetWidth), giua = phai / 2; cs.setAttribute('viewBox', `0 0 ${W} ${H}`); ct.classList.toggle('gon', !rong);
    for (const n of nhan) { n.p = ve.chieu(n.x.p); }
    if (rong) { [...nhan].sort((a, b) => a.p.x - b.p.x).forEach((n, i) => cot[i < nhan.length / 2 ? 0 : 1].push(n));
      cot.forEach((l, s) => { l.sort((a, b) => a.p.y - b.p.y); const cao = 46, dau = 104, cuoi = H - 40 - l.length * cao; let y = Math.max(dau, -1e9);
        l.forEach((n, i) => { const muon = Math.max(y, Math.min(n.p.y - 18, cuoi + i * cao)); y = muon + cao; n.y = n.y == null ? muon : n.y + (muon - n.y) * .16; const x = s ? phai - 26 : 26, bw = n.b.offsetWidth; n.b.style.transform = `translate(${s ? x - bw : x}px,${n.y}px)`; const xa = s ? x - bw - 6 : x + bw + 6, k = s ? -22 : 22; n.l.setAttribute('d', `M${xa} ${n.y + 18}h${k}L${n.p.x} ${n.p.y}m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0`); }); }); }
    else for (const n of nhan) { n.b.style.transform = `translate(${n.p.x - 15}px,${n.p.y - 15}px)`; n.l.setAttribute('d', ''); }
    ct.style.opacity = ve.yen ? 1 : 0;
  }
}
$('#anh-xe').onclick = e => { const b = e.target.closest('button'); if (!b) return; $('#cau-hinh').scrollIntoView(); if (ve.cheDo != b.dataset.thu) vao(b.dataset.thu); };

/* ---------- phụ tùng ---------- */
const hangHoa = cuaHang({thuXe(id, s, mau) { // gắn thử sản phẩm lên xe 3D
  xemXe(id); const d = docDo(); if (s.loai == 'mam') { d.mam = s.thu[0]; d.mauMam = mau; } else d.po = s.thu;
  ve.c?.datMam(d.mam, d.mauMam); ve.c?.datPo(d.po); $('#cau-hinh').scrollIntoView(); if (ve.cheDo == s.loai) veNut(); else vao(s.loai); }});
danhMuc(hangHoa); datLich();

if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior: 'instant'});

/* ---------- vòng lặp ---------- */
const vungXe = $('#cau-hinh');
let truoc = performance.now(), tXem = 0, mucCu = '';
xemXe('gtbs'); datSang('dem'); veGara();
function khungHinh(bay) {
  const dt = Math.min(.05, (bay - truoc) / 1000), t = bay / 1000; truoc = bay;
  let giua = 'nha'; const r = vungXe.getBoundingClientRect(), cao = innerHeight;
  // cuộn lướt qua thì chưa tải, dừng lại xem mới tải
  if (!bat) { tXem = r.bottom > cao * .3 && r.top < cao * (NHO ? .66 : .9) ? tXem + dt : 0; if (tXem > .3) { bat = true; nap(dangXem); } }
  if (r.bottom > 1 && r.top < cao - 1 && !document.body.classList.contains('dang-nap')) {
    for (const m of Object.values(xe)) m.color.lerp(m.userData.dich, 1 - Math.exp(-7 * dt));
    rd.setScissor(0, 0, W, cao); rd.setViewport(0, 0, W, cao); rd.clear();
    const y = cao - r.bottom, y0 = Math.max(0, y), y1 = Math.min(cao, cao - r.top), doc = W < H, b = $('#bang');
    ve.capNhat(t, dt, W, H, doc ? 0 : b.offsetWidth, doc ? b.offsetHeight : 0); veDiem();
    rd.setViewport(0, y, W, H); rd.setScissor(0, y0, W, y1 - y0); rd.render(ve.s, ve.cam);
  }
  for (const k of ['dich-vu', 'cua-hang', 'cau-hinh']) // đúng thứ tự trên trang
    if ($('#' + k).getBoundingClientRect().top < innerHeight * .5) giua = k;
  if (giua != mucCu) { mucCu = document.body.dataset.muc = giua; $$('nav [data-muc]').forEach(n => { const d = n.dataset.muc == giua; n.classList.toggle('dang', d); d ? n.setAttribute('aria-current', 'true') : n.removeAttribute('aria-current'); }); }
}
rd.setAnimationLoop(khungHinh);
window.apVe = ve;
