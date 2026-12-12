// Con mèo "Oiia" trong lớp học: dùng model 3D thật (public/models/oiia_cat.fbx + oiia_cat.jpg).
//  - Model có 2 dáng: mèo mập đứng (bình thường) và dáng "ổ bánh mì" tròn xoe (dáng xoay trong meme), nối với nhau bằng một morph target.
//  - Mèo đi ngẫu nhiên trong phòng (tránh bàn ghế), thỉnh thoảng nằm xuống nghỉ, tự meo. Lại gần thì nó dừng lại nhìn.
//  - Bấm chuột trái hoặc F để xoa đầu. Spam xoa 10 lần (mỗi lần cách nhau dưới 1,4 giây) -> mèo co tròn lại và xoay vòng
//    như meme "uia", phát public/audio/uia.mp3 trong lúc xoay.
// Model chỉ có một mảnh (không có xương) nên dáng đi được diễn bằng cách lắc lư, nhún nhẹ cả thân.
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { playSample, sampleDuration, stopAllSamples } from './audio.js';

const MODEL_URL = '/models/oiia_cat.fbx';
const TEXTURE_URL = '/models/oiia_cat.jpg';
const MODEL_SCALE = 0.01;   // model tính bằng cm
const REST_Y = 0.01;        // nâng nhẹ để chân đứng trên sàn
const BALL_Y = -0.075;      // dáng tròn: đáy model nằm cao 7,5cm nên hạ xuống để nằm sát sàn
const BALL_CENTER_Z = 0.06; // tâm khối tròn lệch về phía đầu 6cm: dịch lại để xoay quanh tâm

const PET_STREAK = 10;      // số lần xoa đầu liên tiếp để mèo xoay
const PET_GAP = 1.4;        // giây tối đa giữa hai lần xoa để tính là "spam"
const WALK_SPEED = 0.55;    // m/s
const NEAR_PLAYER = 1.7;    // mèo dừng lại nhìn khi người chơi đứng gần hơn mức này
const WALL_MARGIN = 0.45;
const RECT_MARGIN = 0.32;   // khoảng cách mèo giữ với bàn ghế khi chọn đường đi
const FALLBACK_SPIN = 6;    // giây xoay nếu chưa nạp được file nhạc

const rand = (a, b) => a + Math.random() * (b - a);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const approach = (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * dt));

function heartTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#ff5d8f';
  g.beginPath();
  g.moveTo(32, 56);
  g.bezierCurveTo(4, 36, 6, 10, 24, 10);
  g.bezierCurveTo(30, 10, 32, 16, 32, 18);
  g.bezierCurveTo(32, 16, 34, 10, 40, 10);
  g.bezierCurveTo(58, 10, 60, 36, 32, 56);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,.55)';
  g.beginPath(); g.ellipse(20, 20, 5, 3, -0.6, 0, Math.PI * 2); g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// rects: các vùng bàn ghế (tọa độ trong lớp) để tránh; bounds: tường phòng
export function createCat(parent, { rects, bounds, start = { x: -0.6, z: -3.0 } }) {
  const root = new THREE.Group();   // vị trí + hướng đi
  const pose = new THREE.Group();   // xoay vòng + nhảy (meme)
  root.add(pose);
  parent.add(root);

  // Phụ kiện đeo cho mèo (cà vạt...): gắn vào đây, đi theo thân mèo
  const accessories = new THREE.Group();
  pose.add(accessories);

  // Khối vô hình để ngắm bằng chuột (model có ~47 nghìn đỉnh nên không dò tia trực tiếp lên nó)
  const hitProxy = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), new THREE.MeshBasicMaterial());
  hitProxy.position.y = 0.22;
  hitProxy.visible = false;
  root.add(hitProxy);

  // ---------- Nạp model ----------
  let mesh = null;
  const fbxManager = new THREE.LoadingManager();
  // Trong file FBX có ghi đường dẫn ảnh gốc (4096px); bỏ qua, ta tự gắn ảnh nhẹ hơn (2048px) ở dưới
  fbxManager.setURLModifier((url) => (/\.(png|jpe?g|tga|bmp)$/i.test(url) ? 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7' : url));
  new FBXLoader(fbxManager).load(MODEL_URL, (obj) => {
    mesh = obj.children.find((o) => o.isMesh) || obj;
    const tex = new THREE.TextureLoader().load(TEXTURE_URL);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    mesh.material = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0 });
    mesh.frustumCulled = false; // morph target làm thân to hơn hộp bao ban đầu
    mesh.castShadow = true;
    mesh.receiveShadow = false;
    mesh.removeFromParent();
    mesh.position.set(0, REST_Y, 0);
    mesh.scale.setScalar(MODEL_SCALE);
    pose.add(mesh);
  }, undefined, (err) => console.warn('Không nạp được model mèo', err));

  // ---------- Bóng đổ giả dưới chân ----------
  const blob = new THREE.Mesh(
    new THREE.CircleGeometry(0.3, 24),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }),
  );
  blob.rotation.x = -Math.PI / 2;
  blob.scale.set(0.6, 0.9, 1);
  blob.position.y = 0.004;
  root.add(blob);

  // ---------- Trái tim bay lên khi được xoa đầu ----------
  const heartMat = new THREE.SpriteMaterial({ map: heartTexture(), transparent: true, depthWrite: false });
  const hearts = [];
  for (let i = 0; i < 8; i++) {
    const s = new THREE.Sprite(heartMat.clone());
    s.visible = false;
    root.add(s);
    hearts.push({ sprite: s, t: 1, vx: 0, vz: 0 });
  }
  function spawnHeart() {
    const h = hearts.find((x) => x.t >= 1);
    if (!h) return;
    h.t = 0;
    h.vx = rand(-0.12, 0.12);
    h.vz = rand(-0.05, 0.1);
    h.sprite.position.set(rand(-0.08, 0.08), 0.5, 0.2);
    h.sprite.scale.setScalar(0.1);
    h.sprite.visible = true;
  }

  // ---------- Trạng thái ----------
  const S = {
    x: start.x, z: start.z, yaw: 0.4,
    state: 'idle',            // idle | walk | watch | spin | dizzy
    timer: rand(1, 3),
    target: null,
    phase: 0, walkAmt: 0,
    clock: 0,
    loaf: false,              // đang nằm co tròn nghỉ ngơi
    morph: 0,                 // 0 = mèo đứng, 1 = dáng tròn
    nextMeow: rand(4, 9),
    happy: 0,
    petCount: 0, lastPet: -99,
    watchTime: 0, ignoreUntil: 0,
    spinAngle: 0, spinT: 0, spinDur: FALLBACK_SPIN, spinHandle: null,
    purrHandle: null,
  };

  const inflated = rects.map((r) => ({ minX: r.minX - RECT_MARGIN, maxX: r.maxX + RECT_MARGIN, minZ: r.minZ - RECT_MARGIN, maxZ: r.maxZ + RECT_MARGIN }));
  const tight = rects.map((r) => ({ minX: r.minX - 0.16, maxX: r.maxX + 0.16, minZ: r.minZ - 0.16, maxZ: r.maxZ + 0.16 }));
  const inside = (list, x, z) => list.some((r) => x > r.minX && x < r.maxX && z > r.minZ && z < r.maxZ);
  const inRoom = (x, z) => x > bounds.minX + WALL_MARGIN && x < bounds.maxX - WALL_MARGIN && z > bounds.minZ + WALL_MARGIN && z < bounds.maxZ - WALL_MARGIN;

  // Chọn một điểm ngẫu nhiên trong phòng mà đi thẳng tới được (không đâm vào bàn ghế)
  function pickTarget() {
    for (let tries = 0; tries < 40; tries++) {
      const tx = rand(bounds.minX + WALL_MARGIN, bounds.maxX - WALL_MARGIN);
      const tz = rand(bounds.minZ + WALL_MARGIN, bounds.maxZ - WALL_MARGIN);
      const dist = Math.hypot(tx - S.x, tz - S.z);
      if (dist < 0.9 || dist > 6 || inside(inflated, tx, tz)) continue;
      let clear = true;
      const steps = Math.ceil(dist / 0.1);
      for (let i = 1; i <= steps; i++) {
        const k = i / steps;
        if (inside(inflated, S.x + (tx - S.x) * k, S.z + (tz - S.z) * k)) { clear = false; break; }
      }
      if (clear) return { x: tx, z: tz };
    }
    return null;
  }

  // ---------- Âm thanh ----------
  const volumeAt = (d) => clamp(1.15 - d / 8, 0, 1);
  let lastDist = 3;
  function meow(kind, extraVol = 1) {
    const name = kind || ['meow1', 'meow2', 'meow3'][Math.floor(Math.random() * 3)];
    return playSample(name, { volume: 0.7 * volumeAt(lastDist) * extraVol, rate: rand(0.94, 1.08) });
  }

  // ---------- Xoa đầu ----------
  function startSpin() {
    S.state = 'spin';
    S.loaf = false;
    S.spinT = 0;
    S.petCount = 0;
    S.target = null;
    const len = sampleDuration('uia');
    S.spinDur = len > 0 ? len : FALLBACK_SPIN;
    if (S.spinHandle) S.spinHandle.stop();
    S.spinHandle = playSample('uia', { volume: 0.95 });
  }
  function endSpin() {
    if (S.spinHandle) { S.spinHandle.stop(); S.spinHandle = null; }
    S.state = 'dizzy';
    S.timer = 2.2;
    S.spinAngle = wrap(S.spinAngle);
  }

  // Trả về true nếu lần xoa này được tính
  function pet() {
    if (S.state === 'spin') return false;
    if (S.state === 'dizzy') S.timer = Math.min(S.timer, 0.6);
    S.petCount = S.clock - S.lastPet > PET_GAP ? 1 : S.petCount + 1;
    S.lastPet = S.clock;
    S.happy = 1;
    S.watchTime = 0;
    S.loaf = false;
    if (S.state === 'walk' || S.state === 'idle') { S.state = 'watch'; S.target = null; }
    spawnHeart();
    if (Math.random() < 0.5) spawnHeart();
    playSample('mew', { volume: 0.75 * volumeAt(lastDist), rate: rand(0.9, 1.2) });
    if (!S.purrHandle) {
      S.purrHandle = playSample('purr', { volume: 0.5 * volumeAt(lastDist), onEnd: () => { S.purrHandle = null; } });
    }
    if (S.petCount >= PET_STREAK) startSpin();
    return true;
  }

  // ---------- Cập nhật mỗi khung hình ----------
  // player: { x, z } trong tọa độ lớp học (hoặc null nếu người chơi không ở trong lớp)
  function update(dt, player) {
    S.clock += dt;
    // Chế độ người dẫn chương trình: đứng yên một chỗ, không đi lang thang
    if (S.hosted && (S.state === 'idle' || S.state === 'walk' || S.state === 'watch')) {
      S.state = 'idle'; S.timer = 99; S.target = null; S.loaf = false;
    }
    const toPlayer = player ? Math.hypot(player.x - S.x, player.z - S.z) : 99;
    lastDist = player ? toPlayer : 99; // người chơi ở xa / ngoài phòng thì không nghe tiếng mèo

    // Người chơi lại gần -> mèo đứng dậy nhìn (trừ khi đang xoay / chóng mặt / đang làm lơ)
    if ((S.state === 'idle' || S.state === 'walk') && toPlayer < NEAR_PLAYER && S.clock > S.ignoreUntil) {
      S.state = 'watch'; S.target = null; S.watchTime = 0; S.loaf = false;
      if (Math.random() < 0.5) meow('mew', 0.9);
    }

    switch (S.state) {
      case 'idle':
        S.timer -= dt;
        if (S.timer <= 0) {
          if (S.loaf) { S.loaf = false; S.timer = 0.6; break; } // dậy rồi mới đi
          if (Math.random() < 0.25) { S.loaf = true; S.timer = rand(3, 7); break; } // thỉnh thoảng nằm nghỉ
          S.target = pickTarget();
          if (S.target) S.state = 'walk'; else S.timer = 1.5;
        }
        break;

      case 'walk': {
        const dx = S.target.x - S.x, dz = S.target.z - S.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.08) { S.state = 'idle'; S.timer = rand(1.5, 5); S.target = null; break; }
        const diff = wrap(Math.atan2(dx, dz) - S.yaw);
        S.yaw += clamp(diff, -5 * dt, 5 * dt);
        const speed = WALK_SPEED * (1 - Math.min(1, Math.abs(diff) / 1.1));
        const nx = S.x + Math.sin(S.yaw) * speed * dt;
        const nz = S.z + Math.cos(S.yaw) * speed * dt;
        if (inside(tight, nx, nz) || !inRoom(nx, nz)) { S.state = 'idle'; S.timer = 0.4; S.target = null; break; }
        S.x = nx; S.z = nz;
        S.phase += dt * (5 + speed * 14);
        break;
      }

      case 'watch': {
        // quay mặt về phía người chơi, đứng chờ được xoa
        if (player) {
          const diff = wrap(Math.atan2(player.x - S.x, player.z - S.z) - S.yaw);
          S.yaw += clamp(diff, -4 * dt, 4 * dt);
        }
        S.watchTime += dt;
        if (toPlayer > NEAR_PLAYER + 1 || S.watchTime > 7) {
          S.state = 'idle'; S.timer = 0.5;
          if (S.watchTime > 7) S.ignoreUntil = S.clock + 8; // chán chờ thì bỏ đi một lúc
        }
        break;
      }

      case 'spin': {
        S.spinT += dt;
        const beat = 1 + 0.3 * Math.sin(S.spinT * Math.PI * 2 * 3); // 180 BPM = 3 nhịp/giây
        S.spinAngle += dt * Math.PI * 2 * 2.3 * beat;
        if (S.spinT >= S.spinDur) endSpin();
        break;
      }

      case 'dizzy':
        S.timer -= dt;
        S.spinAngle = approach(S.spinAngle, 0, 7, dt);
        if (S.timer <= 0) { S.state = 'idle'; S.timer = rand(1, 3); S.spinAngle = 0; }
        break;
      default:
    }

    // Thỉnh thoảng meo
    if (S.clock >= S.nextMeow) {
      S.nextMeow = S.clock + rand(7, 16);
      if (S.state === 'idle' || S.state === 'walk' || S.state === 'watch') meow();
    }

    // ----- Hoạt họa -----
    const walking = S.state === 'walk';
    const spinning = S.state === 'spin';
    S.walkAmt = approach(S.walkAmt, walking ? 1 : 0, 10, dt);
    S.happy = Math.max(0, S.happy - dt * 1.6);
    if (spinning) S.phase += dt * 22;

    root.position.set(S.x, 0, S.z);
    root.rotation.y = S.yaw;
    pose.rotation.y = S.spinAngle;

    if (mesh) {
      S.morph = approach(S.morph, spinning || S.loaf ? 1 : 0, spinning ? 14 : 6, dt);
      if (mesh.morphTargetInfluences) mesh.morphTargetInfluences[0] = S.morph;
      const m = S.morph;
      const spinBlend = spinning ? m : 0;
      const hop = spinning ? Math.abs(Math.sin(S.spinT * Math.PI * 3)) * 0.05 + 0.03 : 0;
      const bob = Math.abs(Math.sin(S.phase)) * 0.014 * S.walkAmt;

      mesh.position.set(0, REST_Y + (BALL_Y - REST_Y) * m + hop + bob, -BALL_CENTER_Z * spinBlend);
      // Đi: lắc lư hai bên như mèo mập; xoa đầu: nhún xuống; xoay: nghiêng theo nhịp; chóng mặt: lảo đảo
      const dizzy = S.state === 'dizzy' ? Math.sin(S.clock * 9) * 0.13 * (S.timer / 2.2) : 0;
      mesh.rotation.z = Math.sin(S.phase) * 0.07 * S.walkAmt + dizzy + (spinning ? Math.sin(S.phase * 0.5) * 0.12 : 0);
      mesh.rotation.x = Math.sin(S.phase * 2) * 0.025 * S.walkAmt - S.happy * 0.05 + (spinning ? 0.08 : 0);
      const breathe = 1 + Math.sin(S.clock * 2.4) * 0.012 + Math.sin(S.clock * 14) * 0.012 * S.happy;
      mesh.scale.set(MODEL_SCALE, MODEL_SCALE * breathe * (1 - S.happy * 0.04), MODEL_SCALE);
    }

    // trái tim
    hearts.forEach((h) => {
      if (h.t >= 1) return;
      h.t += dt / 1.1;
      if (h.t >= 1) { h.sprite.visible = false; return; }
      h.sprite.position.y += dt * 0.35;
      h.sprite.position.x += h.vx * dt;
      h.sprite.position.z += h.vz * dt;
      h.sprite.material.opacity = 1 - h.t * h.t;
    });
  }

  // Cắt mọi âm thanh liên quan (khi rời lớp học / về menu)
  function stopSounds() {
    stopAllSamples();
    S.spinHandle = null;
    S.purrHandle = null;
  }

  // Về trạng thái bình thường (khi rời lớp học đang giữa chừng xoay)
  function reset() {
    stopSounds();
    S.state = 'idle'; S.timer = 1; S.target = null;
    S.petCount = 0; S.spinAngle = 0; S.happy = 0; S.loaf = false; S.morph = 0;
    pose.rotation.y = 0;
    if (mesh && mesh.morphTargetInfluences) mesh.morphTargetInfluences[0] = 0;
  }

  return {
    group: root,
    update,
    pet,
    reset,
    stopSounds,
    meow,
    accessories,
    // Bật / tắt chế độ đứng yên làm người dẫn chương trình; đặt vị trí + hướng nhìn
    setHosted(on, x = 0, z = 0, yaw = 0) {
      S.hosted = !!on;
      S.x = x; S.z = z; S.yaw = yaw; S.state = 'idle'; S.timer = 99; S.target = null; S.loaf = false;
    },
    isSpinning: () => S.state === 'spin',
    distanceTo: (x, z) => Math.hypot(x - S.x, z - S.z),
    // Tia từ camera có trúng mèo trong tầm không (dùng để bấm chuột xoa đầu)
    raycast(raycaster, maxDist) {
      const hit = raycaster.intersectObject(hitProxy, false)[0];
      return !!hit && hit.distance <= maxDist;
    },
    // dùng khi debug
    debug: S,
  };
}
