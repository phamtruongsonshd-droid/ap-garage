// Ô "Đặt lịch": khách điền tên, số điện thoại, email, dịch vụ, ngày giờ, ghi chú rồi gửi cho garage qua email hoặc tin nhắn.
// Số điện thoại và email nhận lịch lấy từ LIEN_HE trong js/du-lieu-sp.js
import {LIEN_HE, DICH_VU, DICH_VU_CHINH} from './du-lieu-sp.js';
import {docXe, chuXe, sach} from './chon-xe.js';

const $ = s => document.querySelector(s), hai = n => String(n).padStart(2, '0');
export const loiSdt = v => { const n = v.replace(/\D/g, '').length; return v && (n < 8 || n > 15 || /[^\d\s+().-]/.test(v)) ? 'Số điện thoại chưa đúng, bạn xem lại nhé.' : ''; };
export function datLich() {
  const hop = $('#lich'), form = $('#lich-form'), xong = $('#lich-xong'), {dienThoai: t, email: m} = LIEN_HE, so = t.replace(/[^\d+]/g, '');
  $('#lich-goi').innerHTML = t || m ? `<p class="nh">Liên hệ trực tiếp</p><div class="sp-nut">${t ? `<a href="tel:${so}">Gọi ${sach(t)}</a>` : ''}${m ? `<a href="mailto:${m}">Email garage</a>` : ''}</div>` : '';
  // danh sách chọn = DICH_VU_CHINH + DICH_VU trong js/du-lieu-sp.js
  $('#lich-dv div').innerHTML = [...DICH_VU_CHINH, ...DICH_VU.map(d => d.ten)].map(d => `<label><input type="checkbox" name="dv" value="${sach(d)}"><span>${sach(d)}</span></label>`).join('');
  const oDv = [...form.querySelectorAll('[name=dv]')], dvChon = () => oDv.filter(o => o.checked).map(o => o.value);
  const doi = sua => { form.hidden = !sua; xong.hidden = sua; };
  // nút có data-dat mở ô này; data-dat="A;B" thì chọn sẵn dịch vụ A và B
  const mo = (chon = []) => { const n = new Date(); form.ngay.min = `${n.getFullYear()}-${hai(n.getMonth() + 1)}-${hai(n.getDate())}`; if (chon.length) for (const o of oDv) o.checked = chon.includes(o.value); kiem(); doi(true); document.querySelector('#menu[open]')?.close(); hop.showModal(); hop.scrollTop = 0; };
  document.addEventListener('click', e => { const b = e.target.closest('[data-dat]'); if (b) mo(b.dataset.dat.split(';').filter(Boolean)); });
  // nút gọi (nổi trên điện thoại, đầu trang): có số thì gọi luôn, chưa có số thì mở ô Đặt lịch
  for (const goi of document.querySelectorAll('[data-lien-he]')) if (t) { goi.href = `tel:${so}`; goi.setAttribute('aria-label', `Gọi garage ${t}`); } else goi.onclick = e => { e.preventDefault(); mo(); };
  $('#cuoi-lh').insertAdjacentHTML('beforeend', '<button type="button" data-dat>Đặt lịch</button>' + (t ? `<a href="tel:${so}">${sach(t)}</a>` : '') + (m ? `<a href="mailto:${m}">Email</a>` : ''));
  hop.addEventListener('click', e => { if (e.target == hop || e.target.closest('.dong')) hop.close(); });
  const kiem = () => { oDv[0].setCustomValidity(dvChon().length ? '' : 'Bạn chọn ít nhất một dịch vụ nhé.'); const {ngay, gio, sdt} = form;
    sdt.setCustomValidity(loiSdt(sdt.value));
    gio.setCustomValidity(ngay.value && gio.value && new Date(`${ngay.value}T${gio.value}`) < new Date() ? 'Giờ này đã qua, bạn chọn giờ khác nhé.' : ''); };
  form.addEventListener('input', kiem); kiem();
  form.addEventListener('submit', e => { e.preventDefault(); const v = k => form[k].value.trim(), [y, th, ng] = v('ngay').split('-'), xe = docXe();
    const dong = [['Tên', v('ten')], ['Số điện thoại', v('sdt')], ['Email', v('email')], ['Dịch vụ', dvChon().join('; ')], ['Lịch hẹn', `${v('gio')} ngày ${ng}/${th}/${y}`], ...(xe ? [['Xe', chuXe(xe)]] : []), ...(v('ghichu') ? [['Ghi chú', v('ghichu')]] : [])];
    const chu = ['Đặt lịch AP Garage', ...dong.map(d => d.join(': '))].join('\n'), ma = encodeURIComponent(chu);
    xong.innerHTML = `<dl>${dong.map(([a, b]) => `<div><dt>${a}</dt><dd>${sach(b)}</dd></div>`).join('')}</dl><p class="nho">${t || m ? 'Còn một bước: bấm nút dưới để gửi cho garage. Lịch chỉ chắc chắn khi garage xác nhận lại.' : 'Lịch chưa được gửi. Bạn sao chép rồi gửi cho garage nhé.'}</p>
      <div class="sp-nut">${m ? `<a class="chinh" href="mailto:${m}?subject=${encodeURIComponent('Đặt lịch AP Garage')}&body=${ma}">Gửi qua email</a>` : ''}${t ? `<a class="chinh" href="sms:${so}?&body=${ma}">Gửi tin nhắn</a>` : ''}<button type="button" data-chep${t || m ? '' : ' class="chinh"'}>Sao chép</button><button type="button" data-sua>Sửa lại</button></div>`;
    xong.onclick = async e => { const b = e.target.closest('button'); if (!b) return; if ('sua' in b.dataset) { doi(true); form.ten.focus(); return; }
      let ok = true; try { await navigator.clipboard.writeText(chu); } catch { ok = false; } b.textContent = ok ? 'Đã sao chép' : 'Trình duyệt chặn sao chép'; setTimeout(() => { b.textContent = 'Sao chép'; }, 1800); };
    doi(false); xong.querySelector('.sp-nut > *').focus(); });
}
