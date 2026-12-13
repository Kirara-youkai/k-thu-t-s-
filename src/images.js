// Ảnh trong game: album trên laptop, ảnh chuyển khoản, bảng điểm, giấy khen.
// ẢNH THẬT: bỏ file vào public/images/ với đúng tên bên dưới (classmate.jpg, meme.jpg).
// Nếu chưa có file, game tự vẽ ảnh tạm để bạn thấy chỗ đặt ảnh.
import { fmtScore, fmtMoney } from './dialogue.js';

const KEY = 'game3d.photos.v1';

export const PHOTO_DEFS = {
  classmate: { title: 'Ảnh bạn N (10Ax)', src: '/images/classmate.jpg', emoji: '🧑‍🎓', color: '#4f6d7a', file: 'classmate.jpg' },
  meme: { title: 'Ảnh cắt ghép đùa quá trớn', src: '/images/meme.jpg', emoji: '⚠️', color: '#d84315', file: 'meme.jpg' },
};

// ---------- Album (lưu danh sách id ảnh đã có trên máy) ----------
function load() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(v)) return v.filter((id) => PHOTO_DEFS[id]);
  } catch (e) { /* chưa có dữ liệu */ }
  return [];
}
let photos = load();
const listeners = new Set();
function commit() {
  try { localStorage.setItem(KEY, JSON.stringify(photos)); } catch (e) { /* bỏ qua */ }
  listeners.forEach((fn) => fn(photos));
}
export const getPhotos = () => [...photos];
export const hasPhoto = (id) => photos.includes(id);
export const photoTitle = (id) => (PHOTO_DEFS[id] ? PHOTO_DEFS[id].title : 'Ảnh');
export function addPhoto(id) {
  if (!PHOTO_DEFS[id] || photos.includes(id)) return;
  photos = [...photos, id];
  commit();
}
export function resetPhotos() { photos = []; commit(); }
export function subscribePhotos(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// ---------- Vẽ ảnh bằng canvas ----------
const cache = new Map();
function canvasURL(key, w, h, draw) {
  if (cache.has(key)) return cache.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const url = canvas.toDataURL('image/png');
  cache.set(key, url);
  return url;
}
function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function drawPlaceholder(c, w, h, def) {
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, def.color);
  g.addColorStop(1, '#263238');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.textAlign = 'center';
  c.fillStyle = '#fff';
  c.font = '96px sans-serif';
  c.fillText(def.emoji, w / 2, h / 2 + 20);
  c.font = '700 26px sans-serif';
  c.fillText(def.title, w / 2, h / 2 + 76);
  c.font = '14px sans-serif';
  c.fillStyle = 'rgba(255,255,255,.75)';
  c.fillText('(ảnh tạm - thay bằng public/images/' + def.file + ')', w / 2, h - 22);
}

function drawTransfer(c, w, h, o) {
  c.fillStyle = '#eef1f5';
  c.fillRect(0, 0, w, h);
  const g = c.createLinearGradient(0, 0, 0, 170);
  g.addColorStop(0, '#16a34a');
  g.addColorStop(1, '#15803d');
  c.fillStyle = g;
  c.fillRect(0, 0, w, 170);
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(w / 2, 52, 26, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#16a34a';
  c.lineWidth = 6;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(w / 2 - 12, 52);
  c.lineTo(w / 2 - 3, 62);
  c.lineTo(w / 2 + 13, 42);
  c.stroke();
  c.fillStyle = '#fff';
  c.textAlign = 'center';
  c.font = '600 18px sans-serif';
  c.fillText('Chuyển khoản thành công', w / 2, 112);
  c.font = '800 34px sans-serif';
  c.fillText(fmtMoney(o.amount), w / 2, 154);

  c.fillStyle = '#fff';
  roundRect(c, 20, 190, w - 40, 250, 14);
  c.fill();
  const rows = [
    ['Người chuyển', o.from || 'Mẹ'],
    ['Người nhận', o.to || 'Bạn'],
    ['Nội dung', o.note || 'Tiền thưởng'],
    ['Thời gian', o.time || ''],
    ['Mã giao dịch', o.code || ''],
  ];
  rows.forEach(([label, value], i) => {
    const y = 232 + i * 44;
    c.textAlign = 'left';
    c.fillStyle = '#7b8794';
    c.font = '14px sans-serif';
    c.fillText(label, 40, y);
    c.textAlign = 'right';
    c.fillStyle = '#1f2933';
    c.font = '600 15px sans-serif';
    c.fillText(String(value), w - 40, y);
    if (i < rows.length - 1) {
      c.fillStyle = '#eceff3';
      c.fillRect(40, y + 14, w - 80, 1);
    }
  });
  c.textAlign = 'center';
  c.fillStyle = '#9aa5b1';
  c.font = '12px sans-serif';
  c.fillText('Ví điện tử · Giao dịch được bảo mật', w / 2, h - 30);
}

// Bảng điểm giống Excel: rows = [[tên, điểm], ...]
function drawScoreboard(c, w, h, o) {
  const NUMW = 40, COLA = 330, COLB = 150, ROWH = 34, TOP = 28;
  c.fillStyle = '#fff';
  c.fillRect(0, 0, w, h);
  c.font = '13px sans-serif';
  c.textAlign = 'center';
  c.fillStyle = '#e9edf1';
  c.fillRect(0, 0, w, TOP);
  c.fillStyle = '#4b5864';
  c.fillText('A', NUMW + COLA / 2, 19);
  c.fillText('B', NUMW + COLA + COLB / 2, 19);
  const all = [['Tên', 'Điểm'], ...o.rows.map(([n, s]) => [n, fmtScore(s)])];
  all.forEach(([name, score], i) => {
    const y = TOP + i * ROWH;
    const header = i === 0;
    const mine = i - 1 === o.highlight;
    c.fillStyle = '#e9edf1';
    c.fillRect(0, y, NUMW, ROWH);
    c.fillStyle = '#4b5864';
    c.textAlign = 'center';
    c.font = '13px sans-serif';
    c.fillText(String(i + 1), NUMW / 2, y + 22);
    if (mine) { c.fillStyle = '#fff2a8'; c.fillRect(NUMW, y, COLA + COLB, ROWH); }
    else if (header) { c.fillStyle = '#d7e3f4'; c.fillRect(NUMW, y, COLA + COLB, ROWH); }
    c.fillStyle = '#1f2933';
    c.font = (header || mine ? '700 ' : '') + '15px sans-serif';
    c.textAlign = 'left';
    c.fillText(name, NUMW + 12, y + 22);
    c.textAlign = 'right';
    c.fillText(score, NUMW + COLA + COLB - 14, y + 22);
  });
  c.strokeStyle = '#cfd6dd';
  c.lineWidth = 1;
  for (let i = 0; i <= all.length; i++) {
    const y = TOP + i * ROWH + 0.5;
    c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
  }
  [0, NUMW, NUMW + COLA, w - 0.5].forEach((x) => {
    c.beginPath(); c.moveTo(x + 0.5, 0); c.lineTo(x + 0.5, h); c.stroke();
  });
}

function drawCertificate(c, w, h, o) {
  c.fillStyle = '#fffaf0';
  c.fillRect(0, 0, w, h);
  c.strokeStyle = '#c9a227';
  c.lineWidth = 10;
  c.strokeRect(14, 14, w - 28, h - 28);
  c.lineWidth = 2;
  c.strokeRect(30, 30, w - 60, h - 60);
  c.textAlign = 'center';
  c.fillStyle = '#b71c1c';
  c.font = '700 20px serif';
  c.fillText('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', w / 2, 82);
  c.font = '800 44px serif';
  c.fillText('GIẤY KHEN', w / 2, 150);
  c.fillStyle = '#5d4037';
  c.font = '20px serif';
  c.fillText('Tặng em', w / 2, 200);
  c.fillStyle = '#1a237e';
  c.font = '800 40px serif';
  c.fillText(o.name, w / 2, 256);
  c.fillStyle = '#5d4037';
  c.font = '20px serif';
  c.fillText('Đã đạt danh hiệu', w / 2, 304);
  c.fillStyle = '#b71c1c';
  c.font = '800 30px serif';
  c.fillText('HỌC SINH XUẤT SẮC', w / 2, 350);
  c.fillStyle = '#5d4037';
  c.font = 'italic 17px serif';
  c.fillText('Vì đã học tập chủ động, trung thực và làm chủ công nghệ AI', w / 2, 392);
}

// ---------- Lấy ảnh theo mô tả ----------
// spec: { kind: 'photo', id } | { kind: 'transfer', amount, from, to, time, code }
//     | { kind: 'scoreboard', rows, highlight } | { kind: 'certificate', name }
export function imageURL(spec) {
  const key = JSON.stringify(spec);
  switch (spec.kind) {
    case 'transfer': return canvasURL(key, 360, 520, (c, w, h) => drawTransfer(c, w, h, spec));
    case 'scoreboard': {
      const h = 28 + (spec.rows.length + 1) * 34 + 1;
      return canvasURL(key, 520, h, (c, w, hh) => drawScoreboard(c, w, hh, spec));
    }
    case 'certificate': return canvasURL(key, 760, 520, (c, w, h) => drawCertificate(c, w, h, spec));
    case 'photo': return canvasURL('ph:' + spec.id, 480, 360, (c, w, h) => drawPlaceholder(c, w, h, PHOTO_DEFS[spec.id]));
    default: return '';
  }
}

export function makeImgElement(spec, className = '') {
  const img = new Image();
  img.className = className;
  img.draggable = false;
  img.alt = spec.kind === 'photo' ? photoTitle(spec.id) : 'Hình ảnh';
  if (spec.kind === 'photo' && PHOTO_DEFS[spec.id]) {
    // Thử lần lượt các đuôi file (jpg, png, jpeg, webp); không có file nào thì dùng ảnh tạm
    const base = PHOTO_DEFS[spec.id].src.replace(/\.[a-z]+$/i, '');
    const tries = ['.jpg', '.png', '.jpeg', '.webp'].map((e) => base + e);
    let i = 0;
    img.onerror = () => {
      i++;
      if (i < tries.length) img.src = tries[i];
      else { img.onerror = null; img.src = imageURL(spec); }
    };
    img.src = tries[0];
  } else {
    img.src = imageURL(spec);
  }
  return img;
}
