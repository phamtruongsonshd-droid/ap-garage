// Danh mục: bảng thả xuống ở đầu trang (máy tính), menu bên phải, và khung "Dịch vụ thêm"
import {LOAI, SP, DICH_VU} from './du-lieu-sp.js';
const $ = s => document.querySelector(s);

export function danhMuc({chonTheoXe, moLoai, moSp}) {
  const dau = $('#dau'), bang = $('#dm-bang'), nut = $('#nut-dm'), menu = $('#menu');
  bang.innerHTML = `<div class="dm-cot dm-xe"><p>${T('Chọn xe để xem phụ tùng lắp được.')}</p><button type="button" class="vien-vang" data-xe>${T('Chọn theo xe')}</button></div>`
    + LOAI.map(([k, t]) => { const ds = SP.filter(s => s.loai == k); return `<div class="dm-cot"><button type="button" data-het="${k}">${t}</button>${ds.length ? `<ul>${ds.map(s => `<li><button type="button" data-sp="${s.id}">${s.ten}</button></li>`).join('')}</ul>` : `<p>${T('Chưa có sản phẩm trên web.')}</p>`}</div>`; }).join('');
  $('#menu-than').innerHTML = `<a href="#nha">${T('Trang chủ')}</a><a href="#dich-vu">${T('Dịch vụ')}</a><a href="#cua-hang">${T('Danh mục')}</a><div class="menu-nhom"><button type="button" class="vang" data-xe>${T('Chọn theo xe')}</button>${LOAI.map(([k, t]) => `<button type="button" data-het="${k}">${t}</button>`).join('')}</div><a href="#cau-hinh">${T('Xe 3D')}</a><button type="button" data-gara>${T('Garage của bạn')}</button><button type="button" data-dat>${T('Đặt lịch')}</button>`;
  const mo = d => { bang.hidden = !d; nut.setAttribute('aria-expanded', d); dau.classList.toggle('mo', d); };
  nut.onclick = () => mo(bang.hidden);
  $('#nut-menu').onclick = () => { mo(false); menu.showModal(); };
  const chon = e => { const b = e.target.closest('button,a'); if (!b) return; const d = b.dataset; mo(false); if (menu.open && !('dat' in d)) menu.close();
    if ('xe' in d) chonTheoXe(); else if (d.sp) moSp(d.sp); else if (d.het) moLoai(d.het); else if ('gara' in d) $('#nut-gara').click(); };
  bang.addEventListener('click', chon); $('#menu-than').addEventListener('click', chon);
  menu.addEventListener('click', e => { if (e.target == menu || e.target.closest('.dong')) menu.close(); });
  document.addEventListener('click', e => { if (!bang.hidden && !dau.contains(e.target)) mo(false); });
  dau.addEventListener('click', e => { if (e.target.closest('a,[data-dat]')) mo(false); });
  dau.addEventListener('keydown', e => { if (e.key == 'Escape' && !bang.hidden) { mo(false); nut.focus(); } });
  $('#ds-lap').innerHTML = DICH_VU.map((d, i) => `<li id="dv-${i}"><b>${d.ten}</b><p>${d.ta}</p></li>`).join('');
}
