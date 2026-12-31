// Chụp 4 ảnh dọc cho dải "Khám phá xe 3D" từ chính cảnh 3D của web.
// Chạy web ở cổng 8127 rồi: NODE_PATH=$(npm root -g) node cong-cu/chup-anh-xe.mjs <thư mục PNG>
import {createRequire} from 'node:module';
const {chromium} = createRequire(process.env.NODE_PATH + '/')('playwright'), [, , ra, ...chi] = process.argv; // chi: chỉ chụp các ảnh này, ví dụ: may nt
const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
await Promise.all([['mam', 'm4', 3], ['po', 'm8', 1], ['may', 'g63', 0], ['nt', 'gtbs', 0]].filter(([k]) => !chi.length || chi.includes(k)).map(async ([k, xe, so]) => {
  const p = await b.newPage({viewport: {width: 640, height: 800}}); await p.goto('http://localhost:8127/'); await p.waitForFunction(() => window.apVe);
  await p.addStyleTag({content: '#dau,#bang,#diem,#chu-thich,#goi-nhanh{display:none!important}'});
  await p.evaluate(xe => { document.documentElement.style.scrollBehavior = 'auto'; const s = document.querySelector('#chon-xe select'); s.value = xe; s.onchange(); document.querySelector('#cau-hinh').scrollIntoView(); }, xe);
  await p.waitForFunction(xe => apVe.c && document.querySelector('#chon-xe select').value == xe, xe, {timeout: 40000});
  await p.evaluate(([k, so]) => { if (k == 'mam') apVe.c.datMam(so, 4); if (k == 'po') apVe.c.datPo(so); apVe.xem(k); }, [k, so]);
  await p.waitForTimeout(24000); await p.screenshot({path: `${ra}/${k}.png`}); }));
await b.close();
