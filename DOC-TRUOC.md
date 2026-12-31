# AP Garage

Website tĩnh, không cần build. Xem trên máy: `npx http-server ap-garage -p 8127` rồi mở http://localhost:8127 (không mở thẳng index.html được vì trình duyệt chặn nạp mô hình 3D từ file).

- Sửa tên xe, thông số, màu sơn: `js/du-lieu.js`
- Sản phẩm mục Phụ tùng (tên, giá, xe lắp được, hết hàng) và số điện thoại, email nhận đơn: `js/du-lieu-sp.js`. Giá để `null` thì web ghi "Báo giá".
- Danh sách hãng, dòng, mã, năm và màu xe khách chọn: `js/du-lieu-hang.js`. Thêm hãng thì dựng lại tấm logo `assets/logo/hang.webp` bằng `cong-cu/tao-logo-hang.mjs`.
- Bảng Danh mục ở đầu trang và menu: `js/danh-muc.js`, lấy từ `LOAI`, `SP`. Ba thẻ dịch vụ: mục `#dich-vu` trong `index.html`. Khung Dịch vụ thêm: `DICH_VU` trong `js/du-lieu-sp.js`.
- Dải ảnh khám phá xe 3D: `assets/anh-xe/*.webp`, chụp bằng `cong-cu/chup-anh-xe.mjs`.
- Ô Đặt lịch trang chủ: `js/dat-lich.js`, gửi tới số điện thoại và email trong `LIEN_HE` (`js/du-lieu-sp.js`).
- Ô Thanh toán: `js/thanh-toan.js`. Liên kết trả thẻ, ảnh mã QR, danh sách hãng vận chuyển và phí: `THANH_TOAN`, `VAN_CHUYEN` trong `js/du-lieu-sp.js`. Không đặt ô nhập số thẻ trên web.
- Hình sản phẩm: `assets/phu-tung/<id>.webp`, chụp từ mô hình 3D bằng `cong-cu/chup-san-pham.mjs`. Có ảnh thật thì thay file cùng tên (tỉ lệ 4:3).
- Màu giao diện, cỡ chữ: đầu phần `:root` trong `css/style.css`
- Mô hình xe dùng giấy phép CC BY 4.0: phải giữ mục "Nguồn mô hình 3D" ở chân trang.
- Ảnh động trang chủ: `assets/video/trang-chu.gif` (máy tính), `trang-chu-nho.gif` (điện thoại), ảnh tĩnh `trang-chu.webp`. File `trang-chu.mp4` là bản gốc để dựng lại GIF, web không tải file này.
- Mô hình xe: `assets/models/ct/<id>.glb`, tách từ mô hình gốc bằng `cong-cu/tach-xe.mjs`. Chỉ tải khi khách cuộn tới phần Cấu hình và xem đúng xe đó.
- Bản lề cửa, vị trí pô, góc nhìn, chú thích linh kiện từng xe: `js/du-lieu-ct.js`
- Khoang lái M4 CSL ghép từ mô hình M8 bằng `cong-cu/ghep-noi-that-m4.mjs` (chạy sau `tach-xe.mjs`); màu da sửa ở bảng `MAU` trong file đó. 
- Khoang máy M4 CSL: linh kiện quanh máy ghép từ mô hình M8 bằng `cong-cu/ghep-khoang-may-m4.mjs` (chạy sau `ghep-noi-that-m4.mjs`); động cơ S58 dựng trong `js/dong-co.js`, chú thích ở `diem` trong `js/du-lieu-ct.js`.
- Khoang máy GT Black Series: ghép động cơ G63 và khay che M8 bằng `cong-cu/ghep-khoang-may-gt.mjs` (chạy sau `tach-xe.mjs`).
- Màu da, nhựa, ốp trong khoang lái từng xe: mục `noi.vl` trong `js/du-lieu-ct.js`. Mặt đồng hồ và màn hình: `js/man-hinh.js`.
- Kiểu mâm, màu mâm, loại pô: `js/do-xe.js`
- Mô hình gốc của M4 CSL và GT Black Series không có máy, nên khoang máy hai xe này là hình minh hoạ ghép lại (xem trên). Ba xe còn lại dùng máy có sẵn trong mô hình.
- Phần dịch vụ (Modified, Repair, Motor, Green Slip, Pink Slip): sửa chữ trong `index.html`, mục `#dich-vu`.
- Web trên mạng: https://phamtruongsonshd-droid.github.io/ap-garage/. Sửa xong thì chạy `CAP-NHAT-AP-GARAGE.cmd` ở thư mục ngoài để đăng lại, khoảng 1 phút sau web mới đổi.
- Tiếng Anh: bảng dịch ở `js/tieng.js`. Đổi chữ tiếng Việt thì đổi luôn vế trái trong bảng, rồi chạy `node cong-cu/kiem-dich.mjs` để tìm câu còn thiếu. Link mở thẳng bản tiếng Anh: thêm `?lang=en`, tiếng Việt: `?lang=vi`.
