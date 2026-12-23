# Tách ảnh gara thật thành: nền (đã vá chỗ cột) + 4 cột rời có nền trong suốt.
# Dùng: python tach-gara.py anh-goc.jpg thu-muc-ra     (cần: pillow, numpy, opencv-python-headless)
import sys, json, numpy as np, cv2
from PIL import Image, ImageDraw, ImageEnhance
W = 3840
goc = Image.open(sys.argv[1]).convert('RGB'); ra = sys.argv[2]
m = goc.resize((W, round(W * goc.height / goc.width)), Image.LANCZOS); m = ImageEnhance.Color(m).enhance(.72)
k = W / 1600   # toạ độ dưới đây đo trên ảnh rộng 1600
COT = {
 't1': [(0,239),(75,237),(150,248),(186,266),(188,286),(170,312),(133,368),(130,740),(209,742),(209,759),(130,770),(0,771),(0,742),(21,740),(23,368),(0,330)],
 'p1': [(1354,268),(1385,246),(1450,235),(1520,235),(1573,248),(1571,276),(1520,365),(1518,737),(1600,734),(1600,760),(1450,766),(1370,761),(1337,751),(1339,740),(1411,737),(1410,365),(1369,302)],
 't2': [(392,443),(440,438),(494,442),(494,453),(469,500),(469,700),(419,700),(419,500),(393,453)],
 'p2': [(1064,437),(1110,433),(1166,436),(1166,447),(1139,495),(1142,699),(1091,699),(1089,495),(1066,448)],
}
a = np.array(m); tong = np.zeros(a.shape[:2], np.uint8); hop = {}
for ten, da in COT.items():
    b = Image.new('L', m.size); ImageDraw.Draw(b).polygon([(x * k, y * k) for x, y in da], fill=255)
    b = np.array(b); tong |= cv2.dilate(b, np.ones((23, 23)))
    al = cv2.GaussianBlur(cv2.erode(b, np.ones((9, 9))), (0, 0), 1.6)
    ys, xs = np.where(b > 0); x0, x1, y0, y1 = max(0, xs.min() - 6), min(W, xs.max() + 7), ys.min() - 6, ys.max() + 7
    if x0 == 0: al[:, :6] = np.maximum(al[:, :6], b[:, :6])
    Image.fromarray(np.dstack([a, al])[y0:y1, x0:x1]).save(f'{ra}/cot-{ten}.webp', quality=86, method=6)
    hop[ten] = [round(float(v) / k, 2) for v in (x0, y0, x1, y1)]
# vá nền: chép mảng ảnh thật ngay bên cạnh (y từ, y đến, độ dịch ngang), làm mượt mép
VA = {'t1': [(0, 1068, 196)], 'p1': [(0, 1068, -172)], 't2': [(0, 1068, 104)], 'p2': [(497, 1068, -56)]}
v = a.astype(np.float32).copy()
for ten, ds in VA.items():
    x0, _, x1, _ = [int(t * k) for t in hop[ten]]; x0, x1 = max(0, x0 - 16), min(W, x1 + 16)
    for y0, y1, d in ds:
        y0, y1, d = int(y0 * k), min(m.height, int(y1 * k)), int(d * k); xs = np.clip(np.arange(x0, x1) + d, 0, W - 1)
        v[y0:y1, x0:x1] = a[y0:y1][:, xs]
# đầu cột phải hàng 2 nằm trước ống kỹ thuật, chép ngang sẽ lặp ống nên dùng cách loang màu
t = int(500 * k); x0, x1, y0 = int(1000 * k), int(1230 * k), int(400 * k)
o, mk = v[y0:t, x0:x1].astype(np.uint8), tong[y0:t, x0:x1]
o2 = cv2.inpaint(cv2.resize(o, None, fx=.4, fy=.4, interpolation=cv2.INTER_AREA), (cv2.resize(mk, None, fx=.4, fy=.4) > 0).astype(np.uint8) * 255, 4, cv2.INPAINT_TELEA)
o2 = cv2.resize(o2, (o.shape[1], o.shape[0]), interpolation=cv2.INTER_CUBIC); v[y0:t, x0:x1] = np.where(mk[..., None] > 0, o2, o)
al = cv2.GaussianBlur(tong, (0, 0), 5)[..., None] / 255.
nen = Image.fromarray(np.clip(a * (1 - al) + v * al, 0, 255).astype(np.uint8))
nen.save(f'{ra}/nen.webp', quality=80, method=6); nen.resize((2048, round(2048 * nen.height / W)), Image.LANCZOS).save(f'{ra}/nen-nho.webp', quality=78, method=6)
# phông cho cảnh hàng xe: ảnh còn nguyên cột, cắt tới chân tường
m.crop((0, 0, W, int(677 * k))).resize((2560, round(677 * 1.6)), Image.LANCZOS).save(f'{ra}/phong.webp', quality=80, method=6)
print(json.dumps(hop))
