// Căn nhà 2 tầng bố cục hợp lý, chi tiết kiểu nhà Việt Nam hiện đại:
//   - Mặt bằng chính x -2.6..8.2, z -2.1..6.6 (10,8 x 8,7 m) + hiên có mái che (z 6.6..8.1) + sân có cổng rào (z 8.1..11.2)
//   - Tầng 1: Phòng ngủ (room.js) | Nhà vệ sinh đầy đủ thiết bị | Bếp chữ L nối thông Phòng ăn | Phòng khách + lam gỗ + tủ thờ + cầu thang
//   - Tầng 2 (F = 3.1m): Phòng bố mẹ | Phòng làm việc | Phòng khách/ngủ phụ | Sảnh sinh hoạt chung + Ban công có cây hoa
//   - Ngoại thất: Mái ngói dốc chữ A / mái vát có riềm, hàng rào cổng sắt mở, xe đạp dựng ngoài hiên (tương tác được)
import * as THREE from 'three';
import { createHuman } from './human.js';

const H = 2.8;
const T = 0.1;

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

export function createHouse(scene, { roomColliders }) {
  const g = new THREE.Group();
  scene.add(g);
  const colliders = [...roomColliders];
  const updaters = [];
  let clockT = 0;

  const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.84, ...extra });
  const box = (w, h, d, mat, x, y, z, shadow = false) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = shadow; m.receiveShadow = true;
    g.add(m);
    return m;
  };
  const cyl = (rTop, rBot, h, mat, x, y, z, seg = 18) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), mat);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    g.add(m);
    return m;
  };
  const plane = (w, h, mat, x, y, z, rotY = 0, rotX = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z);
    m.rotation.set(rotX, rotY, 0);
    m.receiveShadow = true;
    g.add(m);
    return m;
  };
  const solid = (cx, cz, w, d, top) => colliders.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, top });
  const fb = (x, z, w, d, h, mat, y0 = 0, collide = false) => {
    const m = box(w, h, d, mat, x, y0 + h / 2, z, true);
    if (collide) solid(x, z, w, d, y0 + h);
    return m;
  };

  // ---------- Tường tầng 1 ----------
  const wallMat = std(0xf2ead0), exteriorWall = std(0xf6ecd2);
  const doorFrameMat = std(0x7c5838);
  const glass = new THREE.MeshStandardMaterial({ color: 0xbfe3f0, transparent: true, opacity: 0.32, roughness: 0.1 });

  function wallX(zc, x0, x1, gaps = [], visual = true, mat = wallMat) {
    const sorted = [...gaps].sort((a, b) => a[0] - b[0]);
    let cur = x0; const segs = [];
    sorted.forEach(([a, b]) => { if (a > cur) segs.push([cur, a]); cur = b; });
    if (cur < x1) segs.push([cur, x1]);
    segs.forEach(([a, b]) => { if (visual) box(b - a, H, T, mat, (a + b) / 2, H / 2, zc); solid((a + b) / 2, zc, b - a, T, 3); });
    if (visual) sorted.forEach(([a, b, ly = 2.1, sill = 0]) => {
      box(b - a, H - ly, T, mat, (a + b) / 2, (ly + H) / 2, zc);
      if (sill > 0) {
        box(b - a, sill, T, mat, (a + b) / 2, sill / 2, zc);
        box(b - a + 0.1, 0.044, T + 0.08, doorFrameMat, (a + b) / 2, sill - 0.008, zc);
        const glassBot = sill + 0.014;
        const pane = new THREE.Mesh(new THREE.BoxGeometry(b - a, ly - glassBot, 0.02), glass);
        pane.position.set((a + b) / 2, (glassBot + ly) / 2, zc); g.add(pane);
        solid((a + b) / 2, zc, b - a, T, 3);
      }
    });
  }
  function wallZ(xc, z0, z1, gaps = [], visual = true, mat = wallMat) {
    const sorted = [...gaps].sort((a, b) => a[0] - b[0]);
    let cur = z0; const segs = [];
    sorted.forEach(([a, b]) => { if (a > cur) segs.push([cur, a]); cur = b; });
    if (cur < z1) segs.push([cur, z1]);
    segs.forEach(([a, b]) => { if (visual) box(T, H, b - a, mat, xc, H / 2, (a + b) / 2); solid(xc, (a + b) / 2, T, b - a, 3); });
    if (visual) sorted.forEach(([a, b, ly = 2.1, sill = 0]) => {
      box(T, H - ly, b - a, mat, xc, (ly + H) / 2, (a + b) / 2);
      if (sill > 0) {
        box(T, sill, b - a, mat, xc, sill / 2, (a + b) / 2);
        box(T + 0.08, 0.044, b - a + 0.1, doorFrameMat, xc, sill - 0.008, (a + b) / 2);
        const glassBot = sill + 0.014;
        const pane = new THREE.Mesh(new THREE.BoxGeometry(0.02, ly - glassBot, b - a), glass);
        pane.position.set(xc, (glassBot + ly) / 2, (a + b) / 2); g.add(pane);
        solid(xc, (a + b) / 2, T, b - a, 3);
      }
    });
  }

  // Vách phòng ngủ (room.js vẽ hình, ở đây đặt collider chuẩn xác)
  wallX(-2.05, -2.6, 2.6, [], false);
  wallZ(-2.55, -2.1, 2.1, [], false);
  wallZ(2.55, -2.1, 2.1, [], false);
  wallX(2.05, -2.6, 2.6, [[0.7, 1.7]], false);

  // Vỏ ngoài nhà 10,8m x 8,7m (x -2.6..8.2, z -2.1..6.6)
  wallX(-2.05, 2.5, 8.2, [[3.35, 4.1, 2.05, 1.5], [6.0, 7.1, 2.05, 1.15]], true, exteriorWall);
  wallZ(8.15, -2.1, 6.6, [[-0.4, 0.8, 2.0, 1.0], [3.5, 5.2, 2.0, 0.85]], true, exteriorWall);
  wallZ(-2.55, 2.1, 6.6, [], true, exteriorWall);
  wallX(6.55, -2.6, 8.2, [[0.0, 1.1], [2.45, 3.95, 2.05, 0.85], [5.2, 7.2, 2.05, 0.85]], true, exteriorWall);

  // Vách ngăn hợp lý bên trong tầng 1
  wallZ(5.1, -2.1, 2.1);                                                              // nhà vệ sinh / bếp
  wallX(2.05, 2.5, 8.2, [[2.9, 3.9], [5.5, 7.1, 2.2]]);                               // cửa nhà vệ sinh & ô cửa rộng bếp <-> phòng ăn
  wallZ(4.2, 2.1, 3.05);                                                              // đoạn tường đặt tủ thờ + ngăn khu vực

  // Lam gỗ trang trí ngăn nhẹ phòng khách & phòng ăn (kèm thanh đỡ trên dưới tránh lơ lửng)
  for (let z = 3.15; z <= 5.4; z += 0.22) {
    box(0.06, H, 0.1, std(0x8a5b36), 4.2, H / 2, z, true);
  }
  box(0.08, 0.05, 2.38, std(0x8a5b36), 4.2, H - 0.025, 4.275, true);
  box(0.08, 0.04, 2.38, std(0x8a5b36), 4.2, 0.02, 4.275, true);
  solid(4.2, 4.25, 0.08, 2.3, H);

  // ---------- Sàn & Trần tầng 1 ----------
  const woodFloor = canvasTex(256, 256, (c, w, h) => {
    const colors = ['#c99a64', '#be8e58', '#d3a66f', '#c4955f'];
    for (let i = 0; i < 8; i++) {
      c.fillStyle = colors[i % 4]; c.fillRect(0, (i * h) / 8, w, h / 8);
      c.fillStyle = 'rgba(80,50,20,.32)'; c.fillRect(0, (i * h) / 8, w, 2);
      c.fillRect(((i * 97) % 200) + 20, (i * h) / 8, 2, h / 8);
    }
  }, 6.8 / 1.2, 4.4 / 1.2);
  const kitchenTile = canvasTex(128, 128, (c, w, h) => {
    c.fillStyle = '#ece6d8'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#c8c1b2'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
    c.fillStyle = '#dcd5c6'; c.fillRect(4, 4, w / 2 - 6, h / 2 - 6); c.fillRect(w / 2 + 2, h / 2 + 2, w / 2 - 6, h / 2 - 6);
  }, 3.1 / 0.8, 4.1 / 0.8);
  const bathTile = canvasTex(128, 128, (c, w, h) => {
    c.fillStyle = '#e7f2f6'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#a4c4cf'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
    c.fillStyle = '#cde1e8'; c.fillRect(w / 2 - 8, h / 2 - 8, 16, 16);
  }, 2.55 / 0.6, 4.1 / 0.6);

  const floorAt = (w, d, cx, cz, tex) => {
    const m = plane(w, d, std(0xffffff, { map: tex }), cx, 0.001, cz, 0, -Math.PI / 2);
    m.receiveShadow = true;
  };
  const diningFloor = woodFloor.clone(); diningFloor.needsUpdate = true; diningFloor.repeat.set(4.0 / 1.2, 4.4 / 1.2);
  floorAt(6.8, 4.45, 0.8, 4.35, woodFloor);        // phòng khách
  floorAt(4.0, 4.45, 6.2, 4.35, diningFloor);      // phòng ăn
  floorAt(3.1, 4.15, 6.65, 0.0, kitchenTile);      // bếp
  floorAt(2.55, 4.15, 3.82, 0.0, bathTile);        // nhà vệ sinh

  const ceilMat = std(0xf6f6f2);
  // Chừa giếng cầu thang ở x -2.6..-1.2, z 2.7..6.55 (tránh chồng chéo với phần ăn & nhà vệ sinh)
  box(5.4, 0.1, 4.5, ceilMat, 1.5, H + 0.05, 4.3);
  box(1.4, 0.1, 0.7, ceilMat, -1.9, H + 0.05, 2.35);
  box(4.0, 0.1, 4.5, ceilMat, 6.2, H + 0.05, 4.3);
  box(2.55, 0.1, 4.2, ceilMat, 3.825, H + 0.05, 0);
  box(3.1, 0.1, 4.2, ceilMat, 6.65, H + 0.05, 0);

  // ---------- Đèn tầng 1 ----------
  const roomLights = [];
  [[1.6, 4.2, 0xfff1d6, 13], [6.2, 4.2, 0xfff1d6, 10], [3.85, 0, 0xf4fbff, 7], [6.65, 0, 0xf4fbff, 8]].forEach(([x, z, col, inten]) => {
    const l = new THREE.PointLight(col, inten, 12, 2);
    l.position.set(x, H - 0.3, z);
    g.add(l);
    roomLights.push({ light: l, base: inten });
  });
  const tube = new THREE.MeshBasicMaterial({ color: 0xffffff });
  box(1.2, 0.04, 0.1, tube, 0.5, H - 0.02, 4.3);
  box(1.0, 0.04, 0.1, tube, 6.1, H - 0.02, 4.3);
  box(0.5, 0.04, 0.1, tube, 3.85, H - 0.02, 0);
  box(0.95, 0.04, 0.1, tube, 6.65, H - 0.02, 0);

  // ---------- Hệ thống cửa ----------
  const metal = std(0xb9bec4, { metalness: 0.6, roughness: 0.4 });
  const doors = [];
  function makeDoor({ id, name, hx, wz, dir, width = 1.0, color = 0xa97648, y0 = 0 }) {
    const pivot = new THREE.Group();
    pivot.position.set(hx, y0, wz);
    g.add(pivot);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(width - 0.03, 2.06, 0.048), std(color));
    leaf.position.set(width / 2, 1.03, 0);
    leaf.castShadow = true; leaf.receiveShadow = true;
    pivot.add(leaf);
    // Huỳnh cửa gỗ nổi
    const panelM = std(color - 0x101010);
    const pTop = new THREE.Mesh(new THREE.BoxGeometry(width * 0.62, 0.72, 0.06), panelM);
    pTop.position.set(width / 2, 1.48, 0); pivot.add(pTop);
    const pBot = new THREE.Mesh(new THREE.BoxGeometry(width * 0.62, 0.72, 0.06), panelM);
    pBot.position.set(width / 2, 0.56, 0); pivot.add(pBot);
    [-1, 1].forEach((s) => {
      const knob = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.05), metal);
      knob.position.set(width - 0.11, 1.0, s * 0.045);
      pivot.add(knob);
    });
    box(0.06, 2.1, T + 0.04, doorFrameMat, hx - 0.03, 1.05 + y0, wz);
    box(0.06, 2.1, T + 0.04, doorFrameMat, hx + width + 0.03, 1.05 + y0, wz);
    box(width + 0.12, 0.06, T + 0.04, doorFrameMat, hx + width / 2, 2.13 + y0, wz);
    box(width, 0.025, T, std(0x9a7b57), hx + width / 2, 0.0125 + y0, wz);

    const col = { minX: hx, maxX: hx + width, minZ: wz - 0.06, maxZ: wz + 0.06, top: y0 + 2.1 };
    if (y0 > 0) col.minY = y0;
    colliders.push(col);
    const openAngle = (dir === 'south' ? -1 : 1) * Math.PI / 2 * 0.96;
    const d = {
      id, name, open: false, angle: 0, target: 0, floorY: y0,
      center: { x: hx + width / 2, z: wz },
      setOpen(open, instant = false) {
        d.open = open;
        d.target = open ? openAngle : 0;
        const i = colliders.indexOf(col);
        if (open && i >= 0) colliders.splice(i, 1);
        if (!open && i < 0) colliders.push(col);
        if (instant) { d.angle = d.target; pivot.rotation.y = d.angle; }
      },
    };
    updaters.push((dt) => {
      if (d.angle === d.target) return;
      const step = (Math.PI / 2 / 0.45) * dt;
      d.angle += Math.max(-step, Math.min(step, d.target - d.angle));
      pivot.rotation.y = d.angle;
    });
    doors.push(d);
    return d;
  }

  const bedroomDoor = makeDoor({ id: 'bedroom', name: 'cửa phòng ngủ', hx: 0.7, wz: 2.05, dir: 'south' });
  const bathDoor = makeDoor({ id: 'bath', name: 'cửa nhà vệ sinh', hx: 2.9, wz: 2.05, dir: 'south', color: 0xdbe7eb });
  const frontDoor = makeDoor({ id: 'front', name: 'cửa chính', hx: 0.0, wz: 6.55, dir: 'north', width: 1.1, color: 0x7a4224 });

  // ---------- Phòng khách (x -1.2..4.2, z 2.1..6.5) ----------
  const sofaMat = std(0x4c7093), sofaCush = std(0x698fb3), wood = std(0xa37146), woodDark = std(0x523929), black = std(0x16181c, { roughness: 0.3 });
  // Sofa chính + gối tựa
  fb(0.35, 4.95, 2.2, 0.85, 0.42, sofaMat, 0, true);
  fb(0.35, 5.33, 2.2, 0.18, 0.56, sofaMat, 0.42);
  fb(-0.7, 4.95, 0.16, 0.85, 0.28, sofaMat, 0.42);
  fb(1.4, 4.95, 0.16, 0.85, 0.28, sofaMat, 0.42);
  [-0.25, 0.35, 0.95].forEach((x, idx) => fb(x, 4.9, 0.46, 0.54, 0.09, idx === 1 ? std(0xe5c16c) : sofaCush, 0.42));
  // Ghế bành đơn hướng vào bàn trà
  fb(2.45, 4.15, 0.82, 0.84, 0.42, std(0xaf7449), 0, true);
  fb(2.85, 4.15, 0.14, 0.84, 0.52, std(0xaf7449), 0.42);
  // Thảm phòng khách
  plane(3.0, 2.0, std(0xc95e42), 0.75, 0.004, 3.8, 0, -Math.PI / 2);
  plane(2.4, 1.5, std(0xe8d5b5), 0.75, 0.006, 3.8, 0, -Math.PI / 2);
  // Bàn trà gỗ + mặt kính + bộ ấm chén sứ
  fb(0.4, 3.6, 1.1, 0.58, 0.38, woodDark, 0, true);
  fb(0.4, 3.6, 1.04, 0.52, 0.02, glass, 0.38);
  const ceramic = std(0xfafaf8, { roughness: 0.2 });
  cyl(0.06, 0.07, 0.11, ceramic, 0.35, 0.45, 3.6);
  [[0.55, 3.5], [0.55, 3.7], [0.2, 3.52], [0.2, 3.7]].forEach(([cx, cz]) => cyl(0.026, 0.02, 0.04, ceramic, cx, 0.42, cz));
  // Kệ TV + Smart TV + loa đứng
  fb(-0.1, 2.38, 1.85, 0.42, 0.46, woodDark, 0, true);
  fb(-0.1, 2.26, 1.35, 0.06, 0.76, black, 0.58);
  [-1.12, 0.92].forEach((sx) => fb(sx, 2.38, 0.2, 0.24, 0.95, black, 0, true));
  plane(1.26, 0.68, new THREE.MeshBasicMaterial({
    map: canvasTex(320, 180, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#0f2c59'); gr.addColorStop(1, '#2a6f97');
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = '#c62828'; c.fillRect(0, h - 38, w, 38);
      c.fillStyle = '#ffd54f'; c.font = 'bold 20px sans-serif'; c.fillText('VTV1 · NHỊP SỐNG HỌC ĐƯỜNG', 14, h - 13);
      c.fillStyle = 'rgba(255,255,255,.88)'; c.font = 'bold 17px sans-serif'; c.fillText('NĂM HỌC MỚI · AI LÀ TRỢ LÝ, KHÔNG PHẢI NGƯỜI HỌC THAY', 10, 48);
    }),
  }), -0.1, 0.96, 2.295);

  // Tủ giày + thảm chùi chân cạnh cửa chính (tránh đè vào cửa sổ mặt tiền)
  fb(1.72, 6.32, 0.9, 0.34, 0.85, wood, 0, true);
  [1.48, 1.72, 1.96].forEach((x, i) => fb(x, 6.32, 0.16, 0.24, 0.06, std([0xe85d75, 0x3a6ea5, 0x333333][i]), 0.85));
  plane(1.1, 0.65, std(0x5a3d2b), 0.55, 0.004, 5.95, 0, -Math.PI / 2);

  // Bàn thờ treo trang trọng trên vách ngăn
  fb(4.0, 2.55, 0.26, 0.86, 0.06, woodDark, 1.62);
  cyl(0.055, 0.065, 0.06, std(0xd9a441, { metalness: 0.5 }), 3.98, 1.71, 2.55);
  [-0.26, 0.26].forEach((dz) => cyl(0.025, 0.025, 0.16, std(0xb71c1c), 3.98, 1.76, 2.55 + dz));
  plane(0.56, 0.34, new THREE.MeshBasicMaterial({ color: 0xb71c1c }), 4.12, 2.08, 2.55, -Math.PI / 2);

  // Cây xanh nội thất + đồng hồ + tranh phong cảnh
  const plant = (x, z, pot = 0xc0714a, y0 = 0) => {
    cyl(0.15, 0.11, 0.3, std(pot), x, y0 + 0.15, z);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), std(0x3a8d4d));
    leaf.position.set(x, y0 + 0.55, z); leaf.scale.y = 1.32; leaf.castShadow = true; g.add(leaf);
    if (y0 === 0) solid(x, z, 0.32, 0.32, 1.0);
  };
  plant(-1.0, 3.2); plant(4.15, 6.08);

  const clockTex = canvasTex(128, 128, (c, w) => {
    c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, w / 2, 58, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#3b2c1a'; c.lineWidth = 6; c.stroke();
    c.lineWidth = 4; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 28); c.moveTo(64, 64); c.lineTo(88, 74); c.stroke();
  });
  plane(0.42, 0.42, new THREE.MeshBasicMaterial({ map: clockTex }), -0.4, 2.08, 6.48, Math.PI);

  // Quạt trần phòng khách + phòng ăn
  const makeFan = (fx, fz) => {
    const fan = new THREE.Group(); fan.position.set(fx, H - 0.24, fz); g.add(fan);
    cyl(0.09, 0.09, 0.07, std(0xffffff), 0, 0, 0);
    for (let i = 0; i < 3; i++) {
      const pv = new THREE.Group(); pv.rotation.y = (i * Math.PI * 2) / 3; fan.add(pv);
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.012, 0.13), wood); b.position.x = 0.38; pv.add(b);
    }
    updaters.push((dt) => { fan.rotation.y += dt * 4.8; });
  };
  makeFan(0.8, 4.3);
  makeFan(6.1, 4.3);

  // ---------- Phòng ăn (x 4.2..8.1, z 2.1..6.5): bàn ăn 6 ghế + tủ ly ----------
  const tableMat = std(0xd4ae7c), chairMat = std(0xa8643a);
  fb(6.15, 4.3, 1.65, 0.92, 0.055, tableMat, 0.72);
  [[5.4, 3.9], [6.9, 3.9], [5.4, 4.7], [6.9, 4.7]].forEach(([x, z]) => box(0.055, 0.72, 0.055, woodDark, x, 0.36, z));
  solid(6.15, 4.3, 1.65, 0.92, 0.78);
  [[5.65, 3.65, 0], [6.15, 3.65, 0], [6.65, 3.65, 0], [5.65, 4.95, 1], [6.15, 4.95, 1], [6.65, 4.95, 1]].forEach(([x, z, back]) => {
    fb(x, z, 0.38, 0.38, 0.05, chairMat, 0.43, true);
    box(0.38, 0.42, 0.04, chairMat, x, 0.69, z + (back ? 0.17 : -0.17));
    [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]].forEach(([dx, dz]) => box(0.03, 0.42, 0.03, woodDark, x + dx, 0.21, z + dz));
  });
  // Đĩa trái cây + lọ hoa trên bàn ăn
  cyl(0.16, 0.09, 0.06, ceramic, 6.0, 0.8, 4.3);
  [[5.95, 0.86, 4.28, 0xe53935], [6.05, 0.86, 4.33, 0xfdd835], [6.0, 0.87, 4.24, 0x43a047]].forEach(([fx, fy, fz, fc]) => {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), std(fc)); f.position.set(fx, fy, fz); g.add(f);
  });
  fb(7.85, 3.1, 0.44, 1.4, 1.6, wood, 0, true);
  plant(7.75, 6.0, 0xb9784a);

  // ---------- Bếp chữ L đầy đủ (x 5.1..8.1, z -2.05..2.05) ----------
  const counterMat = std(0xebe4d6), topMat = std(0x3b4046, { roughness: 0.32 }), cab = std(0xaf7e56), steel = std(0xc9ced4, { metalness: 0.72, roughness: 0.28 });
  fb(6.25, -1.72, 2.2, 0.7, 0.88, counterMat, 0, true);
  fb(6.25, -1.72, 2.24, 0.74, 0.04, topMat, 0.88);
  fb(5.42, -0.35, 0.62, 2.0, 0.88, counterMat, 0, true);
  fb(5.44, -0.35, 0.66, 2.04, 0.04, topMat, 0.88);
  fb(5.28, -0.35, 0.36, 2.0, 0.72, cab, 1.56);
  // Bếp ga đôi + nồi canh + chảo
  [[5.55, -1.72], [5.92, -1.72]].forEach(([x, z]) => {
    cyl(0.085, 0.085, 0.02, std(0x222222), x, 0.93, z);
    cyl(0.03, 0.03, 0.025, steel, x, 0.945, z);
  });
  cyl(0.11, 0.1, 0.13, steel, 5.55, 1.01, -1.72);                         // nồi canh
  cyl(0.1, 0.09, 0.05, std(0x2d3036), 5.92, 0.965, -1.72);                // chảo
  fb(5.74, -1.88, 0.8, 0.42, 0.34, steel, 1.25);                          // máy hút mùi
  // Bồn rửa + vòi cổ ngỗng + giá úp bát
  fb(6.65, -1.72, 0.62, 0.46, 0.04, std(0x2b2f33), 0.9);
  cyl(0.015, 0.015, 0.26, steel, 6.65, 1.05, -1.9);
  cyl(0.065, 0.065, 0.19, std(0xffffff), 5.44, 1.01, 0.18);             // nồi cơm điện
  fb(5.44, -0.3, 0.36, 0.48, 0.28, std(0x22262b), 0.92);                  // lò vi sóng
  // Tủ lạnh 2 cánh góc đông bắc
  fb(7.72, -1.68, 0.76, 0.72, 1.82, steel, 0, true);
  box(0.02, 1.25, 0.02, std(0x444444), 7.33, 1.08, -1.55);
  cyl(0.18, 0.18, 0.44, std(0x4e79a8), 7.8, 0.22, 1.6);
  cyl(0.2, 0.17, 0.5, std(0x3b7a57), 7.8, 0.25, 0.95);
  solid(7.8, 1.6, 0.38, 0.38, 0.44); solid(7.8, 0.95, 0.4, 0.4, 0.5);

  // ---------- Nhà vệ sinh (x 2.6..5.05, z -2.05..2.0) ----------
  const white = std(0xf8f8f6, { roughness: 0.25 }), tileWall = std(0xd2e7ef);
  const glassBath = new THREE.MeshStandardMaterial({ color: 0xbfe3f0, transparent: true, opacity: 0.36 });
  box(2.45, 1.5, 0.02, tileWall, 3.82, 0.75, -1.99);
  box(0.02, 1.5, 4.0, tileWall, 5.04, 0.75, 0);
  box(0.02, 1.5, 4.0, tileWall, 2.61, 0.75, 0);
  fb(3.05, -1.55, 0.42, 0.64, 0.4, white, 0, true);
  fb(3.05, -1.82, 0.4, 0.16, 0.38, white, 0.4);
  fb(2.88, 0.2, 0.5, 0.74, 0.8, std(0xd2c0a5), 0, true);
  box(0.38, 0.06, 0.52, white, 2.88, 0.83, 0.2);
  cyl(0.012, 0.012, 0.16, steel, 2.72, 0.93, 0.2);
  plane(0.8, 0.6, new THREE.MeshBasicMaterial({ color: 0xcfe8f5 }), 2.62, 1.55, 0.2, Math.PI / 2);
  fb(4.68, 1.32, 0.64, 0.64, 0.86, white, 0, true);
  cyl(0.2, 0.2, 0.02, std(0x334455, { roughness: 0.2 }), 4.68, 0.5, 1.637).rotation.x = Math.PI / 2;
  box(0.03, 1.95, 1.4, glassBath, 3.95, 0.975, -1.35);
  solid(3.95, -1.35, 0.06, 1.4, 1.95);
  cyl(0.012, 0.012, 0.92, steel, 5.0, 1.5, -1.5);
  box(0.16, 0.03, 0.12, steel, 4.92, 1.98, -1.5);

  // ---------- Hiên nhà + Xe đạp + Sân có cổng hàng rào + Phố xá ----------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), std(0x889e7d));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.03, 0); ground.receiveShadow = true; g.add(ground);

  const porchTile = canvasTex(128, 128, (c, w, h) => {
    c.fillStyle = '#d7cfbe'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#b4ab9a'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }, 11, 4.6);
  // Hiên có cột + mái che phía trước (z 6.6..8.1) & sân gạch tới cổng (z 8.1..11.2)
  box(11.4, 0.14, 1.7, std(0xc9c0ae), 2.8, 0.07, 7.4);
  plane(11.4, 1.7, std(0xffffff, { map: porchTile }), 2.8, 0.142, 7.4, 0, -Math.PI / 2);
  solid(-1.2, 7.3, 2.8, 1.5, 0.15); solid(5.0, 7.3, 6.2, 1.5, 0.15);
  // Sân lát gạch phía trước (z 8.1..11.2)
  plane(11.6, 3.2, std(0xffffff, { map: porchTile }), 2.8, 0.002, 9.65, 0, -Math.PI / 2);
  // Bậc tam cấp ở lối cửa chính
  box(2.0, 0.07, 0.35, std(0xb9b09f), 0.55, 0.035, 8.35);

  // Cột hiên
  [[-2.4, 8.15], [-0.4, 8.15], [1.5, 8.15], [4.6, 8.15], [8.0, 8.15]].forEach(([cx, cz]) => {
    box(0.24, H + 0.15, 0.24, exteriorWall, cx, (H + 0.15) / 2, cz, true);
    solid(cx, cz, 0.28, 0.28, H);
  });

  // Đường phố & vạch kẻ
  plane(180, 6.5, std(0x464a50), 0, 0.002, 14.5, 0, -Math.PI / 2);
  plane(180, 2.2, std(0xbeb8a9), 0, 0.001, 11.9, 0, -Math.PI / 2); // vỉa hè
  for (let x = -30; x <= 34; x += 3) box(1.4, 0.006, 0.13, std(0xf5f5f5), x, 0.006, 14.5);

  // Tường rào sân + cổng sắt mở sẵn ở chính giữa (x -0.3..1.4)
  const fenceWall = std(0xefe6cd), fenceIron = std(0x28323c, { metalness: 0.45 });
  [[-2.8, -0.35], [1.45, 8.4]].forEach(([x0, x1]) => {
    const cx = (x0 + x1) / 2, w = x1 - x0;
    box(w, 0.75, 0.18, fenceWall, cx, 0.375, 11.1, true);
    box(w, 0.06, 0.22, fenceIron, cx, 1.55, 11.1);
    for (let x = x0 + 0.15; x <= x1 - 0.15; x += 0.25) box(0.025, 0.82, 0.025, fenceIron, x, 1.15, 11.1);
    solid(cx, 11.1, w, 0.25, 1.6);
  });
  // Hai trụ cổng + biển số nhà
  [[-0.35, 11.1], [1.45, 11.1]].forEach(([x, z]) => {
    box(0.32, 1.95, 0.32, exteriorWall, x, 0.975, z, true);
    box(0.38, 0.08, 0.38, std(0xb23a2b), x, 1.99, z);
    solid(x, z, 0.34, 0.34, 2.0);
  });
  const signNo = canvasTex(140, 70, (c, w, h) => {
    c.fillStyle = '#1565c0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeRect(4, 4, w - 8, h - 8);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 34px sans-serif'; c.fillText('Số 12', w / 2, 46);
  });
  plane(0.34, 0.17, new THREE.MeshBasicMaterial({ map: signNo }), 1.45, 1.5, 11.27);

  // Chậu hoa trước hiên & sân
  [[-1.6, 8.6], [2.4, 8.6], [6.4, 8.6]].forEach(([x, z]) => {
    cyl(0.2, 0.14, 0.38, std(0xc0714a), x, 0.19, z);
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), std(0x2f8f4a));
    bush.position.set(x, 0.58, z); bush.castShadow = true; g.add(bush);
    solid(x, z, 0.36, 0.36, 0.9);
  });

  // ---------- Xe đạp dựng ngoài hiên (x: 3.1, z: 7.45) — tương tác được với F ----------
  const bikeGrp = new THREE.Group();
  bikeGrp.position.set(3.1, 0.14, 7.45);
  bikeGrp.rotation.y = 0.25;
  g.add(bikeGrp);
  const bikeTire = std(0x1b1e23, { roughness: 0.7 }), bikeRim = steel, bikePaint = std(0x1976d2, { metalness: 0.4, roughness: 0.35 });
  [-0.52, 0.52].forEach((bx) => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 10, 24), bikeTire);
    t.position.set(bx, 0.31, 0); t.castShadow = true; bikeGrp.add(t);
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.012, 8, 22), bikeRim);
    r.position.set(bx, 0.31, 0); bikeGrp.add(r);
  });
  // Khung xe, ghi đông, yên xe, giỏ trước
  const bBar = (w, h, d, m, x, y, z, rz = 0) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    p.position.set(x, y, z); p.rotation.z = rz; p.castShadow = true; bikeGrp.add(p);
  };
  bBar(0.65, 0.032, 0.032, bikePaint, -0.05, 0.52, 0, 0.12);
  bBar(0.55, 0.032, 0.032, bikePaint, -0.1, 0.45, 0, -0.52);
  bBar(0.03, 0.52, 0.03, bikePaint, -0.18, 0.56, 0, 0.22);
  bBar(0.03, 0.56, 0.03, bikePaint, 0.38, 0.62, 0, 0.24);
  bBar(0.22, 0.05, 0.12, std(0x26262a), -0.24, 0.84, 0); // yên xe
  bBar(0.03, 0.03, 0.46, bikeRim, 0.31, 0.89, 0);       // ghi đông
  bBar(0.22, 0.18, 0.24, std(0x4b382a), 0.46, 0.72, 0);  // giỏ xe
  solid(3.1, 7.45, 1.35, 0.55, 1.1);

  // Nhà hàng xóm & cây xanh bên đường
  [[-15, 0xf2c14e], [-6, 0x8ecae6], [4, 0xe76f51], [14, 0xa8dadc], [24, 0xf4a261]].forEach(([x, col], i) => {
    const hh = 6 + (i % 3) * 1.4;
    box(6.6, hh, 5.2, std(col), x, hh / 2, 22);
    box(7.2, 0.45, 5.8, std(0xb23a2b), x, hh + 0.22, 22);
    for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) box(1.0, 1.1, 0.05, std(0xfff4d6), x - 1.6 + j * 3.2, 1.8 + k * 2.6, 19.37);
  });
  for (let x = -22; x <= 26; x += 11) {
    cyl(0.11, 0.15, 2.3, std(0x6b4a2b), x, 1.15, 11.7);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(1.15, 12, 10), std(0x3f8f4f));
    crown.position.set(x, 3.0, 11.7); crown.castShadow = true; g.add(crown);
  }

  // =====================================================================
  //                           TẦNG 2 (F = 3.1m)
  // =====================================================================
  const F = 3.1, H2 = 2.8;
  const up = (c) => { c.minY = F - 0.15; return c; };
  const solidUp = (cx, cz, w, d, h) => colliders.push(up({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, top: F + h }));
  const fbUp = (x, z, w, d, h, mat, y0 = 0, collide = false) => {
    const m = box(w, h, d, mat, x, F + y0 + h / 2, z, true);
    if (collide) solidUp(x, z, w, d, y0 + h);
    return m;
  };
  const upWall = std(0xf6efd8);
  function upWallX(zc, x0, x1, gaps = []) {
    const sorted = [...gaps].sort((a, b) => a[0] - b[0]);
    let cur = x0; const segs = [];
    sorted.forEach(([a, b]) => { if (a > cur) segs.push([cur, a]); cur = b; });
    if (cur < x1) segs.push([cur, x1]);
    segs.forEach(([a, b]) => { box(b - a, H2, T, upWall, (a + b) / 2, F + H2 / 2, zc); solidUp((a + b) / 2, zc, b - a, T, H2); });
    sorted.forEach(([a, b, top = 2.1, sill = 0]) => {
      box(b - a, H2 - top, T, upWall, (a + b) / 2, F + (top + H2) / 2, zc);
      if (sill > 0) {
        box(b - a, sill, T, upWall, (a + b) / 2, F + sill / 2, zc);
        const pane = new THREE.Mesh(new THREE.BoxGeometry(b - a, top - sill, 0.02), glass);
        pane.position.set((a + b) / 2, F + (sill + top) / 2, zc); g.add(pane);
        solidUp((a + b) / 2, zc, b - a, T, H2);
      }
    });
  }
  function upWallZ(xc, z0, z1, gaps = []) {
    const sorted = [...gaps].sort((a, b) => a[0] - b[0]);
    let cur = z0; const segs = [];
    sorted.forEach(([a, b]) => { if (a > cur) segs.push([cur, a]); cur = b; });
    if (cur < z1) segs.push([cur, z1]);
    segs.forEach(([a, b]) => { box(T, H2, b - a, upWall, xc, F + H2 / 2, (a + b) / 2); solidUp(xc, (a + b) / 2, T, b - a, H2); });
    sorted.forEach(([a, b, top = 2.1, sill = 0]) => {
      box(T, H2 - top, b - a, upWall, xc, F + (top + H2) / 2, (a + b) / 2);
      if (sill > 0) {
        box(T, sill, b - a, upWall, xc, F + sill / 2, (a + b) / 2);
        const pane = new THREE.Mesh(new THREE.BoxGeometry(0.02, top - sill, b - a), glass);
        pane.position.set(xc, F + (sill + top) / 2, (a + b) / 2); g.add(pane);
        solidUp(xc, (a + b) / 2, T, b - a, H2);
      }
    });
  }

  upWallX(-2.05, -2.6, 8.2, [[-1.1, 1.1, 2.0, 0.9], [3.2, 4.4, 2.0, 0.9], [6.0, 7.2, 2.0, 0.9]]);
  upWallZ(-2.55, -2.1, 6.6, [[-0.9, 0.9, 2.0, 0.9], [3.6, 5.2, 2.0, 1.0]]);
  upWallZ(8.15, -2.1, 6.6, [[-0.7, 0.7, 2.0, 0.9], [3.1, 5.1, 2.0, 0.9]]);
  upWallX(2.05, -2.6, 8.2, [[0.7, 1.7], [3.0, 4.0], [5.6, 6.6]]);
  upWallX(6.55, -2.6, 8.2, [[0.0, 1.1], [-1.7, -0.5, 2.0, 0.9], [2.1, 3.8, 2.0, 0.9], [5.4, 7.2, 2.0, 0.9]]);
  upWallZ(2.55, -2.1, 2.1);
  upWallZ(5.1, -2.1, 2.1);

  const slabMat = std(0xe9e2d0);
  const upFloorTex = woodFloor.clone(); upFloorTex.needsUpdate = true; upFloorTex.repeat.set(3.2, 3.2);
  const upFloorMat = std(0xffffff, { map: upFloorTex });
  function slab(x0, x1, z0, z1) {
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    box(w, 0.15, d, slabMat, cx, F - 0.075, cz);
    plane(w, d, upFloorMat, cx, F + 0.002, cz, 0, -Math.PI / 2);
    colliders.push({ minX: x0, maxX: x1, minZ: z0, maxZ: z1, top: F, minY: F - 0.3 });
  }
  // Dải tường bịt kín khe giữa trần tầng 1 (y=2.8) và sàn tầng 2 (y=3.1) + viền giếng cầu thang
  box(10.8, 0.304, T, exteriorWall, 2.8, 2.95, -2.05);
  box(10.8, 0.304, T, exteriorWall, 2.8, 2.95, 6.55);
  box(T, 0.304, 8.7, exteriorWall, -2.55, 2.95, 2.25);
  box(T, 0.304, 8.7, exteriorWall, 8.15, 2.95, 2.25);
  box(0.08, 0.304, 3.9, wallMat, -1.2, 2.95, 4.6);
  box(1.38, 0.304, 0.08, wallMat, -1.88, 2.95, 2.7);

  slab(-2.6, 2.55, -2.1, 2.1);
  slab(2.55, 8.2, -2.1, 2.1);
  slab(-2.6, 8.2, 2.1, 2.7);
  slab(-1.2, 8.2, 2.7, 6.6);

  // Ban công tầng 2 (phía trên hiên, x -0.5..4.8, z 6.55..8.15)
  box(5.3, 0.15, 1.65, slabMat, 2.15, F - 0.075, 7.35);
  plane(5.3, 1.65, std(0xffffff, { map: porchTile }), 2.15, F + 0.002, 7.35, 0, -Math.PI / 2);
  colliders.push({ minX: -0.5, maxX: 4.8, minZ: 6.55, maxZ: 8.15, top: F, minY: F - 0.3 });
  const railM = std(0x283038, { metalness: 0.5, roughness: 0.4 });
  const rail = (cx, cz, w, d) => { box(w, 0.05, d, railM, cx, F + 1.05, cz); solidUp(cx, cz, w, d, 1.15); };
  rail(2.15, 8.15, 5.3, 0.05); rail(-0.5, 7.35, 0.05, 1.65); rail(4.8, 7.35, 0.05, 1.65);
  for (let x = -0.5; x <= 4.81; x += 0.3) box(0.025, 1.0, 0.025, railM, x, F + 0.55, 8.15);
  for (let z = 6.7; z <= 8.0; z += 0.3) { box(0.025, 1.0, 0.025, railM, -0.5, F + 0.55, z); box(0.025, 1.0, 0.025, railM, 4.8, F + 0.55, z); }
  // Bồn hoa lan can ban công
  [0.8, 3.2].forEach((bx) => {
    fbUp(bx, 7.95, 1.1, 0.25, 0.22, std(0xc0714a), 0, true);
    fbUp(bx, 7.95, 1.04, 0.22, 0.18, std(0x3a944a), 0.22);
  });

  // ---------- Mái ngói dốc kiểu Việt Nam (hai mái vát chữ A + diềm mái + mái hiên) ----------
  const roofTex = canvasTex(128, 128, (c, w, h) => {
    c.fillStyle = '#a93528'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#8b291e';
    for (let y = 0; y < h; y += 32) { c.fillRect(0, y, w, 5); }
    for (let x = 0; x < w; x += 24) { c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x, 0, 2, h); }
  }, 16, 10);
  const roofTileM = std(0xffffff, { map: roofTex, roughness: 0.65 });
  const roofY = F + H2;
  // Trần tầng 2
  box(10.8, 0.12, 8.7, std(0xf6f6f2), 2.8, roofY - 0.04, 2.25);
  // Hai dốc mái bắc & nam vươn rộng che tường + hiên
  const slopeGeo = new THREE.BoxGeometry(11.6, 0.14, 5.4);
  const northSlope = new THREE.Mesh(slopeGeo, roofTileM);
  northSlope.position.set(2.8, roofY + 0.9, -0.2); northSlope.rotation.x = -0.35; northSlope.castShadow = true; g.add(northSlope);
  const southSlope = new THREE.Mesh(slopeGeo, roofTileM);
  southSlope.position.set(2.8, roofY + 0.9, 4.7); southSlope.rotation.x = 0.35; southSlope.castShadow = true; g.add(southSlope);
  box(11.7, 0.2, 0.26, std(0x8a2419), 2.8, roofY + 1.85, 2.25); // nóc ngói giữa
  // Tường tam giác đầu hồi (tây & đông)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-4.4, 0); gableShape.lineTo(4.4, 0); gableShape.lineTo(0, 1.82); gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.12, bevelEnabled: false });
  gableGeo.rotateY(Math.PI / 2);
  const gWest = new THREE.Mesh(gableGeo, exteriorWall); gWest.position.set(-2.6, roofY, 2.25); g.add(gWest);
  const gEast = new THREE.Mesh(gableGeo, exteriorWall); gEast.position.set(8.1, roofY, 2.25); g.add(gEast);
  // Mái che hiên hai cánh trái & phải (chừa phần giữa x -0.5..4.8 làm ban công tầng 2 thoáng sạch)
  [[-1.65, 2.3], [6.6, 3.6]].forEach(([px, pw]) => {
    const eave = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.12, 1.7), roofTileM);
    eave.position.set(px, 2.90, 7.45);
    eave.rotation.x = 0.14;
    eave.castShadow = true;
    g.add(eave);
  });

  // ---------- Đèn tầng 2 ----------
  [[0, 0, 0xfff1d6, 9], [3.85, 0, 0xf4fbff, 6], [6.65, 0, 0xfff1d6, 5], [2.6, 4.3, 0xfff1d6, 11]].forEach(([x, z, col, inten]) => {
    const l = new THREE.PointLight(col, inten, 10, 2); l.position.set(x, F + H2 - 0.35, z); g.add(l);
    box(1.0, 0.04, 0.1, tube, x, F + H2 - 0.1, z);
  });

  // ---------- Cầu thang lên tầng 2 ----------
  const stairMat = std(0xb98a58), stairSide = std(0x7c5430);
  const N = 15, rise = F / N, run = 0.25, sx0 = -2.5, sw = 1.22;
  for (let i = 1; i <= N; i++) {
    const zc = 6.2 - (i - 0.5) * run, top = i * rise;
    box(sw, top, run, stairMat, sx0 + sw / 2, top / 2, zc, true);
    box(sw, 0.03, run + 0.03, stairSide, sx0 + sw / 2, top, zc + 0.01);
    colliders.push({ minX: sx0, maxX: sx0 + sw, minZ: zc - run / 2, maxZ: zc + run / 2, top, step: 0.52, pad: 0.05 });
  }
  {
    const a = new THREE.Vector3(-1.3, 0.95, 6.2), b = new THREE.Vector3(-1.3, F + 0.95, 2.45);
    const len = a.distanceTo(b);
    const hr = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, len), woodDark);
    hr.position.copy(a).add(b).multiplyScalar(0.5); hr.lookAt(b); g.add(hr);
    for (let i = 1; i < N; i += 2) box(0.03, 0.92, 0.03, woodDark, -1.3, i * rise + 0.46, 6.2 - (i - 0.5) * run);
    box(0.05, 1.0, 3.6, woodDark, -1.2, F + 0.5, 4.6);
    colliders.push(up({ minX: -1.26, maxX: -1.14, minZ: 2.85, maxZ: 6.45, top: F + 1.1 }));
  }

  // ---------- Cửa tầng 2 ----------
  makeDoor({ id: 'parents', name: 'cửa phòng bố mẹ', hx: 0.7, wz: 2.05, dir: 'south', y0: F, color: 0xc08f5e });
  makeDoor({ id: 'study', name: 'cửa phòng làm việc', hx: 3.0, wz: 2.05, dir: 'south', y0: F, color: 0xc08f5e });
  makeDoor({ id: 'guest', name: 'cửa phòng khách', hx: 5.6, wz: 2.05, dir: 'south', y0: F, color: 0xc08f5e });
  makeDoor({ id: 'balcony', name: 'cửa ra ban công', hx: 0.0, wz: 6.55, dir: 'north', width: 1.1, y0: F, color: 0xd9d4c4 });

  // ---------- Nội thất tầng 2 ----------
  const bedWood = std(0x6b4a30), sheet = std(0xf2e7da), blanket = std(0xa94a4a), pillow = std(0xfffaf3);
  fbUp(-0.2, -1.05, 1.9, 2.0, 0.34, bedWood, 0, true);
  fbUp(-0.2, -1.05, 1.8, 1.9, 0.22, sheet, 0.34);
  fbUp(-0.2, -0.55, 1.8, 1.0, 0.1, blanket, 0.56);
  fbUp(-0.2, -1.95, 1.9, 0.12, 0.95, bedWood);
  [-0.75, 0.35].forEach((x) => fbUp(x, -1.7, 0.7, 0.35, 0.12, pillow, 0.56));
  [-1.45, 1.05].forEach((x) => fbUp(x, -1.8, 0.4, 0.4, 0.5, bedWood, 0, true));
  fbUp(-2.2, 0.9, 0.55, 1.6, 2.1, std(0x8a6a4a), 0, true);
  fbUp(1.9, 1.5, 0.8, 0.45, 0.8, std(0x7b5a3c), 0, true);
  plane(0.6, 0.8, new THREE.MeshBasicMaterial({ color: 0xcfe8f5 }), 1.9, F + 1.5, 1.96, Math.PI);
  plane(2.0, 1.6, std(0x9c6f5a), -0.2, F + 0.004, -0.2, 0, -Math.PI / 2);

  // Phòng làm việc tầng 2
  fbUp(3.9, -1.55, 1.5, 0.7, 0.04, wood, 0.74);
  [[3.25, -1.8], [4.55, -1.8], [3.25, -1.3], [4.55, -1.3]].forEach(([x, z]) => box(0.05, 0.74, 0.05, bedWood, x, F + 0.37, z));
  solidUp(3.9, -1.55, 1.5, 0.7, 0.78);
  fbUp(3.9, -1.7, 0.65, 0.04, 0.4, black, 0.78);
  fbUp(3.9, -1.15, 0.5, 0.5, 0.05, std(0x2b2f33), 0.45, true);
  fbUp(3.9, -0.95, 0.5, 0.06, 0.45, std(0x2b2f33), 0.5);
  fbUp(4.88, 0.0, 0.32, 2.4, 2.0, std(0x7b5a3c), 0, true);
  for (let k = 0; k < 5; k++) for (let j = 0; j < 9; j++) box(0.2, 0.28, 0.07, std([0xc0392b, 0x2e86c1, 0x27ae60, 0xf1c40f, 0x8e44ad][(k + j) % 5]), 4.72, F + 0.35 + k * 0.38, -1.0 + j * 0.25);

  // Phòng khách/ngủ phụ tầng 2
  fbUp(7.2, -1.0, 1.15, 2.0, 0.34, bedWood, 0, true);
  fbUp(7.2, -1.0, 1.05, 1.9, 0.2, std(0xe6eef2), 0.34);
  fbUp(7.2, -0.5, 1.05, 1.0, 0.08, std(0x4a7fa8), 0.54);
  fbUp(7.2, -1.97, 1.15, 0.08, 0.8, bedWood);
  fbUp(7.2, -1.7, 0.6, 0.3, 0.12, pillow, 0.54);
  fbUp(5.9, -1.7, 0.9, 0.5, 0.04, wood, 0.72, true);
  fbUp(5.9, -1.2, 0.4, 0.4, 0.05, std(0x2b2f33), 0.45, true);

  // Sảnh tầng 2
  fbUp(4.9, 5.75, 2.0, 0.82, 0.42, std(0x6e9062), 0, true);
  fbUp(4.9, 6.12, 2.0, 0.16, 0.55, std(0x6e9062), 0.42);
  fbUp(4.9, 4.7, 0.9, 0.5, 0.4, wood, 0, true);
  plane(2.4, 1.6, std(0x4a6a8a), 4.9, F + 0.004, 4.9, 0, -Math.PI / 2);
  fbUp(7.85, 4.0, 0.42, 1.5, 1.2, std(0x7b5a3c), 0, true);
  plant(-0.6, 5.9, 0xc0714a, F);
  plant(7.5, 6.0, 0xc0714a, F);

  // =====================================================================
  //                      BỐ MẸ (NPC) trong nhà
  // =====================================================================
  const npcs = [];
  function addNpc(def) {
    const h = createHuman(def.look);
    h.group.position.set(def.x, def.y || 0, def.z);
    h.group.rotation.y = def.rotY || 0;
    h.setPose(def.pose || 'stand', def.seat);
    g.add(h.group);
    const n = {
      id: def.id,
      name: def.name,
      role: def.id === 'mom' ? 'Mẹ · Nhà bếp' : 'Bố · Phòng khách',
      voice: def.id,
      x: def.x,
      z: def.z,
      floorY: def.y || 0,
      lines: def.lines,
      human: h,
      anim: def.anim,
      rotY: def.rotY || 0,
      baseRotY: def.rotY || 0,
      pose: def.pose || 'stand',
      overrideAction: null,
      talking: false,
      phase: Math.random() * 6,
      talked: 0,
    };
    npcs.push(n);
    if (def.block) solid(def.x, def.z, def.block[0], def.block[1], 1.7);
    return n;
  }

  addNpc({
    id: 'dad', name: 'Bố', x: 0.05, z: 4.9, rotY: Math.PI, pose: 'sit', seat: 0.48,
    look: { skin: 0xe0ac80, hair: 0x1c1512, hairStyle: 'short', shirt: 0x3d6a8f, pants: 0x3b3b44, shoes: 0x2a2a2a, height: 1.72, belly: 0.08, glasses: true, mustache: true, collar: true },
    lines: [
      'Năm học mới rồi, con cố gắng giữ nếp sinh hoạt điều độ nhé.',
      'AI giúp tra cứu nhanh thật, nhưng tự mình suy nghĩ mới nhớ lâu được con ạ.',
    ],
    anim(h, t) {
      h.holding = true;
      h.arms[1].shoulder.rotation.x = -0.55; h.arms[1].elbow.rotation.x = -1.0 + Math.sin(t * 0.7) * 0.03;
      h.arms[-1].shoulder.rotation.x = -0.25; h.arms[-1].elbow.rotation.x = -0.5;
    },
  });

  addNpc({
    id: 'mom', name: 'Mẹ', x: 5.95, z: -1.1, rotY: Math.PI, pose: 'stand', block: [0.5, 0.5],
    look: { female: true, skin: 0xedc09a, hair: 0x1b130e, hairStyle: 'bun', shirt: 0xe9a1b0, pants: 0x4a4a58, shoes: 0xe8e0d6, height: 1.58, apron: 0xf4efe6, collar: true },
    lines: [
      'Mẹ nấu cơm gần xong rồi, con làm bài xong nhớ ra ăn nhé.',
      'Đừng ngồi máy tính khuya quá kẻo sáng mai ngủ quên đi học muộn đấy!',
    ],
    anim(h, t) {
      h.holding = true;
      h.arms[1].shoulder.rotation.x = -0.75; h.arms[1].shoulder.rotation.z = 0.12;
      h.arms[1].elbow.rotation.x = -0.85 + Math.sin(t * 3.2) * 0.12; h.arms[1].shoulder.rotation.y = Math.sin(t * 3.2 + 1) * 0.12;
      h.arms[-1].shoulder.rotation.x = -0.5; h.arms[-1].elbow.rotation.x = -0.9;
    },
  });

  const getNpc = (id) => npcs.find((n) => n.id === id) || null;
  function setNpcState(id, opts = {}) {
    const n = getNpc(id);
    if (!n) return;
    if ('visible' in opts) n.human.group.visible = !!opts.visible;
    if ('marker' in opts) n.human.setMarker(opts.marker);
    if ('rotY' in opts) n.rotY = opts.rotY;
    if ('action' in opts) {
      n.overrideAction = opts.action || null;
      n.human.setAction(opts.action || 'idle');
      if (opts.action) n.human.holding = false;
    }
  }
  function resetNpcStates() {
    npcs.forEach((n) => {
      n.rotY = n.baseRotY;
      n.overrideAction = null;
      n.human.group.visible = true;
      n.human.setMarker(null);
      n.human.setAction('idle');
      n.human.setBodyYaw(n.baseRotY);
    });
  }

  // ---------- Điều khiển & vùng tương tác ----------
  const bounds = { minX: -2.5, maxX: 8.05, minZ: -2, maxZ: 11.4, height: F + H2 + 0.3 };
  return {
    group: g,
    colliders,
    bounds,
    doors,
    bedroomDoor,
    frontDoor,
    spawnInside: { x: 0.55, z: 5.75, yaw: 0 },
    resetDoors() { doors.forEach((d) => d.setOpen(false, true)); },
    nearestDoor(p, maxD = 1.35) {
      let best = null, bd = maxD;
      doors.forEach((d) => {
        if (Math.abs((p.feet || 0) - d.floorY) > 1.2) return;
        const dist = Math.hypot(p.x - d.center.x, p.z - d.center.z);
        if (dist < bd) { bd = dist; best = d; }
      });
      return best;
    },
    toggleDoor(d, p) {
      if (d.open && Math.hypot(p.x - d.center.x, p.z - d.center.z) < 0.85) return false;
      d.setOpen(!d.open);
      return true;
    },
    nearBike(p) {
      return (p.feet || 0) < 0.8 && Math.hypot(p.x - 3.1, p.z - 7.45) < 1.5;
    },
    // Bước ra cổng rào ngoài sân -> chọn địa điểm
    atExit(p) { return p.z > 10.65 && p.x > -0.6 && p.x < 1.65 && (p.feet || 0) < 1; },
    npcs,
    getNpc,
    setNpcState,
    resetNpcStates,
    nearestNpc(p, maxD = 2.0) {
      let best = null, bd = maxD;
      npcs.forEach((n) => {
        if (!n.human.group.visible) return;
        if (Math.abs((p.feet || 0) - n.floorY) > 1.2) return;
        const d = Math.hypot(p.x - n.x, p.z - n.z);
        if (d < bd) { bd = d; best = n; }
      });
      return best;
    },
    talk(n) { n.talked = (n.talked || 0) + 1; return n.lines[(n.talked - 1) % n.lines.length]; },
    setTimeOfDay(period = 'morning') {
      const mult = period === 'night' ? 1.35 : period === 'evening' ? 1.15 : 0.9;
      roomLights.forEach(({ light, base }) => { light.intensity = base * mult; });
      if (period === 'night') glass.color.setHex(0x283757);
      else if (period === 'evening') glass.color.setHex(0xf3b489);
      else glass.color.setHex(0xbfe3f0);
    },
    update(dt, playerPos) {
      updaters.forEach((fn) => fn(dt));
      clockT += dt;
      npcs.forEach((n) => {
        let look = 0;
        let bodyYaw = n.rotY;
        if (playerPos && Math.abs((playerPos.feet || 0) - n.floorY) < 1.2) {
          const dx = playerPos.x - n.x, dz = playerPos.z - n.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 3.4) {
            const toPlayer = Math.atan2(dx, dz);
            if (n.pose !== 'sit' && (n.talking || dist < 2.2)) {
              bodyYaw = toPlayer;
            } else {
              let a = toPlayer - n.rotY;
              a = Math.atan2(Math.sin(a), Math.cos(a));
              look = Math.max(-0.9, Math.min(0.9, a));
            }
          }
        }
        n.human.setBodyYaw(bodyYaw);
        if (n.talking || n.overrideAction) n.human.holding = false;
        n.human.update(clockT, { lookYaw: look, phase: n.phase });
        if (n.anim && !n.talking && !n.overrideAction) n.anim(n.human, clockT);
      });
    },
  };
}
