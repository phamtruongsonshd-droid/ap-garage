// Ô "Thanh toán": khách chọn cách nhận hàng (lắp tại garage, tới lấy, giao tận nơi), hãng vận chuyển và cách trả tiền.
// Web không nhận và không lưu số thẻ: khách trả trên trang của cổng thanh toán hoặc quét QR. Cài đặt ở THANH_TOAN, VAN_CHUYEN trong js/du-lieu-sp.js
import {LIEN_HE, VAN_CHUYEN, THANH_TOAN} from './du-lieu-sp.js';
import {sach} from './chon-xe.js';
import {loiSdt} from './dat-lich.js';

const $ = s => document.querySelector(s);
const NHAN = {lap: 'Lắp đặt tại garage', lay: 'Tới garage lấy hàng', ship: 'Giao tận nơi trong nước Úc'}, TRA = {the: 'Thẻ hoặc ví điện tử', qr: 'Quét mã QR'};
const BANG = ['NSW', 'VIC', 'QLD', 'SA', 'WA', 'TAS', 'ACT', 'NT'];

// layDon() trả về {dong: các dòng của đơn, tong: tiền hàng AUD hoặc null nếu còn món chờ báo giá, chuTong}
export function thanhToan({layDon, tien, veDon}) {
  const hop = $('#tra'), form = $('#tra-form'), xong = $('#tra-xong'); let ma = '';
  const o = (n, v, chu, them = '') => `<label><input type="radio" name="${n}" value="${sach(v)}" required><span>${chu}${them}</span></label>`;
  $('#tra-nhan').innerHTML = Object.entries(NHAN).map(([k, t]) => o('nhan', k, t)).join('');
  $('#tra-dvc').innerHTML = VAN_CHUYEN.map(d => o('dvc', d.ten, d.ten, d.phi == null ? '' : ` <small>${tien(d.phi)}</small>`)).join('');
  $('#tra-cach').innerHTML = o('tra', 'the', TRA.the, '<img src="assets/logo/thanh-toan.svg" alt="Visa, Mastercard, American Express, Apple Pay, Google Pay" width="196" height="26">') + o('tra', 'qr', TRA.qr, '<small>Bằng ứng dụng ngân hàng</small>');
  form.bang.innerHTML = '<option value="">Chọn</option>' + BANG.map(b => `<option>${b}</option>`).join('');
  const nhan = () => form.nhan.value, phi = () => nhan() == 'ship' ? VAN_CHUYEN.find(d => d.ten == form.dvc.value)?.phi ?? null : 0;
  const tongCuoi = () => { const {tong} = layDon(), p = phi(); return tong == null || p == null || !nhan() ? null : tong + p; };
  function capNhat() {
    const s = nhan() == 'ship'; $('#tra-ship').hidden = !s; $('#tra-ship').disabled = !s; form.sdt.setCustomValidity(loiSdt(form.sdt.value));
    $('#tra-luu').textContent = {lap: 'Garage hẹn ngày lắp và báo công lắp khi xác nhận đơn.', lay: 'Garage báo khi hàng sẵn sàng để bạn tới lấy.', ship: 'Mâm, capo và hàng nặng: garage kiểm tra hãng bạn chọn có nhận kích thước đó không.'}[nhan()] || '';
    $('#tra-tong').innerHTML = `<p class="don-tong"><span>Tiền hàng</span><b>${layDon().chuTong}</b></p>${s ? `<p class="don-tong"><span>Phí vận chuyển</span><b>${phi() == null ? 'Garage báo' : tien(phi())}</b></p>` : ''}${nhan() == 'lap' ? '<p class="don-tong"><span>Công lắp</span><b>Garage báo</b></p>' : ''}`;
  }
  const doi = sua => { form.hidden = !sua; xong.hidden = sua; hop.scrollTop = 0; };
  form.addEventListener('input', capNhat);
  hop.addEventListener('click', e => { if (e.target == hop || e.target.closest('.dong')) hop.close(); });
  $('#tra-ve').onclick = () => { hop.close(); veDon(); };

  form.addEventListener('submit', e => { e.preventDefault(); const v = k => form[k].value.trim(), d = layDon(), T = tongCuoi(), {dienThoai: t, email: m} = LIEN_HE;
    ma ||= 'AP-' + Array.from(crypto.getRandomValues(new Uint8Array(6)), n => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n % 32]).join('');
    const ship = nhan() == 'ship', dong = [['Mã đơn', ma], ['Tên', v('ten')], ['Số điện thoại', v('sdt')], ['Email', v('email')], ['Nhận hàng', NHAN[nhan()]],
      ...(ship ? [['Vận chuyển', v('dvc')], ['Địa chỉ', `${v('dc')}, ${v('sub')} ${v('bang')} ${v('pc')}`], ['Phí vận chuyển', phi() == null ? 'Garage báo' : tien(phi())]] : []), ...(nhan() == 'lap' ? [['Công lắp', 'Garage báo']] : []),
      ['Thanh toán', TRA[v('tra')]], ['Tiền hàng', d.chuTong]];
    const chu = ['Đơn phụ tùng AP Garage', ...d.dong, ...dong.map(x => x.join(': '))].join('\n'), url = encodeURIComponent(chu), so = t.replace(/[^\d+]/g, '');
    // chỉ cho trả ngay khi đã biết đủ tiền; còn lại garage xác nhận rồi gửi liên kết hoặc mã QR
    const the = v('tra') == 'the', san = T != null && (the ? THANH_TOAN.the : THANH_TOAN.qr);
    const tra = san ? `<div class="tra-ngay"><p>Số tiền <b>${tien(T)}</b>, nội dung ghi <b>${ma}</b></p>${the ? `<div class="sp-nut"><a class="chinh" href="${sach(THANH_TOAN.the)}" target="_blank" rel="noopener">Trả bằng thẻ</a></div>` : `<img src="${sach(THANH_TOAN.qr)}" alt="Mã QR thanh toán" width="220" height="220"><p>${sach(THANH_TOAN.tenQr)}</p>`}</div>` : '';
    const sau = san ? '' : ` Bạn chưa bị trừ tiền: garage xác nhận tổng tiền rồi gửi ${the ? 'liên kết trả thẻ' : 'mã QR'} cho bạn.`;
    xong.innerHTML = `<dl>${dong.map(([a, b]) => `<div><dt>${a}</dt><dd>${sach(b)}</dd></div>`).join('')}</dl><p class="nho">${t || m ? 'Còn một bước: bấm nút dưới để gửi đơn cho garage.' : 'Đơn chưa được gửi. Bạn sao chép rồi gửi cho garage nhé.'}${sau}</p>${tra}
      <div class="sp-nut">${m ? `<a class="chinh" href="mailto:${m}?subject=${encodeURIComponent('Đơn phụ tùng ' + ma)}&body=${url}">Gửi qua email</a>` : ''}${t ? `<a class="chinh" href="sms:${so}?&body=${url}">Gửi tin nhắn</a>` : ''}<button type="button" id="chep-don"${t || m ? '' : ' class="chinh"'}>Sao chép đơn</button><button type="button" data-sua>Sửa lại</button></div>`;
    xong.onclick = async e => { const b = e.target.closest('button'); if (!b) return; if ('sua' in b.dataset) { doi(true); form.ten.focus(); return; }
      let ok = true; try { await navigator.clipboard.writeText(chu); } catch { ok = false; } b.textContent = ok ? 'Đã sao chép' : 'Trình duyệt chặn sao chép'; setTimeout(() => { b.textContent = 'Sao chép đơn'; }, 1800); };
    doi(false); hop.querySelector('.dong').focus({preventScroll: true}); });
  return () => { ma = ''; capNhat(); doi(true); hop.showModal(); };
}
