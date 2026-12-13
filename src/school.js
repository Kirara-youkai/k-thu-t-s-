// Khuôn viên trường THPT Lê Quý Đôn - Long Bình Tân (đi lại được), dựng theo ảnh chụp thật.
// Model STL của bạn chỉ dùng để tham khảo bố cục, không nạp vào game.
//
// Bố cục (mét; x sang phải = đông, z đi xuống = nam; gốc ở giữa sân bóng):
//   Sân bóng đá cỏ nhân tạo   x -21..21, z -13..13
//   Hành lang mái xanh        z -20..-14 (dây leo, bảng trưng bày, băng rôn)
//   Nhà thi đấu 2 mái vòm     x -29..15, z -48..-20
//   Sân dọc giữa khuôn viên   x 24..34
//   Tòa B (trệt + 4 lầu)      x 40..51, z -45..14 ; thư viện x 35..40, z -22..-4
//   Sân bóng rổ lớn           x 37..58, z 27..39 (vị trí theo model)
//   Hồ bơi                    x -13..13, z 21..33
//   Vườn trường               x -31..-23
//   Cổng trường               phía nam z = 48, lối chính x 22..38
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createHuman } from './human.js';

export const SCHOOL_ORIGIN = new THREE.Vector3(120, 0, 0);

export const CLASS_DOOR = { x: 42.9, y: 3.6, z: -5.55 };
const GATE = { x0: 15.5, x1: 30.5, z: 48 };

function canvasTex(w, h, draw, repX = 1, repY = 1) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repX, repY);
  return t;
}

function drawStar(c, cx, cy, R, color) {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? R * 0.382 : R;
    c[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  c.closePath();
  c.fill();
}

export function createSchool(scene) {
  const O = SCHOOL_ORIGIN;
  const g = new THREE.Group();
  g.position.copy(O);
  g.visible = false;
  scene.add(g);
  const colliders = []; // tọa độ thế giới
  const updaters = [];

  // Vật liệu dùng chung theo màu, để gộp được hình học (game chạy nhẹ hơn)
  const cache = new Map();
  const std = (color, extra) => {
    const key = color + JSON.stringify(extra || {});
    if (!cache.has(key)) cache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra }));
    return cache.get(key);
  };
  const texMat = (map, extra = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.85, ...extra });
  const mk = (geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  const box = (w, h, d, mat, x, y, z) => mk(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
  // hộp theo tọa độ hai góc
  const blk = (x0, x1, y0, y1, z0, z1, mat) => box(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const cyl = (rT, rB, h, mat, x, y, z, seg = 10) => mk(new THREE.CylinderGeometry(rT, rB, h, seg), mat, x, y, z);
  const plane = (w, h, mat, x, y, z, rotY = 0) => { const m = mk(new THREE.PlaneGeometry(w, h), mat, x, y, z); m.rotation.y = rotY; return m; };
  const floor = (x0, x1, z0, z1, mat, y = 0.005) => { const m = plane(x1 - x0, z1 - z0, mat, (x0 + x1) / 2, y, (z0 + z1) / 2); m.rotation.x = -Math.PI / 2; return m; };
  const solid = (x0, x1, z0, z1, top = 3) => colliders.push({ minX: x0 + O.x, maxX: x1 + O.x, minZ: z0 + O.z, maxZ: z1 + O.z, top });

  // Chữ trên bảng; lines: [[chữ, cỡ, màu]], bg = null là nền trong suốt (chữ nổi)
  const label = (w, h, lines, bg, x, y, z, rotY = 0) => {
    const PX = Math.min(128, 2048 / w);
    const map = canvasTex(Math.round(w * PX), Math.round(h * PX), (c, cw, ch) => {
      if (bg) { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); }
      c.textAlign = 'center'; c.textBaseline = 'middle';
      const total = lines.reduce((a, l) => a + l[1], 0);
      let yy = (ch - total * PX * 1.25) / 2;
      lines.forEach(([t, size, color]) => {
        c.fillStyle = color; c.font = `800 ${size * PX}px "Be Vietnam Pro", Arial, sans-serif`;
        c.fillText(t, cw / 2, yy + size * PX * 0.65, cw * 0.97);
        yy += size * PX * 1.25;
      });
    });
    return plane(w, h, new THREE.MeshBasicMaterial({ map, transparent: !bg, alphaTest: bg ? 0 : 0.4 }), x, y, z, rotY);
  };

  let seed = 11;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  const white = std(0xf6f5f0), cream = std(0xefe6c8), yellow = std(0xe7c45a), ochre = std(0xd9a441);
  const glass = std(0x5d7f93, { roughness: 0.2, metalness: 0.3 }), dark = std(0x34383d);
  const steel = std(0x8d98a3, { metalness: 0.5, roughness: 0.4 }), tealPole = std(0x6fb3a8);
  const blueRoof = std(0x2f8fd8), stone = std(0xd6d1c4), granite = std(0x4a4d52), wood = std(0xa8763f);
  const red = std(0xc8202c), green = std(0x3f8f3c), leaf = std(0x2f7d3a), leaf2 = std(0x4f9a45), bark = std(0x6b4a2b);

  const GZ = GATE.z;
  // dời cả cụm (hình + vật cản) theo trục x
  const shifted = (dx, build) => {
    const m0 = g.children.length, c0 = colliders.length;
    build();
    g.children.slice(m0).forEach((m) => { m.position.x += dx; });
    colliders.slice(c0).forEach((c) => { c.minX += dx; c.maxX += dx; });
  };

  // ---------- Mặt đất ----------
  floor(-200, 200, -200, 200, std(0x7da566), -0.04);
  const paveTex = canvasTex(128, 128, (c, w, h) => {
    c.fillStyle = '#cfcabd'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(110,100,85,.35)'; c.lineWidth = 2;
    for (let i = 0; i <= 4; i++) { c.strokeRect(i * 32, 0, 32, 64); c.strokeRect(i * 32 - 16, 64, 32, 64); }
  }, 40, 44);
  floor(-52, 62, -51, 49, texMat(paveTex), -0.005);

  shifted(-7, () => {
  // ---------- Sân bóng đá (nằm ngang, khung thành hai đầu đông - tây) ----------
  floor(-21, 21, -13, 13, texMat(canvasTex(1024, 640, (c, w, h) => {
    for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#3d7d39' : '#4a9344'; c.fillRect(i * w / 16, 0, w / 16 + 1, h); }
    c.strokeStyle = '#fff'; c.lineWidth = 4;
    const m = 24;
    c.strokeRect(m, m, w - 2 * m, h - 2 * m);
    c.beginPath(); c.moveTo(w / 2, m); c.lineTo(w / 2, h - m); c.stroke();
    c.beginPath(); c.arc(w / 2, h / 2, 80, 0, 7); c.stroke();
    c.beginPath(); c.arc(m, h / 2, 215, -Math.PI / 2, Math.PI / 2); c.stroke();
    c.beginPath(); c.arc(w - m, h / 2, 215, Math.PI / 2, Math.PI * 1.5); c.stroke();
  })), 0.012);
  [[-20.6, -1], [20.6, 1]].forEach(([x, s]) => {
    [-2, 2].forEach((z) => cyl(0.05, 0.05, 2.1, white, x, 1.05, z));
    box(0.1, 0.1, 4.1, white, x, 2.1, 0);
    box(0.02, 2, 4, std(0xffffff, { transparent: true, opacity: 0.2 }), x + s * 0.9, 1, 0);
    solid(Math.min(x, x + s * 0.9) - 0.1, Math.max(x, x + s * 0.9) + 0.1, -2.1, 2.1, 2.1);
  });
  [[-22, -13], [-22, 13], [22, -13], [22, 13], [0, 13.6]].forEach(([x, z]) => { cyl(0.08, 0.1, 6.5, tealPole, x, 3.25, z); box(0.5, 0.25, 0.4, dark, x, 6.5, z); solid(x - 0.15, x + 0.15, z - 0.15, z + 0.15); });

  // ---------- Nhà thi đấu: hai mái vòm tôn, có cửa lấy sáng chạy dọc ----------
  const ribs = (base, line) => canvasTex(64, 64, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); c.fillStyle = line; c.fillRect(0, 0, 6, h); }, 1.4, 1);
  const vault = (x0, x1, z0, z1, y, rise, mat) => {
    const half = (z1 - z0) / 2, sh = new THREE.Shape();
    sh.moveTo(-half, 0);
    sh.quadraticCurveTo(0, rise * 2, half, 0);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: x1 - x0, bevelEnabled: false, curveSegments: 20 });
    geo.rotateY(Math.PI / 2);
    mk(geo, mat, x0, y, (z0 + z1) / 2);
    const mid = (z0 + z1) / 2;
    blk(x0 + 8, x1 - 5, y + rise - 0.1, y + rise + 0.7, mid - 1, mid + 1, white);
  };
  vault(-29, 15, -37, -20, 6, 3.2, texMat(ribs('#b9a898', '#9d8c7d'), { roughness: 0.6 }));
  vault(-22, 12, -48, -37, 6.6, 2.2, texMat(ribs('#a3a6a3', '#8a8d8a'), { roughness: 0.6 }));
  const gw = std(0xece9dc);
  blk(-29, 15, 0, 6, -20.2, -20, gw);                                     // sẽ khoét cửa bên dưới bằng hai mảng
  g.remove(g.children[g.children.length - 1]);
  [[-29, -12], [-6, 15]].forEach(([a, b]) => { blk(a, b, 0, 6, -20.2, -20, gw); solid(a, b, -20.2, -20); });
  blk(-12, -6, 3, 6, -20.2, -20, gw);
  [[-29, -28.8, -37, -20], [14.8, 15, -37, -20], [-22, -21.8, -48, -37], [11.8, 12, -48, -37], [-22, 12, -48, -47.8], [-29, -22, -37.2, -37], [12, 15, -37.2, -37]].forEach(([a, b, c, d]) => {
    blk(a, b, 0, d <= -37 ? 6.6 : 6, c, d, gw); solid(a, b, c, d);
  });
  for (let x = -26; x < 13; x += 5) if (x + 3 < -12 || x > -6) { blk(x, x + 3, 1.2, 2.8, -20, -19.96, glass); blk(x + 1.45, x + 1.55, 1.2, 2.8, -19.96, -19.93, white); }
  floor(-28.8, 14.8, -37, -20.2, std(0xc99a5e, { roughness: 0.5 }), 0.012);
  floor(-21.8, 11.8, -47.8, -37, std(0xc99a5e, { roughness: 0.5 }), 0.012);
  [[-27.5, 1], [13.5, -1]].forEach(([x, d]) => { cyl(0.08, 0.08, 3, dark, x, 1.5, -28.5); box(0.08, 1.05, 1.8, white, x + d * 0.6, 3.1, -28.5); const r = mk(new THREE.TorusGeometry(0.23, 0.02, 8, 16), std(0xe8590c), x + d * 0.9, 2.9, -28.5); r.rotation.x = Math.PI / 2; solid(x - 0.2, x + 0.2, -28.7, -28.3); });
  label(8, 1, [['NHÀ THI ĐẤU', 0.7, '#1565c0']], '#ffffff', -9, 3.45, -19.9);

  // Khối mái bằng xanh phía tây nhà thi đấu
  blk(-43, -31, 0, 5, -46, -22, cream); solid(-43, -31, -46, -22);
  blk(-43.4, -30.6, 5, 5.3, -46.4, -21.6, blueRoof);
  for (let x = -41; x < -32; x += 3) for (let z = -43; z < -24; z += 4) { cyl(0.25, 0.3, 0.3, white, x, 5.45, z); }

  // ---------- Hành lang mái xanh trước nhà thi đấu ----------
  floor(-30, 17, -20, -14, std(0x8b979c, { roughness: 0.35 }), 0.015);
  blk(-30.5, 17.5, 3.9, 4.15, -20, -13.8, blueRoof);
  blk(-30.5, 17.5, 3.82, 3.9, -20, -14, white);
  for (let x = -29.5; x <= 17; x += 4.5) { cyl(0.09, 0.09, 3.9, steel, x, 1.95, -14.2); solid(x - 0.12, x + 0.12, -14.32, -14.08); }
  const leafGeo = new THREE.PlaneGeometry(0.09, 1);
  for (let x = -30; x < 17.4; x += 0.09) { const len = 0.35 + rnd() * 0.75; const m = mk(leafGeo.clone(), std(rnd() < 0.5 ? 0x5c8a3a : 0x7da34c, { side: THREE.DoubleSide }), x, 3.95 - len / 2, -13.78 + rnd() * 0.1); m.scale.y = len; m.rotation.y = (rnd() - 0.5) * 1.2; }
  [[10, -Math.PI / 2], [9.98, Math.PI / 2]].forEach(([x, r]) => label(5.6, 1.5, [['CHÀO MỪNG NĂM HỌC MỚI', 0.28, '#1565c0'], ['HỌC TẬP CHỦ ĐỘNG · SỬ DỤNG AI CÓ TRÁCH NHIỆM', 0.21, '#1b7f3b'], ['TRƯỜNG THPT LÊ QUÝ ĐÔN - LONG BÌNH TÂN', 0.2, '#d32f2f']], '#ffffff', x, 3.05, -17, r));
  [-27, -22, -17, -2, 3, 8, 13].forEach((x, i) => { // bàn trưng bày sách + giá tranh
    blk(x - 1, x + 1, 0, 0.8, -19.7, -18.9, white); blk(x - 1.02, x + 1.02, 0, 0.12, -19.72, -18.88, std(0x1f5fa8));
    for (let k = 0; k < 6; k++) blk(x - 0.9 + k * 0.31, x - 0.65 + k * 0.31, 0.8, 0.9 + rnd() * 0.25, -19.5, -19.2, std([0xc62828, 0x2a62a8, 0xf2b01e, 0x2f8f46][(i + k) % 4]));
    solid(x - 1, x + 1, -19.7, -18.9, 0.8);
  });
  [-24, -14, 0, 15].forEach((x) => { // bảng ảnh có bánh xe
    blk(x - 0.55, x + 0.55, 0.35, 1.85, -15.25, -15.15, std(0x9c5a2b));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) blk(x - 0.48 + c * 0.5, x - 0.02 + c * 0.5, 0.45 + r * 0.46, 0.8 + r * 0.46, -15.28, -15.12, std([0x9ec9e8, 0xe8d3a0, 0xb8dca8][(r + c) % 3]));
    [-0.5, 0.5].forEach((d) => box(0.06, 0.4, 0.4, steel, x + d, 0.2, -15.2));
    solid(x - 0.55, x + 0.55, -15.3, -15.1, 1.85);
  });

  });

  // ---------- Sân pickleball (viền đỏ, mặt xanh) ----------
  const court = (x0, x1, z0, z1, text) => {
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2;
    floor(x0, x1, z0, z1, texMat(canvasTex(Math.round(w * 50), Math.round(d * 50), (c, cw, ch) => {
      c.fillStyle = '#c4343c'; c.fillRect(0, 0, cw, ch);
      const m = 55;
      c.fillStyle = '#2456b0'; c.fillRect(m, m, cw - 2 * m, ch - 2 * m);
      c.strokeStyle = '#fff'; c.lineWidth = 5; c.strokeRect(m, m, cw - 2 * m, ch - 2 * m);
      const line = (a, b, e, f) => { c.beginPath(); c.moveTo(a, b); c.lineTo(e, f); c.stroke(); };
      const k = (ch - 2 * m) * 0.34;
      line(m, ch / 2, cw - m, ch / 2); line(m, m + k, cw - m, m + k); line(m, ch - m - k, cw - m, ch - m - k);
      line(cw / 2, m, cw / 2, m + k); line(cw / 2, ch - m - k, cw / 2, ch - m);
      if (text) { c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 46px Arial'; c.fillText('PICKLEBALL', cw / 2, ch / 2 - 25); c.fillText('LQĐ - LBP', cw / 2, ch / 2 + 62); }
    })), 0.012);
    box(w * 0.7, 0.55, 0.04, std(0x222a33, { transparent: true, opacity: 0.55 }), cx, 0.55, (z0 + z1) / 2);
    box(w * 0.7, 0.07, 0.06, white, cx, 0.85, (z0 + z1) / 2);
    [cx - w * 0.36, cx + w * 0.36].forEach((x) => cyl(0.05, 0.05, 0.95, dark, x, 0.47, (z0 + z1) / 2));
    solid(cx - w * 0.36, cx + w * 0.36, (z0 + z1) / 2 - 0.1, (z0 + z1) / 2 + 0.1, 0.9);
  };
  court(17.4, 26.4, -32.4, -18.2, false);
  court(17.4, 26.4, -17.9, -3.6, false);
  court(17.2, 29.4, 7.8, 27.7, true);

  // Sân bóng rổ lớn phía nam tòa B (viền đỏ, hình thang cản phạt cam)
  floor(36.7, 57.5, 27.5, 39.3, texMat(canvasTex(1120, 720, (c, w, h) => {
    c.fillStyle = '#c4343c'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2563b8'; c.fillRect(50, 50, w - 100, h - 100);
    c.strokeStyle = '#fff'; c.lineWidth = 5;
    [[50, 1], [w - 50, -1]].forEach(([x, d]) => {
      c.fillStyle = '#e8703a'; c.fillRect(Math.min(x, x + d * 230), h / 2 - 100, 230, 200); c.strokeRect(Math.min(x, x + d * 230), h / 2 - 100, 230, 200);
      c.beginPath(); c.arc(x + d * 230, h / 2, 72, 0, 7); c.stroke();
      c.beginPath(); c.arc(x + d * 60, h / 2, 270, d > 0 ? -1.4 : Math.PI - 1.4, d > 0 ? 1.4 : Math.PI + 1.4); c.stroke();
    });
    c.strokeRect(50, 50, w - 100, h - 100);
    c.beginPath(); c.moveTo(w / 2, 50); c.lineTo(w / 2, h - 50); c.stroke();
    c.fillStyle = '#e8703a'; c.beginPath(); c.arc(w / 2, h / 2, 72, 0, 7); c.fill(); c.stroke();
  })), 0.012);
  [[37.1, 1], [57.1, -1]].forEach(([x, d]) => { cyl(0.09, 0.09, 3.1, dark, x, 1.55, 33.4); box(0.08, 1.05, 1.8, white, x + d * 0.7, 3.1, 33.4); const r = mk(new THREE.TorusGeometry(0.23, 0.02, 8, 16), std(0xe8590c), x + d, 2.9, 33.4); r.rotation.x = Math.PI / 2; solid(x - 0.2, x + 0.2, 33.2, 33.6); });
  // nhà mái che dài phía nam sân
  blk(40, 66, 3, 3.18, 40, 45, std(0xd9dde0));
  for (let x = 40.3; x < 66; x += 5.1) [40.3, 44.7].forEach((z) => { cyl(0.08, 0.08, 3, steel, x, 1.5, z); solid(x - 0.1, x + 0.1, z - 0.1, z + 0.1); });
  for (let x = 42; x < 64; x += 4) { blk(x, x + 2.4, 0.4, 0.48, 42.3, 42.9, wood); solid(x, x + 2.4, 42.3, 42.9, 0.48); }

  // Nhà xanh ngọc sát tường bắc, nối liền đầu tòa B
  blk(17, 39.2, 0, 4.7, -50.4, -43.5, std(0x1792a6)); blk(16.8, 39.4, 4.7, 5.3, -50.6, -43.3, white); solid(17, 39.2, -50.4, -43.5, 5.3);
  for (let x = 19; x < 37; x += 3.4) { blk(x, x + 1.8, 1.1, 2.6, -43.5, -43.46, glass); blk(x + 0.87, x + 0.93, 1.1, 2.6, -43.46, -43.44, white); }

  // Mái che phía nam sân bóng rổ (cột đen)
  blk(36.8, 57.5, 3.8, 3.98, 41.3, 48.1, std(0xcfe6f0));
  for (let x = 37.2; x < 58; x += 4.98) [41.7, 47.7].forEach((z) => { cyl(0.08, 0.08, 3.8, dark, x, 1.9, z); solid(x - 0.1, x + 0.1, z - 0.1, z + 0.1); });
  for (let x = 39; x < 54; x += 4) { blk(x, x + 2.4, 0.4, 0.48, 45, 45.6, wood); solid(x, x + 2.4, 45, 45.6, 0.48); }

  // Mái che trắng dài phía đông tòa B + dải cây xanh sát tường
  blk(53.4, 61.2, 2.9, 3.05, -49.1, 12.5, std(0xeef8fa));
  for (let z = -48.8; z < 13; z += 6.12) [53.7, 60.5].forEach((x) => { cyl(0.06, 0.06, 2.9, std(0x1f6f6a), x, 1.45, z); solid(x - 0.08, x + 0.08, z - 0.08, z + 0.08); });
  blk(60.9, 61.9, 0, 0.5, -50.8, 48, green); solid(60.9, 61.9, -50.8, 48, 0.5);

  // Bồn cỏ viền trắng quanh chân tòa B (phía đông và đầu nam)
  [[50.9, 52.6, -37.8, 20.3], [39, 50.9, 18.1, 20.3], [45.7, 50.9, 14.1, 18.1]].forEach(([a, b, c, d]) => { blk(a, b, 0, 0.16, c, d, white); blk(a + 0.15, b - 0.15, 0.16, 0.2, c + 0.15, d - 0.15, green); solid(a, b, c, d, 0.2); });

  // Dải cỏ trồng hàng cây giữa lối đi và sân bóng rổ
  blk(31.4, 33, 0, 0.18, 13, 42, green); solid(31.4, 33, 13, 42, 0.18);

  // ---------- Tòa B: bố cục theo model của bạn ----------
  // Trệt + 4 lầu. Hành lang phía tây (x 40..43), phòng phía đông (x 43..51), cầu thang ở hai đầu.
  // Mỗi tầng 3 phòng; tầng trệt có phòng họp (bàn oval). Mỗi lớp bày theo ảnh lớp học thật.
  const FH = 3.6, LEVELS = 5, BZ0 = -50.4, BZ1 = 14;
  const ROOMS = [[-4.4, 8], [-19.6, -4.4], [-38.6, -19.6]];       // [z0, z1] từ nam ra bắc
  const STAIRS = [[8, 14], [-47.5, -38.6]];
  const lit = (c) => std(c, { emissive: c, emissiveIntensity: 0.16 }); // trong nhà không bị tối
  const iw = lit(0xf3f1e8), deskW = lit(0xc99a5e), woodD = lit(0x8a5a30), iron = std(0x2c2f34), tile = lit(0xd8d2c4);
  const board = std(0x1f5c4a, { emissive: 0x0d2a22 }), screen = std(0x14161a, { roughness: 0.2 }), lamp = std(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.9 });
  const curtain = lit(0xeee3c4), cabinet = lit(0x1f4fa0);
  const winGlassMat = std(0xcfe6f5, { emissive: 0x8fb5cc, emissiveIntensity: 0.6 });
  // vật cản ở một tầng: từ độ cao y0 đến y1
  const solidAt = (x0, x1, z0, z1, y0, y1, extra = {}) => {
    solid(x0, x1, z0, z1, y1);
    const c = colliders[colliders.length - 1];
    c.minY = y0 + 0.05;
    Object.assign(c, extra);
    return c;
  };
  const wall = (x0, x1, z0, z1, y, h = 3.35) => { blk(x0, x1, y, y + h, z0, z1, iw); solidAt(x0, x1, z0, z1, y, y + 3); };
  const slab = (x0, x1, z0, z1, y) => { blk(x0, x1, y - 0.25, y - 0.01, z0, z1, iw); blk(x0, x1, y - 0.01, y, z0, z1, tile); solidAt(x0, x1, z0, z1, y - 0.3, y); };

  const deskSet = (x, z, y) => { // bàn gỗ khung sắt + ghế, người ngồi quay về hướng nam (+z)
    blk(x - 0.62, x + 0.62, y + 0.72, y + 0.77, z - 0.24, z + 0.24, deskW);
    blk(x - 0.58, x + 0.58, y + 0.52, y + 0.72, z + 0.18, z + 0.22, woodD);
    [-0.55, 0.55].forEach((d) => blk(x + d - 0.025, x + d + 0.025, y, y + 0.72, z - 0.03, z + 0.03, iron));
    blk(x - 0.55, x + 0.55, y + 0.43, y + 0.47, z - 0.72, z - 0.4, deskW);
    blk(x - 0.55, x + 0.55, y + 0.65, y + 0.88, z - 0.76, z - 0.72, deskW);
    [-0.45, 0.45].forEach((d) => blk(x + d - 0.02, x + d + 0.02, y, y + 0.88, z - 0.75, z - 0.71, iron));
    solidAt(x - 0.62, x + 0.62, z - 0.76, z + 0.24, y, y + 0.77);
  };

  const frontWall = (z, y) => { // z: mặt tường phía nam của phòng, nhìn về hướng bắc
    blk(44.9, 49, y + 0.95, y + 2.3, z - 0.05, z, white);
    blk(44.98, 48.92, y + 1.02, y + 2.23, z - 0.07, z - 0.05, board);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) blk(45.2 + c * 1.25, 45.5 + c * 1.25 + rnd() * 0.6, y + 2.05 - r * 0.15, y + 2.07 - r * 0.15, z - 0.075, z - 0.07, white);
    blk(46, 47.9, y + 2.38, y + 3.28, z - 0.1, z, screen);
    [[44, 44.7], [49.3, 50]].forEach(([a, b]) => blk(a, b, y + 2.65, y + 2.72, z - 0.08, z, lamp));
  };

  const classroom = (z0, z1, y, rows, split) => {
    const front = z1 - 0.1;
    frontWall(front, y);
    // bàn giáo viên (phía cửa sổ) + laptop + ghế
    blk(49, 50.3, y, y + 0.85, front - 1.5, front - 0.9, deskW); blk(48.97, 50.33, y + 0.85, y + 0.9, front - 1.54, front - 0.86, woodD);
    blk(49.4, 49.85, y + 0.9, y + 1.2, front - 1.12, front - 1.09, screen); blk(49.4, 49.85, y + 0.9, y + 0.92, front - 1.38, front - 1.1, iron);
    solidAt(49, 50.3, front - 1.54, front - 0.86, y, y + 0.9);
    blk(48.4, 48.85, y + 0.43, y + 0.48, front - 0.8, front - 0.35, deskW); blk(48.4, 48.85, y + 0.48, y + 1, front - 0.4, front - 0.35, deskW);
    // giá trắng + tủ xanh có bằng khen (phía hành lang)
    for (let k = 0; k < 4; k++) blk(43.15, 44.2, y + 1.35 + k * 0.38, y + 1.39 + k * 0.38, front - 0.32, front, white);
    [43.15, 44.16].forEach((x) => blk(x, x + 0.04, y + 1.35, y + 2.53, front - 0.32, front, white));
    blk(43.2, 44.2, y, y + 1.2, front - 0.35, front, cabinet); blk(43.4, 44, y + 0.65, y + 1.05, front - 0.37, front - 0.35, white);
    solidAt(43.15, 44.2, front - 0.35, front, y, y + 1.2);
    // bàn ghế học sinh: 4 dãy, quay lên bảng
    const first = front - 2.7, pitch = Math.min(1.45, (first - (z0 + 2.6) - (split ? 0.9 : 0)) / (rows - 1));
    for (let r = 0; r < rows; r++) {
      const z = first - r * pitch - (split && r >= rows / 2 ? 0.9 : 0);
      [44.5, 46.05, 47.95, 49.5].forEach((x) => deskSet(x, z, y));
    }
    // máy lạnh, loa, quạt trần, đèn tuýp, rèm
    const mid = (z0 + z1) / 2;
    blk(50.3, 50.6, y + 2.75, y + 3.1, front - 2.6, front - 1.5, white);
    blk(50.35, 50.6, y + 2.25, y + 2.65, front - 0.35, front - 0.05, screen);
    [mid - (z1 - z0) / 4, mid + (z1 - z0) / 4].forEach((z) => {
      cyl(0.02, 0.02, 0.45, white, 46.9, y + 3.12, z, 6); cyl(0.16, 0.16, 0.14, white, 46.9, y + 2.85, z);
      for (let k = 0; k < 3; k++) { const a = k * 2.094, m = box(0.85, 0.015, 0.14, white, 46.9 + Math.cos(a) * 0.55, y + 2.84, z + Math.sin(a) * 0.55); m.rotation.y = -a; }
      [44.8, 49].forEach((x) => blk(x - 0.05, x + 0.05, y + 3.28, y + 3.34, z - 0.6, z + 0.6, lamp));
    });
  };

  const meeting = (z0, z1, y) => { // phòng họp: bàn oval + ghế xung quanh
    const cx = 46.9, cz = (z0 + z1) / 2;
    const ring = mk(new THREE.TorusGeometry(1.6, 0.4, 6, 40), woodD, cx, y + 0.75, cz);
    ring.rotation.x = Math.PI / 2; ring.scale.set(1, 1.9, 0.12);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2, x = cx + Math.cos(a) * 2.45, z = cz + Math.sin(a) * 4.3;
      blk(x - 0.22, x + 0.22, y + 0.43, y + 0.5, z - 0.22, z + 0.22, deskW);
      box(0.1, 0.5, 0.44, deskW, x + Math.cos(a) * 0.22, y + 0.75, z + Math.sin(a) * 0.22).rotation.y = -a;
      cyl(0.03, 0.03, 0.43, iron, x, y + 0.21, z, 6);
    }
    for (let i = -3; i <= 3; i++) { const w = 1.9 * Math.sqrt(1 - (i / 4) ** 2); solidAt(cx - w, cx + w, cz + i - 0.5, cz + i + 0.5, y, y + 0.8); }
    frontWall(z1 - 0.1, y);
  };

  // Cầu thang 2 vế chữ U ở cả 2 đầu tòa B: mỗi tầng 2 vế 9 bậc (bước sâu 0.45m, cao 0.20m) + chiếu nghỉ giữa tầng
  // Đầu nam: Vế 1 (làn A x=40.3..42.6) lên +z tới chiếu nghỉ (y+1.8), Vế 2 (làn B x=43.1..45.4) quay ngược -z lên sàn tầng trên.
  // Đầu bắc: Vế 1 (làn A z=-42.8..-40.5) lên +x tới chiếu nghỉ (y+1.8), Vế 2 (làn B z=-46.6..-44.3) quay ngược -x lên sàn tầng trên.
  const SS = { z0: 11.2, z1: 15.25, A: [40.3, 42.6], B: [43.1, 45.4] };
  const NS = { x0: 44.0, x1: 48.05, A: [-42.8, -40.5], B: [-46.6, -44.3] };
  const N = 9, HALF = FH / 2, RISE = HALF / N;
  const SW = 9.2; // ranh phía bắc của tháp cầu thang đầu nam
  const stepAt = (x0, x1, z0, z1, top) => {
    blk(x0, x1, top - 0.22, top, z0, z1, stone);
    solidAt(x0, x1, z0, z1, top - 0.28, top, { step: 0.52, pad: 0.04 });
  };
  // Một vế thang nửa tầng: run = [đầu, cuối] theo chiều đi lên, lane = bề ngang, alongZ = chạy theo trục z
  const halfFlight = (run, lane, alongZ, baseY, minStepBase) => {
    const [from, to] = run, len = Math.abs(to - from), d = (to - from) / N;
    const put = (u0, u1, v0, v1, y0, y1, mat) => (alongZ ? blk(v0, v1, y0, y1, u0, u1, mat) : blk(u0, u1, y0, y1, v0, v1, mat));
    for (let i = 0; i < N; i++) {
      const a = from + i * d, b = a + d, u0 = Math.min(a, b), u1 = Math.max(a, b), top = baseY + (i + 1) * RISE;
      if (alongZ) stepAt(lane[0], lane[1], u0, u1, top, minStepBase); else stepAt(u0, u1, lane[0], lane[1], top, minStepBase);
      put(Math.min(a, a + d * 0.2), Math.max(a, a + d * 0.2), lane[0], lane[1], top, top + 0.012, dark);
      if (i % 2 === 0) [lane[0] + 0.06, lane[1] - 0.06].forEach((v) => put((u0 + u1) / 2 - 0.025, (u0 + u1) / 2 + 0.025, v - 0.025, v + 0.025, top, top + 1, white));
    }
    const angle = Math.atan2(HALF, len) * Math.sign(d), hyp = Math.hypot(len, HALF);
    [lane[0] + 0.06, lane[1] - 0.06].forEach((v) => {
      const mid = (from + to) / 2, m = box(alongZ ? 0.08 : hyp, 0.08, alongZ ? hyp : 0.08, white, alongZ ? v : mid, baseY + HALF / 2 + 1.05, alongZ ? mid : v);
      if (alongZ) m.rotation.x = -angle; else m.rotation.z = angle;
    });
  };

  // lan can trắng ngang quanh ô cầu thang (tay vịn + thanh giữa + trụ)
  const railing = (x0, z0, x1, z1, base) => {
    const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    const len = alongX ? x1 - x0 : z1 - z0, n = Math.max(1, Math.round(len / 0.5));
    [0.55, 1.05].forEach((h) => box(alongX ? len : 0.07, 0.07, alongX ? 0.07 : len, white, (x0 + x1) / 2, base + h, (z0 + z1) / 2));
    for (let i = 0; i <= n; i++) box(0.05, 1.05, 0.05, white, x0 + ((x1 - x0) * i) / n, base + 0.52, z0 + ((z1 - z0) * i) / n);
    solidAt(Math.min(x0, x1) - 0.03, Math.max(x0, x1) + 0.03, Math.min(z0, z1) - 0.03, Math.max(z0, z1) + 0.03, base, base + 1.1, { pad: 0.04 });
  };

  const blankPlateMat = new THREE.MeshBasicMaterial({ color: 0x1565c0 });

  for (let f = 0; f < LEVELS; f++) {
    const y = f * FH;
    if (f) {
      // Hành lang tây + các phòng lớp + sảnh đầu nam (đến SS.z0=11.2) + sảnh đầu bắc (đến NS.x0=44.0)
      slab(40, 43.3, BZ0, 8, y);
      ROOMS.forEach(([z0, z1]) => slab(43.3, 50.8, z0, z1, y));
      slab(40, 50.8, 8, SW, y);
      slab(40.2, 50.8, SW, SS.z0, y);
      slab(45.5, 50.8, SS.z0, 14, y);
      slab(43.3, NS.x0, -47.5, -38.6, y);
    } else {
      floor(40, 50.8, BZ0, BZ1, tile, 0.02);
    }

    ROOMS.forEach(([z0, z1], i) => {
      // tường phía hành lang, chừa cửa trước và cửa sau
      const doors = [[z0 + 0.35, z0 + 1.65], [z1 - 1.8, z1 - 0.5]];
      [[z0, doors[0][0]], [doors[0][1], doors[1][0]], [doors[1][1], z1]].forEach(([a, b]) => wall(42.9, 43.1, a, b, y));
      doors.forEach(([a, b]) => { blk(42.9, 43.1, y + 2.5, y + 3.35, a, b, iw); blk(42.82, 42.9, y, y + 2.45, b - 0.07, b, wood); blk(42.82, 42.9, y, y + 2.45, a, a + 0.07, wood); });
      for (let z = z0 + 2.6; z + 1.6 < z1 - 2.2; z += 2.4) { blk(42.86, 42.9, y + 1.1, y + 2.4, z, z + 1.6, glass); blk(42.83, 42.86, y + 1.1, y + 2.4, z + 0.77, z + 0.83, white); }
      // tường ngoài phía đông: cửa sổ song sắt + rèm kem
      wall(50.6, 50.8, z0, z1, y);
      for (let z = z0 + 1.2; z + 1.7 < z1 - 0.8; z += 3.2) {
        [50.58, 50.82].forEach((x) => { blk(x - 0.02, x + 0.02, y + 0.95, y + 2.55, z, z + 1.7, winGlassMat); for (let k = 0; k <= 4; k++) blk(x - 0.04, x + 0.04, y + 0.95, y + 2.55, z + k * 0.42, z + k * 0.42 + 0.025, white); });
        [z - 0.2, z + 1.6].forEach((c) => blk(50.48, 50.55, y + 0.8, y + 2.65, c, c + 0.3, curtain));
      }
      wall(43.1, 50.6, z0, z0 + 0.1, y); wall(43.1, 50.6, z1 - 0.1, z1, y);
      const meet = f === 0 && i === 0;
      const is10Ax = f === 1 && i === 1; // Tầng 2, phòng thứ 2 từ phải qua (nhìn từ sân vào tòa B)
      if (meet) meeting(z0, z1, y);
      else classroom(z0, z1, y, Math.min(8, Math.floor((z1 - z0 - 4.5) / 1.45) + 1), is10Ax);
      if (is10Ax) {
        label(1.4, 0.4, [['LỚP 10Ax', 0.22, '#ffffff']], '#1565c0', 42.8, y + 2.8, z1 - 1.15, -Math.PI / 2);
      } else {
        plane(1.4, 0.4, blankPlateMat, 42.8, y + 2.8, z1 - 1.15, -Math.PI / 2);
      }
    });

    STAIRS.forEach(([z0, z1]) => wall(50.6, 50.8, z0, z1, y, FH));

    if (f < LEVELS - 1) {
      const midY = y + HALF;
      // Đầu nam: Vế 1 đi lên nam + chiếu nghỉ giữa tầng + Vế 2 quay lên bắc tới sàn tầng f+1
      halfFlight([SS.z0, SS.z1], SS.A, true, y, y);
      slab(40.2, 45.45, SS.z1, 17.7, midY);
      halfFlight([SS.z1, SS.z0], SS.B, true, midY, midY);
      // Lan can mỏng ngăn giữa 2 vế đầu nam
      railing(42.85, SS.z0, 42.85, SS.z1, y);

      // Đầu bắc: Vế 1 đi lên đông + chiếu nghỉ giữa tầng + Vế 2 quay lên tây tới sàn tầng f+1
      halfFlight([NS.x0, NS.x1], NS.A, false, y, y);
      slab(NS.x1, 50.6, -47.0, -40.3, midY);
      halfFlight([NS.x1, NS.x0], NS.B, false, midY, midY);
      railing(NS.x0, -43.55, NS.x1, -43.55, y);
    } else {
      // Tầng cao nhất: chắn an toàn phần mép đi lên không có cầu thang tiếp
      railing(SS.A[0], SS.z0, SS.A[1], SS.z0, y);
      railing(NS.x0, NS.A[0], NS.x0, NS.A[1], y);
    }

    wall(45.4, 50.6, BZ1 - 0.15, BZ1, y, FH); wall(43.1, 50.8, BZ0, -47.5, y, FH); // khối đặc đầu bắc
    // lan can hành lang
    if (f) {
      blk(40, 40.15, y, y + 0.35, BZ0, SW, white); blk(40, 40.15, y + 1.05, y + 1.15, BZ0, SW, white);
      for (let z = BZ0; z < SW - 4; z += 4) { blk(40.02, 40.12, y + 0.35, y + 1.05, z + 0.2, z + 2.1, yellow); for (let k = 0; k < 4; k++) blk(40.04, 40.1, y + 0.45 + k * 0.17, y + 0.52 + k * 0.17, z + 2.1, z + 4, white); }
      solidAt(40, 40.15, BZ0, SW, y, y + 1.15);
    }
    [BZ0].forEach((z) => { blk(40, 43.1, y, y + 1.15, z, z + 0.15, white); solidAt(40, 43.1, z, z + 0.15, y, y + 1.15); });
  }
  for (let z = BZ0; z < SW; z += (BZ1 - BZ0) / 10) { blk(39.7, 40.05, 0, LEVELS * FH + 0.6, z - 0.15, z + 0.15, Math.round((z - BZ0) / 5.9) % 4 === 2 ? ochre : white); solid(39.7, 40.05, z - 0.15, z + 0.15, 20); }
  blk(39.6, 51.2, LEVELS * FH - 0.2, LEVELS * FH + 0.25, BZ0 - 0.3, BZ1 + 0.3, iw);
  blk(41, 50.4, LEVELS * FH + 0.25, LEVELS * FH + 1.1, BZ0 + 0.7, -16, blueRoof);
  blk(41.6, 49.8, LEVELS * FH + 0.25, LEVELS * FH + 1.1, -14, BZ1 - 5, blueRoof);
  // tháp đầu nam cao vượt mái (như trong model)
  const tower = std(0x9d9c86);
  [[40, 40.2, SW, 17.9], [45.4, 45.6, SW, 17.9], [40, 45.6, 17.7, 17.9]].forEach(([a, b, c, d]) => { blk(a, b, 0, 22.5, c, d, tower); solid(a, b, c, d, 22.5); });
  blk(40, 45.6, LEVELS * FH + 0.25, 22.5, SW, 17.9, tower);
  // Mặt trước sảnh cầu thang đầu nam (mở rộng cả 2 làn [40.2..45.4] để không bao giờ bị tường chắn khi lên/xuống)
  for (let f = 0; f < LEVELS; f++) {
    const y = f * FH;
    blk(45.5, 50.8, y, y + FH, SW, SW + 0.2, tower);
    solidAt(45.5, 50.8, SW, SW + 0.2, y, y + 3);
    blk(40.2, 45.5, y + 2.65, y + FH, SW, SW + 0.2, tower);
    label(2.2, 0.38, [['CẦU THANG', 0.21, '#ffffff']], '#1565c0', 42.85, y + 2.95, SW - 0.03, Math.PI);
  }
  // Mặt trước sảnh cầu thang đầu bắc (mở rộng cả 2 làn [-46.8..-40.4] để đi vào/ra thông thoáng)
  for (let f = 0; f < LEVELS; f++) {
    const y = f * FH;
    wall(43.1, 43.3, -47.5, -46.8, y, FH);
    wall(43.1, 43.3, -40.3, -38.6, y, FH);
    blk(43.1, 43.3, y + 2.65, y + FH, -46.8, -40.3, iw);
    label(2.2, 0.38, [['CẦU THANG', 0.21, '#ffffff']], '#1565c0', 43.07, y + 2.95, -43.55, -Math.PI / 2);
  }
  blk(39.9, 45.9, 3.4, 3.7, 17.9, 18.4, std(0x7d8a90));
  label(1.8, 2.1, [['B', 1.3, '#1565c0']], '#f6f5f0', 42.9, 20.4, 17.92);
  // ---------- Thư viện: một tầng, cửa kính, bậc tam cấp đá đen ----------
  blk(31.6, 40, 0.45, 3.5, -30.5, -3.5, white); solid(31.6, 40, -30.5, -3.5, 3.8);
  blk(29.6, 40.4, 3.5, 4.7, -30.9, -3.1, white);
  blk(29.6, 40.4, 4.7, 4.85, -30.9, -3.1, std(0xb9d6cc));
  for (let k = 0; k < 3; k++) blk(29.6 + k * 0.4, 31.6, k * 0.15, (k + 1) * 0.15, -30.5, -3.5, granite);
  solid(29.6, 31.6, -30.5, -3.5, 0.15);
  for (let z = -30; z < -5; z += 2.2) { blk(31.54, 31.6, 0.45, 3.1, z, z + 1.9, glass); blk(31.5, 31.54, 0.45, 3.1, z + 0.92, z + 0.98, white); blk(31.5, 31.54, 2.55, 2.63, z, z + 1.9, white); }
  label(13, 0.95, [['THƯ VIỆN - LIBRARY', 0.7, '#2f66c8']], '#f6f5f0', 29.58, 4.1, -17, -Math.PI / 2);
  const pot = std(0xb5523b);
  [-28, -21, -13, -6].forEach((z) => { cyl(0.3, 0.22, 0.5, pot, 30.6, 0.7, z); mk(new THREE.SphereGeometry(0.45, 10, 8), leaf, 30.6, 1.4, z); });

  shifted(-7, () => {
  // ---------- Hồ bơi + mái che treo đèn lồng ----------
  blk(-14, 14, 0, 0.12, 20.5, 34, stone);
  blk(-13.2, 13.2, 0.12, 0.15, 21.3, 33.2, std(0x1c3f9a));
  floor(-12.8, 12.8, 21.7, 32.8, texMat(canvasTex(256, 128, (c, w, h) => {
    c.fillStyle = '#2b9fd6'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { c.strokeStyle = `rgba(255,255,255,${0.1 + rnd() * 0.3})`; const x = rnd() * w, y = rnd() * h; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 6, y - 3, x + 13, y); c.stroke(); }
  }), { roughness: 0.15, metalness: 0.1 }), 0.16);
  [24.5, 27.2, 29.9].forEach((z) => { for (let x = -12.5, i = 0; x < 12.5; x += 0.6, i++) box(0.3, 0.08, 0.12, std([0xff6f91, 0xffd23f, 0x7ddf64, 0xff8c42][i % 4]), x, 0.19, z); });
  for (const x of [-1, -0.4]) { cyl(0.03, 0.03, 1, steel, x, 0.6, 21.4); }
  for (let x = -14; x <= 14; x += 4.6) [17.4, 20.4].forEach((z) => { cyl(0.07, 0.07, 3, dark, x, 1.5, z); solid(x - 0.1, x + 0.1, z - 0.1, z + 0.1); });
  blk(-14.8, 14.8, 3, 3.18, 16.9, 20.9, std(0x55706c));
  for (let x = -13.5; x < 14; x += 1.8) { mk(new THREE.SphereGeometry(0.2, 10, 8), std(0xe02424, { emissive: 0x550000 }), x, 2.6, 20.7); box(0.02, 0.22, 0.02, dark, x, 2.89, 20.7); }
  const fenceM = std(0xc3cbd1, { transparent: true, opacity: 0.3 });
  const fence = (x0, x1, z0, z1, h = 1.5) => {
    blk(x0, x1, 0.1, h, z0, z1, fenceM); blk(x0, x1, h, h + 0.06, z0, z1, steel);
    const alongX = x1 - x0 > z1 - z0;
    for (let t = alongX ? x0 : z0; t <= (alongX ? x1 : z1); t += 2) cyl(0.035, 0.035, h, steel, alongX ? t : x0, h / 2, alongX ? z0 : t, 6);
    solid(x0, x1, z0, z1, h);
  };
  fence(-14.9, -14.8, 17, 34.5); fence(14.8, 14.9, 17, 34.5); fence(-14.9, 14.9, 34.4, 34.5);
  fence(-14.9, 2, 20.9, 21); fence(6, 14.9, 20.9, 21);
  label(2.6, 0.55, [['HỒ BƠI', 0.36, '#ffffff']], '#1565c0', 4, 2.6, 17.35, Math.PI);

  // ---------- Vườn trường phía tây sân bóng ----------
  floor(-31, -23, -12, 14, std(0x8a7250), 0.01);
  for (let x = -30.2; x < -26; x += 1.2) { blk(x, x + 0.7, 0, 0.25, -9, 4, green); for (let z = -8.6; z < 4; z += 0.7) mk(new THREE.SphereGeometry(0.2, 6, 5), leaf2, x + 0.35, 0.35, z); }
  solid(-30.3, -26.3, -9, 4, 0.25);
  for (let z = -9; z <= 4; z += 1.3) { [-25.2, -23.6].forEach((x) => { cyl(0.04, 0.04, 2.2, white, x, 1.1, z, 6); solid(x - 0.08, x + 0.08, z - 0.08, z + 0.08); }); blk(-25.2, -23.6, 2.2, 2.26, z, z + 0.08, white); if (rnd() < 0.8) mk(new THREE.SphereGeometry(0.4, 8, 6), leaf, -24.4 + rnd() - 0.5, 2.35, z).scale.y = 0.35; }
  [[-29.5, 7], [-26.5, 7], [-29.5, 10], [-26.5, 10]].forEach(([x, z]) => { cyl(0.08, 0.08, 2.3, bark, x, 1.15, z); solid(x - 0.12, x + 0.12, z - 0.12, z + 0.12); });
  mk(new THREE.ConeGeometry(2.9, 1.4, 4), std(0x9a7b45), -28, 3, 8.5).rotation.y = Math.PI / 4;

  // ---------- Nhà để xe ----------
  blk(-37, -19, 2.7, 2.85, 22, 40, std(0x8d9aa5));
  [-37, -28, -19].forEach((x) => [22.2, 31, 39.8].forEach((z) => { cyl(0.07, 0.07, 2.7, dark, x, 1.35, z); solid(x - 0.1, x + 0.1, z - 0.1, z + 0.1); }));
  const tire = std(0x1c1c1c);
  for (const x of [-34, -31, -26, -23]) for (let z = 24; z < 39; z += 1.5) {
    [-0.6, 0.6].forEach((d) => { mk(new THREE.TorusGeometry(0.27, 0.07, 6, 14), tire, x + d, 0.33, z); });
    blk(x - 0.55, x + 0.55, 0.45, 0.75, z - 0.12, z + 0.12, std([0xc62828, 0x1e5aa8, 0x2b2b30, 0xdddddd][Math.floor(rnd() * 4)]));
    solid(x - 0.9, x + 0.9, z - 0.25, z + 0.25, 1);
  }

  });

  shifted(-7, () => {
  // ---------- Cổng trường ----------

  blk(19.5, 41.8, 4.5, 5.7, GZ - 1, GZ + 1, white);
  [20.2, 21.9].forEach((x) => { blk(x - 0.4, x + 0.4, 0, 4.5, GZ - 0.4, GZ + 0.4, white); solid(x - 0.4, x + 0.4, GZ - 0.4, GZ + 0.4); });
  const gateName = [['TRƯỜNG THPT LÊ QUÝ ĐÔN - LONG BÌNH TÂN', 0.82, '#1748a8']];
  label(21, 1.2, gateName, null, 30.4, 6.3, GZ + 0.9);
  label(21, 1.2, gateName, null, 30.4, 6.3, GZ + 0.85, Math.PI);
  blk(38, 41.6, 0, 1.1, GZ - 1.5, GZ + 1.3, white); blk(38.1, 41.5, 1.1, 2.4, GZ - 1.4, GZ + 1.2, glass);
  blk(37.7, 41.8, 2.4, 2.7, GZ - 1.8, GZ + 1.6, white); blk(38.8, 41.6, 2.7, 4.5, GZ - 0.8, GZ + 0.8, white);
  blk(37.9, 41.7, 1.05, 1.18, GZ - 1.6, GZ + 1.4, dark);
  for (const x of [38.1, 39.8, 41.4]) blk(x, x + 0.1, 1.1, 2.4, GZ + 1.2, GZ + 1.25, white);
  solid(37.9, 41.7, GZ - 1.6, GZ + 1.4);
  blk(9.5, 21.4, 0, 0.7, GZ + 0.2, GZ + 0.9, white);
  blk(9.7, 21.2, 0.7, 1.2, GZ + 0.25, GZ + 0.85, leaf);
  blk(9.7, 21.2, 1.2, 3.2, GZ - 0.2, GZ + 0.2, white); blk(9.7, 21.2, 3.2, 3.55, GZ - 0.25, GZ + 0.25, dark);
  label(10.6, 1.9, [['SỞ GIÁO DỤC VÀ ĐÀO TẠO TỈNH ĐỒNG NAI', 0.23, '#263238'], ['TRƯỜNG TRUNG HỌC PHỔ THÔNG', 0.4, '#1748a8'], ['LÊ QUÝ ĐÔN - LONG BÌNH TÂN', 0.52, '#1748a8'], ['PHƯỜNG LONG HƯNG, TỈNH ĐỒNG NAI', 0.22, '#1748a8']], '#ffffff', 15.5, 2.2, GZ + 0.22);
  solid(9.5, 21.4, GZ - 0.3, GZ + 0.9);
  for (let x = 22.5; x < 25; x += 0.22) blk(x, x + 0.06, 0.15, 1.7, GZ - 0.2, GZ + 0.2, steel); // cổng xếp đã mở
  blk(22.4, 25.1, 1.65, 1.75, GZ - 0.22, GZ + 0.22, steel); solid(22.4, 25.1, GZ - 0.3, GZ + 0.3, 1.7);
  // Lối vào vẽ hoa
  floor(21, 39, 49, 55, texMat(canvasTex(900, 300, (c, w, h) => {
    c.fillStyle = '#bfe3d6'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#3f9d68'; c.fillRect(0, h * 0.72, w, h);
    for (let i = 0; i < 28; i++) {
      const x = (i % 7) * 130 + 40 + rnd() * 60, y = Math.floor(i / 7) * 70 + 30 + rnd() * 30;
      c.strokeStyle = '#2e7d4f'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 15, y + 40, x, y + 70); c.stroke();
      c.fillStyle = '#f2b441';
      for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(x + Math.cos(k * 1.047) * 17, y + Math.sin(k * 1.047) * 12, 15, 9, k * 1.047, 0, 7); c.fill(); }
      c.fillStyle = '#e0861f'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill();
    }
  })), 0.02);
  floor(-200, 200, 55, 67, granite, 0.002);
  });
  // Tường rào
  const wallRun = (x0, x1, z0, z1) => { blk(x0, x1, 0, 1.8, z0, z1, std(0xe3ddcb)); solid(x0, x1, z0, z1); };
  wallRun(-52.2, 2.5, GZ, GZ + 0.2); wallRun(34.6, 58, GZ, GZ + 0.2);
  wallRun(-52.2, -52, -51.2, GZ); wallRun(62, 62.2, -51.2, GZ); wallRun(-52.2, 62.2, -51.2, -51);
  // cổng sắt phụ góc đông nam
  for (let x = 58.1; x < 62; x += 0.3) blk(x, x + 0.06, 0, 1.8, GZ, GZ + 0.08, dark);
  blk(58, 62, 1.6, 1.68, GZ, GZ + 0.1, dark); solid(58, 62, GZ, GZ + 0.2);
  floor(66, 76, -90, 55, std(0x4aa3c8, { roughness: 0.2 }), -0.01);

  // ---------- Cột cờ ----------
  blk(11.2, 12.8, 0, 0.3, 39.2, 40.8, stone); solid(11.2, 12.8, 39.2, 40.8, 0.3);
  cyl(0.05, 0.08, 9, steel, 12, 4.5, 40);
  const flag = plane(1.6, 1.06, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: canvasTex(150, 100, (c, w, h) => { c.fillStyle = '#da251d'; c.fillRect(0, 0, w, h); drawStar(c, w / 2, h / 2 + 3, 32, '#ffff00'); }) }), 12.8, 8.4, 40);
  flag.userData.keep = true;
  updaters.push(() => { flag.rotation.y = Math.sin(performance.now() / 700) * 0.18; });

  // ---------- Cau vua, cây xanh, ghế đá ----------
  const frond = new THREE.ConeGeometry(0.28, 2.2, 4);
  const palm = (x, z) => {
    cyl(0.13, 0.2, 5, std(0xb9b3a3), x, 2.5, z); cyl(0.12, 0.13, 0.9, leaf2, x, 5.4, z);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + x, m = mk(frond.clone(), i % 2 ? leaf : leaf2, x + Math.cos(a) * 0.9, 5.9, z + Math.sin(a) * 0.9);
      m.rotation.set(Math.sin(a) * 1.8, 0, -Math.cos(a) * 1.8); m.scale.z = 0.3;
    }
    cyl(0.215, 0.215, 0.35, red, x, 0.5, z); cyl(0.2, 0.2, 0.35, white, x, 0.85, z); cyl(0.19, 0.19, 0.35, red, x, 1.2, z);
    solid(x - 0.25, x + 0.25, z - 0.25, z + 0.25);
  };
  [-8, 0, 8, 16, 24, 32, 40].forEach((z) => palm(14.8, z));
  const crown = new THREE.SphereGeometry(1, 9, 7);
  const tree = (x, z, s = 1, flower = false) => {
    cyl(0.14 * s, 0.22 * s, 3 * s, bark, x, 1.5 * s, z, 7);
    [[0, 3.6, 0, 1.7], [1, 3.1, 0.4, 1.2], [-0.9, 3.2, -0.4, 1.3], [0.1, 4.7, 0.2, 1.1]].forEach(([dx, dy, dz, r], i) => {
      mk(crown.clone(), flower && i % 2 ? std(0xd9432f) : i % 2 ? leaf2 : leaf, x + dx * s, dy * s, z + dz * s).scale.setScalar(r * s);
    });
    solid(x - 0.25, x + 0.25, z - 0.25, z + 0.25);
  };
  [15, 20, 25.5, 33.5, 39].forEach((z) => tree(32.2, z));           // hàng 5 cây như model
  tree(49.2, 17, 0.8);
  for (let x = -31; x <= 9; x += 8) tree(x, 15, 0.7);
  for (let z = -48; z <= 46; z += 4.5) { tree(-54.5, z + rnd() * 2, 1.2 + rnd() * 0.4); tree(64, z + rnd() * 2, 1 + rnd() * 0.3); }
  for (let x = -49; x <= 64; x += 4.5) tree(x, -55 - rnd() * 3, 1.3 + rnd() * 0.5);
  for (let x = -49; x <= -1; x += 6) tree(x, 45, 1 + rnd() * 0.2);
  [[11, -28, true], [12, -34, false], [11, -21, true], [-48, 8, false], [-47, -10, true]].forEach(([x, z, f]) => tree(x, z, 1, f));
  [[-13, 38], [-1, 38], [-47, 0]].forEach(([x, z]) => { blk(x - 0.85, x + 0.85, 0, 0.45, z - 0.23, z + 0.23, stone); solid(x - 0.85, x + 0.85, z - 0.23, z + 0.23, 0.45); });

  // ---------- Gộp hình học theo vật liệu ----------
  const groups = new Map();
  [...g.children].forEach((m) => {
    if (!m.isMesh || m.userData.keep) return;
    m.updateMatrix();
    const geo = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix);
    if (!groups.has(m.material)) groups.set(m.material, []);
    groups.get(m.material).push(geo);
    g.remove(m);
  });
  groups.forEach((list, mat) => {
    const m = new THREE.Mesh(mergeGeometries(list), mat);
    m.castShadow = !mat.transparent; m.receiveShadow = true;
    g.add(m);
  });

  // ---------- Học sinh & NPC tương tác ----------
  const HAIRS = [0x17110d, 0x241a14, 0x0f0f12, 0x3a2a1e, 0x1b1410];
  const SKINS = [0xf0c9a0, 0xe8b98c, 0xedc09a, 0xdca97a];
  let npcCount = 0;
  const kids = [];
  function person(x, z, rotY, girl = false, shirtColor = 0xf6f8fb, sport = false, y = 0) {
    const k = npcCount++;
    const h = createHuman({
      female: girl, skirt: girl && !sport, hairStyle: girl ? ['long', 'ponytail', 'bob', 'bun'][k % 4] : ['short', 'side', 'spiky'][k % 3],
      hair: HAIRS[k % HAIRS.length], skin: SKINS[(k * 3) % SKINS.length],
      shirt: sport ? [0xe53935, 0x1e88e5, 0xfdd835][k % 3] : shirtColor, pants: sport ? 0x222222 : (girl ? 0x25346a : 0x1f2a44), collar: !sport, glasses: k % 5 === 2,
      height: (girl ? 1.59 : 1.69) + ((k * 37) % 9) / 100, bag: sport ? null : (k % 2 ? 0x2a56c8 : 0x2c2c34), tie: girl && !sport ? 0xc62828 : null, longSleeve: false,
    });
    h.group.position.set(x, y, z);
    h.group.rotation.y = rotY;
    g.add(h.group);
    kids.push({ h, phase: k * 1.7 });
    solidAt(x - 0.25, x + 0.25, z - 0.25, z + 0.25, y, y + 1.8);
  }
  [[-16, -4, 0.6, false, 0xffffff, true], [-1, 5, 2.2, false, 0xffffff, true], [-9, 8, -1.2, false, 0xffffff, true], [5, -6, 3.3, false, 0xffffff, true],
    [22, 14, 0, true, 0xffffff, true], [23, 22, 3.14, false, 0xffffff, true], [-27, -17, 1.57, true], [-1, -17.5, 3.14, false],
    [12, -20, 1.2, true], [20, 36, 0, false], [47, 34, 3.14, true], [1, 38, 1.5, true]].forEach(([x, z, r, girl, col, sport]) => person(x, z, r, girl, col, sport));

  // Các nhân vật cốt truyện có thể nói chuyện trực tiếp ở trường
  const namedNpcs = [];
  function syncNpcCollider(n) {
    if (!n.collider) return;
    if (!n.human.group.visible) {
      n.collider.minY = 999;
      n.collider.top = -1;
      return;
    }
    n.collider.minX = n.x - 0.25 + O.x;
    n.collider.maxX = n.x + 0.25 + O.x;
    n.collider.minZ = n.z - 0.25 + O.z;
    n.collider.maxZ = n.z + 0.25 + O.z;
    n.collider.minY = n.floorY + 0.05;
    n.collider.top = n.floorY + 1.8;
  }

  function addStoryNpc(def) {
    const h = createHuman(def.look);
    h.group.position.set(def.x, def.y || 0, def.z);
    h.group.rotation.y = def.rotY || 0;
    if (def.action) h.setAction(def.action);
    g.add(h.group);
    const collider = solidAt(def.x - 0.25, def.x + 0.25, def.z - 0.25, def.z + 0.25, def.y || 0, (def.y || 0) + 1.8);
    const n = {
      id: def.id,
      name: def.name,
      role: def.role,
      voice: def.voice || def.id,
      x: def.x,
      z: def.z,
      floorY: def.y || 0,
      rotY: def.rotY || 0,
      baseX: def.x,
      baseZ: def.z,
      baseY: def.y || 0,
      baseRotY: def.rotY || 0,
      defaultAction: def.action || 'idle',
      human: h,
      collider,
      phase: Math.random() * 6,
      talking: false,
      lines: def.lines,
      talked: 0,
    };
    namedNpcs.push(n);
    return n;
  }

  addStoryNpc({
    id: 'teacher', name: 'Thầy T', role: 'GV Toán · Lớp 10Ax', voice: 'teacher',
    x: 41.3, y: FH, z: -2.2, rotY: -0.25,
    look: { skin: 0xe3b48a, hair: 0x20150f, hairStyle: 'side', shirt: 0xdfe9f5, pants: 0x2b2f3a, shoes: 0x1a1a1a, tie: 0x3f51b5, collar: true, glasses: true, height: 1.74, longSleeve: true },
    lines: [
      'Năm học mới bắt đầu rồi, lớp 10Ax của chúng ta ở tầng 2, phòng thứ hai từ phải qua em nhé!',
      'Dùng AI để tham khảo thì tốt, nhưng các em phải tự hiểu từng bước giải bài mới tiến bộ bền vững được.',
    ],
  });

  addStoryNpc({
    id: 'hung', name: 'Hùng', role: 'Lớp trưởng 10Ax', voice: 'hung',
    x: 41.4, y: FH, z: -12.0, rotY: -Math.PI / 2,
    look: { skin: 0xebb88a, hair: 0x181310, hairStyle: 'short', shirt: 0xf7f9fc, pants: 0x1f2a44, glasses: true, collar: true, bag: 0x2a56c8, height: 1.71 },
    lines: [
      'Ê cậu, năm học mới rồi! Bảng tên lớp 10Ax đặt ở tầng 2 hành lang kia kìa.',
      'Trường đang mở đăng ký cuộc thi "AI là triệu phú – Thử thách kiến thức và tư duy" qua Website đấy, lát về nhà mở máy tính xem thử nha!',
    ],
  });

  addStoryNpc({
    id: 'tuan', name: 'Tuấn', role: 'Bạn thân cùng lớp', voice: 'tuan',
    x: 24.5, y: 0, z: 37.5, rotY: 0.2, action: 'wave',
    look: { skin: 0xe9b78a, hair: 0x1e1612, hairStyle: 'spiky', shirt: 0xf6f8fb, pants: 0x1f2a44, collar: true, bag: 0x2c2c34, height: 1.70 },
    lines: [
      'Ê M! Năm học mới rồi đó, sáng mai đừng có ngủ nướng kẻo đi học trễ nha!',
      'Chiều tối cậu định thử đăng ký cuộc thi "AI là triệu phú" không? Mà nhớ đọc kỹ thông tin cá nhân trước khi điền đấy.',
    ],
  });

  addStoryNpc({
    id: 'ban_n', name: 'Bạn N', role: 'Bạn cùng lớp 10Ax', voice: 'yen',
    x: 28.4, y: 0, z: -17.0, rotY: 1.57, action: 'read',
    look: { female: true, skirt: true, skin: 0xf3cca7, hair: 0x231610, hairStyle: 'ponytail', shirt: 0xf7f9fc, pants: 0x25346a, tie: 0xc62828, collar: true, bag: 0x3b69c4, height: 1.60 },
    lines: [
      'Mình vừa qua thư viện mượn thêm sách bài tập cho năm học mới nè.',
      'Mà này, ảnh cá nhân hay thông tin riêng tư của bạn bè tuyệt đối đừng đưa bừa lên công cụ AI lạ nhé!',
    ],
  });

  addStoryNpc({
    id: 'co_h', name: 'Cô H', role: 'GV Ngữ văn · Đoàn trường', voice: 'mai',
    x: 11.0, y: 0, z: -13.2, rotY: 0.3,
    look: { female: true, skirt: true, skin: 0xf0c49a, hair: 0x1e1410, hairStyle: 'bun', shirt: 0xfbe5ea, pants: 0x26324d, collar: true, glasses: true, height: 1.62, longSleeve: true },
    lines: [
      'Chào em! Năm học mới nhiều cơ hội lắm, dùng AI làm trợ lý gợi ý thì ổn, nhưng bài văn hay suy nghĩ phải là tiếng nói thật của chính em.',
      'Chiều tối về nhà em nhớ nghỉ ngơi sớm, ban đêm cổng trường đóng cửa không vào học được đâu nhé.',
    ],
  });

  const getNpc = (id) => namedNpcs.find((n) => n.id === id) || null;
  function setNpcState(id, opts = {}) {
    const n = getNpc(id);
    if (!n) return;
    if (opts.pos) {
      const [px, py, pz] = opts.pos;
      n.x = px; n.floorY = py; n.z = pz;
      n.human.group.position.set(px, py, pz);
    }
    if ('rotY' in opts) n.rotY = opts.rotY;
    if ('visible' in opts) n.human.group.visible = !!opts.visible;
    if ('action' in opts) n.human.setAction(opts.action || n.defaultAction);
    if ('marker' in opts) n.human.setMarker(opts.marker);
    syncNpcCollider(n);
  }
  function resetNpcStates() {
    namedNpcs.forEach((n) => {
      n.x = n.baseX; n.z = n.baseZ; n.floorY = n.baseY; n.rotY = n.baseRotY;
      n.human.group.position.set(n.baseX, n.baseY, n.baseZ);
      n.human.group.visible = true;
      n.human.setBodyYaw(n.baseRotY);
      n.human.setAction(n.defaultAction);
      n.human.setMarker(null);
      syncNpcCollider(n);
    });
  }

  let npcT = 0;
  updaters.push((dt, playerPos) => {
    npcT += dt;
    kids.forEach((k, i) => {
      k.h.update(npcT, { phase: k.phase });
      if (i % 3 === 0) {
        k.h.holding = true;
        k.h.arms[1].shoulder.rotation.x = -0.9 + Math.sin(npcT * 2 + k.phase) * 0.1;
        k.h.arms[1].elbow.rotation.x = -1.1;
      }
    });
    namedNpcs.forEach((n) => {
      if (!n.human.group.visible) return;
      let look = 0;
      let bodyYaw = n.rotY;
      if (playerPos && Math.abs((playerPos.feet || 0) - n.floorY) < 1.2) {
        const dx = (playerPos.x - O.x) - n.x, dz = (playerPos.z - O.z) - n.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 4.2) {
          const toPlayer = Math.atan2(dx, dz);
          if (n.talking || dist < 2.3) {
            bodyYaw = toPlayer;
          } else {
            let a = toPlayer - n.rotY;
            a = Math.atan2(Math.sin(a), Math.cos(a));
            look = Math.max(-0.85, Math.min(0.85, a));
          }
        }
      }
      n.human.setBodyYaw(bodyYaw);
      n.human.update(npcT, { lookYaw: look, phase: n.phase });
    });
  });

  const bounds = { minX: O.x - 51.7, maxX: O.x + 61.8, minZ: -50.9, maxZ: 54, height: 40 };
  const spawn = { x: O.x + 23, z: 45, yaw: 0 };
  return {
    group: g,
    colliders,
    bounds,
    spawn,
    // chỗ đứng khi bước ra khỏi lớp 10Ax (tầng 2, phòng thứ 2 từ phải qua, quay mặt ra sân)
    classExit: { x: O.x + CLASS_DOOR.x - 1.6, z: O.z + CLASS_DOOR.z, yaw: Math.PI / 2, feet: FH },
    setVisible(v) { g.visible = v; },
    // Đi qua cổng trường ra đường -> hiện bảng chọn địa điểm
    atExit(p) { return p.x > O.x + GATE.x0 - 1 && p.x < O.x + GATE.x1 + 1 && p.z > GATE.z + 0.6; },
    // Đứng trước cửa lớp 10Ax (tầng 2, phòng giữa của dãy B)
    atClassDoor(p) {
      if (Math.abs((p.feet || 0) - FH) > 1.2) return false;
      const lx = p.x - O.x, lz = p.z - O.z;
      return Math.abs(lx - 42.6) < 1.45 && (Math.abs(lz + 5.55) < 1.35 || Math.abs(lz + 18.6) < 1.35);
    },
    npcs: namedNpcs,
    getNpc,
    setNpcState,
    resetNpcStates,
    nearestNpc(p, maxD = 2.3) {
      let best = null, bd = maxD;
      const lx = p.x - O.x, lz = p.z - O.z;
      namedNpcs.forEach((n) => {
        if (!n.human.group.visible) return;
        if (Math.abs((p.feet || 0) - n.floorY) > 1.2) return;
        const d = Math.hypot(lx - n.x, lz - n.z);
        if (d < bd) { bd = d; best = n; }
      });
      return best;
    },
    talk(n) { n.talked = (n.talked || 0) + 1; return n.lines[(n.talked - 1) % n.lines.length]; },
    setTimeOfDay(period = 'morning') {
      if (period === 'night') {
        winGlassMat.color.setHex(0xffecb3);
        winGlassMat.emissive.setHex(0xffc966);
        winGlassMat.emissiveIntensity = 0.85;
      } else if (period === 'evening') {
        winGlassMat.color.setHex(0xffd3a8);
        winGlassMat.emissive.setHex(0xe89a5c);
        winGlassMat.emissiveIntensity = 0.55;
      } else {
        winGlassMat.color.setHex(0xcfe6f5);
        winGlassMat.emissive.setHex(0x8fb5cc);
        winGlassMat.emissiveIntensity = 0.6;
      }
    },
    update(dt, playerPos) { if (g.visible) updaters.forEach((fn) => fn(dt, playerPos)); },
  };
}
