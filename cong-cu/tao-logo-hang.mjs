// Ghép logo các hãng thành một tấm assets/logo/hang.webp, 10 logo mỗi hàng, theo thứ tự trong js/du-lieu-hang.js
// Chuẩn bị: npm pack car-brand-logos simple-icons@13.21.0 rồi giải nén ra hai thư mục
// Chạy ở ap-garage: NODE_PATH=$(npm root -g) node cong-cu/tao-logo-hang.mjs <thư mục car-brand-logos> <thư mục simple-icons>
import {createRequire} from 'module'; import fs from 'fs'; import path from 'path'; import {pathToFileURL} from 'url';
const {chromium} = createRequire(path.join(process.env.NODE_PATH || '.', 'x.js'))('playwright');
const [,, A, B] = process.argv, {HANG_XE} = await import(pathToFileURL(path.resolve('js/du-lieu-hang.js')));
const KHAC = {gwm: 'great-wall', ldv: 'maxus'}, RONG = 144, CAO = 96;
const tim = id => { const t = KHAC[id] || id, f = [`${A}/${t}-logo.svg`, `${A}/${t}-logo.png`, `${B}/icons/${t.replace(/-/g, '')}.svg`].find(q => fs.existsSync(q)); if (!f) { console.log('thiếu logo:', id); return ''; }
  return `data:image/${f.endsWith('svg') ? 'svg+xml' : 'png'};base64,${fs.readFileSync(f).toString('base64')}`; };
const o = HANG_XE.map(h => { const u = tim(h.id); return `<div>${u ? `<img src="${u}">` : `<b>${h.ten}</b>`}</div>`; }).join('');
const b = await chromium.launch(), p = await b.newPage({viewport: {width: RONG * 10, height: CAO * Math.ceil(HANG_XE.length / 10)}});
await p.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(10,${RONG}px);grid-auto-rows:${CAO}px}div{display:grid;place-items:center;overflow:hidden}img{width:${RONG - 24}px;height:${CAO - 16}px;object-fit:contain}b{font:700 26px sans-serif;color:#17191c;text-transform:uppercase}</style>${o}`, {waitUntil: 'load'});
const png = (await p.screenshot({omitBackground: true})).toString('base64');
const w = await p.evaluate(async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', .86); }, 'data:image/png;base64,' + png);
fs.writeFileSync('assets/logo/hang.webp', Buffer.from(w.split(',')[1], 'base64')); await b.close(); console.log(HANG_XE.length, 'hãng');
