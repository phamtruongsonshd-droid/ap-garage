// Kiểm tra bảng dịch: câu có trong web mà chưa có tiếng Anh, chữ tiếng Việt chưa bọc T(...), và câu dịch thừa.
// Chạy trong thư mục ap-garage: node cong-cu/kiem-dich.mjs
import fs from 'node:fs';
const doc = f => fs.readFileSync(f, 'utf8'), g = doc('js/tieng.js'), i = g.indexOf('const ANH = {'), ANH = eval('({' + g.slice(i + 13, g.indexOf('\n};', i)) + '})');
const viet = /(?!é)[à-ỹđ]/i, gon = s => s.trim().replace(/\s+/g, ' '), dung = new Set(), loi = [];
const co = (s, f) => { s = gon(s); if (s in ANH) dung.add(s); else if (viet.test(s)) loi.push(`${f}: ${s.slice(0, 110)}`); };
const h = doc('index.html').replace(/<!--[^]*?-->|<noscript>[^]*?<\/noscript>/g, '').replace(/&nbsp;/g, ' ');
for (const m of h.matchAll(/>([^<]+)</g)) co(m[1], 'index.html'); for (const m of h.matchAll(/(?:aria-label|placeholder|title|alt|content)="([^"]+)"/g)) if (m[1] != 'Tiếng Việt') co(m[1], 'index.html');
for (const f of ['du-lieu', 'du-lieu-ct', 'du-lieu-sp', 'do-xe']) for (const d of doc(`js/${f}.js`).split('\n')) if (!/^\s*(\/\/|\/\*)/.test(d)) for (const m of d.replace(/\/\/.*|\/\*.*?\*\//g, '').matchAll(/'([^']*)'/g)) co(m[1], f);
for (const f of ['chinh', 'cua-hang', 'danh-muc', 'dat-lich', 'thanh-toan', 'chon-xe', 'man-hinh', 'canh-ve', 'xe-ct']) {
  let s = doc(`js/${f}.js`).replace(/\/\*[^]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '');
  s = s.replace(/\bT\('([^']*)'\)/g, (m, k) => { co(k, f); return ''; });
  // T`...`: đọc cả phần ${} lồng nhau
  for (let j; (j = s.indexOf('T`')) >= 0;) { let k = j + 2, n = 0, key = ''; for (; s[k] != '`'; k++) if (s[k] == '$' && s[k + 1] == '{') { key += `{${n++}}`; for (let c = 0, tr = 0; ; k++) { if (s[k] == '`') tr ^= 1; if (s[k] == '{') c++; if (s[k] == '}' && !--c) break; } } else key += s[k]; co(key, f); s = s.slice(0, j) + s.slice(k + 1); }
  for (const m of s.matchAll(/>([^<>${}`]+)</g)) if (gon(m[1]) in ANH) loi.push(`${f}, chưa bọc T: ${m[1]}`);
  for (const d of s.split('\n')) if (viet.test(d) && !/dichXe =|chuXeGoc =|maXe =/.test(d)) loi.push(`${f}, chưa bọc T: ${d.match(/.{0,50}[à-ỹđ].{0,60}/i)[0]}`);
}
console.log(loi.length ? 'CÒN THIẾU:\n' + loi.join('\n') : 'Đủ bản dịch.'); const thua = Object.keys(ANH).filter(k => !dung.has(k)); if (thua.length) console.log('Dịch thừa hoặc dùng gián tiếp:', thua.join(' | '));
