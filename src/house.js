// Căn nhà 2 tầng, mặt bằng hình chữ nhật x -2.6..7.6, z -2.1..6.1 (10,2 x 8,2 m). Cửa chính ở mặt trước (z = 6.05).
// Phòng ngủ (room.js) giữ nguyên. Bố mẹ sống trong nhà (NPC, bấm F để nói chuyện).
//
// Sơ đồ tầng 1 (x sang phải, z đi xuống; đơn vị mét):
//   dãy sau (bắc) z -2.1..2.1:   phòng ngủ x -2.6..2.55 | nhà vệ sinh x 2.55..5.05 | bếp x 5.05..7.6
//   dãy trước (nam) z 2.1..6.1:  cầu thang x -2.6..-1.3 | phòng khách (TV, sofa, bàn thờ) tới x 4.05 | phòng ăn x 4.05..7.6
//   Phòng ngủ, nhà vệ sinh mở cửa ra phòng khách; bếp mở ô cửa vòm ra phòng ăn nên mẹ nấu xong bưng thẳng ra bàn ăn.
//   Có cửa sổ ở phòng khách, phòng ăn, bếp, nhà vệ sinh (trước đây tầng 1 không có cửa sổ nào).
// Tầng 2 (sàn cao 3,05 m): phòng bố mẹ | phòng làm việc | phòng khách (ngủ) ở dãy sau, sảnh + ban công ở dãy trước.
import * as THREE from 'three';
import { createHuman } from './human.js';

const H = 2.8; // chiều cao tường
const T = 0.1; // độ dày tường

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
  const colliders = [...roomColliders]; // đồ trong phòng ngủ + tường + đồ các phòng mới (cửa đóng thì cũng là vật cản)
  const updaters = [];
  let clockT = 0;

  const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
  const box = (w, h, d, mat, x, y, z, shadow = false) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = shadow; m.receiveShadow = true;
    g.add(m);
    return m;
  };
  const cyl = (rTop, rBot, h, mat, x, y, z, seg = 20) => {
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
  // vật dụng: đặt tâm tại (x, z), cao h, đáy ở độ cao y0; collide = true thì người chơi không đi xuyên qua
  const fb = (x, z, w, d, h, mat, y0 = 0, collide = false) => {
    const m = box(w, h, d, mat, x, y0 + h / 2, z, true);
    if (collide) solid(x, z, w, d, y0 + h);
    return m;
  };

  // ---------- Tường (có chừa ô cửa) ----------
  const wallMat = std(0xf1e8c8);
  const glass = new THREE.MeshStandardMaterial({ color: 0xbfe3f0, transparent: true, opacity: 0.3, roughness: 0.1 });
  // gaps: [[từ, đến, đỉnh ô (mặc định 2.1), chân ô (0 = cửa đi, > 0 = cửa sổ có kính)]]
  function wallX(zc, x0, x1, gaps = [], visual = true) {
    const sorted = [...gaps].sort((a, b) => a[0] - b[0]);
    let cur = x0;
    const segs = [];
    sorted.forEach(([a, b]) => { if (a > cur) segs.push([cur, a]); cur = b; });
    if (cur < x1) segs.push([cur, x1]);
    segs.forEach(([a, b]) => { if (visual) box(b - a, H, T, wallMat, (a + b) / 2, H / 2, zc); solid((a + b) / 2, zc, b - a, T, 3); });
    if (visual) sorted.forEach(([a, b, ly = 2.1, sill = 0]) => {
      box(b - a, H - ly, T, wallMat, (a + b) / 2, (ly + H) / 2, zc);
      if (sill > 0) {
        box(b - a, sill, T, wallMat, (a + b) / 2, sill / 2, zc);
        const pane = new THREE.Mesh(new THREE.BoxGeometry(b - a, ly - sill, 0.02), glass); pane.position.set((a + b) / 2, (sill + ly) / 2, zc); g.add(pane);
        box(b - a + 0.1, 0.04, T + 0.08, doorFrameMat, (a + b) / 2, sill - 0.02, zc); // bệ cửa sổ
        solid((a + b) / 2, zc, b - a, T, 3);
      }
    });
  }
  function wallZ(xc, z0, z1, gaps = [], visual = true) {
    const sorted = [...gaps].sort((a, b) => a[0] - b[0]);
    let cur = z0;
    const segs = [];
    sorted.forEach(([a, b]) => { if (a > cur) segs.push([cur, a]); cur = b; });
    if (cur < z1) segs.push([cur, z1]);
    segs.forEach(([a, b]) => { if (visual) box(T, H, b - a, wallMat, xc, H / 2, (a + b) / 2); solid(xc, (a + b) / 2, T, b - a, 3); });
    if (visual) sorted.forEach(([a, b, ly = 2.1, sill = 0]) => {
      box(T, H - ly, b - a, wallMat, xc, (ly + H) / 2, (a + b) / 2);
      if (sill > 0) {
        box(T, sill, b - a, wallMat, xc, sill / 2, (a + b) / 2);
        const pane = new THREE.Mesh(new THREE.BoxGeometry(0.02, ly - sill, b - a), glass); pane.position.set(xc, (sill + ly) / 2, (a + b) / 2); g.add(pane);
        box(T + 0.08, 0.04, b - a + 0.1, doorFrameMat, xc, sill - 0.02, (a + b) / 2);
        solid(xc, (a + b) / 2, T, b - a, 3);
      }
    });
  }
  const doorFrameMat = std(0x8b6b4a);

  // Tường phòng ngủ đã vẽ trong room.js, ở đây chỉ thêm vật cản
  wallX(-2.05, -2.6, 2.6, [], false);
  wallZ(-2.55, -2.1, 2.1, [], false);
  wallZ(2.55, -2.1, 2.1, [], false);
  wallX(2.05, -2.6, 2.6, [[0.7, 1.7]], false);
  // Vỏ ngoài nhà (có cửa sổ)
  wallX(-2.05, 2.5, 7.6, [[3.35, 4.05, 2.05, 1.5], [5.95, 6.85, 2.05, 1.15]]);          // bắc: cửa sổ nhà vệ sinh (cao) + cửa sổ bếp (trên chậu rửa)
  wallZ(7.55, -2.1, 6.1, [[-0.4, 0.8, 2.0, 1.0], [3.4, 5.0, 2.0, 0.9]]);                // đông: cửa sổ bếp + cửa sổ phòng ăn
  wallZ(-2.55, 2.1, 6.1);                                                                // tây phòng khách (cầu thang dựa tường này)
  wallX(6.05, -2.6, 7.6, [[0, 1.0], [1.75, 3.45, 2.0, 0.9], [5.0, 6.9, 2.0, 0.9]]);     // nam: cửa chính + cửa sổ phòng khách + cửa sổ phòng ăn
  // Vách trong
  wallZ(5.05, -2.1, 2.1);                                                                // ngăn nhà vệ sinh / bếp
  wallX(2.05, 2.5, 7.6, [[2.9, 3.9], [5.45, 6.65, 2.1]]);                                // dãy sau / dãy trước: cửa nhà vệ sinh, ô cửa vòm vào bếp
  wallZ(4.05, 2.1, 6.0, [[3.0, 5.4, 2.2]]);                                              // ngăn phòng khách / phòng ăn: ô cửa vòm rộng

  // ---------- Sàn + trần ----------
  const woodFloor = canvasTex(256, 256, (c, w, h) => {
    const colors = ['#c99a64', '#bf8f5a', '#d3a66f', '#c4955f'];
    for (let i = 0; i < 8; i++) {
      c.fillStyle = colors[i % 4]; c.fillRect(0, i * h / 8, w, h / 8);
      c.fillStyle = 'rgba(80,50,20,.35)'; c.fillRect(0, i * h / 8, w, 2);
      for (let k = 0; k < 40; k++) { c.fillStyle = 'rgba(90,55,25,.08)'; c.fillRect(Math.random() * w, i * h / 8 + Math.random() * h / 8, 20 + Math.random() * 30, 1); }
      c.fillStyle = 'rgba(80,50,20,.35)'; c.fillRect(((i * 97) % 200) + 20, i * h / 8, 2, h / 8);
    }
  }, 6.5 / 1.2, 3.9 / 1.2);
  const kitchenTile = canvasTex(128, 128, (c, w, h) => {
    c.fillStyle = '#e9e4d6'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#8c8f94'; c.fillRect(0, 0, w / 2, h / 2); c.fillRect(w / 2, h / 2, w / 2, h / 2);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.strokeRect(0, 0, w, h);
  }, 2.55 / 0.8, 4.0 / 0.8);
  const bathTile = canvasTex(128, 128, (c, w, h) => {
    c.fillStyle = '#e8f1f4'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#a9c4cf'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
    c.fillStyle = '#c9dfe6'; c.fillRect(w / 2 - 8, h / 2 - 8, 16, 16);
  }, 2.5 / 0.6, 4 / 0.6);
  const floorAt = (w, d, cx, cz, tex) => {
    const m = plane(w, d, std(0xffffff, { map: tex }), cx, 0.001, cz, 0, -Math.PI / 2);
    m.receiveShadow = true;
  };
  const diningFloor = woodFloor.clone(); diningFloor.needsUpdate = true; diningFloor.repeat.set(3.5 / 1.2, 3.9 / 1.2);
  floorAt(6.5, 3.9, 0.75, 4.05, woodFloor);        // phòng khách
  floorAt(3.5, 3.9, 5.85, 4.05, diningFloor);      // phòng ăn
  floorAt(2.55, 4.0, 6.3, 0, kitchenTile);         // bếp
  floorAt(2.5, 4.0, 3.8, 0, bathTile);             // nhà vệ sinh
  const ceilMat = std(0xf5f5f0);
  // trần phòng khách chừa lỗ cầu thang (x -2.6..-1.2, z 2.7..6.1)
  box(5.3, 0.1, 4.1, ceilMat, 1.45, H + 0.05, 4.05);
  box(1.4, 0.1, 0.7, ceilMat, -1.9, H + 0.05, 2.35);
  box(3.6, 0.1, 4.1, ceilMat, 5.8, H + 0.05, 4.05);
  box(2.5, 0.1, 4.2, ceilMat, 3.8, H + 0.05, 0);   // trần nhà vệ sinh
  box(2.6, 0.1, 4.2, ceilMat, 6.3, H + 0.05, 0);   // trần bếp

  // ---------- Ánh sáng ----------
  const l1 = new THREE.PointLight(0xfff1d6, 12, 12, 2);
  l1.position.set(2.0, H - 0.3, 4.0);
  g.add(l1);
  const l2 = new THREE.PointLight(0xf4fbff, 6, 6, 2);
  l2.position.set(3.8, H - 0.3, 0);
  g.add(l2);
  const l3 = new THREE.PointLight(0xf4fbff, 6, 6, 2);   // bếp
  l3.position.set(6.3, H - 0.3, 0);
  g.add(l3);
  const tube = new THREE.MeshBasicMaterial({ color: 0xffffff });
  box(1.2, 0.04, 0.1, tube, 0.2, H - 0.02, 4.0);       // phòng khách
  box(1.0, 0.04, 0.1, tube, 5.8, H - 0.02, 4.0);       // phòng ăn
  box(0.5, 0.04, 0.1, tube, 3.8, H - 0.02, 0);         // nhà vệ sinh
  box(0.9, 0.04, 0.1, tube, 6.3, H - 0.02, 0);         // bếp

  // ---------- Cửa (mở / đóng bằng F) ----------
  const doorFrame = doorFrameMat;
  const metal = std(0xb9bec4, { metalness: 0.6, roughness: 0.4 });
  const doors = [];
  // dir: 'south' = cánh mở về phía +z, 'north' = mở về phía -z. Bản lề ở đầu x nhỏ của ô cửa.
  function makeDoor({ id, name, hx, wz, dir, width = 1.0, color = 0xb07d4f, y0 = 0 }) {
    const pivot = new THREE.Group();
    pivot.position.set(hx, y0, wz);
    g.add(pivot);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(width - 0.03, 2.06, 0.045), std(color));
    leaf.position.set(width / 2, 1.03, 0);
    leaf.castShadow = true; leaf.receiveShadow = true;
    pivot.add(leaf);
    [-1, 1].forEach((s) => {
      const knob = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.025, 0.05), metal);
      knob.position.set(width - 0.1, 1.0, s * 0.045);
      pivot.add(knob);
    });
    box(0.06, 2.1, T + 0.04, doorFrame, hx - 0.03, 1.05 + y0, wz);
    box(0.06, 2.1, T + 0.04, doorFrame, hx + width + 0.03, 1.05 + y0, wz);
    box(width + 0.12, 0.06, T + 0.04, doorFrame, hx + width / 2, 2.13 + y0, wz);
    box(width, 0.025, T, std(0x9a7b57), hx + width / 2, 0.0125 + y0, wz); // ngưỡng cửa (che khoảng hở giữa hai sàn)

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
  const bathDoor = makeDoor({ id: 'bath', name: 'cửa nhà vệ sinh', hx: 2.9, wz: 2.05, dir: 'south', color: 0xd9e6ea });
  const frontDoor = makeDoor({ id: 'front', name: 'cửa chính', hx: 0, wz: 6.05, dir: 'north', color: 0x8a4b2d });

  // ---------- Phòng khách (x -1.3..4.0, z 2.1..6.0) ----------
  const sofaMat = std(0x5b7fa6), wood = std(0xa9794f), woodDark = std(0x5a4030), black = std(0x15171a, { roughness: 0.3 });
  // Sofa quay mặt về phía TV (tường bắc). Cầu thang chiếm sát tường tây; chừa lối đi từ cửa chính tới chân cầu thang.
  fb(0.2, 4.6, 1.9, 0.8, 0.42, sofaMat, 0, true);
  fb(0.2, 4.99, 1.9, 0.18, 0.55, sofaMat, 0.42);
  fb(-0.75, 4.6, 0.16, 0.8, 0.26, sofaMat, 0.42);
  fb(1.15, 4.6, 0.16, 0.8, 0.26, sofaMat, 0.42);
  [-0.25, 0.2, 0.65].forEach((x) => fb(x, 4.55, 0.4, 0.5, 0.08, std(0x7699bf), 0.42));
  plane(2.6, 1.6, std(0xc8553d), 0.9, 0.004, 3.7, 0, -Math.PI / 2);  // thảm giữa phòng
  fb(0.3, 3.3, 0.9, 0.5, 0.4, wood, 0, true);                        // bàn trà (giữa sofa và TV)
  // ghế bành quay về phía bàn trà (lưng ghế sát phía đông), tạo góc ngồi chữ L với sofa
  fb(2.1, 3.9, 0.8, 0.8, 0.42, std(0xb9784a), 0, true);
  fb(2.5, 3.9, 0.14, 0.8, 0.5, std(0xb9784a), 0.42);
  fb(-0.5, 2.35, 1.4, 0.4, 0.45, woodDark, 0, true);                 // kệ TV (giữa cầu thang và cửa phòng ngủ)
  fb(-0.5, 2.28, 1.0, 0.06, 0.6, black, 0.55);                       // TV
  plane(0.92, 0.52, new THREE.MeshBasicMaterial({ map: canvasTex(256, 144, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1d3557'); gr.addColorStop(1, '#457b9d');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,.8)'; c.font = 'bold 22px sans-serif'; c.fillText('VTV', 18, 36);
  }) }), -0.5, 0.85, 2.312);
  // khu cửa ra vào: tủ giày + thảm chùi chân sát cửa chính
  fb(1.8, 5.84, 0.8, 0.3, 0.5, wood, 0, true);                       // tủ giày
  [1.6, 1.8, 2.0].forEach((x, i) => fb(x, 5.8, 0.14, 0.24, 0.05, std([0xe85d75, 0x3a6ea5, 0x333333][i]), 0.5));
  plane(0.9, 0.6, std(0x5a3d2b), 0.5, 0.004, 5.4, 0, -Math.PI / 2); // thảm chùi chân phía trong cửa
  // Bàn thờ treo trên đoạn tường ngăn phòng khách / phòng ăn (rất hay thấy trong nhà người Việt)
  fb(3.9, 2.55, 0.2, 0.8, 0.05, wood, 1.55);
  cyl(0.05, 0.06, 0.05, std(0xd9a441), 3.88, 1.6, 2.55);
  [-0.25, 0.25].forEach((dz) => cyl(0.02, 0.02, 0.18, std(0xc0392b), 3.88, 1.69, 2.55 + dz));
  plane(0.5, 0.3, new THREE.MeshBasicMaterial({ color: 0xc62828 }), 3.98, 2.0, 2.55, -Math.PI / 2);
  // Chậu cây, đồng hồ, khung ảnh
  const plant = (x, z, pot = 0xc0714a) => {
    cyl(0.14, 0.1, 0.28, std(pot), x, 0.14, z);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), std(0x3f8f4f));
    leaf.position.set(x, 0.55, z); leaf.scale.y = 1.3; leaf.castShadow = true; g.add(leaf);
    solid(x, z, 0.3, 0.3, 1.0);
  };
  plant(-1.0, 3.2); plant(3.7, 5.65);
  const clockTex = canvasTex(128, 128, (c, w) => {
    c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, w / 2, 60, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#333'; c.lineWidth = 6; c.stroke();
    c.lineWidth = 4; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 28); c.moveTo(64, 64); c.lineTo(88, 74); c.stroke();
  });
  plane(0.4, 0.4, new THREE.MeshBasicMaterial({ map: clockTex }), -0.5, 2.0, 5.98, Math.PI);
  const frameImg = (x, z, rotY, c1, c2) => {
    if (rotY === 0) box(0.62, 0.46, 0.03, woodDark, x, 1.6, z); else box(0.03, 0.46, 0.62, woodDark, x, 1.6, z);
    plane(0.54, 0.38, new THREE.MeshBasicMaterial({ map: canvasTex(108, 76, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(w * 0.35, h * 0.5, 10, 0, 7); c.arc(w * 0.62, h * 0.5, 10, 0, 7); c.fill();
      c.fillRect(w * 0.3, h * 0.6, 20, 20); c.fillRect(w * 0.57, h * 0.6, 20, 20);
    }) }), x + (rotY === Math.PI / 2 ? 0.02 : 0), 1.6, z + (rotY === 0 ? 0.02 : 0), rotY);
  };
  frameImg(2.3, 2.08, 0, '#f4a261', '#e76f51');
  // Quạt trần phòng khách + phòng ăn
  const makeFan = (fx, fz) => {
    const fan = new THREE.Group();
    fan.position.set(fx, H - 0.25, fz);
    g.add(fan);
    cyl(0.09, 0.09, 0.07, std(0xffffff), 0, 0, 0);
    for (let i = 0; i < 3; i++) {
      const pv = new THREE.Group();
      pv.rotation.y = (i * Math.PI * 2) / 3;
      fan.add(pv);
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.012, 0.13), wood);
      b.position.x = 0.38;
      pv.add(b);
    }
    updaters.push((dt) => { fan.rotation.y += dt * 5; });
  };
  makeFan(0.8, 4.0);
  makeFan(5.85, 4.0);

  // ---------- Phòng ăn (x 4.1..7.5, z 2.1..6.0): bàn ăn nối thẳng với bếp qua ô cửa vòm ----------
  const tableMat = std(0xd9b98a), chairMat = std(0xc0714a);
  fb(5.9, 4.2, 1.3, 0.85, 0.05, tableMat, 0.72);
  [[5.3, 3.85], [6.5, 3.85], [5.3, 4.55], [6.5, 4.55]].forEach(([x, z]) => box(0.05, 0.72, 0.05, tableMat, x, 0.36, z));
  solid(5.9, 4.2, 1.3, 0.85, 0.77);
  [[5.55, 3.55, 0], [6.25, 3.55, 0], [5.55, 4.85, 1], [6.25, 4.85, 1]].forEach(([x, z, back]) => {
    fb(x, z, 0.38, 0.38, 0.05, chairMat, 0.43, true);
    box(0.38, 0.4, 0.04, chairMat, x, 0.68, z + (back ? 0.17 : -0.17));
    [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]].forEach(([dx, dz]) => box(0.03, 0.42, 0.03, std(0x4a3a2a), x + dx, 0.21, z + dz));
  });
  cyl(0.1, 0.12, 0.2, std(0xe0e8ee), 5.9, 0.85, 4.2);                // lọ hoa trên bàn
  fb(7.3, 2.75, 0.4, 1.0, 0.95, wood, 0, true);                      // tủ ly dựa tường đông
  cyl(0.1, 0.1, 0.2, std(0xffffff), 7.3, 1.05, 2.5);                 // nồi cơm điện / bình thủy
  cyl(0.06, 0.07, 0.3, std(0xd9a441), 7.3, 1.1, 2.95);
  plant(7.2, 5.65, 0xb9784a);

  // ---------- Bếp (x 5.1..7.55, z -2.05..2.05): bếp, chậu rửa, tủ lạnh ----------
  const counterMat = std(0xe8e2d4), topMat = std(0x555a60, { roughness: 0.4 }), cab = std(0xb5835a), steel = std(0xc9ced4, { metalness: 0.7, roughness: 0.3 });
  fb(6.0, -1.72, 1.8, 0.7, 0.88, counterMat, 0, true);               // bệ bếp dọc tường bắc
  fb(6.0, -1.72, 1.84, 0.74, 0.04, topMat, 0.88);
  fb(5.4, -0.4, 0.6, 1.8, 0.88, counterMat, 0, true);                // bàn sơ chế dọc tường tây (thành hình chữ L)
  fb(5.42, -0.4, 0.64, 1.84, 0.04, topMat, 0.88);
  fb(5.27, -0.4, 0.34, 1.8, 0.7, cab, 1.55);                         // tủ treo trên bàn sơ chế
  [[5.45, -1.72], [5.78, -1.72]].forEach(([x, z]) => {               // bếp ga 2 mắt
    cyl(0.08, 0.08, 0.02, std(0x222222), x, 0.93, z);
    cyl(0.03, 0.03, 0.025, std(0x888888), x, 0.945, z);
  });
  fb(5.62, -1.88, 0.7, 0.4, 0.3, steel, 1.2);                        // máy hút mùi
  fb(6.45, -1.72, 0.55, 0.45, 0.04, std(0x2b2f33), 0.9);             // chậu rửa (dưới cửa sổ)
  cyl(0.015, 0.015, 0.22, steel, 6.45, 1.02, -1.9);
  cyl(0.06, 0.06, 0.18, std(0xffffff), 5.42, 1.0, 0.1);              // nồi cơm điện
  fb(7.2, -1.7, 0.7, 0.7, 1.75, steel, 0, true);                     // tủ lạnh ở góc đông bắc
  box(0.02, 1.0, 0.02, std(0x555555), 6.84, 1.2, -1.45);
  cyl(0.18, 0.18, 0.42, std(0x6a7ba8), 7.25, 0.21, 1.6);             // bình nước / thùng
  cyl(0.2, 0.17, 0.5, std(0x3b7a57), 7.25, 0.25, 0.95);              // thùng rác
  solid(7.25, 1.6, 0.36, 0.36, 0.42); solid(7.25, 0.95, 0.4, 0.4, 0.5);

  // ---------- Nhà vệ sinh (x 2.6..5.0, z -2.05..2.0) ----------
  const white = std(0xf7f7f5, { roughness: 0.3 });
  const tileWall = std(0xcfe6ee);
  const glassBath = new THREE.MeshStandardMaterial({ color: 0xbfe3f0, transparent: true, opacity: 0.35 });
  box(2.4, 1.4, 0.02, tileWall, 3.8, 0.7, -1.99);                    // ốp gạch tường
  box(0.02, 1.4, 4.0, tileWall, 4.99, 0.7, 0);
  box(0.02, 1.4, 4.0, tileWall, 2.61, 0.7, 0);
  fb(3.05, -1.55, 0.42, 0.62, 0.4, white, 0, true);                  // bồn cầu (góc tây bắc)
  fb(3.05, -1.82, 0.4, 0.16, 0.38, white, 0.4);
  cyl(0.03, 0.03, 0.03, steel, 3.05, 0.8, -1.82);
  fb(2.88, 0.2, 0.5, 0.7, 0.8, std(0xd6c7ae), 0, true);              // bàn lavabo dựa tường tây
  box(0.38, 0.06, 0.5, white, 2.88, 0.83, 0.2);
  cyl(0.012, 0.012, 0.16, steel, 2.72, 0.93, 0.2);
  plane(0.8, 0.6, new THREE.MeshBasicMaterial({ color: 0xcfe8f5 }), 2.62, 1.55, 0.2, Math.PI / 2);   // gương
  fb(4.65, 1.3, 0.62, 0.62, 0.86, white, 0, true);                   // máy giặt gần cửa
  cyl(0.2, 0.2, 0.02, std(0x334455, { roughness: 0.2 }), 4.65, 0.5, 1.617).rotation.x = Math.PI / 2;
  // buồng tắm ở góc đông bắc: vách kính phía tây, vòi sen trên tường đông
  box(0.03, 1.9, 1.35, glassBath, 3.95, 0.95, -1.375);
  solid(3.95, -1.375, 0.06, 1.35, 1.9);
  cyl(0.01, 0.01, 0.9, steel, 4.97, 1.5, -1.5);                      // vòi sen
  box(0.15, 0.03, 0.1, steel, 4.9, 1.96, -1.5);
  cyl(0.18, 0.18, 0.01, std(0x555555), 4.45, 0.012, -1.4);           // cống thoát nước
  cyl(0.15, 0.12, 0.25, std(0x2f6fb5), 4.8, 0.125, -0.9);            // xô nhựa

  // ---------- Ngoài hiên, đường, nhà hàng xóm ----------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), std(0x93a58a));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.03, 0); ground.receiveShadow = true; g.add(ground);
  plane(16, 2.4, std(0xcfc8b8), 0.8, 0.0, 7.3, 0, -Math.PI / 2);     // sân / hiên trước nhà
  plane(160, 6, std(0x4a4d52), 0, 0.002, 12.4, 0, -Math.PI / 2);     // đường
  for (let x = -30; x <= 30; x += 3) box(1.4, 0.005, 0.12, std(0xf5f5f5), x, 0.006, 12.4);
  const signNo = canvasTex(128, 64, (c, w, h) => {
    c.fillStyle = '#1565c0'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 40px sans-serif'; c.fillText('Số 12', w / 2, 46);
  });
  plane(0.3, 0.15, new THREE.MeshBasicMaterial({ map: signNo }), 1.5, 1.7, 6.115);
  [[-1.2, 6.5], [2.3, 6.5]].forEach(([x, z]) => {
    cyl(0.18, 0.13, 0.36, std(0xc0714a), x, 0.18, z);
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), std(0x2f8f4a));
    bush.position.set(x, 0.55, z); bush.castShadow = true; g.add(bush);
  });
  [[-14, 0xf2c14e], [-6, 0x8ecae6], [3, 0xe76f51], [12, 0xa8dadc], [21, 0xf4a261]].forEach(([x, col], i) => {
    const h = 6 + (i % 3) * 1.5;
    box(6.5, h, 5, std(col), x, h / 2, 20);
    box(7.2, 0.4, 5.8, std(0xb23a2b), x, h + 0.2, 20);
    for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) box(1.0, 1.1, 0.05, std(0xfff4d6), x - 1.6 + j * 3.2, 1.8 + k * 2.6, 17.47);
  });
  for (let x = -20; x <= 20; x += 10) {
    cyl(0.1, 0.14, 2.2, std(0x6b4a2b), x, 1.1, 9.4);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(1.1, 12, 10), std(0x3f8f4f));
    crown.position.set(x, 2.9, 9.4); crown.castShadow = true; g.add(crown);
  }

  // =====================================================================
  //                           TẦNG 2
  // =====================================================================
  const F = 3.05, H2 = 2.8; // độ cao sàn tầng 2, chiều cao tường tầng 2
  const up = (c) => { c.minY = F - 0.15; return c; };           // vật tầng 2: không cản người đang ở tầng 1
  const solidUp = (cx, cz, w, d, h) => colliders.push(up({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, top: F + h }));
  const fbUp = (x, z, w, d, h, mat, y0 = 0, collide = false) => {
    const m = box(w, h, d, mat, x, F + y0 + h / 2, z, true);
    if (collide) solidUp(x, z, w, d, y0 + h);
    return m;
  };
  const upWall = std(0xf6efd8), upWallOut = std(0xf3dca8);
  // Tường tầng 2: gaps = [[từ, đến, đỉnh ô (mặc định 2.1), chân ô (0 = cửa đi, >0 = cửa sổ)]]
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
        const pane = new THREE.Mesh(new THREE.BoxGeometry(b - a, top - sill, 0.02), glass); pane.position.set((a + b) / 2, F + (sill + top) / 2, zc); g.add(pane);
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
        const pane = new THREE.Mesh(new THREE.BoxGeometry(0.02, top - sill, b - a), glass); pane.position.set(xc, F + (sill + top) / 2, (a + b) / 2); g.add(pane);
        solidUp(xc, (a + b) / 2, T, b - a, H2);
      }
    });
  }
  // --- vỏ ngoài + vách ngăn ---
  upWallX(-2.05, -2.6, 7.6, [[-1.1, 1.1, 2.0, 0.9], [3.2, 4.4, 2.0, 0.9], [5.8, 6.9, 2.0, 0.9]]); // bắc: cửa sổ phòng bố mẹ, phòng làm việc, phòng khách
  upWallZ(-2.55, -2.1, 6.1, [[-0.9, 0.9, 2.0, 0.9], [3.5, 5.1, 2.0, 1.0]]);        // tây: cửa sổ phòng bố mẹ + cửa sổ cầu thang
  upWallZ(7.55, -2.1, 6.1, [[-0.7, 0.7, 2.0, 0.9], [3.0, 5.0, 2.0, 0.9]]);          // đông: cửa sổ phòng khách + sảnh
  upWallX(2.05, -2.6, 7.6, [[0.7, 1.7], [3.0, 4.0], [5.5, 6.5]]);                   // bắc sảnh: cửa phòng bố mẹ, phòng làm việc, phòng khách
  upWallX(6.05, -2.6, 7.6, [[0, 1.0], [-1.7, -0.5, 2.0, 0.9], [2.0, 3.6, 2.0, 0.9], [5.0, 6.8, 2.0, 0.9]]); // nam: cửa ra ban công + cửa sổ
  upWallZ(2.55, -2.1, 2.1);                                                          // ngăn phòng bố mẹ / phòng làm việc
  upWallZ(5.05, -2.1, 2.1);                                                          // ngăn phòng làm việc / phòng khách

  // --- sàn tầng 2 (chừa lỗ cầu thang x -2.6..-1.2, z 2.7..6.1) ---
  const slabMat = std(0xe9e2d0);
  const upFloorTex = woodFloor.clone(); upFloorTex.needsUpdate = true; upFloorTex.repeat.set(3, 3);
  const upFloorMat = std(0xffffff, { map: upFloorTex });
  function slab(x0, x1, z0, z1) {
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    box(w, 0.15, d, slabMat, cx, F - 0.075, cz);
    plane(w, d, upFloorMat, cx, F + 0.002, cz, 0, -Math.PI / 2);
    colliders.push({ minX: x0, maxX: x1, minZ: z0, maxZ: z1, top: F, minY: F - 0.3 });
  }
  slab(-2.6, 2.55, -2.1, 2.1);   // phòng bố mẹ
  slab(2.55, 7.6, -2.1, 2.1);    // phòng làm việc + phòng khách
  slab(-2.6, 7.6, 2.0, 2.7);     // dải phía bắc sảnh
  slab(-1.2, 7.6, 2.7, 6.1);     // phần còn lại của sảnh
  // ban công phía trước (trên hiên)
  box(2.8, 0.15, 1.45, slabMat, 1.0, F - 0.075, 6.8);
  plane(2.8, 1.45, std(0xcfc8b8), 1.0, F + 0.002, 6.8, 0, -Math.PI / 2);
  colliders.push({ minX: -0.4, maxX: 2.4, minZ: 6.05, maxZ: 7.5, top: F, minY: F - 0.3 });
  const railM = std(0x2e2f33, { metalness: 0.5, roughness: 0.4 });
  const rail = (cx, cz, w, d) => { box(w, 0.05, d, railM, cx, F + 1.05, cz); solidUp(cx, cz, w, d, 1.15); };
  rail(1.0, 7.5, 2.8, 0.05); rail(-0.4, 6.78, 0.05, 1.45); rail(2.4, 6.78, 0.05, 1.45);
  for (let x = -0.4; x <= 2.41; x += 0.28) box(0.025, 1.0, 0.025, railM, x, F + 0.55, 7.5);
  for (let z = 6.2; z <= 7.4; z += 0.3) { box(0.025, 1.0, 0.025, railM, -0.4, F + 0.55, z); box(0.025, 1.0, 0.025, railM, 2.4, F + 0.55, z); }

  // --- mái (phủ kín mặt bằng chữ nhật) ---
  const roofM = std(0xa8372a, { roughness: 0.7 });
  box(10.8, 0.18, 8.8, roofM, 2.5, F + H2 + 0.09, 2.0);
  box(10.2, 0.12, 8.2, std(0xf5f5f0), 2.5, F + H2 - 0.04, 2.0);
  box(2.9, 0.1, 1.6, roofM, 1.0, F + H2 + 0.05, 6.8); // mái hiên che ban công (thấp, chìa ra)

  // --- ánh sáng tầng 2 ---
  [[0, 0, 0xfff1d6, 9], [3.8, 0, 0xf4fbff, 6], [6.3, 0, 0xfff1d6, 5], [2.5, 4.0, 0xfff1d6, 11]].forEach(([x, z, col, inten]) => {
    const l = new THREE.PointLight(col, inten, 10, 2); l.position.set(x, F + H2 - 0.35, z); g.add(l);
    box(1.0, 0.04, 0.1, tube, x, F + H2 - 0.1, z);
  });

  // --- cầu thang: 14 bậc, đi lên về phía bắc dọc tường tây phòng khách ---
  const stairMat = std(0xb98a58), stairSide = std(0x8a6038);
  const N = 14, rise = F / N, run = 0.25, sx0 = -2.5, sw = 1.2;
  for (let i = 1; i <= N; i++) {
    const zc = 5.95 - (i - 0.5) * run, top = i * rise;
    box(sw, top, run, stairMat, sx0 + sw / 2, top / 2, zc, true);
    box(sw, 0.03, run + 0.03, stairSide, sx0 + sw / 2, top, zc + 0.01);
    colliders.push({ minX: sx0, maxX: sx0 + sw, minZ: zc - run / 2, maxZ: zc + run / 2, top, step: 0.5, pad: 0.05 });
  }
  { // tay vịn bên phải cầu thang (dốc) + lan can tầng 2 bên mép lỗ cầu thang
    const a = new THREE.Vector3(-1.32, 0.95, 5.95), b = new THREE.Vector3(-1.32, F + 0.95, 2.45);
    const len = a.distanceTo(b);
    const hr = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, len), std(0x5a3d2b)); hr.position.copy(a).add(b).multiplyScalar(0.5); hr.lookAt(b); g.add(hr);
    for (let i = 1; i < N; i += 2) box(0.03, 0.9, 0.03, std(0x5a3d2b), -1.32, i * rise + 0.45, 5.95 - (i - 0.5) * run);
    box(0.05, 1.0, 3.3, std(0x5a3d2b), -1.2, F + 0.5, 4.5);                 // lan can mép lỗ
    colliders.push(up({ minX: -1.25, maxX: -1.15, minZ: 2.95, maxZ: 6.05, top: F + 1.1 }));
  }
  plane(1.0, 0.7, new THREE.MeshBasicMaterial({ color: 0xffe9a8 }), -2.54, 2.2, 5.0, Math.PI / 2); // ô sáng nhỏ trên tường cầu thang (vẽ giả đèn)

  // --- cửa tầng 2 ---
  const parentDoor = makeDoor({ id: 'parents', name: 'cửa phòng bố mẹ', hx: 0.7, wz: 2.05, dir: 'south', y0: F, color: 0xc08f5e });
  const studyDoor = makeDoor({ id: 'study', name: 'cửa phòng làm việc', hx: 3.0, wz: 2.05, dir: 'south', y0: F, color: 0xc08f5e });
  const guestDoor = makeDoor({ id: 'guest', name: 'cửa phòng khách', hx: 5.5, wz: 2.05, dir: 'south', y0: F, color: 0xc08f5e });
  const balconyDoor = makeDoor({ id: 'balcony', name: 'cửa ra ban công', hx: 0, wz: 6.05, dir: 'north', y0: F, color: 0xd9d4c4 });
  void parentDoor; void studyDoor; void guestDoor; void balconyDoor;

  // --- phòng bố mẹ (x -2.5..2.5, z -2..2) ---
  const bedWood = std(0x6b4a30), sheet = std(0xf1e4d6), blanket = std(0xa94a4a), pillow = std(0xfffaf3);
  fbUp(-0.2, -1.05, 1.9, 2.0, 0.34, bedWood, 0, true);               // giường đôi
  fbUp(-0.2, -1.05, 1.8, 1.9, 0.22, sheet, 0.34);
  fbUp(-0.2, -0.55, 1.8, 1.0, 0.1, blanket, 0.56);
  fbUp(-0.2, -1.95, 1.9, 0.12, 0.95, bedWood);
  [-0.75, 0.35].forEach((x) => fbUp(x, -1.7, 0.7, 0.35, 0.12, pillow, 0.56));
  [-1.45, 1.05].forEach((x) => fbUp(x, -1.8, 0.4, 0.4, 0.5, bedWood, 0, true));      // tủ đầu giường
  fbUp(-2.2, 0.9, 0.55, 1.6, 2.1, std(0x8a6a4a), 0, true);           // tủ quần áo
  fbUp(1.9, 1.5, 0.8, 0.45, 0.8, std(0x7b5a3c), 0, true);            // bàn trang điểm
  plane(0.6, 0.8, new THREE.MeshBasicMaterial({ color: 0xcfe8f5 }), 1.9, F + 1.5, 1.96, Math.PI);
  plane(0.7, 0.5, new THREE.MeshBasicMaterial({ map: canvasTex(140, 100, (c, w, h) => { c.fillStyle = '#e8d6b0'; c.fillRect(0, 0, w, h); c.fillStyle = '#c62828'; c.beginPath(); c.arc(w * 0.38, h * 0.5, 14, 0, 7); c.arc(w * 0.62, h * 0.5, 14, 0, 7); c.fill(); c.fillStyle = '#f8f8f8'; c.fillRect(w * 0.3, h * 0.62, 24, 24); c.fillRect(w * 0.55, h * 0.62, 24, 24); }) }), -0.2, F + 1.9, -2.0); // ảnh cưới
  plane(2.0, 1.6, std(0x9c6f5a), -0.2, F + 0.004, -0.2, 0, -Math.PI / 2);                                                                                   // thảm cạnh giường
  // --- phòng làm việc (x 2.6..5.0, z -2..2) ---
  fbUp(3.9, -1.55, 1.5, 0.7, 0.04, std(0xa9794f), 0.74);              // bàn làm việc
  [[3.25, -1.8], [4.55, -1.8], [3.25, -1.3], [4.55, -1.3]].forEach(([x, z]) => box(0.05, 0.74, 0.05, std(0x6b4a30), x, F + 0.37, z));
  solidUp(3.9, -1.55, 1.5, 0.7, 0.78);
  fbUp(3.9, -1.7, 0.6, 0.04, 0.38, black, 0.78);                      // màn hình
  fbUp(3.9, -1.65, 0.08, 0.08, 0.1, black, 0.78);
  fbUp(3.9, -1.15, 0.5, 0.5, 0.05, std(0x2b2f33), 0.45, true);        // ghế xoay
  fbUp(3.9, -0.95, 0.5, 0.06, 0.45, std(0x2b2f33), 0.5);
  fbUp(4.85, 0.0, 0.3, 2.4, 2.0, std(0x7b5a3c), 0, true);             // tủ sách dựa vách đông
  for (let k = 0; k < 5; k++) for (let j = 0; j < 9; j++) box(0.2, 0.28, 0.07, std([0xc0392b, 0x2e86c1, 0x27ae60, 0xf1c40f, 0x8e44ad][(k + j) % 5]), 4.68, F + 0.35 + k * 0.38, -1.0 + j * 0.25);
  cyl(0.16, 0.12, 0.3, std(0xc0714a), 3.0, F + 0.15, 1.6);
  const pl = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), std(0x3f8f4f)); pl.position.set(3.0, F + 0.7, 1.6); pl.scale.y = 1.3; g.add(pl);
  solidUp(3.0, 1.6, 0.35, 0.35, 1.0);
  // --- phòng khách (nghỉ / ngủ nhờ) (x 5.1..7.5, z -2..2) ---
  fbUp(6.75, -1.0, 1.1, 2.0, 0.34, bedWood, 0, true);                // giường đơn kê sát tường bắc
  fbUp(6.75, -1.0, 1.0, 1.9, 0.2, std(0xe6eef2), 0.34);
  fbUp(6.75, -0.5, 1.0, 1.0, 0.08, std(0x4a7fa8), 0.54);
  fbUp(6.75, -1.97, 1.1, 0.08, 0.8, bedWood);
  fbUp(6.75, -1.7, 0.6, 0.3, 0.12, pillow, 0.54);
  fbUp(5.75, -1.7, 0.9, 0.5, 0.04, std(0xa9794f), 0.72, true);       // bàn nhỏ + ghế cạnh cửa sổ
  fbUp(5.75, -1.2, 0.4, 0.4, 0.05, std(0x2b2f33), 0.45, true);
  fbUp(5.35, 1.0, 0.5, 1.5, 2.0, std(0x8a6a4a), 0, true);            // tủ quần áo dựa vách tây
  plane(1.8, 1.4, std(0x9c6f5a), 6.3, F + 0.004, 0.5, 0, -Math.PI / 2);
  // --- sảnh tầng 2 ---
  fbUp(4.6, 5.4, 1.8, 0.8, 0.42, std(0x7a9a6a), 0, true);            // sofa nhỏ
  fbUp(4.6, 5.78, 1.8, 0.16, 0.55, std(0x7a9a6a), 0.42);
  fbUp(4.6, 4.4, 0.8, 0.45, 0.4, std(0xa9794f), 0, true);            // bàn nhỏ
  plane(2.0, 1.4, std(0x4a6a8a), 4.6, F + 0.004, 4.6, 0, -Math.PI / 2);
  fbUp(7.3, 3.8, 0.4, 1.4, 1.1, std(0x7b5a3c), 0, true);             // tủ trưng bày
  fbUp(1.6, 2.3, 0.4, 0.3, 0.05, std(0xffffff), 1.5);                 // khung ảnh gia đình
  plane(0.7, 0.5, new THREE.MeshBasicMaterial({ map: canvasTex(140, 100, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#9ad0ec'); gr.addColorStop(1, '#f4a261'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#222'; [0.3, 0.45, 0.6, 0.72].forEach((x, i) => { c.beginPath(); c.arc(w * x, h * (0.45 + (i === 3 ? 0.12 : 0)), i === 3 ? 8 : 11, 0, 7); c.fill(); c.fillRect(w * x - 7, h * (0.55 + (i === 3 ? 0.12 : 0)), 14, 28); }); }) }), 5.5, F + 1.7, 2.09);
  [[-0.6, 5.7], [6.9, 5.7]].forEach(([x, z]) => {
    cyl(0.16, 0.12, 0.3, std(0xc0714a), x, F + 0.15, z);
    const lf = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), std(0x3f8f4f)); lf.position.set(x, F + 0.7, z); lf.scale.y = 1.3; lf.castShadow = true; g.add(lf);
    solidUp(x, z, 0.35, 0.35, 1.0);
  });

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
    const n = { id: def.id, name: def.name, x: def.x, z: def.z, floorY: def.y || 0, lines: def.lines, human: h, anim: def.anim, rotY: def.rotY || 0, phase: Math.random() * 6 };
    npcs.push(n);
    if (def.block) solid(def.x, def.z, def.block[0], def.block[1], 1.7);
    return n;
  }
  // Bố: ngồi sofa xem TV, quay mặt về phía TV (hướng -z)
  addNpc({
    id: 'dad', name: 'Bố', x: -0.15, z: 4.5, rotY: Math.PI, pose: 'sit', seat: 0.5,
    look: { skin: 0xe0ac80, hair: 0x15110e, hairStyle: 'short', shirt: 0x3d6a8f, pants: 0x3b3b44, shoes: 0x2a2a2a, height: 1.72, belly: 0.1, glasses: true },
    lines: ['Con ngồi xem tivi với bố một lát không?', 'Hôm nay đi học có gì vui không con?', 'Nhớ làm bài tập xong rồi hãy chơi nhé.', 'Bố đang xem bản tin thời sự đây.', 'Mai trời nóng đấy, con nhớ mang theo nước.'],
    anim(h, t) { // ngồi xem tivi: tay phải cầm điều khiển, thỉnh thoảng nhìn sang
      h.holding = true;
      h.arms[1].shoulder.rotation.x = -0.55; h.arms[1].elbow.rotation.x = -1.0 + Math.sin(t * 0.7) * 0.03;
      h.arms[-1].shoulder.rotation.x = -0.25; h.arms[-1].elbow.rotation.x = -0.5;
    },
  });
  // Mẹ: đứng nấu ăn ở bếp, quay mặt về phía bếp (hướng -z)
  addNpc({
    id: 'mom', name: 'Mẹ', x: 5.6, z: -1.1, rotY: Math.PI, pose: 'stand', block: [0.5, 0.5],
    look: { female: true, skin: 0xedc09a, hair: 0x1b130e, hairStyle: 'bun', shirt: 0xe9a1b0, pants: 0x4a4a58, shoes: 0xe8e0d6, height: 1.58, apron: 0xf4efe6 },
    lines: ['Con đói chưa? Mẹ nấu cơm sắp xong rồi đấy, ra bàn ăn ngồi đợi nhé.', 'Đi học về nhớ rửa tay trước khi ăn nhé con.', 'Hôm nay mẹ nấu canh chua, con thích không?', 'Con học bài chăm chỉ, mẹ tự hào lắm.', 'Con nhớ ngủ sớm để mai còn đi học nhé.'],
    anim(h, t) { // khuấy nồi
      h.holding = true;
      h.arms[1].shoulder.rotation.x = -0.75; h.arms[1].shoulder.rotation.z = 0.12;
      h.arms[1].elbow.rotation.x = -0.85 + Math.sin(t * 3.2) * 0.12; h.arms[1].shoulder.rotation.y = Math.sin(t * 3.2 + 1) * 0.12;
      h.arms[-1].shoulder.rotation.x = -0.5; h.arms[-1].elbow.rotation.x = -0.9;
    },
  });

  // ---------- Điều khiển ----------
  const bounds = { minX: -2.5, maxX: 7.5, minZ: -2, maxZ: 7.5, height: F + H2 + 0.3 };
  return {
    group: g,
    colliders,
    bounds,
    doors,
    bedroomDoor,
    frontDoor,
    spawnInside: { x: 0.5, z: 5.5, yaw: 0 }, // vừa bước vào nhà từ cửa chính
    resetDoors() { doors.forEach((d) => d.setOpen(false, true)); },
    // Cửa gần nhất trong tầm với (dưới maxD mét), hoặc null
    nearestDoor(p, maxD = 1.35) {
      let best = null, bd = maxD;
      doors.forEach((d) => { if (Math.abs((p.feet || 0) - d.floorY) > 1.2) return; const dist = Math.hypot(p.x - d.center.x, p.z - d.center.z); if (dist < bd) { bd = dist; best = d; } });
      return best;
    },
    // Mở / đóng cửa. Không đóng khi người chơi đang đứng trong khung cửa.
    toggleDoor(d, p) {
      if (d.open && Math.hypot(p.x - d.center.x, p.z - d.center.z) < 0.85) return false;
      d.setOpen(!d.open);
      return true;
    },
    // Đã bước ra ngoài hiên qua cửa chính (cửa đang mở) -> hiện bảng chọn địa điểm
    atExit(p) { return frontDoor.open && p.x > 0.0 && p.x < 1.0 && p.z > 6.5 && (p.feet || 0) < 1; },
    npcs,
    // NPC (bố / mẹ) gần người chơi nhất trong tầm nói chuyện
    nearestNpc(p, maxD = 1.9) {
      let best = null, bd = maxD;
      npcs.forEach((n) => { if (Math.abs((p.feet || 0) - n.floorY) > 1.2) return; const d = Math.hypot(p.x - n.x, p.z - n.z); if (d < bd) { bd = d; best = n; } });
      return best;
    },
    talk(n) { n.talked = (n.talked || 0) + 1; return n.lines[(n.talked - 1 + Math.floor(Math.random() * 3)) % n.lines.length]; },
    update(dt, playerPos) {
      updaters.forEach((fn) => fn(dt));
      clockT += dt;
      npcs.forEach((n) => {
        let look = 0;
        if (playerPos && Math.abs((playerPos.feet || 0) - n.floorY) < 1.2) {
          const dx = playerPos.x - n.x, dz = playerPos.z - n.z;
          if (Math.hypot(dx, dz) < 3.2) {
            // góc tới người chơi so với hướng NPC đang quay; đầu quay tối đa ±0.9 rad
            let a = Math.atan2(dx, dz) - n.rotY; a = Math.atan2(Math.sin(a), Math.cos(a));
            look = Math.max(-0.9, Math.min(0.9, a));
          }
        }
        n.human.update(clockT, { lookYaw: look, phase: n.phase });
        if (n.anim) n.anim(n.human, clockT);
      });
    },
  };
}
