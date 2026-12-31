// Ô "Thanh toán": khách chọn cách nhận hàng (lắp tại garage, tới lấy, giao tận nơi), hãng vận chuyển và cách trả tiền.
// Web không nhận và không lưu số thẻ: khách trả trên trang của cổng thanh toán hoặc quét QR. Cài đặt ở THANH_TOAN, VAN_CHUYEN trong js/du-lieu-sp.js
import {LIEN_HE, VAN_CHUYEN, THANH_TOAN} from './du-lieu-sp.js';
import {sach} from './chon-xe.js';
import {loiSdt} from './dat-lich.js';

const $ = s => document.querySelector(s);
const NHAN = {lap: T('Lắp đặt tại garage'), lay: T('Tới garage lấy hàng'), ship: T('Giao tận nơi trong nước Úc')}, TRA = {the: T('Thẻ hoặc ví điện tử'), qr: T('Quét mã QR')};
const BANG = ['NSW', 'VIC', 'QLD', 'SA', 'WA', 'TAS', 'ACT', 'NT'];

// layDon() trả về {dong: các dòng của đơn, tong: tiền hàng AUD hoặc null nếu còn món chờ báo giá, chuTong}
export function thanhToan({layDon, tien, veDon}) {
  const hop = $('#tra'), form = $('#tra-form'), xong = $('#tra-xong'); let ma = '';
  const o = (n, v, chu, them = '') => `<label><input type="radio" name="${n}" value="${sach(v)}" required><span>${chu}${them}</span></label>`;
  $('#tra-nhan').innerHTML = Object.entries(NHAN).map(([k, t]) => o('nhan', k, t)).join('');
  $('#tra-dvc').innerHTML = VAN_CHUYEN.map(d => o('dvc', d.ten, d.ten, d.phi == null ? '' : ` <small>${tien(d.phi)}</small>`)).join('');
  $('#tra-cach').innerHTML = o('tra', 'the', TRA.the, '<img src="assets/logo/thanh-toan.svg" alt="Visa, Mastercard, American Express, Apple Pay, Google Pay" width="196" height="26">') + o('tra', 'qr', TRA.qr, `<small>${T('Bằng ứng dụng ngân hàng')}</small>`);
  form.bang.innerHTML = `<option value="">${T('Chọn')}</option>` + BANG.map(b => `<option>${b}</option>`).join('');
  const nhan = () => form.nhan.value, phi = () => nhan() == 'ship' ? VAN_CHUYEN.find(d => d.ten == form.dvc.value)?.phi ?? null : 0;
  const tongCuoi = () => { const {tong} = layDon(), p = phi(); return tong == null || p == null || !nhan() ? null : tong + p; };
  function capNhat() {
    const s = nhan() == 'ship'; $('#tra-ship').hidden = !s; $('#tra-ship').disabled = !s; form.sdt.setCustomValidity(loiSdt(form.sdt.value));
    $('#tra-luu').textContent = {lap: T('Garage hẹn ngày lắp và báo công lắp khi xác nhận đơn.'), lay: T('Garage báo khi hàng sẵn sàng để bạn tới lấy.'), ship: T('Mâm, capo và hàng nặng: garage kiểm tra hãng bạn chọn có nhận kích thước đó không.')}[nhan()] || '';
    $('#tra-tong').innerHTML = `<p class="don-tong"><span>${T('Tiền hàng')}</span><b>${layDon().chuTong}</b></p>${s ? `<p class="don-tong"><span>${T('Phí vận chuyển')}</span><b>${phi() == null ? T('Garage báo') : tien(phi())}</b></p>` : ''}${nhan() == 'lap' ? `<p class="don-tong"><span>${T('Công lắp')}</span><b>${T('Garage báo')}</b></p>` : ''}`;
  }
  const doi = sua => { form.hidden = !sua; xong.hidden = sua; hop.scrollTop = 0; };
  form.addEventListener('input', capNhat);
  hop.addEventListener('click', e => { if (e.target == hop || e.target.closest('.dong')) hop.close(); });
  $('#tra-ve').onclick = () => { hop.close(); veDon(); };

  form.addEventListener('submit', e => { e.preventDefault(); const v = k => form[k].value.trim(), d = layDon(), tongTra = tongCuoi(), {dienThoai: t, email: m} = LIEN_HE;
    ma ||= 'AP-' + Array.from(crypto.getRandomValues(new Uint8Array(6)), n => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n % 32]).join('');
    const ship = nhan() == 'ship', dong = [[T('Mã đơn'), ma], [T('Tên'), v('ten')], [T('Số điện thoại'), v('sdt')], ['Email', v('email')], [T('Nhận hàng'), NHAN[nhan()]],
      ...(ship ? [[T('Vận chuyển'), v('dvc')], [T('Địa chỉ'), `${v('dc')}, ${v('sub')} ${v('bang')} ${v('pc')}`], [T('Phí vận chuyển'), phi() == null ? T('Garage báo') : tien(phi())]] : []), ...(nhan() == 'lap' ? [[T('Công lắp'), T('Garage báo')]] : []),
      [T('Cách thanh toán'), TRA[v('tra')]], [T('Tiền hàng'), d.chuTong]];
    const chu = [T('Đơn phụ tùng AP Garage'), ...d.dong, ...dong.map(x => x.join(': '))].join('\n'), url = encodeURIComponent(chu), so = t.replace(/[^\d+]/g, '');
    // chỉ cho trả ngay khi đã biết đủ tiền; còn lại garage xác nhận rồi gửi liên kết hoặc mã QR
    const the = v('tra') == 'the', san = tongTra != null && (the ? THANH_TOAN.the : THANH_TOAN.qr);
    const tra = san ? `<div class="tra-ngay"><p>${T`Số tiền ${`<b>${tien(tongTra)}</b>`}, nội dung ghi ${`<b>${ma}</b>`}`}</p>${the ? `<div class="sp-nut"><a class="chinh" href="${sach(THANH_TOAN.the)}" target="_blank" rel="noopener">${T('Trả bằng thẻ')}</a></div>` : `<img src="${sach(THANH_TOAN.qr)}" alt="${T('Mã QR thanh toán')}" width="220" height="220"><p>${sach(THANH_TOAN.tenQr)}</p>`}</div>` : '';
    const sau = san ? '' : ' ' + (the ? T('Bạn chưa bị trừ tiền: garage xác nhận tổng tiền rồi gửi liên kết trả thẻ cho bạn.') : T('Bạn chưa bị trừ tiền: garage xác nhận tổng tiền rồi gửi mã QR cho bạn.'));
    xong.innerHTML = `<dl>${dong.map(([a, b]) => `<div><dt>${a}</dt><dd>${sach(b)}</dd></div>`).join('')}</dl><p class="nho">${t || m ? T('Còn một bước: bấm nút dưới để gửi đơn cho garage.') : T('Đơn chưa được gửi. Bạn sao chép rồi gửi cho garage nhé.')}${sau}</p>${tra}
      <div class="sp-nut">${m ? `<a class="chinh" href="mailto:${m}?subject=${encodeURIComponent(T`Đơn phụ tùng ${ma}`)}&body=${url}">${T('Gửi qua email')}</a>` : ''}${t ? `<a class="chinh" href="sms:${so}?&body=${url}">${T('Gửi tin nhắn')}</a>` : ''}<button type="button" id="chep-don"${t || m ? '' : ' class="chinh"'}>${T('Sao chép đơn')}</button><button type="button" data-sua>${T('Sửa lại')}</button></div>`;
    xong.onclick = async e => { const b = e.target.closest('button'); if (!b) return; if ('sua' in b.dataset) { doi(true); form.ten.focus(); return; }
      let ok = true; try { await navigator.clipboard.writeText(chu); } catch { ok = false; } b.textContent = ok ? T('Đã sao chép') : T('Trình duyệt chặn sao chép'); setTimeout(() => { b.textContent = T('Sao chép đơn'); }, 1800); };
    doi(false); hop.querySelector('.dong').focus({preventScroll: true}); });
  return () => { ma = ''; capNhat(); doi(true); hop.showModal(); };
}
