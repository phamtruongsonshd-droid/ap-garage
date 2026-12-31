// ===== SỬA SẢN PHẨM Ở ĐÂY =====
// gia: giá AUD, ví dụ 1999 hoặc 199.9. Để null thì web ghi "Báo giá".
// tam: true nếu giá chỉ để tham khảo: web ghi rõ "giá tham khảo" và chưa cho trả tiền ngay. Có giá thật thì sửa gia rồi xoá tam.
// het: true nếu tạm hết hàng (vẫn hiện nhưng không thêm vào đơn được).
// xe: mã các xe 3D chắc chắn lắp được (m4, m8, g63, gtbs, one). Xe khác vẫn đặt được, web ghi rõ garage sẽ kiểm tra độ vừa.
// thu: [kiểu, màu] của mâm hoặc số thứ tự pô trong js/do-xe.js, dùng cho nút "Thử trên xe 3D".
// Hình: assets/phu-tung/<id>.webp, riêng mâm có hình cho từng màu: <id>-<số màu>.webp

// Điền số điện thoại hoặc email của garage thì đơn hàng và ô Đặt lịch tự hiện nút gửi, nút gọi. Để trống thì khách chỉ sao chép được.
export const LIEN_HE = {dienThoai: '', email: ''};

// Thanh toán. Web không nhận số thẻ, khách trả trên trang của cổng thanh toán. Để trống thì garage tự gửi liên kết hoặc mã QR sau khi xác nhận đơn.
// the: liên kết trả thẻ (ví dụ Stripe Payment Link loại khách tự nhập số tiền). qr: đường dẫn ảnh mã QR của garage, tenQr: tên người nhận hiện dưới mã.
export const THANH_TOAN = {the: '', qr: '', tenQr: ''};
// Hãng vận chuyển trong nước Úc. phi: phí AUD cho cả đơn, để null thì web ghi "Garage báo".
export const VAN_CHUYEN = ['Australia Post', 'StarTrack', 'CouriersPlease', 'Aramex', 'FedEx / TNT', 'DHL', 'Team Global Express', 'Direct Freight Express', 'Allied Express'].map(ten => ({ten, phi: null}));

// den, noi: chưa có sản phẩm, thêm vào SP bên dưới với loai: 'den' hoặc 'noi' là tự hiện
export const LOAI = dich([['den', 'Đèn xe'], ['than', 'Thân vỏ'], ['noi', 'Nội thất'], ['mam', 'Mâm'], ['po', 'Pô'], ['phanh', 'Phanh']]);

// Dịch vụ chính, tên hiện trong ô Đặt lịch. Đổi tên ở đây thì đổi luôn data-dat của thẻ dịch vụ trong index.html
export const DICH_VU_CHINH = dich(['Độ xe', 'Sửa chữa, bảo dưỡng', 'Động cơ', 'Green Slip (CTP)', 'Pink Slip (eSafety)']);
// Khung "Dịch vụ thêm" ở phần Dịch vụ
export const DICH_VU = dich([
  {ten: 'Sơn xe', ta: 'Sơn chi tiết thân vỏ và phụ tùng theo màu xe.'},
  {ten: 'Lắp đặt', ta: 'Lắp mâm, pô, phanh và chi tiết thân vỏ tại garage.'},
  {ten: 'Nhận hàng tại garage', ta: 'Đặt trước rồi tới garage lấy phụ tùng.'},
  {ten: 'Chăm sóc xe', ta: 'Rửa, đánh bóng và vệ sinh nội thất.'},
  {ten: 'Làm lấy ngay', ta: 'Chờ tại chỗ với những món lắp nhanh, nên hẹn trước.'},
  {ten: 'Chụp ảnh xe', ta: 'Chụp lại xe sau khi hoàn thiện.'},
]);

const TAT_CA = ['m4', 'm8', 'g63', 'gtbs', 'one'];
const LUU_MAM = ['Garage đo lại cỡ mâm, số ốc và độ lệch (offset) theo xe trước khi đặt.', 'Mâm chưa gồm lốp và cảm biến áp suất lốp.'];
const LUU_PO = ['Đây là đầu pô, không phải cả hệ thống ống xả.', 'Garage đo đường kính ống trước khi đặt.'];
export const SP = dich([
  {id: 'mam-1', loai: 'mam', ten: 'Mâm 5 chấu kép', don: 'Bộ 4 mâm', gia: null, xe: TAT_CA, thu: [1, 1], ta: 'Năm cặp chấu mảnh, dáng thể thao. Khe rộng nên rửa mâm nhanh.', luu: LUU_MAM},
  {id: 'mam-2', loai: 'mam', ten: 'Mâm 10 chấu mảnh', don: 'Bộ 4 mâm', gia: null, xe: TAT_CA, thu: [2, 2], ta: 'Mười chấu thẳng kiểu mâm rèn, để lộ trọn bộ phanh phía sau.', luu: LUU_MAM},
  {id: 'mam-3', loai: 'mam', ten: 'Mâm lưới chữ Y', don: 'Bộ 4 mâm', gia: null, xe: TAT_CA, thu: [3, 3], ta: 'Chấu tách nhánh chữ Y theo phong cách xe đua GT.', luu: LUU_MAM},
  {id: 'mam-4', loai: 'mam', ten: 'Mâm 7 chấu bản to', don: 'Bộ 4 mâm', gia: null, xe: TAT_CA, thu: [4, 4], ta: 'Kiểu monoblock cổ điển, chấu dày và mặt mâm đầy đặn.', luu: LUU_MAM},
  {id: 'mam-5', loai: 'mam', ten: 'Mâm quạt gió', don: 'Bộ 4 mâm', gia: null, xe: TAT_CA, thu: [5, 1], ta: 'Mười bốn cánh cong xếp như quạt, mặt mâm gần kín.', luu: LUU_MAM},
  {id: 'po-1', loai: 'po', ten: 'Đầu pô titan cháy xanh', don: 'Bộ theo xe', gia: 499, tam: true, xe: TAT_CA, thu: 1, ta: 'Màu chuyển từ vàng sang tím và xanh dọc thân ống.', luu: LUU_PO},
  {id: 'po-2', loai: 'po', ten: 'Đầu pô sợi carbon', don: 'Bộ theo xe', gia: 499, tam: true, xe: TAT_CA, thu: 2, ta: 'Vỏ carbon phủ bóng, lõi trong bằng inox.', luu: LUU_PO},
  {id: 'po-3', loai: 'po', ten: 'Đầu pô inox vát chéo', don: 'Bộ theo xe', gia: 499, tam: true, xe: TAT_CA, thu: 3, ta: 'Miệng ống cắt xéo, inox đánh bóng.', luu: LUU_PO},
  {id: 'po-4', loai: 'po', ten: 'Đầu pô đen viền đồng', don: 'Bộ theo xe', gia: 499, tam: true, xe: TAT_CA, thu: 4, ta: 'Thân phủ đen mờ, viền miệng màu đồng.', luu: LUU_PO},
  {id: 'dia-phanh', loai: 'phanh', ten: 'Đĩa phanh khoan lỗ', don: 'Cặp 2 đĩa', gia: null, xe: ['m4', 'm8', 'g63'], ta: 'Đĩa thép thông gió, mặt khoan lỗ, bát đĩa màu đen.', luu: ['Cho xe đang dùng đĩa thép. Xe có phanh gốm carbon cần loại khác.', 'Nên thay cùng má phanh mới.']},
  {id: 'ma-phanh', loai: 'phanh', ten: 'Má phanh', don: 'Bộ 1 trục', gia: null, xe: ['m4', 'm8', 'g63', 'gtbs'], ta: 'Má phanh thay thế cho trục trước hoặc trục sau.', luu: ['Ghi rõ trục trước hay trục sau khi gửi đơn.', 'Loại má tuỳ xe dùng đĩa thép hay đĩa gốm carbon.']},
  {id: 'capo', loai: 'than', ten: 'Capo carbon', don: 'Một tấm', gia: null, xe: ['m8', 'g63'], ta: 'Nắp capo vỏ sợi carbon, phủ bóng trong. Hình chụp bản cho M8.', luu: ['Cần ướm thử và chỉnh khe hở trước khi lắp hẳn.']},
]);
