// Lớp học 3D (dựng từ khối cơ bản), theo ảnh lớp thật: tường trắng, bảng xanh + TV phía trên, máy lạnh, quạt trần, đèn tuýp,
// loa treo tường, cửa sổ có song sắt hoa thị + rèm kem, bàn giáo viên chân sắt đen có laptop, giá trắng + tủ xanh có bằng khen,
// bàn ghế gỗ khung sắt. Mặc định là lớp 10Ax của nhân vật chính (đổi khối bằng setClassName).
// Dùng cho cảnh thi giữa kì (setMode 'exam') và để đi lại trong lớp (setMode 'free'). Đặt xa phòng ngủ để không lẫn vào nhau.
import * as THREE from 'three';
import { createHuman } from './human.js';

export const CLASS_ORIGIN = new THREE.Vector3(60, 0, 0);

// Tạo texture vẽ bằng canvas, có thể vẽ lại (đổi chữ) bằng hàm redraw()
function tex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const redraw = () => { const x = c.getContext('2d'); x.clearRect(0, 0, w, h); draw(x, w, h); t.needsUpdate = true; };
  redraw();
  t.userData.redraw = redraw;
  return t;
}

export function createClassroom(scene) {
  const g = new THREE.Group();
  g.position.copy(CLASS_ORIGIN);
  g.visible = false;
  scene.add(g);

  const W = 8, D = 9, H = 3.2;
  let className = '10Ax';
  let mode = 'exam';
  const labels = []; // texture cần vẽ lại khi đổi tên lớp / chế độ

  const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
  const box = (w, h, d, mat, x, y, z, shadow = false) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = shadow; m.receiveShadow = true;
    g.add(m);
    return m;
  };
  const ball = (r, mat, x, y, z) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  const labelTex = (w, h, draw) => { const t = tex(w, h, draw); labels.push(t); return t; };

  // Vật liệu dùng chung
  const white = std(0xf8f7f2), steel = std(0x1c1e22, { roughness: 0.5, metalness: 0.5 }), wood = std(0xa8763f), woodDark = std(0x7a4f2a);
  const woodLight = std(0xc99a5e), black = std(0x15171a, { roughness: 0.35 }), grey = std(0xd7d9dc, { roughness: 0.6 });

  // Sàn, tường, trần
  const floorTex = tex(128, 128, (c, w, h) => {
    c.fillStyle = '#d8d2c4'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#b9b2a2'; c.lineWidth = 4; c.strokeRect(0, 0, w, h);
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(W / 0.8, D / 0.8);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: floorTex }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  g.add(floor);
  box(W, H, 0.1, white, 0, H / 2, -D / 2 - 0.05);        // tường trước (bảng)
  box(W, H, 0.1, white, 0, H / 2, D / 2 + 0.05);         // tường sau
  box(0.1, H, D, white, -W / 2 - 0.05, H / 2, 0);        // tường trái (cửa sổ)
  box(0.1, H, D, white, W / 2 + 0.05, H / 2, 0);         // tường phải
  box(W, 0.1, D, std(0xffffff), 0, H + 0.05, 0);         // trần
  // len chân tường
  box(W, 0.1, 0.03, grey, 0, 0.05, -D / 2 + 0.015);
  box(W, 0.1, 0.03, grey, 0, 0.05, D / 2 - 0.015);
  box(0.03, 0.1, D, grey, -W / 2 + 0.015, 0.05, 0);
  box(0.03, 0.1, D, grey, W / 2 - 0.015, 0.05, 0);

  // ----- Bảng xanh (chữ đổi theo chế độ: thi giữa kì / lớp thường) + khay phấn -----
  const boardTex = labelTex(768, 256, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#2f6a52'); grad.addColorStop(1, '#255744');
    c.fillStyle = grad; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(0, h * 0.62, w, 5); // vệt phấn lau
    c.fillStyle = 'rgba(255,255,255,.9)'; c.textAlign = 'center';
    if (mode === 'exam') {
      c.font = '700 54px "Patrick Hand", sans-serif';
      c.fillText('KIỂM TRA GIỮA KÌ', w / 2, 96);
      c.font = '34px "Patrick Hand", sans-serif';
      c.fillText('Môn: Toán + Tiếng Anh', w / 2, 152);
      c.fillText('Thời gian: 90 phút - Không dùng tài liệu', w / 2, 204);
    } else {
      c.font = '700 58px "Patrick Hand", sans-serif';
      c.fillText('Lớp ' + className, w / 2, 100);
      c.font = '38px "Patrick Hand", sans-serif';
      c.fillText('Tiên học lễ, hậu học văn', w / 2, 165);
      c.font = '28px "Patrick Hand", sans-serif';
      c.fillText('Trực nhật hôm nay: Tổ 3', w / 2, 220);
    }
  });
  box(3.9, 1.3, 0.04, std(0xc9ced4, { metalness: 0.5, roughness: 0.4 }), 0, 1.6, -D / 2 + 0.02);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 1.18), new THREE.MeshBasicMaterial({ map: boardTex }));
  board.position.set(0, 1.6, -D / 2 + 0.05);
  g.add(board);
  box(3.7, 0.04, 0.1, std(0xc9ced4, { metalness: 0.5 }), 0, 0.97, -D / 2 + 0.07);
  [-1.2, -0.7, 0.9].forEach((x, i) => box(0.1, 0.012, 0.012, std(i === 1 ? 0xf3a6c0 : 0xffffff), x, 1.0, -D / 2 + 0.1)); // phấn
  box(0.18, 0.06, 0.1, std(0xeeeeee), 1.4, 1.0, -D / 2 + 0.1);                                                          // chổi lau bảng

  // ----- TV gắn trên bảng -----
  box(1.5, 0.88, 0.05, black, 0, 2.62, -D / 2 + 0.03);
  const tvTex = labelTex(512, 288, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1b4f9c'); gr.addColorStop(1, '#0d2d63');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff'; c.textAlign = 'center';
    c.font = '800 96px sans-serif'; c.fillText(className, w / 2, 150);
    c.font = '600 32px sans-serif'; c.fillText('Chào mừng các em đến lớp', w / 2, 210);
  });
  const tv = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.79), new THREE.MeshBasicMaterial({ map: tvTex }));
  tv.position.set(0, 2.62, -D / 2 + 0.06);
  g.add(tv);
  box(0.3, 0.12, 0.08, black, 0, 2.1, -D / 2 + 0.05);   // thanh treo
  // ----- Máy lạnh (góc trên bên trái bảng) và loa treo tường -----
  box(1.05, 0.3, 0.25, std(0xf4f6f8, { roughness: 0.4 }), -2.9, 2.75, -D / 2 + 0.13);
  box(1.0, 0.04, 0.02, std(0xb8bec4), -2.9, 2.68, -D / 2 + 0.26);
  box(0.04, 0.03, 0.01, new THREE.MeshBasicMaterial({ color: 0x40e060 }), -2.5, 2.8, -D / 2 + 0.27);
  box(0.28, 0.42, 0.22, black, 2.7, 2.55, -D / 2 + 0.12);
  ball(0.09, std(0x2b2e33), 2.7, 2.48, -D / 2 + 0.24).scale.z = 0.4;
  ball(0.05, std(0x2b2e33), 2.7, 2.68, -D / 2 + 0.24).scale.z = 0.4;
  // Đồng hồ + khẩu hiệu nhỏ
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  clock.position.set(-1.6, 2.65, -D / 2 + 0.06);
  g.add(clock);
  box(0.02, 0.14, 0.01, std(0x222222), -1.6, 2.69, -D / 2 + 0.07);
  box(0.1, 0.02, 0.01, std(0x222222), -1.56, 2.65, -D / 2 + 0.07);

  // ----- Bảng nội quy, thi đua, thời khóa biểu (tường phải) -----
  const poster = (title, color, lines, z, wd = 0.8, ht = 1.0) => {
    const t = labelTex(320, 400, (c, w, h) => {
      c.fillStyle = '#fffdf2'; c.fillRect(0, 0, w, h);
      c.fillStyle = color; c.fillRect(0, 0, w, 62);
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 26px sans-serif'; c.fillText(title, w / 2, 42);
      c.fillStyle = '#222'; c.textAlign = 'left'; c.font = '19px sans-serif';
      lines().forEach((l, i) => c.fillText(l, 24, 100 + i * 36));
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(wd, ht), new THREE.MeshBasicMaterial({ map: t }));
    m.rotation.y = -Math.PI / 2; m.position.set(W / 2 - 0.06, 1.8, z);
    g.add(m);
  };
  poster('NỘI QUY HỌC SINH', '#1565c0', () => ['1. Đi học đúng giờ', '2. Tôn trọng thầy cô, bạn bè', '3. Bảo mật thông tin cá nhân', '4. Không cắt ghép ảnh người khác', '5. Thi cử trung thực', '6. Dùng AI hỗ trợ, không ỷ lại'], -1.5);
  poster('BẢNG THI ĐUA', '#2e7d32', () => ['Tổ 1: ★★★★', 'Tổ 2: ★★★', 'Tổ 3: ★★★★★', 'Tổ 4: ★★★★', '', 'Lớp ' + className + ' (Tầng 2)'], 0.6);
  poster('CẨM NANG AI HỌC ĐƯỜNG', '#ef6c00', () => ['1. Gợi ý từng bước, tự giải', '2. Kiểm chứng thông tin AI', '3. Không nhập SĐT/mật khẩu', '4. Không để AI viết hộ 100%', '5. Tham gia AI là triệu phú'], 2.7);

  // ----- Giá trắng + tủ xanh có bằng khen (tường phải, gần bảng) -----
  const shelfZ = -3.3, shelfX = W / 2 - 0.2;
  const blue = std(0x2a64b8, { roughness: 0.55 });
  box(0.4, 0.9, 0.95, blue, shelfX, 0.45, shelfZ, true);                                  // tủ xanh
  box(0.02, 0.7, 0.42, std(0x8fb4e0, { transparent: true, opacity: 0.55 }), shelfX - 0.205, 0.5, shelfZ - 0.23);   // kính cánh trái
  box(0.02, 0.7, 0.42, std(0x8fb4e0, { transparent: true, opacity: 0.55 }), shelfX - 0.205, 0.5, shelfZ + 0.23);
  box(0.03, 0.04, 0.03, steel, shelfX - 0.21, 0.5, shelfZ - 0.04); box(0.03, 0.04, 0.03, steel, shelfX - 0.21, 0.5, shelfZ + 0.04);
  box(0.44, 0.03, 1.0, std(0xf0f0ee), shelfX, 0.915, shelfZ);                             // mặt tủ
  // giá mở màu trắng đặt trên tủ
  box(0.03, 1.15, 0.9, white, shelfX + 0.15, 1.5, shelfZ);                                // vách sau
  [-0.45, 0.45].forEach((dz) => box(0.34, 1.15, 0.025, white, shelfX, 1.5, shelfZ + dz));
  [0.93, 1.32, 1.7, 2.07].forEach((y) => box(0.34, 0.025, 0.92, white, shelfX, y, shelfZ));
  const bookCols = [0xd95d39, 0x0e7c7b, 0xf0b67f, 0x5b5f97, 0xffc145, 0x7bb274, 0xc44569, 0x3f7fc4];
  [1.34, 1.72, 2.09].forEach((y, r) => { let z = shelfZ - 0.4; for (let i = 0; i < 9 + r; i++) { const bw = 0.04 + ((i * 37 + r * 11) % 5) * 0.012, bh = 0.2 + ((i * 53 + r * 7) % 4) * 0.025; box(0.22, bh, bw, std(bookCols[(i + r * 3) % bookCols.length]), shelfX + 0.02, y + bh / 2 + 0.012, z + bw / 2); z += bw + 0.01; if (z > shelfZ + 0.4) break; } });
  box(0.24, 0.16, 0.3, std(0xe8d9b5), shelfX, 1.0, shelfZ + 0.25);                       // hộp giấy
  const certTex = tex(128, 96, (c, w, h) => {
    c.fillStyle = '#fffbea'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c62828'; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8);
    c.fillStyle = '#c62828'; c.textAlign = 'center'; c.font = '800 14px sans-serif'; c.fillText('BẰNG KHEN', w / 2, 30);
    c.fillStyle = '#555'; c.fillRect(24, 44, w - 48, 3); c.fillRect(24, 56, w - 48, 3); c.fillRect(40, 68, w - 80, 3);
    c.fillStyle = '#d4a017'; c.beginPath(); c.arc(w - 26, h - 22, 9, 0, 7); c.fill();
  });
  const cert = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.31), new THREE.MeshBasicMaterial({ map: certTex }));
  cert.position.set(shelfX - 0.05, 1.07, shelfZ - 0.2); cert.rotation.y = -Math.PI / 2 + 0.06; cert.rotation.x = -0.08;
  g.add(cert);                                                                           // bằng khen dựng trên tủ
  box(0.05, 0.03, 0.02, woodDark, shelfX - 0.1, 0.945, shelfZ - 0.2);

  // ----- Cửa ra vào phía sau lớp + biển tên lớp -----
  box(1.0, 2.1, 0.06, woodDark, 3.0, 1.05, D / 2 - 0.03);
  box(0.9, 0.7, 0.01, std(0x9ad0e8), 3.0, 1.6, D / 2 - 0.07);
  const plateTex = labelTex(256, 80, (c, w, h) => {
    c.fillStyle = '#1565c0'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 44px sans-serif'; c.fillText('LỚP ' + className, w / 2, 56);
  });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.22), new THREE.MeshBasicMaterial({ map: plateTex }));
  plate.rotation.y = Math.PI; plate.position.set(3.0, 2.35, D / 2 - 0.07);
  g.add(plate);

  // ----- Cửa sổ bên trái: song sắt trắng hoa thị + rèm kem -----
  const sky = tex(256, 192, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#6fb2e6'); gr.addColorStop(1, '#e3f3ff');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#7fbf7f'; c.fillRect(0, h - 40, w, 40);
    [[30, 62, 34, '#d9362b'], [88, 52, 40, '#e64a3b'], [150, 64, 36, '#d9362b'], [214, 54, 40, '#e64a3b']].forEach(([x, y, r, col]) => {
      c.fillStyle = '#6b4a2b'; c.fillRect(x - 4, h - 100 + y * 0.1, 8, 80);
      c.fillStyle = col; c.beginPath(); c.arc(x, h - 100, r, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#2e8b4a'; c.beginPath(); c.arc(x + 12, h - 92, r * 0.6, 0, Math.PI * 2); c.fill();
    });
  });
  const grille = tex(256, 192, (c, w, h) => { // lưới hoa thị (hình thoi) màu trắng
    c.strokeStyle = '#ffffff'; c.lineWidth = 3;
    const s = 32;
    for (let k = -h; k < w + h; k += s) {
      c.beginPath(); c.moveTo(k, 0); c.lineTo(k + h, h); c.stroke();
      c.beginPath(); c.moveTo(k, h); c.lineTo(k + h, 0); c.stroke();
    }
  });
  const curtainMat = std(0xf0e2bd, { roughness: 1 });
  const winGlassMats = [];
  [-2.4, 1.2].forEach((z) => {
    const gMat = new THREE.MeshBasicMaterial({ map: sky });
    winGlassMats.push(gMat);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.5), gMat);
    glass.rotation.y = Math.PI / 2;
    glass.position.set(-W / 2 + 0.01, 1.75, z);
    g.add(glass);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.5), new THREE.MeshBasicMaterial({ map: grille, transparent: true }));
    gl.rotation.y = Math.PI / 2; gl.position.set(-W / 2 + 0.05, 1.75, z); g.add(gl);
    // khung cửa + bậu cửa
    box(0.06, 0.06, 2.12, white, -W / 2 + 0.03, 2.52, z); box(0.06, 0.06, 2.12, white, -W / 2 + 0.03, 0.98, z);
    box(0.06, 1.6, 0.06, white, -W / 2 + 0.03, 1.75, z - 1.03); box(0.06, 1.6, 0.06, white, -W / 2 + 0.03, 1.75, z + 1.03);
    box(0.14, 0.04, 2.2, white, -W / 2 + 0.07, 0.96, z);
    // rèm kem: dải xếp nếp ở hai bên cửa sổ, kéo lệch về phía trước
    [[-1.0, 0.5], [1.0, 0.3]].forEach(([dz, wd]) => {
      for (let i = 0; i < 4; i++) box(0.05, 1.9, wd / 4 + 0.02, curtainMat, -W / 2 + 0.12 + (i % 2) * 0.03, 1.7, z + dz + (i - 1.5) * (wd / 4) * (dz < 0 ? 1 : 1));
    });
    box(0.04, 0.04, 2.5, steel, -W / 2 + 0.1, 2.68, z);                                // thanh treo rèm
  });

  // ----- Bàn giáo viên: mặt gỗ, khung sắt đen, có laptop; ghế gỗ -----
  const tdx = 2.4, tdz = -D / 2 + 0.95;
  box(1.5, 0.05, 0.7, woodLight, tdx, 0.76, tdz, true);
  [[-0.7, -0.3], [0.7, -0.3], [-0.7, 0.3], [0.7, 0.3]].forEach(([dx, dz]) => box(0.04, 0.74, 0.04, steel, tdx + dx, 0.37, tdz + dz));
  box(1.44, 0.04, 0.04, steel, tdx, 0.4, tdz - 0.3); box(1.44, 0.04, 0.04, steel, tdx, 0.4, tdz + 0.3);
  box(0.04, 0.04, 0.6, steel, tdx - 0.7, 0.4, tdz); box(0.04, 0.04, 0.6, steel, tdx + 0.7, 0.4, tdz);
  box(0.5, 0.02, 0.01, woodLight, tdx, 0.6, tdz - 0.3);
  // laptop (màn hình quay về phía giáo viên, tức là hướng về bảng)
  box(0.34, 0.02, 0.24, std(0xb8bcc2, { metalness: 0.6, roughness: 0.4 }), tdx - 0.3, 0.795, tdz + 0.02);
  const lid = box(0.34, 0.23, 0.012, std(0x9aa0a6, { metalness: 0.6, roughness: 0.4 }), tdx - 0.3, 0.9, tdz + 0.14);
  lid.rotation.x = -0.25;
  const lscr = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.19), new THREE.MeshBasicMaterial({ color: 0x9cc7f2 }));
  lscr.position.set(tdx - 0.3, 0.9, tdz + 0.132); lscr.rotation.x = -0.25 + Math.PI; lscr.rotation.y = Math.PI; g.add(lscr);
  [[0.25, 0.1], [0.4, -0.1]].forEach(([dx, dz], i) => box(0.2, 0.02 + i * 0.02, 0.27, std(i ? 0x3f7fc4 : 0xffffff), tdx + dx, 0.8 + i * 0.01, tdz + dz)); // vở, sổ
  // ghế giáo viên
  const chair = (cx, cz, face = 1, shirt = null) => {
    box(0.42, 0.04, 0.42, woodLight, cx, 0.45, cz, true);
    box(0.4, 0.3, 0.03, woodLight, cx, 0.72, cz - 0.2 * face);
    [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].forEach(([dx, dz]) => box(0.03, 0.44, 0.03, steel, cx + dx, 0.22, cz + dz));
    [-0.17, 0.17].forEach((dx) => box(0.025, 0.28, 0.025, steel, cx + dx, 0.6, cz - 0.2 * face));
  };
  chair(tdx, tdz - 0.55, -1);

  // ----- Bàn ghế học sinh: bàn gỗ 2 chỗ khung sắt, học sinh thật -----
  const cols = [-2.2, 0, 2.2], rows = [-1.6, -0.3, 1.0, 2.3];
  const localRects = [];
  const addRect = (minX, maxX, minZ, maxZ, top) => localRects.push({ minX, maxX, minZ, maxZ, top });
  addRect(tdx - 0.78, tdx + 0.78, tdz - 0.38, tdz + 0.38, 0.8);                         // bàn giáo viên
  addRect(tdx - 0.22, tdx + 0.22, tdz - 0.78, tdz - 0.32, 0.5);                          // ghế giáo viên
  addRect(shelfX - 0.22, W / 2, shelfZ - 0.5, shelfZ + 0.5, 0.92);                       // tủ xanh + giá

  const seatedStudents = [];
  const SKINS = [0xf0c9a0, 0xe8b98c, 0xf3cba5, 0xdca97a];
  const HAIRS = [0x17110d, 0x241a14, 0x101015, 0x35251a];
  let studIdx = 0;

  rows.forEach((rz, ri) => cols.forEach((cx, ci) => {
    addRect(cx - 0.75, cx + 0.75, rz - 0.25, rz + 0.9, 0.77); // bàn + hai ghế
    box(1.5, 0.04, 0.5, woodLight, cx, 0.74, rz, true);               // mặt bàn gỗ
    box(1.46, 0.3, 0.03, woodLight, cx, 0.57, rz - 0.22);             // tấm chắn trước
    box(1.46, 0.04, 0.42, woodLight, cx, 0.42, rz - 0.02);            // hộc để cặp
    [-0.7, 0.7].forEach((dx) => {                                      // khung sắt đen
      box(0.04, 0.74, 0.04, steel, cx + dx, 0.37, rz - 0.2);
      box(0.04, 0.74, 0.04, steel, cx + dx, 0.37, rz + 0.2);
      box(0.04, 0.04, 0.44, steel, cx + dx, 0.12, rz);
    });
    box(1.44, 0.04, 0.04, steel, cx, 0.45, rz - 0.2);
    [-0.35, 0.35].forEach((dx, di) => {
      const x = cx + dx;
      chair(x, rz + 0.66, -1);
      // người chơi ngồi hàng 3, cột giữa, chỗ bên trái; chừa vài chỗ trống cho nhóm NPC tự do
      const isPlayer = ri === 2 && ci === 1 && di === 0;
      const skip = isPlayer || (ri === 0 && ci === 2 && di === 1) || (ri === 3 && ci === 0 && di === 0);
      if (!skip && (ri + ci + di) % 3 !== 1) {
        const k = studIdx++;
        const girl = k % 2 === 1;
        const h = createHuman({
          female: girl,
          skirt: girl,
          skin: SKINS[k % SKINS.length],
          hair: HAIRS[(k * 2) % HAIRS.length],
          hairStyle: girl ? ['ponytail', 'long', 'bob'][k % 3] : ['short', 'side', 'spiky'][k % 3],
          shirt: k % 3 === 0 ? 0xffffff : 0xf4f7fb,
          pants: girl ? 0x25346a : 0x1f2a44,
          tie: girl ? 0xc62828 : null,
          collar: true,
          glasses: k % 4 === 1,
          height: girl ? 1.59 : 1.69,
        });
        h.group.position.set(x, 0, rz + 0.62);
        h.group.rotation.y = Math.PI; // quay mặt lên bảng (-z)
        h.setPose('sit', 0.45);
        g.add(h.group);
        seatedStudents.push({ h, phase: k * 1.3 });
      }
    });
  }));

  // Giám thị (chỉ có khi thi; lúc đi chơi trong lớp thì ẩn đi)
  const supervisor = new THREE.Group();
  g.add(supervisor);
  const teacher = createHuman({ skin: 0xe3b48a, hair: 0x20150f, hairStyle: 'side', shirt: 0xdfe9f5, pants: 0x2b2f3a, shoes: 0x1a1a1a, tie: 0x3f51b5, collar: true, glasses: true, height: 1.74, longSleeve: true });
  teacher.group.position.set(0.5, 0, -D / 2 + 1.7);
  teacher.group.rotation.y = -0.2;
  supervisor.add(teacher.group);
  let teacherT = 0;

  // Nhóm nhân vật tương tác trong lớp khi đi lại tự do
  const freeGroup = new THREE.Group();
  g.add(freeGroup);
  const freeNpcs = [];
  function addFreeNpc(def) {
    const h = createHuman(def.look);
    h.group.position.set(def.x, 0, def.z);
    h.group.rotation.y = def.rotY || 0;
    if (def.action) h.setAction(def.action);
    freeGroup.add(h.group);
    const n = {
      id: def.id, name: def.name, role: def.role, voice: def.voice || def.id,
      x: def.x, z: def.z, rotY: def.rotY || 0, baseRotY: def.rotY || 0,
      defaultAction: def.action || 'idle', human: h,
      phase: Math.random() * 6, talking: false, lines: def.lines, talked: 0,
    };
    freeNpcs.push(n);
    addRect(def.x - 0.25, def.x + 0.25, def.z - 0.25, def.z + 0.25, 1.8);
  }
  addFreeNpc({
    id: 'teacher', name: 'Thầy T', role: 'GV Toán · Lớp 10Ax', voice: 'teacher',
    x: -0.1, z: -3.25, rotY: 0.05,
    look: { skin: 0xe3b48a, hair: 0x20150f, hairStyle: 'side', shirt: 0xdfe9f5, pants: 0x2b2f3a, shoes: 0x1a1a1a, tie: 0x3f51b5, collar: true, glasses: true, height: 1.74, longSleeve: true },
    lines: [
      'Chào mừng các em đến với Lớp 10Ax trên tầng 2! Thầy đã giao bài kiểm tra đầu năm, nhớ tự suy nghĩ trước rồi mới dùng AI tham khảo nhé.',
      'Hãy làm chủ kiến thức từ những buổi học đầu tiên để cuối kỳ không bị bỡ ngỡ.',
    ],
  });
  addFreeNpc({
    id: 'co_h', name: 'Cô H', role: 'GV Ngữ văn · Đoàn trường', voice: 'mai',
    x: 1.35, z: -3.2, rotY: -0.1,
    look: { female: true, skirt: true, skin: 0xf0c49a, hair: 0x1e1410, hairStyle: 'bun', shirt: 0xfbe5ea, pants: 0x26324d, collar: true, glasses: true, height: 1.62, longSleeve: true },
    lines: [
      'Năm học mới nhiều thử thách thú vị lắm, bài viết Văn cô mong được đọc suy nghĩ thật của chính em.',
      'Nếu muốn thử sức kiến thức, em xem thông báo "AI là triệu phú" trên website trường nhé.',
    ],
  });
  addFreeNpc({
    id: 'hung', name: 'Hùng', role: 'Lớp trưởng 10Ax', voice: 'hung',
    x: -1.35, z: -2.75, rotY: 0.35,
    look: { skin: 0xebb88a, hair: 0x181310, hairStyle: 'short', shirt: 0xf7f9fc, pants: 0x1f2a44, glasses: true, collar: true, height: 1.71 },
    lines: [
      'Cậu xem bảng thi đua chưa? Tổ 3 tụi mình đang dẫn đầu đấy!',
      'Sáng mai đi học đừng ngủ quên nữa nha, Thầy T vừa nhắc cả lớp đấy.',
    ],
  });
  addFreeNpc({
    id: 'ban_n', name: 'Bạn N', role: 'Bạn cùng lớp 10Ax', voice: 'yen',
    x: -3.25, z: 1.65, rotY: 1.35, action: 'read',
    look: { female: true, skirt: true, skin: 0xf3cca7, hair: 0x231610, hairStyle: 'ponytail', shirt: 0xf7f9fc, pants: 0x25346a, tie: 0xc62828, collar: true, height: 1.60 },
    lines: [
      'Chúc cậu năm học mới thật nhiều niềm vui! Có bài nào khó mình cùng thảo luận nhé.',
      'Nhớ giữ kín thông tin cá nhân khi đăng ký các trang web lạ đấy.',
    ],
  });
  addFreeNpc({
    id: 'tuan', name: 'Tuấn', role: 'Bạn thân · Lớp 10Ax', voice: 'tuan',
    x: 3.35, z: 1.2, rotY: -1.25,
    look: { skin: 0xe9b78a, hair: 0x1e1612, hairStyle: 'spiky', shirt: 0xf6f8fb, pants: 0x1f2a44, collar: true, bag: 0x2c2c34, height: 1.70 },
    lines: [
      'Ngồi trong lớp mới rộng rãi thích thật đó M! Lát về mở máy tính xem bài thầy giao nha.',
      'Có gì khó cứ nhắn Zalo cho tớ, hai đứa cùng trao đổi!',
    ],
  });

  // ----- Đèn tuýp + quạt trần (2 cái) -----
  const tubeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [-1.6, 1.6].forEach((x) => [-2, 1.5].forEach((z) => {
    const l = new THREE.PointLight(0xfff1d6, 5, 9, 2);
    l.position.set(x, H - 0.4, z);
    g.add(l);
    box(1.25, 0.05, 0.12, grey, x, H - 0.03, z);
    box(1.2, 0.03, 0.08, tubeMat, x, H - 0.065, z);
  }));
  const fans = [];
  [-1.6, 1.6].forEach((x) => {
    const fan = new THREE.Group();
    fan.position.set(x, H - 0.35, 0);
    g.add(fan);
    box(0.04, 0.3, 0.04, white, x, H - 0.17, 0);
    for (let i = 0; i < 3; i++) {
      const p = new THREE.Group();
      p.rotation.y = (i * Math.PI * 2) / 3;
      fan.add(p);
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.012, 0.14), white);
      b.position.x = 0.4;
      p.add(b);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 14), white);
    fan.add(hub);
    fans.push(fan);
  });

  // Chỗ ngồi của người chơi (hàng 3, cột giữa, bàn bên trái) - nhìn về phía bảng
  const seatX = cols[1] - 0.35, seatZ = rows[2] + 0.66;
  const seat = {
    pos: new THREE.Vector3(seatX + CLASS_ORIGIN.x, 1.2, seatZ + 0.05 + CLASS_ORIGIN.z),
    target: new THREE.Vector3(seatX + CLASS_ORIGIN.x, 0.9, rows[2] - 1.5 + CLASS_ORIGIN.z),
  };

  // ---------- Không gian đi lại trong lớp ----------
  const O = CLASS_ORIGIN;
  const bounds = { minX: O.x - W / 2 + 0.25, maxX: O.x + W / 2 - 0.25, minZ: O.z - D / 2 + 0.25, maxZ: O.z + D / 2 + 0.6, height: H };
  const colliders = localRects.map((r) => ({
    minX: r.minX + O.x, maxX: r.maxX + O.x, minZ: r.minZ + O.z, maxZ: r.maxZ + O.z, top: r.top,
  }));
  // Vào từ cửa sau lớp, nhìn về phía bảng
  const spawn = { x: O.x + 3.0, z: O.z + D / 2 - 0.9, yaw: 0 };
  // Đứng sát cửa sau lớp (x = 3.0, z = D/2) thì bước ra hành lang (về sân trường)
  const atDoor = (p) => Math.abs(p.x - (O.x + 3.0)) < 0.55 && p.z > O.z + D / 2 - 0.1;

  const getNpc = (id) => freeNpcs.find((n) => n.id === id) || null;
  function setNpcState(id, opts = {}) {
    const n = getNpc(id);
    if (!n) return;
    if ('visible' in opts) n.human.group.visible = !!opts.visible;
    if ('rotY' in opts) n.rotY = opts.rotY;
    if ('action' in opts) n.human.setAction(opts.action || n.defaultAction);
    if ('marker' in opts) n.human.setMarker(opts.marker);
  }
  function resetNpcStates() {
    freeNpcs.forEach((n) => {
      n.rotY = n.baseRotY;
      n.human.group.visible = true;
      n.human.setBodyYaw(n.baseRotY);
      n.human.setAction(n.defaultAction);
      n.human.setMarker(null);
    });
  }

  const redrawAll = () => labels.forEach((t) => t.userData.redraw());
  return {
    group: g,
    seat,
    bounds,
    colliders,
    spawn,
    atDoor,
    localRects,
    localBounds: { minX: -W / 2, maxX: W / 2, minZ: -D / 2, maxZ: D / 2 },
    get className() { return className; },
    // Đổi tên lớp (ví dụ '10Ax', '11Ax', '12Ax'): bảng, TV, biển cửa, bảng thi đua vẽ lại
    setClassName(name) { if (name === className) return; className = name; redrawAll(); },
    // 'exam': thi giữa kì (có giám thị, bảng ghi đề thi). 'free': đi lại tự do (không giám thị, bảng ghi tên lớp)
    setMode(m) { supervisor.visible = m === 'exam'; freeGroup.visible = m === 'free'; if (m !== mode) { mode = m; redrawAll(); } },
    setVisible(v) { g.visible = v; },
    npcs: freeNpcs,
    getNpc,
    setNpcState,
    resetNpcStates,
    nearestNpc(p, maxD = 2.0) {
      if (mode !== 'free') return null;
      let best = null, bd = maxD;
      const lx = p.x - O.x, lz = p.z - O.z;
      freeNpcs.forEach((n) => {
        if (!n.human.group.visible) return;
        const d = Math.hypot(lx - n.x, lz - n.z);
        if (d < bd) { bd = d; best = n; }
      });
      return best;
    },
    talk(n) { n.talked = (n.talked || 0) + 1; return n.lines[(n.talked - 1) % n.lines.length]; },
    setTimeOfDay(period = 'morning') {
      const hex = period === 'night' ? 0x283757 : period === 'evening' ? 0xffb88c : 0xffffff;
      winGlassMats.forEach((m) => m.color.setHex(hex));
    },
    update(dt, playerPos) {
      if (!g.visible) return;
      fans.forEach((f) => { f.rotation.y += dt * 4; });
      teacherT += dt;
      if (supervisor.visible) teacher.update(teacherT, { phase: 2 });
      seatedStudents.forEach((s) => {
        s.h.update(teacherT, { phase: s.phase });
        s.h.holding = true;
        s.h.arms[1].shoulder.rotation.x = -0.58;
        s.h.arms[1].elbow.rotation.x = -0.95;
        s.h.arms[-1].shoulder.rotation.x = -0.55;
        s.h.arms[-1].elbow.rotation.x = -0.95;
      });
      if (freeGroup.visible) {
        freeNpcs.forEach((n) => {
          if (!n.human.group.visible) return;
          let look = 0;
          let bodyYaw = n.rotY;
          if (playerPos) {
            const dx = (playerPos.x - O.x) - n.x, dz = (playerPos.z - O.z) - n.z;
            const dist = Math.hypot(dx, dz);
            if (dist < 3.6) {
              const toPlayer = Math.atan2(dx, dz);
              if (n.talking || dist < 2.2) {
                bodyYaw = toPlayer;
              } else {
                let a = toPlayer - n.rotY;
                a = Math.atan2(Math.sin(a), Math.cos(a));
                look = Math.max(-0.85, Math.min(0.85, a));
              }
            }
          }
          n.human.setBodyYaw(bodyYaw);
          n.human.update(teacherT, { lookYaw: look, phase: n.phase });
        });
      }
    },
  };
}
