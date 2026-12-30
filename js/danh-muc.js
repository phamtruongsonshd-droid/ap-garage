// Thanh danh mục ở trang chủ: chọn theo xe, nhóm phụ tùng, lắp đặt và dịch vụ
import {LOAI, SP, DICH_VU} from './du-lieu-sp.js';
const $ = s => document.querySelector(s);
const MO_TA = {mam: 'Năm kiểu mâm, thử được trên xe 3D trước khi đặt.', po: 'Đầu pô nhiều chất liệu, thử được trên xe 3D.', phanh: 'Đĩa và má phanh thay thế.', than: 'Chi tiết thân vỏ bằng sợi carbon.'};

export function danhMuc({chonTheoXe, moLoai, moSp}) {
  const thanh = $('#danh-muc'), bang = $('#dm-bang'); let dang = '';
  const mui = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>', co = k => SP.some(s => s.loai == k);
  $('#dm-nut').innerHTML = `<button type="button" class="dm-xe" data-xe><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17v-4l2-6h12l2 6v4zM4 13h16M7 17v2M17 17v2M7.5 15h.01M16.5 15h.01"/></svg>Chọn theo xe</button>`
    + LOAI.map(([k, t]) => `<button type="button" data-k="${k}"${co(k) ? ' aria-expanded="false" aria-controls="dm-bang"' : ''}>${t}${co(k) ? mui : ''}</button>`).join('')
    + `<button type="button" data-k="dv" aria-expanded="false" aria-controls="dm-bang">Lắp đặt &amp; dịch vụ${mui}</button>`;
  function mo(k) { dang = k; bang.hidden = !k; for (const b of thanh.querySelectorAll('[aria-expanded]')) b.setAttribute('aria-expanded', b.dataset.k == k); if (!k) return;
    const dv = k == 'dv', ten = dv ? 'Lắp đặt &amp; dịch vụ' : LOAI.find(l => l[0] == k)[1];
    bang.innerHTML = `<div><h2>${ten}</h2><p>${dv ? 'Sơn, lắp đặt và chăm sóc xe tại garage.' : MO_TA[k] || ''}</p></div><ul>${dv ? DICH_VU.map((d, i) => `<li><a href="#dv-${i}">${d.ten}</a></li>`).join('') : SP.filter(s => s.loai == k).map(s => `<li><button type="button" data-sp="${s.id}">${s.ten}</button></li>`).join('') + `<li><button type="button" data-het="${k}">Xem cả nhóm</button></li>`}</ul>`; }
  thanh.addEventListener('click', e => { const b = e.target.closest('button,a'); if (!b) return; const d = b.dataset;
    if ('xe' in d) { mo(''); chonTheoXe(); } else if (d.sp) { mo(''); moSp(d.sp); } else if (d.het) { mo(''); moLoai(d.het); }
    else if (d.k) { if (b.hasAttribute('aria-expanded')) mo(dang == d.k ? '' : d.k); else { mo(''); moLoai(d.k); } } else mo(''); });
  document.addEventListener('click', e => { if (dang && !thanh.contains(e.target)) mo(''); });
  thanh.addEventListener('keydown', e => { if (e.key == 'Escape' && dang) { const b = thanh.querySelector(`[data-k="${dang}"]`); mo(''); b.focus(); } });
  $('#ds-lap').innerHTML = DICH_VU.map((d, i) => `<li id="dv-${i}"><b>${d.ten}</b><p>${d.ta}</p></li>`).join('');
}
