// Mục Phụ tùng: danh sách sản phẩm, lọc theo xe và loại, xem chi tiết, đơn đặt hàng
import {XE} from './du-lieu.js';
import {MAU_MAM} from './do-xe.js';
import {SP, LOAI} from './du-lieu-sp.js';
import {formXe, xeDu, chuXe, chuXeGoc, dichXe, logoXe, xe3D, tu3D, docXe, ghiXe, sach} from './chon-xe.js';
import {thanhToan} from './thanh-toan.js';

const $ = s => document.querySelector(s), xeCo = Object.fromEntries(XE.map(x => [x.id, x])), spCo = Object.fromEntries(SP.map(s => [s.id, s]));
const TOI_DA = 20, tien = n => `$${n.toLocaleString('en-AU', {minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2})} AUD`, gia = s => s.gia == null ? T('Báo giá') : tien(s.gia);
const anh = (s, mau) => `assets/phu-tung/${s.id}${s.loai == 'mam' ? '-' + (mau || s.thu[1]) : ''}.webp`;
const mui = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

export function cuaHang({thuXe}) {
  let xe = '', loai = '', don = [], toi = docXe(); // xe: mã xe 3D, 'toi' là xe của khách
  try { don = JSON.parse(localStorage.apDon || '[]').map(d => xeCo[d.xe] ? {...d, xe: xeCo[d.xe].ten} : d).filter(d => spCo[d.id] && typeof d.xe == 'string' && d.xe && d.xe.length < 200 && Number.isInteger(d.sl) && d.sl > 0 && d.sl <= TOI_DA && (d.mau == null || MAU_MAM[d.mau]?.hex)); } catch { don = []; }
  const hopSp = $('#sp'), hopDon = $('#don'), hopXe = $('#xe-toi'); let oXe = null, oToi = null;
  for (const h of [hopSp, hopDon, hopXe]) h.addEventListener('click', e => { if (e.target == h || e.target.closest('.dong')) h.close(); });

  /* ---------- lọc và danh sách ---------- */
  const nut = (ds, dang, k) => ds.map(([v, t]) => `<button type="button" data-${k}="${v}" aria-pressed="${v == dang}">${t}</button>`).join('');
  function ve() {
    const la3D = xe == 'toi' ? xe3D(toi) : xe, tenXe = xe == 'toi' ? sach(chuXe(toi)) : xeCo[xe]?.ten;
    $('#loc-xe').innerHTML = `<button type="button" class="xe-toi" data-toi aria-pressed="${xe == 'toi'}">${toi ? logoXe(toi) + sach(chuXe({...toi, c: ''})) : T('Chọn xe của bạn')}</button>` + nut([['', T('Tất cả xe')], ...XE.map(x => [x.id, x.ngan])], xe, 'xe');
    const hop = SP.filter(s => !la3D || s.xe.includes(la3D)), ds = hop.filter(s => !loai || s.loai == loai);
    $('#loc-loai').innerHTML = nut([['', T('Tất cả')], ...LOAI], loai, 'loai');
    $('#so-sp').innerHTML = !xe ? T`${ds.length} sản phẩm` : la3D ? T`${ds.length} sản phẩm lắp được cho ${tenXe}` : T`${ds.length} sản phẩm. Garage kiểm tra độ vừa với ${tenXe} trước khi báo giá.`;
    $('#ds-sp').innerHTML = ds.map(s => `<li><button type="button" data-sp="${s.id}"><img src="${anh(s)}" alt="" width="960" height="720" loading="lazy"><b>${s.ten}</b><span>${s.don}</span><em>${s.het ? T('Tạm hết hàng') : gia(s)}</em></button></li>`).join('')
      || `<li class="trong"><p>${hop.some(s => s.loai == loai) || !SP.some(s => s.loai == loai) ? T('Nhóm này chưa có sản phẩm trên web.') : T`Chưa có sản phẩm nhóm này cho ${tenXe}.`}</p><button type="button" data-het>${T('Xem mọi nhóm')}</button></li>`;
  }
  $('#cua-hang').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.sp) return moSp(d.sp); if ('toi' in d) return toi && xe != 'toi' ? (xe = 'toi', ve(), $('#loc-xe [data-toi]').focus({preventScroll: true})) : chonTheoXe();
    const k = 'xe' in d ? 'xe' : 'loai'; if (k == 'xe') xe = d.xe; else loai = d.loai || ''; ve();
    $(`#cua-hang [data-${k}="${k == 'xe' ? xe : loai}"]`)?.focus({preventScroll: true}); });

  /* ---------- chi tiết ---------- */
  let dang = null;
  function moSp(id, chonXe = xe, mau) {
    const s = spCo[id]; if (!s) return; const cx = xeCo[chonXe] && xe3D(toi) != chonXe ? tu3D(chonXe) : toi;
    dang = {id, mau: s.loai == 'mam' ? mau || s.thu[1] : null, sl: 1};
    $('#sp-than').innerHTML = `<div class="sp-anh"><img src="${anh(s, dang.mau)}" alt="${T`Hình dựng 3D: ${s.ten}`}" width="960" height="720"><small>${T('Hình dựng 3D minh hoạ')}</small></div>
      <form class="sp-chu" method="dialog"><div class="sp-dau"><h2 id="sp-ten">${s.ten}</h2><button type="button" class="dong" aria-label="${T('Đóng')}">${mui}</button></div>
      <p class="sp-gia"><b>${gia(s)}</b> <span>${s.don}${s.tam ? ', ' + T('giá tham khảo') : ''}</span></p><p>${s.ta}</p>
      <fieldset class="o"><legend>${T('Xe của bạn')}</legend><div id="sp-xe" class="o-xe"></div><p id="sp-vua" class="nho"></p></fieldset>
      ${dang.mau ? `<fieldset class="o"><legend>${T('Màu mâm')} <span id="sp-ten-mau"></span></legend><div class="mau-mam">${MAU_MAM.map((m, i) => m.hex ? `<button type="button" data-mau="${i}" aria-label="${m.ten}" title="${m.ten}" style="--m:${m.hex}"></button>` : '').join('')}</div></fieldset>` : ''}
      <div class="sp-nut"><button type="submit" class="chinh"${s.het ? ' disabled' : ''}>${s.het ? T('Tạm hết hàng') : T('Thêm vào đơn')}</button>${s.thu ? `<button type="button" id="sp-thu">${T('Thử trên xe 3D')}</button>` : ''}</div>
      <h3>${T('Lưu ý trước khi lắp')}</h3><ul>${[...s.luu, ...(s.loai == 'phanh' ? [] : [T('Đồ độ cần phù hợp quy định của NSW để xe qua kiểm định.')])].map(l => `<li>${l}</li>`).join('')}</ul></form>`;
    oXe = formXe($('#sp-xe'), cx, veVua); veVua(oXe.lay()); veMau(); if (!hopSp.open) hopSp.showModal(); hopSp.scrollTop = 0;
  }
  // xe không có bản 3D thì vẫn xem được kiểu mâm, pô trên xe mẫu
  const xeThu = v => { const s = spCo[dang.id], k = xe3D(v); return k && s.xe.includes(k) ? k : 'm4'; };
  function veVua(v) { const s = spCo[dang.id], k = xe3D(v); $('#sp-vua').textContent = !xeDu(v) || k && s.xe.includes(k) ? '' : T('Garage kiểm tra độ vừa với xe này trước khi báo giá.'); const b = $('#sp-thu'); if (b) b.textContent = k ? T('Thử trên xe 3D') : T`Xem mẫu trên ${xeCo[xeThu(v)].ngan}`; }
  function veMau() { if (!dang.mau) return; $('#sp-ten-mau').textContent = MAU_MAM[dang.mau].ten; hopSp.querySelector('img').src = anh(spCo[dang.id], dang.mau); for (const b of hopSp.querySelectorAll('[data-mau]')) b.setAttribute('aria-pressed', b.dataset.mau == dang.mau); }
  hopSp.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mau) { dang.mau = +b.dataset.mau; veMau(); }
    if (b.id == 'sp-thu') { hopSp.close(); thuXe(xeThu(oXe.lay()), spCo[dang.id], dang.mau); } });
  const nhoXe = v => { toi = v; ghiXe(v); ve(); };
  hopSp.addEventListener('submit', e => { e.preventDefault(); if (!oXe.kiem()) return; const v = oXe.lay(); nhoXe(v); them({id: dang.id, xe: chuXeGoc(v), mau: dang.mau}); hopSp.close(); moDon(); });

  /* ---------- xe của khách ---------- */
  function chonTheoXe() { oToi = formXe($('#xe-toi-o'), toi); hopXe.showModal(); }
  const toiHang = () => $('#cua-hang').scrollIntoView();
  hopXe.addEventListener('submit', e => { e.preventDefault(); if (!oToi.kiem()) return; xe = 'toi'; loai = ''; nhoXe(oToi.lay()); hopXe.close(); toiHang(); });

  /* ---------- đơn đặt hàng ---------- */
  function them(d) { const c = don.find(q => ['id', 'xe', 'mau'].every(k => q[k] == d[k])); if (c) c.sl = Math.min(TOI_DA, c.sl + 1); else don.push({...d, sl: 1}); ghi(); }
  function ghi() { try { localStorage.apDon = JSON.stringify(don); } catch {} veDon(); }
  const phu = d => [dichXe(d.xe), d.mau ? T`màu ${MAU_MAM[d.mau].ten.toLowerCase()}` : ''].filter(Boolean).join(', ');
  const tong = () => { const co = don.filter(d => spCo[d.id].gia != null), t = co.reduce((a, d) => a + spCo[d.id].gia * d.sl, 0); return !co.length ? T('Garage báo giá') : tien(t) + (co.length < don.length ? T(' + phần báo giá') : ''); };
  const moTra = thanhToan({tien, veDon: () => moDon(), layDon: () => ({chuTong: tong(), tong: don.some(d => spCo[d.id].gia == null || spCo[d.id].tam) ? null : don.reduce((a, d) => a + spCo[d.id].gia * d.sl, 0),
    dong: don.map((d, i) => { const s = spCo[d.id]; return `${i + 1}. ${s.ten} (${s.don}) x${d.sl}, ${phu(d)}, ${s.gia == null ? T('Báo giá') : tien(s.gia * d.sl) + (s.tam ? ` (${T('giá tham khảo')})` : '')}`; })})});
  function veDon() {
    const n = don.reduce((a, d) => a + d.sl, 0); $('#dem-don').hidden = !n; $('#dem-don').textContent = n; $('#nut-don').setAttribute('aria-label', n ? T`Đơn hàng, ${n} món` : T('Đơn hàng'));
    $('#ds-don').innerHTML = don.map((d, i) => { const s = spCo[d.id]; return `<li><img src="${anh(s, d.mau)}" alt="" width="96" height="72"><div><b>${s.ten}</b><small>${sach(phu(d))}</small><div class="sl"><button type="button" data-i="${i}" data-d="-1" aria-label="${T`Bớt ${s.ten}`}">−</button><span>${d.sl}</span><button type="button" data-i="${i}" data-d="1" aria-label="${T`Thêm ${s.ten}`}"${d.sl >= TOI_DA ? ' disabled' : ''}>+</button><em>${s.gia == null ? T('Báo giá') : tien(s.gia * d.sl)}</em></div></div></li>`; }).join('') || `<li class="trong">${T('Đơn đang trống. Chọn sản phẩm trong Danh mục rồi bấm “Thêm vào đơn”.')}</li>`;
    $('#don-duoi').hidden = !don.length; if (!don.length) return;
    $('#don-tong').textContent = tong();
  }
  hopDon.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.d) { const {i, d} = b.dataset, q = don[+i]; q.sl += +d; const con = q.sl > 0; if (!con) don.splice(+i, 1); ghi(); (con && $(`#ds-don [data-i="${i}"][data-d="${d}"]:not(:disabled)`) || hopDon.querySelector('.dong')).focus(); }
    if (b.id == 'nut-tra') { hopDon.close(); moTra(); } });
  const moDon = () => { if (!hopDon.open) hopDon.showModal(); };
  $('#nut-don').onclick = moDon;

  ve(); veDon();
  return {
    chonTheoXe, moSp, moLoai(k) { loai = k; ve(); toiHang(); },
    // mở đúng sản phẩm ứng với mâm hoặc pô đang chọn trên xe 3D
    moTuXe(idXe, k, d) { const s = SP.find(q => q.loai == k && (k == 'mam' ? q.thu[0] == d.mam : q.thu == d.po)); if (s) moSp(s.id, idXe, d.mauMam); },
  };
}
