// Bộ chọn xe của khách: hãng (kèm logo), dòng, năm, mã, màu. Dùng ở trang sản phẩm và nút "Chọn theo xe"
import {HANG_XE, MAU_XE, NAM_DAU, NAM_CUOI} from './du-lieu-hang.js';

const $ = s => document.querySelector(s), KHAC = '*';
export const sach = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const boDau = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const hangCo = Object.fromEntries(HANG_XE.map((h, i) => [h.id, {...h, i}]));
const logo = h => `<i class="lg" style="--x:${h.i % 10};--y:${h.i / 10 | 0}"></i>`;

/* v = {h: hãng, d: dòng, n: năm, m: mã, c: màu, k: chữ khách tự nhập} */
const dongCua = v => hangCo[v?.h]?.dong.find(d => d.ten == v.d);
const doiCua = (v) => (dongCua(v)?.doi || []).filter(q => v.n >= q.a && v.n <= q.b);
export const xeDu = v => !!(v && v.n && (dongCua(v) || (v.k && (v.h == KHAC || hangCo[v.h]))));
// chuXeGoc: tên xe để lưu trong đơn, luôn bằng tiếng Việt; dichXe đổi sang tiếng đang xem
export const chuXeGoc = v => [v.h == KHAC ? '' : hangCo[v.h].ten, dongCua(v) ? v.d : v.k, v.m ? `(${v.m})` : '', v.n].filter(Boolean).join(' ') + (v.c ? `, màu ${v.c.toLowerCase()}` : '');
const maXe = m => m.replace(/Đời (đầu|\d)|J01 \(điện\)/g, x => T(x)), tenMau = m => TIENG == 'en' && m == 'Vàng' ? T('Vàng (màu xe)') : T(m);
export const dichXe = s => TIENG == 'vi' ? s : maXe(s).replace(/, màu ([^,]+)$/, (x, c) => { const m = MAU_XE.find(q => q[0].toLowerCase() == c); return m ? ', ' + tenMau(m[0]).toLowerCase() : x; });
export const chuXe = v => dichXe(chuXeGoc(v));
export const logoXe = v => hangCo[v?.h] ? logo(hangCo[v.h]) : '';
// năm chiếc có mô hình 3D trên web
const BA_D = [['m4', 'bmw', 'M4', /G82/], ['m8', 'bmw', 'M8', /./], ['g63', 'mercedes-benz', 'G-Class', /W463A|W465/], ['gtbs', 'mercedes-benz', 'AMG GT', /C190/], ['one', 'mercedes-benz', 'AMG ONE', /./]];
export const xe3D = v => BA_D.find(([, h, d, m]) => v && v.h == h && v.d == d && m.test(v.m || ''))?.[0] || '';
export const tu3D = id => { const b = BA_D.find(q => q[0] == id); return b && {h: b[1], d: b[2], m: hangCo[b[1]].dong.find(d => d.ten == b[2]).doi.find(q => b[3].test(q.ma)).ma}; };
export const docXe = () => { try { const v = JSON.parse(localStorage.apXe); return xeDu(v) ? v : null; } catch { return null; } };
export const ghiXe = v => { try { localStorage.apXe = JSON.stringify(v); } catch {} };

/* ---------- bảng chọn hãng ---------- */
let xongHang = null; const hop = $('#hang'), tim = $('#hang-tim');
function veHang() { const t = boDau(tim.value.trim()), ds = HANG_XE.filter(h => boDau(h.ten + ' ' + h.id).includes(t));
  $('#ds-hang').innerHTML = ds.map(h => `<li><button type="button" data-h="${h.id}">${logo(hangCo[h.id])}<span>${h.ten}</span></button></li>`).join('') + `<li><button type="button" data-h="${KHAC}"><i class="lg khac">?</i><span>${T('Hãng khác')}</span></button></li>`; }
tim.oninput = veHang;
tim.onkeydown = e => { if (e.key == 'Enter') { e.preventDefault(); $('#ds-hang button')?.click(); } };
hop.addEventListener('click', e => { if (e.target == hop || e.target.closest('.dong')) return hop.close(); const b = e.target.closest('[data-h]'); if (b) { hop.close(); xongHang?.(b.dataset.h); } });

/* ---------- các ô chọn ---------- */
// o: thẻ chứa, dau: xe đang có, doi(v): gọi mỗi khi khách đổi. Trả về {lay(), kiem()}
export function formXe(o, dau, doi) {
  const v = {...dau};
  const chon = (id, ten, ds, dang, trong, them = '') => `<label>${ten}<select data-o="${id}"${them}><option value="">${trong}</option>${ds.map(([a, b]) => `<option value="${sach(a)}"${a == dang ? ' selected' : ''}>${sach(b)}</option>`).join('')}</select></label>`;
  function ve() {
    const h = hangCo[v.h], d = dongCua(v), tuNhap = v.h == KHAC || v.d == KHAC, coXe = d || tuNhap;
    // chỉ để những năm dòng xe đó có bán, từ 2010 tới 2027
    const cacNam = []; for (let n = NAM_CUOI; n >= NAM_DAU; n--) if (!d || d.doi.some(q => n >= q.a && n <= q.b)) cacNam.push([n, n]);
    if (v.n && !cacNam.some(([n]) => n == v.n)) v.n = 0;
    const doiXe = v.n ? doiCua(v) : d?.doi || [], ma = [...new Set(doiXe.map(q => q.ma).filter(Boolean))];
    if (v.m && v.m != KHAC && !ma.includes(v.m)) v.m = ''; if (!v.m && v.n && ma.length == 1) v.m = ma[0];
    const mau = MAU_XE.find(m => m[0] == v.c);
    o.innerHTML = `<button type="button" class="chon-hang" data-mo aria-haspopup="dialog">${h ? logo(h) : ''}<span>${h ? h.ten : v.h == KHAC ? T('Hãng khác') : T('Chọn hãng xe')}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></button>
      ${h ? chon('d', T('Dòng xe'), [...h.dong.map(q => [q.ten, q.ten]), [KHAC, T('Dòng khác…')]], v.d, T('Chọn dòng xe')) : ''}
      ${tuNhap ? `<label>${v.h == KHAC ? T('Hãng, dòng và mã xe') : T('Dòng và mã xe')}<input data-o="k" maxlength="60" autocomplete="off" value="${sach(v.k)}" placeholder="${v.h == KHAC ? T('Ví dụ: Hino 300') : T('Ghi như trên giấy đăng ký')}"></label>` : ''}
      ${coXe ? chon('n', T('Năm sản xuất'), cacNam, v.n, T('Chọn năm')) : ''}
      ${d && ma.length ? chon('m', T('Mã xe'), ma.map(m => [m, maXe(m)]), v.m, T('Chưa rõ mã')) : ''}
      ${coXe ? `<label>${T('Màu xe')}<span class="o-mau"><i${mau ? ` style="--m:${mau[1]}"` : ''}></i>${chon('c', '', MAU_XE.map(m => [m[0], tenMau(m[0])]), v.c, T('Chọn màu')).replace(/^<label>|<\/label>$/g, '')}</span></label>` : ''}
      <p class="loi" role="alert"></p>`;
  }
  const bao = () => doi?.(lay()), lay = () => ({h: v.h, d: v.d, n: +v.n || 0, m: v.m || '', c: v.c || '', k: (v.h == KHAC || v.d == KHAC) ? (v.k || '').trim() : ''});
  o.onclick = e => { if (!e.target.closest('[data-mo]')) return; tim.value = ''; veHang(); hop.showModal(); if (matchMedia('(pointer: fine)').matches) tim.focus(); else $('#hang .dong').focus();
    xongHang = id => { if (id != v.h) Object.assign(v, {h: id, d: '', n: 0, m: '', c: '', k: ''}); ve(); bao(); o.querySelector('select,input')?.focus(); }; };
  o.oninput = e => { const k = e.target.dataset.o; if (k == 'k') { v.k = e.target.value; bao(); } };
  o.onchange = e => { const k = e.target.dataset.o; if (!k || k == 'k') return; v[k] = k == 'n' ? +e.target.value : e.target.value; if (k == 'd') { v.m = ''; v.k = ''; } ve(); o.querySelector(`[data-o="${k}"]`)?.focus(); bao(); };
  ve();
  return {lay, kiem() { const x = lay(); if (xeDu(x)) return true; const [t, s] = !x.h ? [T('Bạn chọn hãng xe trước nhé.'), '[data-mo]'] : x.h != KHAC && !x.d ? [T('Bạn chọn dòng xe nhé.'), '[data-o=d]'] : !dongCua(x) && !x.k ? [T('Bạn ghi tên xe vào ô này nhé.'), '[data-o=k]'] : [T('Bạn chọn năm sản xuất nhé.'), '[data-o=n]'];
    o.querySelector('.loi').textContent = t; o.querySelector(s)?.focus(); return false; }};
}
