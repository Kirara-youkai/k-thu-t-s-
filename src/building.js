// Tòa nhà 5 tầng đi vào được (dựng theo model STL + ảnh mẫu): hành lang ngoài trời phía tây có lan can trắng,
// 7 phòng học mỗi tầng (mọi phòng thiết kế giống nhau), 2 cầu thang ở hai đầu. Khối hộp gom lại theo vật liệu cho nhẹ.
//
// Tọa độ trong khuôn viên trường: x 9.4..21 (tây -> đông), z -56.4..9.6 (bắc -> nam), mỗi tầng cao 3.6 m.
//   x 9.4..11.8   hành lang ngoài trời
//   x 11.8..21    phòng học (bảng ở tường phía bắc), cầu thang ở hai đầu
//   tầng 1: 10A1..10Ax (10Ax ở phía nam, gần cổng), tầng 2: 11A1..11Ax, tầng 3: 12A1..12Ax, tầng 4-5: phòng học 4xx, 5xx
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const FH = 3.6;              // chiều cao mỗi tầng
const SL = 0.2;                     // độ dày sàn
const WHT = FH - SL;                // chiều cao tường trong một tầng
export const BX0 = 9.4, BX1 = 21.0, RX0 = 11.8;
export const BZ0 = -56.4, STAIR = 6.4, RD = 7.6, NR = 7;
const ZR0 = BZ0 + STAIR, ZR1 = ZR0 + NR * RD;
export const BZ1 = ZR1 + STAIR;
const LEVELS = 5;
const CX = (RX0 + BX1) / 2;         // giữa phòng theo x

function texOf(w, h, draw) {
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

export function createBuilding({ g, O, colliders }) {
  const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.88, ...extra });
  const MATS = {
    wall: std(0xfffdf2), white: std(0xffffff), yellow: std(0xffdf80), slab: std(0xe6dfcd, { emissive: 0x3a362e }), corr: std(0xaab4bc, { emissive: 0x2a2e32 }), ceil: std(0xeeeae0),
    wood: std(0xc99a5e), woodDark: std(0x7a4f2a), steel: std(0x1c1e22, { roughness: 0.5, metalness: 0.4 }), grey: std(0xd7d9dc),
    blue: std(0x2a64b8), black: std(0x15171a, { roughness: 0.3 }), curtain: std(0xf0e2bd, { roughness: 1 }), roofBlue: std(0x2b6cb0),
    book: std(0xd95d39), book2: std(0x3f7fc4), book3: std(0x7bb274), skirt: std(0xe8dcc0),
    tube: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    glass: std(0x9fd0ee, { transparent: true, opacity: 0.28, roughness: 0.1 }),
  };
  const batches = {};
  Object.keys(MATS).forEach((k) => { batches[k] = []; });
  const bx = (key, w, h, d, x, y, z) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    geo.translate(x, y, z);
    batches[key].push(geo);
  };
  // va chạm: tọa độ trong khuôn viên; y0 = chân vật, top = mặt trên
  const col = (x0, x1, z0, z1, y0, top, extra = {}) => colliders.push({ minX: x0 + O.x, maxX: x1 + O.x, minZ: z0 + O.z, maxZ: z1 + O.z, top, minY: y0 > 0 ? y0 : undefined, ...extra });

  // ---------- Tường ----------
  // gaps: [từ, đến, đỉnh ô (mặc định 2.3), bệ (0 = cửa đi, >0 = cửa sổ)]
  function segments(a0, a1, gaps) {
    const sorted = [...gaps].sort((p, q) => p[0] - q[0]);
    let cur = a0; const segs = [];
    sorted.forEach(([a, b]) => { if (a > cur) segs.push([cur, a]); cur = b; });
    if (cur < a1) segs.push([cur, a1]);
    return { sorted, segs };
  }
  function wallZ(xc, z0, z1, y0, gaps = [], key = 'wall', t = 0.2) { // tường chạy dọc theo z, đặt ở x = xc
    const { sorted, segs } = segments(z0, z1, gaps);
    segs.forEach(([a, b]) => { bx(key, t, WHT, b - a, xc, y0 + WHT / 2, (a + b) / 2); col(xc - t / 2, xc + t / 2, a, b, y0, y0 + WHT); });
    sorted.forEach(([a, b, ly = 2.3, sill = 0]) => {
      const m = (a + b) / 2;
      bx(key, t, WHT - ly, b - a, xc, y0 + (ly + WHT) / 2, m);
      if (sill > 0) {
        bx(key, t, sill, b - a, xc, y0 + sill / 2, m);
        bx('glass', 0.02, ly - sill, b - a, xc, y0 + (sill + ly) / 2, m);
        bx('white', 0.04, ly - sill, 0.04, xc, y0 + (sill + ly) / 2, m);          // thanh đứng giữa
        bx('white', 0.04, 0.04, b - a, xc, y0 + (sill + ly) / 2, m);              // thanh ngang giữa
        col(xc - t / 2, xc + t / 2, a, b, y0, y0 + WHT);
      }
    });
  }
  function wallX(zc, x0, x1, y0, gaps = [], key = 'wall', t = 0.2) { // tường chạy dọc theo x, đặt ở z = zc
    const { sorted, segs } = segments(x0, x1, gaps);
    segs.forEach(([a, b]) => { bx(key, b - a, WHT, t, (a + b) / 2, y0 + WHT / 2, zc); col(a, b, zc - t / 2, zc + t / 2, y0, y0 + WHT); });
    sorted.forEach(([a, b, ly = 2.3, sill = 0]) => {
      const m = (a + b) / 2;
      bx(key, b - a, WHT - ly, t, m, y0 + (ly + WHT) / 2, zc);
      if (sill > 0) {
        bx(key, b - a, sill, t, m, y0 + sill / 2, zc);
        bx('glass', b - a, ly - sill, 0.02, m, y0 + (sill + ly) / 2, zc);
        bx('white', 0.04, ly - sill, 0.04, m, y0 + (sill + ly) / 2, zc);
        bx('white', b - a, 0.04, 0.04, m, y0 + (sill + ly) / 2, zc);
        col(a, b, zc - t / 2, zc + t / 2, y0, y0 + WHT);
      }
    });
  }

  // ---------- Sàn các tầng (có lỗ cầu thang) ----------
  const stairBays = [{ z0: BZ0, z1: ZR0, name: 'N' }, { z0: ZR1, z1: BZ1, name: 'S' }];
  const laneA = (b) => ({ z0: b.z0 + 0.5, z1: b.z0 + 2.5 });
  const laneB = (b) => ({ z0: b.z0 + 3.9, z1: b.z0 + 5.9 });
  const STEPS = 20, RISE = FH / STEPS, RUN = 0.3, SX0 = 12.4, SX1 = SX0 + STEPS * RUN; // 12.4..18.4
  const slabPiece = (x0, x1, z0, z1, L, key) => {
    if (x1 - x0 < 0.01 || z1 - z0 < 0.01) return;
    const y = L * FH, yv = L === 0 ? 0.03 : y; // sàn tầng trệt nhích lên một chút để không chớp với mặt sân
    bx(key, x1 - x0, SL, z1 - z0, (x0 + x1) / 2, yv - SL / 2, (z0 + z1) / 2);
    col(x0, x1, z0, z1, y - SL, y);
  };
  for (let L = 0; L <= LEVELS; L++) {
    slabPiece(BX0, RX0, BZ0, BZ1, L, 'corr');                       // hành lang
    slabPiece(RX0, BX1, ZR0, ZR1, L, 'slab');                       // dãy phòng học
    stairBays.forEach((b) => {
      if (L === 0 || L === LEVELS) { slabPiece(RX0, BX1, b.z0, b.z1, L, 'slab'); return; }
      const lane = (L % 2 === 1) ? laneA(b) : laneB(b);
      slabPiece(RX0, BX1, b.z0, lane.z0, L, 'slab');
      slabPiece(RX0, BX1, lane.z1, b.z1, L, 'slab');
      slabPiece(RX0, SX0, lane.z0, lane.z1, L, 'slab');
      slabPiece(SX1, BX1, lane.z0, lane.z1, L, 'slab');
    });
  }
  // mặt sàn tầng 1 trở lên nằm trên (L*FH): chân người đặt ở y = L*FH. Sàn tầng trệt nằm ở y = 0 (collider top 0 không cản).
  // Mái: tấm xanh + lan can mái
  bx('white', BX1 - BX0 + 0.2, 1.0, 0.15, (BX0 + BX1) / 2, LEVELS * FH + 0.5, BZ0 - 0.05);
  bx('white', BX1 - BX0 + 0.2, 1.0, 0.15, (BX0 + BX1) / 2, LEVELS * FH + 0.5, BZ1 + 0.05);
  bx('white', 0.15, 1.0, BZ1 - BZ0, BX0, LEVELS * FH + 0.5, (BZ0 + BZ1) / 2);
  bx('white', 0.15, 1.0, BZ1 - BZ0, BX1, LEVELS * FH + 0.5, (BZ0 + BZ1) / 2);
  bx('roofBlue', 5.0, 0.3, BZ1 - BZ0 - 6, 14.8, LEVELS * FH + 0.3, (BZ0 + BZ1) / 2);
  bx('roofBlue', 4.0, 0.3, BZ1 - BZ0 - 6, 19.0, LEVELS * FH + 0.3, (BZ0 + BZ1) / 2);

  // ---------- Hành lang: cột, lan can, dải màu vàng mép sàn ----------
  const railing = (x0, x1, z0, z1, y0) => { // lan can (hộp mỏng + va chạm)
    const w = x1 - x0, d = z1 - z0;
    bx('white', w, 0.06, d, (x0 + x1) / 2, y0 + 1.05, (z0 + z1) / 2);
    bx('white', w, 0.5, d, (x0 + x1) / 2, y0 + 0.25, (z0 + z1) / 2);
    bx('white', Math.max(w, 0.04), 0.04, Math.max(d, 0.04), (x0 + x1) / 2, y0 + 0.7, (z0 + z1) / 2);
    col(x0 - 0.03, x1 + 0.03, z0 - 0.03, z1 + 0.03, y0, y0 + 1.1, { pad: 0.05 });
  };
  for (let L = 0; L < LEVELS; L++) {
    const y0 = L * FH;
    if (L > 0) railing(BX0 - 0.04, BX0 + 0.04, BZ0, BZ1, y0);
    bx('yellow', 0.12, 0.55, BZ1 - BZ0, BX0 - 0.02, y0 + FH - 0.3, (BZ0 + BZ1) / 2);      // dải vàng mép sàn tầng trên
    for (let k = 0; k <= NR; k++) {                                                          // cột hành lang
      const z = ZR0 + k * RD;
      bx('white', 0.3, WHT, 0.3, BX0 + 0.15, y0 + WHT / 2, z);
      col(BX0, BX0 + 0.3, z - 0.15, z + 0.15, y0, y0 + WHT);
    }
  }

  // ---------- Tường các phòng, tường cầu thang, tường ngoài ----------
  const doorOff = 5.9, doorW = 1.1;
  for (let L = 0; L < LEVELS; L++) {
    const y0 = L * FH;
    // tường đầu hồi (bắc & nam) có cửa sổ
    wallX(BZ0 + 0.1, RX0, BX1, y0, [[CX - 1.2, CX + 1.2, 2.3, 0.9]]);
    wallX(BZ1 - 0.1, RX0, BX1, y0, [[CX - 1.2, CX + 1.2, 2.3, 0.9]]);
    // tường cầu thang phía tây (mở ra hành lang) + tường ngoài phía đông
    stairBays.forEach((b) => {
      wallZ(RX0, b.z0, b.z1, y0, [[b.z0 + 0.3, b.z1 - 0.3, 2.6, 0]], 'yellow');
      wallZ(BX1, b.z0, b.z1, y0, [[b.z0 + 1.8, b.z0 + 4.6, 2.5, 0.9]]);
    });
    // vách ngăn các phòng (đường x), tường ngăn cầu thang - phòng
    for (let k = 0; k <= NR; k++) wallX(ZR0 + k * RD, RX0, BX1, y0);
    // tường tây và đông của từng phòng
    for (let r = 0; r < NR; r++) {
      const z0 = ZR0 + r * RD;
      wallZ(RX0, z0, z0 + RD, y0, [[z0 + 1.3, z0 + 3.5, 2.4, 0.95], [z0 + doorOff, z0 + doorOff + doorW, 2.3, 0]]);
      wallZ(BX1, z0, z0 + RD, y0, [[z0 + 2.6, z0 + 4.6, 2.4, 0.95], [z0 + 5.0, z0 + 7.0, 2.4, 0.95]]);
      // tấm vàng ngoài cửa sổ phía đông (giống ảnh: nền vàng, khung trắng)
      bx('yellow', 0.06, 0.9, RD - 0.4, BX1 + 0.13, y0 + 0.45 + 0.05, z0 + RD / 2);
    }
  }

  // ---------- Cầu thang (hai chiều nối tiếp, bước 0.18 m) ----------
  const stairStep = (x0, x1, z0, z1, base, i) => {
    const top = base + (i + 1) * RISE;
    bx('wood', x1 - x0, top - base, z1 - z0, (x0 + x1) / 2, base + (top - base) / 2, (z0 + z1) / 2);
    colliders.push({ minX: x0 + O.x, maxX: x1 + O.x, minZ: z0 + O.z, maxZ: z1 + O.z, top, minY: base > 0 ? base : undefined, step: 0.5, pad: 0.05 });
  };
  stairBays.forEach((b) => {
    for (let L = 0; L < LEVELS - 1; L++) {
      const base = L * FH;
      const lane = (L % 2 === 0) ? laneA(b) : laneB(b);
      const east = (L % 2 === 0);                                   // lên về phía đông hay phía tây
      for (let i = 0; i < STEPS; i++) {
        const xa = east ? SX0 + i * RUN : SX1 - (i + 1) * RUN;
        stairStep(xa, xa + RUN, lane.z0, lane.z1, base, i);
      }
      // lan can quanh lỗ sàn tầng trên (trừ phía đầu cầu thang)
      const yU = (L + 1) * FH;
      railing(SX0, SX1, lane.z0 - 0.03, lane.z0 + 0.03, yU);
      railing(SX0, SX1, lane.z1 - 0.03, lane.z1 + 0.03, yU);
      if (east) railing(SX0 - 0.03, SX0 + 0.03, lane.z0, lane.z1, yU); else railing(SX1 - 0.03, SX1 + 0.03, lane.z0, lane.z1, yU);
    }
  });

  // ---------- Phòng học: mọi phòng giống nhau ----------
  const fans = [];
  const fanGeo = (() => { // cánh quạt 3 cánh
    const gs = [];
    for (let i = 0; i < 3; i++) { const b = new THREE.BoxGeometry(0.62, 0.012, 0.14); b.translate(0.4, 0, 0); b.rotateY((i * Math.PI * 2) / 3); gs.push(b); }
    const hub = new THREE.CylinderGeometry(0.1, 0.1, 0.08, 14); gs.push(hub);
    return mergeGeometries(gs);
  })();
  const boardTex = texOf(768, 256, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2f6a52'); gr.addColorStop(1, '#255744');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(0, h * 0.62, w, 5);
    c.fillStyle = 'rgba(255,255,255,.9)'; c.textAlign = 'center';
    c.font = '700 58px "Patrick Hand", sans-serif'; c.fillText('Tiên học lễ, hậu học văn', w / 2, 110);
    c.font = '34px "Patrick Hand", sans-serif'; c.fillText('Trực nhật hôm nay: Tổ 3', w / 2, 190);
  });
  const tvTex = texOf(512, 288, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1b4f9c'); gr.addColorStop(1, '#0d2d63');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '700 54px sans-serif'; c.fillText('Chào mừng các em', w / 2, 140);
    c.font = '600 40px sans-serif'; c.fillText('đến lớp', w / 2, 200);
  });
  const mkPoster = (title, color, lines) => texOf(320, 400, (c, w, h) => {
    c.fillStyle = '#fffdf2'; c.fillRect(0, 0, w, h); c.fillStyle = color; c.fillRect(0, 0, w, 62);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 26px sans-serif'; c.fillText(title, w / 2, 42);
    c.fillStyle = '#222'; c.textAlign = 'left'; c.font = '19px sans-serif'; lines.forEach((l, i) => c.fillText(l, 24, 100 + i * 36));
  });
  const posters = [
    mkPoster('NỘI QUY HỌC SINH', '#1565c0', ['1. Đi học đúng giờ', '2. Mặc đồng phục', '3. Giữ trật tự', '4. Tôn trọng thầy cô', '5. Giữ vệ sinh lớp']),
    mkPoster('THỜI KHÓA BIỂU', '#ef6c00', ['T2: Toán - Văn', 'T3: Anh - Lý', 'T4: Hóa - Sử', 'T5: Văn - Toán', 'T6: Anh - SHL']),
  ].map((t) => new THREE.MeshBasicMaterial({ map: t }));
  const certTex = texOf(128, 96, (c, w, h) => {
    c.fillStyle = '#fffbea'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c62828'; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8);
    c.fillStyle = '#c62828'; c.textAlign = 'center'; c.font = '800 14px sans-serif'; c.fillText('BẰNG KHEN', w / 2, 30);
    c.fillStyle = '#555'; c.fillRect(24, 44, w - 48, 3); c.fillRect(24, 56, w - 48, 3);
  });
  const boardMat = new THREE.MeshBasicMaterial({ map: boardTex }), tvMat = new THREE.MeshBasicMaterial({ map: tvTex }), certMat = new THREE.MeshBasicMaterial({ map: certTex });
  const flatPlane = (geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
  const boardGeo = new THREE.PlaneGeometry(3.7, 1.18), tvGeo = new THREE.PlaneGeometry(1.4, 0.79), posterGeo = new THREE.PlaneGeometry(0.8, 1.0), certGeo = new THREE.PlaneGeometry(0.42, 0.31);
  const signs = new Map(); // tên phòng -> texture biển cửa

  const roomName = (L, r) => (L < 3 ? `${10 + L}A${r === 6 ? 'x' : r + 1}` : `P.${L + 1}0${r + 1}`);
  const drawSign = (st) => (c, w, h) => {
    const name = st.name, mine = st.mine;
    c.fillStyle = mine ? '#c62828' : '#1565c0'; c.fillRect(0, 0, w, h);
    c.strokeStyle = mine ? '#ffd54f' : '#ffffff'; c.lineWidth = 5; c.strokeRect(5, 5, w - 10, h - 10);
    c.fillStyle = mine ? '#ffd54f' : '#fff'; c.textAlign = 'center'; c.font = '800 46px sans-serif';
    c.fillText(name.startsWith('P.') ? name : 'LỚP ' + name, w / 2, mine ? 44 : 58);
    if (mine) { c.font = '700 22px sans-serif'; c.fillText('★ lớp của bạn', w / 2, 74); }
  };

  function room(L, r) {
    const y0 = L * FH, z0 = ZR0 + r * RD, nz = z0 + 0.1;
    const name = roomName(L, r);
    // biển tên lớp trên cửa (phía hành lang)
    const state = { name, mine: false };
    const st = texOf(256, 84, drawSign(state));
    state.tex = st;
    signs.set(name, state);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.26), new THREE.MeshBasicMaterial({ map: st }));
    sg.position.set(RX0 - 0.12, y0 + 2.65, z0 + doorOff + doorW / 2); sg.rotation.y = -Math.PI / 2; g.add(sg);
    // bảng xanh + khung, TV, máy lạnh, loa, đồng hồ (tường phía bắc)
    bx('grey', 3.9, 1.3, 0.04, CX, y0 + 1.6, nz + 0.02);
    flatPlane(boardGeo, boardMat, CX, y0 + 1.6, nz + 0.05);
    bx('black', 1.5, 0.88, 0.05, CX, y0 + 2.62, nz + 0.03);
    flatPlane(tvGeo, tvMat, CX, y0 + 2.62, nz + 0.06);
    bx('white', 1.05, 0.3, 0.25, CX - 3.6, y0 + 2.75, nz + 0.13);
    bx('black', 0.28, 0.42, 0.22, CX + 2.9, y0 + 2.55, nz + 0.12);
    bx('white', 0.4, 0.4, 0.04, CX - 2.1, y0 + 2.65, nz + 0.03);
    // giá trắng + tủ xanh có bằng khen (tường phía đông, gần bảng)
    const sx = BX1 - 0.25, sz = z0 + 1.25;
    bx('blue', 0.4, 0.9, 0.95, sx, y0 + 0.45, sz);
    bx('white', 0.34, 1.15, 0.9, sx + 0.03, y0 + 1.5, sz);
    [0.93, 1.32, 1.7, 2.07].forEach((y) => bx('white', 0.36, 0.025, 0.92, sx, y0 + y, sz));
    [1.34, 1.72, 2.09].forEach((y, i) => bx(['book', 'book2', 'book3'][i], 0.22, 0.22, 0.6, sx, y0 + y + 0.12, sz - 0.1));
    flatPlane(certGeo, certMat, sx - 0.15, y0 + 1.07, sz - 0.2, -Math.PI / 2 + 0.06);
    col(sx - 0.2, BX1, sz - 0.5, sz + 0.5, y0, y0 + 0.92);
    // bảng nội quy / thời khóa biểu trên tường đông
    flatPlane(posterGeo, posters[0], RX0 + 0.12, y0 + 1.9, z0 + 4.3, Math.PI / 2);
    flatPlane(posterGeo, posters[1], RX0 + 0.12, y0 + 1.9, z0 + 5.25, Math.PI / 2);
    // rèm kem hai bên cửa sổ phía tây (cửa sổ z0+1.3..z0+3.5)
    for (let i = 0; i < 4; i++) { bx('curtain', 0.06, 1.9, 0.14, RX0 + 0.17 + (i % 2) * 0.03, y0 + 1.7, z0 + 1.0 + i * 0.12); bx('curtain', 0.06, 1.9, 0.12, RX0 + 0.17 + (i % 2) * 0.03, y0 + 1.7, z0 + 3.8 - i * 0.11); }
    bx('steel', 0.04, 0.04, 3.4, RX0 + 0.2, y0 + 2.72, z0 + 2.4);
    // bàn giáo viên: mặt gỗ, khung sắt đen, laptop; ghế gỗ
    const tx = CX - 2.4, tz = z0 + 1.15;
    bx('wood', 1.5, 0.05, 0.7, tx, y0 + 0.76, tz);
    [[-0.7, -0.3], [0.7, -0.3], [-0.7, 0.3], [0.7, 0.3]].forEach(([dx, dz]) => bx('steel', 0.04, 0.74, 0.04, tx + dx, y0 + 0.37, tz + dz));
    bx('steel', 1.44, 0.04, 0.04, tx, y0 + 0.4, tz - 0.3);
    bx('grey', 0.34, 0.02, 0.24, tx - 0.3, y0 + 0.795, tz + 0.02);
    const lid = new THREE.BoxGeometry(0.34, 0.23, 0.012); lid.rotateX(-0.25); lid.translate(tx - 0.3, y0 + 0.9, tz - 0.1); batches.grey.push(lid);
    bx('wood', 0.42, 0.04, 0.42, tx, y0 + 0.45, tz - 0.62); bx('wood', 0.4, 0.3, 0.03, tx, y0 + 0.72, tz - 0.82);
    bx('steel', 0.03, 0.44, 0.03, tx - 0.17, y0 + 0.22, tz - 0.62); bx('steel', 0.03, 0.44, 0.03, tx + 0.17, y0 + 0.22, tz - 0.62);
    col(tx - 0.78, tx + 0.78, tz - 0.38, tz + 0.38, y0, y0 + 0.8);
    // bàn ghế học sinh: 4 hàng x 3 cột, mỗi bàn 2 chỗ
    [CX - 2.4, CX + 0.4, CX + 3.2].forEach((dx) => [2.5, 3.7, 4.9, 6.1].forEach((dz) => {
      const x = dx, z = z0 + dz;
      bx('wood', 1.5, 0.04, 0.5, x, y0 + 0.74, z);
      bx('wood', 1.46, 0.3, 0.03, x, y0 + 0.57, z - 0.22);
      bx('wood', 1.46, 0.04, 0.42, x, y0 + 0.42, z - 0.02);
      [-0.7, 0.7].forEach((s) => { bx('steel', 0.04, 0.74, 0.04, x + s, y0 + 0.37, z - 0.2); bx('steel', 0.04, 0.74, 0.04, x + s, y0 + 0.37, z + 0.2); });
      [-0.35, 0.35].forEach((s) => {
        bx('wood', 0.4, 0.04, 0.4, x + s, y0 + 0.45, z + 0.66);
        bx('wood', 0.38, 0.28, 0.03, x + s, y0 + 0.7, z + 0.86);
        bx('steel', 0.03, 0.44, 0.34, x + s - 0.17, y0 + 0.22, z + 0.66);
        bx('steel', 0.03, 0.44, 0.34, x + s + 0.17, y0 + 0.22, z + 0.66);
      });
      col(x - 0.75, x + 0.75, z - 0.25, z + 0.9, y0, y0 + 0.77);
    }));
    // đèn tuýp + quạt trần
    [CX - 3, CX, CX + 3].forEach((x) => [z0 + 2.4, z0 + 5.2].forEach((z) => { bx('grey', 1.25, 0.05, 0.12, x, y0 + WHT - 0.03, z); bx('tube', 1.2, 0.03, 0.08, x, y0 + WHT - 0.065, z); }));
    [CX - 2.2, CX + 2.2].forEach((x) => {
      bx('white', 0.04, 0.3, 0.04, x, y0 + WHT - 0.17, z0 + RD / 2);
      const m = new THREE.Mesh(fanGeo, MATS.white); m.position.set(x, y0 + WHT - 0.35, z0 + RD / 2); g.add(m); fans.push(m);
    });
  }
  for (let L = 0; L < LEVELS; L++) for (let r = 0; r < NR; r++) room(L, r);

  // ---------- Gộp hình khối theo vật liệu ----------
  Object.entries(batches).forEach(([key, list]) => {
    if (!list.length) return;
    const merged = mergeGeometries(list, false);
    list.forEach((geo) => geo.dispose());
    const mesh = new THREE.Mesh(merged, MATS[key]);
    mesh.receiveShadow = false; mesh.castShadow = false;
    g.add(mesh);
  });
  // chữ số tầng trên cột hành lang tầng trệt (hướng dẫn)
  const rooms = [];
  return {
    setPlayerGrade(grade) { // lớp của nhân vật chính (khối + Ax): biển cửa tô đỏ
      const mine = `${grade}Ax`;
      signs.forEach((st) => { const m = st.name === mine; if (m !== st.mine) { st.mine = m; st.tex.userData.redraw(); } });
    },
    classAt(level, r) { return roomName(level, r); },
    update(dt) { fans.forEach((f) => { f.rotation.y += dt * 4; }); },
    rooms,
  };
}
