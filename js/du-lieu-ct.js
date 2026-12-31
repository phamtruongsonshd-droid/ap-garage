// Dữ liệu phần tương tác của từng xe: bản lề, đầu pô, góc máy ảnh, chú thích động cơ.
// Toạ độ tính bằng mét trong hệ của xe: x dương là bên trái xe, y lên trên, z dương về đầu xe.
const guong = (x, y, r, z) => [[x, y, z, r], [-x, y, z, r]];

// chú thích dùng chung
const C = dich({
  dau: ['Nắp châm dầu máy', 'Chỗ châm dầu động cơ. Mở ra thấy cặn nâu sữa là dấu hiệu nước làm mát lẫn vào dầu.'],
  bobin: ['Bobin đánh lửa', 'Mỗi xy-lanh một bobin, nằm ngay trên bu-gi. Bobin yếu làm máy rung và báo lỗi bỏ lửa.'],
  gio: ['Hộp lọc gió', 'Lọc sạch không khí trước khi vào tăng áp. Lọc bẩn làm xe ì và tốn xăng.'],
  tang: ['Cụm tăng áp kép', 'Hai tuabin dùng khí xả để nén khí nạp. Đây là phần quyết định khi nâng công suất.'],
  intercooler: ['Bộ làm mát khí nạp', 'Hạ nhiệt khí nén trước khi vào xy-lanh để giữ công suất khi chạy gắt.'],
  nuoc: ['Bình giãn nở nước làm mát', 'Chứa nước làm mát dư khi máy nóng lên. Chỉ mở nắp khi máy đã nguội.'],
  phanh: ['Bình dầu phanh và trợ lực', 'Cấp dầu cho hệ thống phanh. Dầu phanh hút ẩm nên cần thay định kỳ.'],
  ket: ['Két nước và quạt', 'Toả nhiệt cho động cơ. Lá két bẩn hoặc quạt yếu sẽ làm máy quá nhiệt.'],
  puli: ['Dây đai và puli', 'Kéo máy phát, bơm nước và lốc lạnh. Dây nứt hoặc kêu rít là lúc nên thay.'],
  nap: ['Cổ hút', 'Chia khí nạp đều tới từng xy-lanh.'],
  giang: ['Thanh giằng khoang máy', 'Nối hai chân giảm xóc với vách xe, giúp đầu xe cứng và vào cua chính xác hơn.'],
  than: ['Thân máy', 'Khối chứa các xy-lanh, pít-tông và trục khuỷu.'],
  quylat: ['Nắp quy-lát', 'Che trục cam và xu-páp. Gioăng ở đây hay rò dầu khi xe lớn tuổi.'],
  ongnen: ['Ống dẫn khí nén', 'Đưa khí nén từ tăng áp sang bộ làm mát. Ống hở làm mất áp và hụt ga.'],
  ecu: ['Hộp điều khiển động cơ (ECU)', 'Tính lượng xăng, góc đánh lửa và áp tăng áp. Tinh chỉnh phần mềm là làm ở đây.'],
});

export const CT = dich({
  m4: {
    may: 'S58', tenMay: 'S58, 6 xy-lanh thẳng hàng 3.0L', veMay: 'Động cơ S58 dựng minh hoạ, đặt trong khoang máy BMW M.',
    cua: {cuaT: {p: [.87, .6, .8], q: [0, -1.12, 0]}}, capo: {p: [0, .93, .86], q: [-.95, 0, 0]},
    po: [...guong(.275, .305, .05, -2.36), ...guong(.405, .305, .05, -2.36)],
    lai: [.385, 1.11, -.235], phu: [-.385, 1.11, -.235], sau: [0, 1.1, -.69], nhin: [.36, .91, 1], dongHo: ['M4', 'CSL'], noi: {sang: 5.6, than: /^nt_/, cua: /^nt_/}, anhCua: {p: [2.5, 1.5, -1.25], t: [.2, .78, .12]},
    anhMay: {p: [.55, 2.3, 3.05], t: [0, .68, 1.42]},
    diem: [[.05, 1.277, 'Bobin đánh lửa', 'Sáu bobin nằm thẳng hàng, mỗi xy-lanh một cái, ngay trên bu-gi. Bobin yếu làm máy rung và báo lỗi bỏ lửa.'], [.118, 1.36, ...C.quylat], [-.145, 1.3, ...C.intercooler], [-.018, 1.105, ...C.dau], [.21, 1.24, ...C.nuoc], [.28, 1.55, 'Ống nạp gió', 'Nối hộp lọc gió với tăng áp. Ống xếp hở là lọt khí chưa lọc.'], [-.46, 1.6, ...C.gio], [-.09, 1.6, ...C.ongnen], [.5, 1.36, 'Chân giảm xóc trước', 'Đỉnh cụm giảm xóc điện tử. Có tiếng lộc cộc khi qua gờ thì kiểm tra ở đây.']],
  },
  m8: {
    tenMay: 'S63, V8 4.4L',
    cua: {cuaT: {p: [.88, .6, .76], q: [0, -1.12, 0]}}, capo: {p: [0, .96, .82], q: [-.95, 0, 0]},
    po: [...guong(.47, .324, .044, -2.42), ...guong(.603, .324, .044, -2.42)],
    lai: [.4, 1.12, -.27], phu: [-.4, 1.12, -.27], sau: [0, 1.1, -.72], nhin: [.38, .92, 1], dongHo: ['M8', 'COMPETITION'], anhCua: {p: [2.5, 1.5, -1.2], t: [.2, .8, .1]},
    noi: {sang: 4.2, than: /Interior/, cua: /Interior|Grille2/, vl: [[/InteriorColor2|ColourZone/, '#d3cfc8'], [/Interior$/, '#d8d8d8'], [/Coloured/, '#0b0c0d', 0, .5, .25], [/Grille2/, '#a4a8ac']]},
    anhMay: {p: [.7, 2.5, 3.5], t: [0, .7, 1.45]},
    diem: [[-.02, 1.4, 'Ốp che động cơ V8', 'Giữ nhiệt và giảm ồn. Bên dưới, giữa hai dãy xy-lanh, là hai tăng áp.'], [-.2, 1.215, ...C.dau], [.2, 1.33, ...C.nuoc], [-.47, 1.73, ...C.gio], [.27, 1.64, 'Ống nạp gió', 'Nối hộp lọc gió với tăng áp. Ống xếp hở là lọt khí chưa lọc.'], [.47, 1.415, 'Chân giảm xóc trước', 'Đỉnh cụm giảm xóc điện tử bên trái. Kêu lộc cộc khi qua gờ thường từ đây.'], [0, 1.775, 'Ống nước làm mát', 'Đưa nước giữa động cơ và két. Ống phồng hoặc rịn nước là cần thay.'], [-.78, 1.13, 'Bình nước rửa kính', 'Nắp xanh. Đây là chỗ duy nhất bạn tự châm thoải mái.'], [.56, 1.2, 'Hốc lọc gió điều hoà', 'Lọc bụi cho không khí vào cabin.'], [0, 2.04, ...C.ket]],
  },
  g63: {
    tenMay: 'V8 tăng áp kép',
    cua: {cuaT: {p: [.86, 1, .79], q: [0, -1.2, 0]}, cuaST: {p: [.86, 1, -.23], q: [0, -1.15, 0]}}, capo: {p: [0, 1.26, .95], q: [-.95, 0, 0]},
    po: [[.965, .335, -.575, .037, 90], [.965, .335, -.69, .037, 90], [-.965, .335, -.575, .037, -90], [-.965, .335, -.69, .037, -90]], poBen: true,
    lai: [.42, 1.56, -.13], phu: [-.42, 1.56, -.13], sau: [0, 1.52, -.72], nhin: [.4, 1.36, 1], anhCua: {p: [2.6, 2, -1.3], t: [.2, 1.2, .25]}, manDoi: {x0: -.145, x1: .565, y0: 1.272, y1: 1.362},
    // vật liệu gốc của G 63 là kim loại bóng như gương: trả về da đen, nhựa mờ, carbon và viền nhôm
    noi: {sang: 6, than: /leather|brabus_dash|IntWindows|door_plastic/, cua: /leather|door_plastic|brabus|black3|AMG_dash|foglights|PAINT_2_[023]$|common_black010|RGB/, vl: [[/leatherbmp2|leather_jesko/, '#1f1f21', 0, .6], [/seat_plastic|steeringwheel_plastic/, '#232426', 0, .5], [/foglights/, '#eef0f2', 1, .3], [/carbon_sesto3/, '#0d0e10', 0, .3], [/door_plastic/, '#2a2b2d', 0, .6], [/black3|black0|AMG_dash|AMG_steer/, '#121315', 0, .42], [/brabus_dash/, '#1b1b1d', 0, .72], [/PAINT_2_0$/, '#17181a', 0, .5], [/PAINT_2_3$/, null, .2, .45], [/PAINT_2_1$/, null, 0], [/underbody/, null, 0, .9], [/speedo_black/, '#70757a', 1, .22], [/interiordfs/, '#060708', 0, .25], [/leather_wheel/, '#1d1d1f', 0, .85], [/clock/, null, 0, .5]]},
    anhMay: {p: [.7, 2.95, 3.5], t: [0, .98, 1.42]},
    diem: [[0, 1.7, 'Ốp che động cơ V8', 'Che cổ hút và hai dãy xy-lanh.'], [0, 1.45, 'Cụm cổ hút', 'Khí nạp đi qua đây rồi chia cho hai dãy xy-lanh.'], [.17, 1.525, ...C.dau], [-.24, 1.41, ...C.ecu], [.23, 1.76, ...C.gio], [-.54, 1.4, ...C.nuoc], [.6, 1.19, ...C.phanh], [.58, 1.32, 'Cụm van ABS', 'Điều khiển áp phanh từng bánh, chống bó cứng và chống trượt.'], [.4, 1.34, 'Bình dầu trợ lực lái', 'Tay lái nặng hoặc kêu rít thì kiểm tra mức dầu ở đây trước.'], [-.1, 1.02, 'Hộp gió điều hoà', 'Hút và lọc không khí cho cabin.']],
  },
  gtbs: {
    tenMay: 'V8 4.0L tăng áp kép', veMay: 'Hình minh hoạ: động cơ AMG V8 từ mô hình G 63, chỉnh cho vừa xe này.',
    cua: {cuaT: {p: [.9, .6, .36], q: [0, -1.12, 0]}}, capo: {p: [0, .87, .42], q: [-.95, 0, 0]},
    po: [...guong(.622, .315, .05, -2.17), ...guong(.74, .315, .05, -2.12)],
    lai: [.42, .99, -.54], phu: [-.42, .99, -.54], nhin: [.38, .84, .6],
    anhMay: {p: [.7, 2.2, 3.35], t: [0, .55, 1.26]},
    diem: [[0, 1.46, 'Ốp che động cơ V8', 'Che phần giữa hai dãy xy-lanh, giữ nhiệt và giảm ồn.'], [0, 1.05, 'Cụm cổ hút', 'Khí nạp đi qua đây rồi chia cho hai dãy xy-lanh.'], [.153, 1.277, ...C.dau], [-.216, 1.16, ...C.ecu], [.23, 1.42, ...C.gio], [-.486, 1.15, ...C.nuoc], [.522, 1.068, 'Chân giảm xóc trước', 'Đỉnh cụm giảm xóc. Có tiếng lộc cộc khi qua gờ thì kiểm tra ở đây.'], [.36, 1.089, 'Bình dầu trợ lực lái', 'Tay lái nặng hoặc kêu rít thì kiểm tra mức dầu ở đây trước.']],
  },
  one: {
    tenMay: 'V6 1.6L hybrid đặt giữa', mayLuon: true, maySau: true,
    cua: {cuaT: {p: [.62, .78, .86], q: [1.05, -.5, .4]}}, capo: {p: [0, .98, -.44], q: [1.0, 0, 0]}, anhPo: {p: [.7, .85, -4.6], t: [.04, .42, -2]}, anhCua: {p: [2.7, 1.25, -1.5], t: [.15, .6, .15]},
    po: [[0, .354, -2.02, .058], [.04, .277, -2.02, .021], [-.04, .277, -2.02, .021]],
    lai: [.3, .82, -.08], phu: [-.3, .82, -.08], nhin: [.26, .69, 1],
    anhMay: {p: [-1.0, 2.35, -3.5], t: [0, .55, -1.05]},
    diem: [[0, -.75, 'Hộp gió từ nóc xe', 'Gió vào từ ống hút trên nóc rồi xuống thẳng động cơ.'], [.2, -.85, 'Cổ hút dãy xy-lanh', 'Động cơ V6 1.6L phát triển từ xe đua F1, đặt sau lưng ghế.'], [-.15, -1.06, 'Giảm xóc sau đặt ngang', 'Lò xo và giảm xóc nằm ngang, điều khiển qua thanh đẩy như xe đua.'], [-.045, -1.35, 'Khung giằng khoang máy', 'Giữ phần đuôi xe cứng vững và đỡ vỏ xe phía trên.'], [.3, -1.36, 'Tấm dẫn khí nóng', 'Đưa khí nóng từ khoang máy thoát ra phía sau.'], [-.42, -.78, 'Bó ống nước và cáp điện', 'Nối động cơ, pin và các két làm mát hai bên hông.'], [.1, -1.5, 'Cụm hộp số', 'Hộp số nằm sau động cơ, truyền lực ra hai bánh sau.']],
  },
});
