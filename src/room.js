// Phòng của một học sinh Việt Nam: giường, tủ quần áo, bàn học, laptop, điện thoại,
// giá sách, cửa sổ, quạt trần, cờ đỏ sao vàng, giấy khen, cặp sách, dép...
// Mọi thứ đều dựng từ hình khối cơ bản. Sau này có thể thay bằng model .glb (xem loader.js).
import * as THREE from 'three';

// Kích thước phòng (mét). Người chơi bị giới hạn trong khoảng này.
export const ROOM = { minX: -2.5, maxX: 2.5, minZ: -2, maxZ: 2, height: 2.8 };
// Khung cửa phòng ngủ trên tường phía nam (cánh cửa thật do house.js dựng, mở/đóng được)
export const BEDROOM_DOOR = { x0: 0.7, x1: 1.7 };

function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

function canvasTexture(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function drawStar(c, cx, cy, R, color) {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? R * 0.382 : R;
    if (i === 0) c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    else c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  c.closePath();
  c.fill();
}

export function createRoom(scene) {
  const { minX, maxX, minZ, maxZ, height: H } = ROOM;
  const W = maxX - minX;
  const D = maxZ - minZ;
  const colliders = [];   // vùng đặc để người chơi không đi xuyên qua
  const updaters = [];    // các hàm chạy mỗi khung hình (quạt quay...)
  const rand = rng(42);

  const root = new THREE.Group();
  scene.add(root);

  const std = (color, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...extra });

  function box(parent, w, h, d, material, x, y, z, castShadow = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function cyl(parent, rTop, rBottom, h, material, x, y, z, castShadow = true) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, 24), material);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function ball(parent, r, material, x, y, z) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), material);
    m.position.set(x, y, z);
    m.castShadow = true;
    parent.add(m);
    return m;
  }
  function collide(cx, cz, w, d, top) {
    colliders.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, top });
  }

  // ---------- Ánh sáng ----------
  scene.add(new THREE.HemisphereLight(0xfff6e8, 0xcdbfa8, 1.2));

  const ceilingLight = new THREE.PointLight(0xfff1d6, 14, 0, 2);
  ceilingLight.position.set(0, H - 0.3, -0.5);
  scene.add(ceilingLight);

  const sun = new THREE.DirectionalLight(0xfff4e0, 1.5); // nắng chiếu qua cửa sổ
  sun.position.set(0.4, 3, -6);
  sun.target.position.set(0.4, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 14 });
  sun.shadow.bias = -0.0005;
  scene.add(sun);
  scene.add(sun.target);

  // ---------- Sàn gạch, tường, trần ----------
  // Gạch bông (gạch hoa) kiểu nhà Việt Nam: viền xanh, họa tiết cánh hoa màu đất nung
  const tileTex = canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = '#efe3c2';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#2f7f86'; c.lineWidth = 8; c.strokeRect(10, 10, w - 20, h - 20);
    c.strokeStyle = '#b5651d'; c.lineWidth = 3; c.strokeRect(24, 24, w - 48, h - 48);
    c.fillStyle = '#b5651d';
    [[0, 0], [w, 0], [0, h], [w, h]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 58, 0, Math.PI * 2); c.fill(); });
    c.fillStyle = '#2f7f86';
    for (let i = 0; i < 4; i++) {
      c.save(); c.translate(w / 2, h / 2); c.rotate((i * Math.PI) / 2);
      c.beginPath(); c.ellipse(0, -44, 17, 38, 0, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    c.fillStyle = '#b5651d'; c.beginPath(); c.arc(w / 2, h / 2, 17, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#efe3c2'; c.beginPath(); c.arc(w / 2, h / 2, 7, 0, Math.PI * 2); c.fill();
  });
  tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping;
  tileTex.repeat.set(W / 0.4, D / 0.4);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std(0xffffff, { map: tileTex }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const wallMat = std(0xf1e8c8);
  box(root, W, H, 0.1, wallMat, 0, H / 2, minZ - 0.05, false);
  // Tường nam: chừa khung cửa ra vào (x từ 0.7 đến 1.7), phía trên cửa vẫn có tường
  const gA = BEDROOM_DOOR.x0, gB = BEDROOM_DOOR.x1;
  const south = (h, d, material, y, zOff) => {
    [[minX, gA], [gB, maxX]].forEach(([a, b]) => box(root, b - a, h, d, material, (a + b) / 2, y, maxZ + zOff, false));
  };
  south(H, 0.1, wallMat, H / 2, 0.05);
  box(root, gB - gA, H - 2.1, 0.1, wallMat, (gA + gB) / 2, (2.1 + H) / 2, maxZ + 0.05, false);
  box(root, 0.1, H, D + 0.2, wallMat, minX - 0.05, H / 2, 0, false);
  box(root, 0.1, H, D + 0.2, wallMat, maxX + 0.05, H / 2, 0, false);
  box(root, W + 0.2, 0.1, D + 0.2, std(0xf5f5f0), 0, H + 0.05, 0, false);

  // Chân tường sơn xanh bạc hà cao 1m, viền trắng phía trên (rất hay gặp ở nhà và trường học Việt Nam)
  const dado = std(0x98c9b0), dadoLine = std(0xffffff);
  box(root, W, 1.0, 0.02, dado, 0, 0.5, minZ + 0.01, false);
  south(1.0, 0.02, dado, 0.5, -0.01);
  box(root, 0.02, 1.0, D, dado, minX + 0.01, 0.5, 0, false);
  box(root, 0.02, 1.0, D, dado, maxX - 0.01, 0.5, 0, false);
  box(root, W, 0.03, 0.03, dadoLine, 0, 1.01, minZ + 0.015, false);
  south(0.03, 0.03, dadoLine, 1.01, -0.015);
  box(root, 0.03, 0.03, D, dadoLine, minX + 0.015, 1.01, 0, false);
  box(root, 0.03, 0.03, D, dadoLine, maxX - 0.015, 1.01, 0, false);

  const trim = std(0xf1efe8);
  box(root, W, 0.1, 0.02, trim, 0, 0.05, minZ + 0.01, false);
  south(0.1, 0.02, trim, 0.05, -0.01);
  box(root, 0.02, 0.1, D, trim, minX + 0.01, 0.05, 0, false);
  box(root, 0.02, 0.1, D, trim, maxX - 0.01, 0.05, 0, false);

  // ---------- Cửa sổ + rèm (tường sau, phía trên bàn học) ----------
  const wx = 0.4, wy = 1.65;
  // Cảnh bên ngoài: bầu trời, nhà ống nhiều màu mái ngói, cây dừa, cột điện + dây điện
  const skyTex = canvasTexture(320, 270, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#6fb2e6');
    g.addColorStop(1, '#e3f3ff');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,.85)';
    [[60, 50, 34], [100, 44, 26], [235, 70, 30], [270, 64, 22]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); });
    const houses = [['#f2c14e', 0, 70], ['#e76f51', 62, 96], ['#8ecae6', 132, 80], ['#f4a261', 196, 104], ['#a8dadc', 262, 72]];
    houses.forEach(([col, x, hh]) => {
      const top = h - hh;
      c.fillStyle = col; c.fillRect(x, top, 60, hh);
      c.fillStyle = '#b23a2b'; c.beginPath(); c.moveTo(x - 4, top); c.lineTo(x + 64, top); c.lineTo(x + 56, top - 12); c.lineTo(x + 4, top - 12); c.closePath(); c.fill();
      c.fillStyle = '#fff4d6';
      for (let wy = top + 12; wy < h - 14; wy += 26) { c.fillRect(x + 8, wy, 16, 14); c.fillRect(x + 34, wy, 16, 14); }
      c.fillStyle = '#3d4a4f'; c.fillRect(x + 6, top + 26 - 2, 20, 2);
    });
    // cây dừa
    c.strokeStyle = '#6b4a2b'; c.lineWidth = 6; c.beginPath(); c.moveTo(250, h); c.quadraticCurveTo(244, h - 90, 258, h - 150); c.stroke();
    c.strokeStyle = '#2e8b4a'; c.lineWidth = 4;
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.5; c.beginPath(); c.moveTo(258, h - 150); c.quadraticCurveTo(258 + Math.cos(a) * 34, h - 150 + Math.sin(a) * 34 - 10, 258 + Math.cos(a) * 52, h - 150 + Math.sin(a) * 52 + 14); c.stroke(); }
    // cột điện và dây điện
    c.fillStyle = '#555'; c.fillRect(22, 40, 5, h - 40); c.fillRect(8, 52, 34, 4);
    c.strokeStyle = '#222'; c.lineWidth = 1.5;
    [54, 62].forEach((y, k) => { c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(160, y + 26 + k * 6, w, y - 6); c.stroke(); });
  });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.0), new THREE.MeshBasicMaterial({ map: skyTex }));
  glass.position.set(wx, wy, minZ + 0.005);
  root.add(glass);
  const frameMat = std(0xf4f4f4);
  box(root, 1.3, 0.05, 0.06, frameMat, wx, wy + 0.525, minZ + 0.03, false);
  box(root, 1.4, 0.04, 0.12, frameMat, wx, wy - 0.52, minZ + 0.06, false);
  box(root, 0.05, 1.1, 0.06, frameMat, wx - 0.625, wy, minZ + 0.03, false);
  box(root, 0.05, 1.1, 0.06, frameMat, wx + 0.625, wy, minZ + 0.03, false);
  box(root, 0.03, 1.0, 0.04, frameMat, wx, wy, minZ + 0.03, false);
  box(root, 1.2, 0.03, 0.04, frameMat, wx, wy, minZ + 0.03, false);
  const curtainTex = canvasTexture(128, 256, (c, w, h) => {
    c.fillStyle = '#f3b8b2'; c.fillRect(0, 0, w, h);
    const r = rng(7);
    for (let i = 0; i < 38; i++) {
      const x = r() * w, y = r() * h;
      c.fillStyle = '#fff6ef';
      for (let p = 0; p < 5; p++) { c.beginPath(); c.arc(x + Math.cos((p * 2 * Math.PI) / 5) * 4, y + Math.sin((p * 2 * Math.PI) / 5) * 4, 3, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#f2b134'; c.beginPath(); c.arc(x, y, 2, 0, Math.PI * 2); c.fill();
    }
  });
  const curtain = std(0xffffff, { map: curtainTex });
  // Hoa sắt cửa sổ (song sắt) - rất đặc trưng nhà ở Việt Nam
  const iron = std(0x33444a, { metalness: 0.4, roughness: 0.5 });
  for (let i = -5; i <= 5; i++) box(root, 0.014, 1.0, 0.014, iron, wx + i * 0.11, wy, minZ + 0.075, false);
  box(root, 1.2, 0.02, 0.02, iron, wx, wy + 0.25, minZ + 0.075, false);
  box(root, 1.2, 0.02, 0.02, iron, wx, wy - 0.25, minZ + 0.075, false);
  const diamond = box(root, 0.16, 0.16, 0.016, iron, wx, wy, minZ + 0.08, false);
  diamond.rotation.z = Math.PI / 4;
  box(root, 0.42, 2.0, 0.04, curtain, wx - 0.8, 1.75, minZ + 0.1, false);
  box(root, 0.42, 2.0, 0.04, curtain, wx + 0.8, 1.75, minZ + 0.1, false);

  // ---------- Giường (sát tường trái) ----------
  const wood = std(0xa9794f);
  box(root, 1.2, 0.3, 2.0, wood, -1.9, 0.25, -1.0);
  box(root, 1.14, 0.2, 1.94, std(0xf3efe6), -1.9, 0.5, -1.0);
  box(root, 1.2, 0.9, 0.06, wood, -1.9, 0.65, -1.97);
  box(root, 0.5, 0.12, 0.3, std(0xffffff), -1.9, 0.66, -1.75);
  box(root, 1.18, 0.08, 1.1, std(0x5b8fb9), -1.9, 0.64, -0.58);
  const bear = std(0xd9a066);
  ball(root, 0.12, bear, -1.6, 0.72, -1.45);
  ball(root, 0.09, bear, -1.6, 0.89, -1.45);
  ball(root, 0.035, bear, -1.67, 0.97, -1.45);
  ball(root, 0.035, bear, -1.53, 0.97, -1.45);
  // Chiếu (chiếu cói) trải giường
  const chieuTex = canvasTexture(256, 512, (c, w, h) => {
    c.fillStyle = '#f0d78c'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#c0392b'; c.fillRect(0, 40, w, 22); c.fillRect(0, h - 62, w, 22);
    c.fillStyle = '#2e8b57'; c.fillRect(0, 70, w, 8); c.fillRect(0, h - 78, w, 8);
    c.strokeStyle = 'rgba(160,120,40,.5)'; c.lineWidth = 1;
    for (let y = 0; y < h; y += 6) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.fillStyle = '#c0392b';
    for (let x = 20; x < w; x += 48) { c.beginPath(); c.arc(x, h / 2, 9, 0, Math.PI * 2); c.fill(); }
  });
  const chieu = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 1.94), std(0xffffff, { map: chieuTex }));
  chieu.rotation.x = -Math.PI / 2;
  chieu.position.set(-1.9, 0.602, -1.0);
  chieu.receiveShadow = true;
  root.add(chieu);
  // Mùng (màn chống muỗi): khung + màn mỏng, vén gọn ở mép giường phía cửa
  const netMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false, roughness: 1 });
  const poleMat = std(0xf3f3f3);
  [[-2.47, -1.97], [-1.33, -1.97], [-2.47, 0.0], [-1.33, 0.0]].forEach(([px, pz]) => {
    cyl(root, 0.012, 0.012, 1.4, poleMat, px, 1.3, pz, false);
  });
  const netTop = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.0), netMat);
  netTop.rotation.x = -Math.PI / 2; netTop.position.set(-1.9, 2.0, -1.0); root.add(netTop);
  const netFoot = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.45), netMat);
  netFoot.position.set(-1.9, 1.78, 0.0); root.add(netFoot);
  const netSide = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.45), netMat);
  netSide.rotation.y = Math.PI / 2; netSide.position.set(-1.33, 1.78, -1.0); root.add(netSide);
  [[-1.33, 0.0], [-1.33, -1.97]].forEach(([px, pz]) => {
    const bundle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.07, 1.2, 10), netMat);
    bundle.position.set(px, 1.35, pz); root.add(bundle);
  });
  collide(-1.9, -1.0, 1.2, 2.0, 0.6);

  // ---------- Tủ quần áo (góc sau bên phải) ----------
  box(root, 0.6, 2.0, 1.4, std(0xb98a5a), 2.2, 1.0, -1.2);
  const doorWood = std(0xc99b6a);
  box(root, 0.02, 1.8, 0.66, doorWood, 1.89, 1.05, -1.55);
  box(root, 0.02, 1.8, 0.66, doorWood, 1.89, 1.05, -0.85);
  const metal = std(0xb9bec4, { metalness: 0.6, roughness: 0.4 });
  box(root, 0.03, 0.2, 0.02, metal, 1.865, 1.05, -1.25);
  box(root, 0.03, 0.2, 0.02, metal, 1.865, 1.05, -1.15);
  collide(2.2, -1.2, 0.6, 1.4, 2.0);

  // ---------- Bàn học (dưới cửa sổ) ----------
  const deskWood = std(0xd9b98a);
  box(root, 1.4, 0.04, 0.7, deskWood, 0.4, 0.75, -1.65);
  [[-0.27, -1.95], [1.07, -1.95], [-0.27, -1.35], [1.07, -1.35]].forEach(([x, z]) => {
    box(root, 0.05, 0.73, 0.05, deskWood, x, 0.365, z);
  });
  box(root, 0.35, 0.5, 0.6, deskWood, 0.9, 0.5, -1.65);
  box(root, 0.1, 0.02, 0.02, metal, 0.72, 0.5, -1.34);
  collide(0.4, -1.65, 1.4, 0.7, 0.77);

  // Ghế học
  const chairSeat = std(0x4a6fa5);
  const chairLeg = std(0x333840);
  box(root, 0.45, 0.05, 0.45, chairSeat, 0.4, 0.43, -0.95);
  box(root, 0.45, 0.45, 0.05, chairSeat, 0.4, 0.7, -0.75);
  [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]].forEach(([dx, dz]) => {
    box(root, 0.04, 0.4, 0.04, chairLeg, 0.4 + dx, 0.2, -0.95 + dz);
  });
  collide(0.4, -0.95, 0.45, 0.45, 0.47);

  // Laptop
  const laptop = new THREE.Group();
  laptop.position.set(0.25, 0.77, -1.74);
  root.add(laptop);
  box(laptop, 0.34, 0.015, 0.24, std(0xb8bcc2, { metalness: 0.5, roughness: 0.4 }), 0, 0.0075, 0.12);
  const keys = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.12), std(0x3a3d42));
  keys.rotation.x = -Math.PI / 2;
  keys.position.set(0, 0.016, 0.1);
  laptop.add(keys);
  const lid = new THREE.Group();
  lid.position.set(0, 0.015, 0);
  lid.rotation.x = -0.25;
  laptop.add(lid);
  box(lid, 0.34, 0.22, 0.01, std(0x2b2d31), 0, 0.11, 0);
  const laptopTex = canvasTexture(320, 200, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#1d3557');
    g.addColorStop(1, '#457b9d');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#f1f5f9';
    c.fillRect(30, 24, w - 60, h - 60);
    c.fillStyle = '#a3f1ff';
    c.fillRect(30, 24, w - 60, 22);
    c.fillStyle = '#1d2b34';
    c.font = 'bold 16px sans-serif';
    c.fillText('wikipedia', 44, 72);
    c.fillStyle = '#8a97a3';
    for (let i = 0; i < 5; i++) c.fillRect(44, 92 + i * 18, (w - 88) * (i % 2 ? 0.6 : 0.9), 6);
    c.fillStyle = '#0f172a';
    c.fillRect(0, h - 26, w, 26);
  });
  const display = new THREE.Mesh(new THREE.PlaneGeometry(0.304, 0.19), new THREE.MeshBasicMaterial({ map: laptopTex }));
  display.position.set(0, 0.11, 0.0055);
  lid.add(display);

  // Điện thoại
  const phone = new THREE.Group();
  phone.position.set(0.85, 0.774, -1.5);
  phone.rotation.y = 0.5;
  root.add(phone);
  box(phone, 0.07, 0.008, 0.145, std(0x1c1c1e), 0, 0, 0);
  const phoneTex = canvasTexture(128, 276, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#264653');
    g.addColorStop(1, '#2a9d8f');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffffff';
    c.textAlign = 'center';
    c.font = 'bold 40px sans-serif';
    c.fillText('21:30', w / 2, 70);
    c.font = '13px sans-serif';
    c.fillText('Thứ ba', w / 2, 92);
    c.fillStyle = 'rgba(255,255,255,.85)';
    c.fillRect(10, 130, w - 20, 40);
    c.fillStyle = '#1d2b34';
    c.textAlign = 'left';
    c.font = '12px sans-serif';
    c.fillText('Tin nhắn mới từ Mẹ', 18, 154);
  });
  const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.138), new THREE.MeshBasicMaterial({ map: phoneTex }));
  phoneScreen.rotation.x = -Math.PI / 2;
  phoneScreen.position.y = 0.0045;
  phone.add(phoneScreen);

  // Vở, ống bút, đèn bàn
  box(root, 0.21, 0.025, 0.3, std(0xe9c46a), -0.15, 0.7825, -1.6);
  const notebook = box(root, 0.2, 0.02, 0.28, std(0x2a9d8f), -0.15, 0.8075, -1.6);
  notebook.rotation.y = 0.15;
  cyl(root, 0.04, 0.035, 0.1, std(0xe07a5f), -0.2, 0.82, -1.85);
  [[0xffd166, -0.01], [0x06d6a0, 0.0], [0xef476f, 0.012]].forEach(([color, dx]) => {
    const pencil = cyl(root, 0.004, 0.004, 0.16, std(color), -0.2 + dx, 0.9, -1.85);
    pencil.rotation.z = dx * 6;
  });
  cyl(root, 0.08, 0.08, 0.02, std(0x333840), 1.0, 0.78, -1.82);
  cyl(root, 0.008, 0.008, 0.42, std(0x333840), 1.0, 0.99, -1.82);
  cyl(root, 0.03, 0.09, 0.12, std(0xf4a261), 1.0, 1.2, -1.82);
  ball(root, 0.03, new THREE.MeshBasicMaterial({ color: 0xffe9b0 }), 1.0, 1.14, -1.82);
  const lampLight = new THREE.PointLight(0xffc77a, 3, 4, 2);
  lampLight.position.set(1.0, 1.1, -1.75);
  root.add(lampLight);

  // ---------- Sách vở cạnh laptop ----------
  // Vở đang mở đặt ngay trước laptop. Khi ngồi ở laptop, bấm E để chuyển sang ghi bài.
  const nbGroup = new THREE.Group();
  nbGroup.position.set(0.25, 0.77, -1.395);
  root.add(nbGroup);
  box(nbGroup, 0.36, 0.012, 0.22, std(0x2a6f97), 0, 0.006, 0);
  box(nbGroup, 0.345, 0.01, 0.205, std(0xf7f3e8), 0, 0.017, 0);
  const spreadTex = canvasTexture(680, 410, (c, w, h) => {
    c.fillStyle = '#f6f1e3';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#bcd6ee';
    c.lineWidth = 1.5;
    for (let y = 70; y < h - 14; y += 24) {
      c.beginPath();
      c.moveTo(14, y); c.lineTo(w / 2 - 14, y);
      c.moveTo(w / 2 + 14, y); c.lineTo(w - 14, y);
      c.stroke();
    }
    c.strokeStyle = '#e57373';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(48, 0); c.lineTo(48, h);
    c.moveTo(w / 2 + 48, 0); c.lineTo(w / 2 + 48, h);
    c.stroke();
    const fold = c.createLinearGradient(w / 2 - 26, 0, w / 2 + 26, 0);
    fold.addColorStop(0, 'rgba(0,0,0,0)');
    fold.addColorStop(0.5, 'rgba(0,0,0,0.22)');
    fold.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = fold;
    c.fillRect(w / 2 - 26, 0, 52, h);
    c.fillStyle = '#1b2a6b';
    c.font = 'italic 24px "Patrick Hand", "Comic Sans MS", cursive';
    c.fillText('Toán 9', 62, 44);
    c.font = '20px "Patrick Hand", "Comic Sans MS", cursive';
    ['Bài 1: Giải phương trình', 'x² - 5x + 6 = 0', 'Δ = 25 - 24 = 1', 'x = 2 hoặc x = 3']
      .forEach((t, i) => c.fillText(t, 62, 90 + i * 24));
    ['Bài 2: Rút gọn', 'A = √12 + √27 - √48', '  = 2√3 + 3√3 - 4√3', '  = √3']
      .forEach((t, i) => c.fillText(t, w / 2 + 62, 90 + i * 24));
  });
  const spread = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.205), std(0xffffff, { map: spreadTex, roughness: 0.9 }));
  spread.rotation.x = -Math.PI / 2;
  spread.position.y = 0.0225;
  spread.receiveShadow = true;
  nbGroup.add(spread);

  // Bút bi
  const pen = cyl(root, 0.006, 0.006, 0.15, std(0x1f3a93), 0.55, 0.776, -1.38);
  pen.rotation.z = Math.PI / 2;
  pen.rotation.y = 0.5;

  // Chồng sách giáo khoa (Văn, Lý, Toán từ dưới lên)
  const stack = new THREE.Group();
  stack.position.set(0.64, 0.77, -1.7);
  root.add(stack);
  [['#c0392b', 0.06], ['#2f855a', -0.1], ['#2b6cb0', 0.12]].forEach(([color, rot], i) => {
    const book = new THREE.Group();
    book.rotation.y = rot;
    book.position.y = 0.015 + i * 0.03;
    stack.add(book);
    box(book, 0.21, 0.03, 0.28, std(color), 0, 0, 0);
    if (i === 2) {
      const coverTex = canvasTexture(200, 270, (c, w, h) => {
        c.fillStyle = color;
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#ffffff';
        c.fillRect(14, 20, w - 28, 80);
        c.fillStyle = color;
        c.textAlign = 'center';
        c.font = 'bold 44px sans-serif';
        c.fillText('TOÁN 9', w / 2, 76);
        c.fillStyle = '#ffffff';
        c.font = '22px sans-serif';
        c.fillText('Tập một', w / 2, 150);
      });
      const cover = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.27), std(0xffffff, { map: coverTex }));
      cover.rotation.x = -Math.PI / 2;
      cover.position.y = 0.0155;
      book.add(cover);
    }
  });

  // Cặp sách (giữa bàn và tủ)
  const bag = std(0x2a6f97);
  box(root, 0.3, 0.4, 0.18, bag, 1.5, 0.2, -1.6);
  box(root, 0.24, 0.18, 0.06, std(0x1f5373), 1.5, 0.12, -1.48);
  collide(1.5, -1.6, 0.3, 0.2, 0.4);

  // ---------- Giá sách (tường phải) ----------
  const shelfWood = std(0x8c6a4a);
  box(root, 0.03, 1.6, 1.0, shelfWood, 2.485, 0.8, 0.7);
  box(root, 0.4, 1.6, 0.03, shelfWood, 2.3, 0.8, 0.215);
  box(root, 0.4, 1.6, 0.03, shelfWood, 2.3, 0.8, 1.185);
  [0.015, 0.415, 0.815, 1.215, 1.585].forEach((y) => box(root, 0.4, 0.03, 1.0, shelfWood, 2.3, y, 0.7));
  const bookColors = [0xd95d39, 0x0e7c7b, 0xf0b67f, 0x5b5f97, 0xffc145, 0x7bb274, 0xc44569];
  [0.03, 0.43, 0.83, 1.23].forEach((level) => {
    let z = 0.25;
    while (z < 1.13) {
      const bw = 0.03 + rand() * 0.03;
      const bh = 0.18 + rand() * 0.14;
      if (z + bw > 1.15) break;
      box(root, 0.24, bh, bw, std(bookColors[Math.floor(rand() * bookColors.length)]), 2.32, level + 0.015 + bh / 2, z + bw / 2);
      z += bw + 0.004;
    }
  });
  collide(2.3, 0.7, 0.4, 1.0, 1.6);

  // ---------- Dép để cạnh cửa (cánh cửa thật nằm trong house.js) ----------
  const sandal = std(0xe85d75);
  box(root, 0.1, 0.02, 0.26, sandal, 1.0, 0.01, 1.55).rotation.y = 0.3;
  box(root, 0.1, 0.02, 0.26, sandal, 1.17, 0.01, 1.6).rotation.y = 0.15;

  // ---------- Thảm ----------
  const rug = new THREE.Mesh(new THREE.CircleGeometry(0.9, 48), std(0xc8553d));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(-0.2, 0.004, 0.4);
  rug.receiveShadow = true;
  root.add(rug);
  const rugInner = new THREE.Mesh(new THREE.CircleGeometry(0.6, 48), std(0xf0b67f));
  rugInner.rotation.x = -Math.PI / 2;
  rugInner.position.set(-0.2, 0.006, 0.4);
  rugInner.receiveShadow = true;
  root.add(rugInner);

  // ---------- Treo tường: cờ đỏ sao vàng + giấy khen ----------
  const flagTex = canvasTexture(600, 400, (c, w, h) => {
    c.fillStyle = '#da251d';
    c.fillRect(0, 0, w, h);
    drawStar(c, w / 2, h / 2 + 8, 125, '#ffff00');
  });
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.667), new THREE.MeshBasicMaterial({ map: flagTex }));
  flag.rotation.y = Math.PI / 2;
  flag.position.set(minX + 0.005, 1.8, -1.0);
  root.add(flag);

  const certTex = canvasTexture(400, 290, (c, w, h) => {
    c.fillStyle = '#fff6dc';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#da251d';
    c.lineWidth = 8;
    c.strokeRect(10, 10, w - 20, h - 20);
    c.lineWidth = 2;
    c.strokeRect(24, 24, w - 48, h - 48);
    c.textAlign = 'center';
    c.fillStyle = '#da251d';
    c.font = 'bold 40px sans-serif';
    c.fillText('GIẤY KHEN', w / 2, 100);
    c.fillStyle = '#3a2f20';
    c.font = '22px sans-serif';
    c.fillText('Học sinh giỏi', w / 2, 160);
    c.font = '16px sans-serif';
    c.fillText('Năm học 2025 - 2026', w / 2, 200);
  });
  const cert = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.3), new THREE.MeshBasicMaterial({ map: certTex }));
  cert.position.set(-1.1, 1.7, minZ + 0.01);
  root.add(cert);

  // ---------- Thêm đồ Việt Nam: lịch treo tường, thời khóa biểu, nón lá, áo đồng phục... ----------
  // Lịch tờ treo tường (tháng 11/2026; 1/11/2026 là Chủ nhật)
  const calTex = canvasTexture(300, 420, (c, w, h) => {
    c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#c62828'; c.fillRect(0, 0, w, 120);
    c.fillStyle = '#ffd54f'; c.textAlign = 'center';
    c.font = '800 34px sans-serif'; c.fillText('LỊCH 2026', w / 2, 52);
    c.fillStyle = '#fff'; c.font = '700 22px sans-serif'; c.fillText('Chúc mừng năm mới', w / 2, 90);
    c.fillStyle = '#c62828'; c.font = '800 26px sans-serif'; c.fillText('THÁNG 11', w / 2, 156);
    const days = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    c.font = '700 15px sans-serif';
    days.forEach((d, i) => { c.fillStyle = i === 6 ? '#c62828' : '#444'; c.fillText(d, 28 + i * 40.5, 184); });
    c.font = '16px sans-serif';
    for (let d = 1; d <= 30; d++) {
      const idx = d + 5; // 1/11 rơi vào cột CN (index 6)
      const col = idx % 7, row = Math.floor(idx / 7);
      c.fillStyle = col === 6 ? '#c62828' : '#333';
      c.fillText(String(d), 28 + col * 40.5, 212 + row * 34);
    }
  });
  const calendar = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.42), new THREE.MeshBasicMaterial({ map: calTex }));
  calendar.position.set(1.5, 1.55, minZ + 0.012); root.add(calendar);
  // Thời khóa biểu dán trên tường cửa ra vào
  const ttTex = canvasTexture(420, 300, (c, w, h) => {
    c.fillStyle = '#fffdf2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1565c0'; c.fillRect(0, 0, w, 44);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 22px sans-serif'; c.fillText('THỜI KHÓA BIỂU', w / 2, 30);
    const subj = [['Toán', 'Văn', 'Anh', 'Lý', 'Hóa'], ['Văn', 'Toán', 'Sử', 'Địa', 'Anh'], ['Anh', 'GDCD', 'Toán', 'Thể dục', 'Văn'], ['Lý', 'Hóa', 'Văn', 'Toán', 'SHL']];
    c.font = '700 14px sans-serif'; c.fillStyle = '#c62828';
    ['T2', 'T3', 'T4', 'T5', 'T6'].forEach((d, i) => c.fillText(d, 60 + i * 72, 68));
    c.font = '15px sans-serif'; c.fillStyle = '#222';
    subj.forEach((row, r) => row.forEach((t, i) => c.fillText(t, 60 + i * 72, 100 + r * 44)));
    c.strokeStyle = '#90a4ae'; c.lineWidth = 1;
    for (let y = 48; y <= h; y += 44) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  });
  const timetable = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.4), new THREE.MeshBasicMaterial({ map: ttTex }));
  timetable.rotation.y = Math.PI;
  timetable.position.set(-0.3, 1.6, maxZ - 0.012); root.add(timetable);
  // Nón lá treo tường
  const nonla = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.12, 28, 1, true), std(0xe3c98b, { side: THREE.DoubleSide }));
  nonla.rotation.z = -Math.PI / 2; nonla.position.set(minX + 0.08, 1.45, 0.7); nonla.castShadow = true; root.add(nonla);
  const nonlaRibbon = box(root, 0.01, 0.34, 0.012, std(0xd9345b), minX + 0.03, 1.28, 0.7, false);
  nonlaRibbon.rotation.x = 0.0;
  // Áo sơ mi đồng phục trắng + khăn đỏ treo cạnh cửa
  const shirtMat = std(0xffffff);
  const hook = box(root, 0.03, 0.03, 0.03, metal, 0.35, 1.78, maxZ - 0.03, false);
  box(root, 0.42, 0.5, 0.02, shirtMat, 0.35, 1.5, maxZ - 0.05, false);
  box(root, 0.16, 0.34, 0.02, shirtMat, 0.1, 1.62, maxZ - 0.05, false).rotation.z = -0.35;
  box(root, 0.16, 0.34, 0.02, shirtMat, 0.6, 1.62, maxZ - 0.05, false).rotation.z = 0.35;
  box(root, 0.1, 0.04, 0.025, std(0xc62828), 0.35, 1.72, maxZ - 0.065, false);
  // Phích nước (bình thủy) hoa văn đỏ để cạnh bàn
  const phich = std(0xd9345b);
  cyl(root, 0.1, 0.1, 0.4, phich, 1.55, 0.2, -1.8);
  cyl(root, 0.075, 0.075, 0.06, std(0xf2c14e), 1.55, 0.43, -1.8);
  collide(1.55, -1.8, 0.22, 0.22, 0.45);
  // Điều hòa treo tường phía trên giá sách
  box(root, 0.22, 0.28, 0.95, std(0xf7f7f7), maxX - 0.12, 2.3, 0.7);
  box(root, 0.01, 0.05, 0.8, std(0x9aa7b0), maxX - 0.235, 2.2, 0.7, false);

  // ---------- Trần: đèn tuýp + quạt trần quay ----------
  box(root, 1.2, 0.04, 0.1, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, H - 0.02, -0.5, false);
  cyl(root, 0.015, 0.015, 0.25, metal, 0, H - 0.125, 0.5, false);
  const fan = new THREE.Group();
  fan.position.set(0, H - 0.25, 0.5);
  root.add(fan);
  cyl(fan, 0.09, 0.09, 0.07, std(0xffffff), 0, 0, 0, false);
  for (let i = 0; i < 3; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.y = (i * Math.PI * 2) / 3;
    fan.add(pivot);
    box(pivot, 0.55, 0.012, 0.13, wood, 0.38, 0, 0, false);
  }
  updaters.push((dt) => { fan.rotation.y += dt * 5; });

  return {
    colliders,
    laptop: { display }, // mặt phẳng màn hình laptop (dùng để zoom camera vào)
    notebook: { spread }, // trang vở đang mở trên bàn (dùng để zoom camera vào)
    update(dt) { updaters.forEach((fn) => fn(dt)); },
  };
}
