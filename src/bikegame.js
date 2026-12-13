// Mini game 2D nhìn từ trên xuống: đạp xe đến trường trong 2 phút.
// Điều khiển: A / D (hoặc ← →) đổi làn, W / ↑ đạp nhanh, S / ↓ phanh, Esc thoát.
// Cách gắn vào cốt truyện sau này: gọi createBikeGame(root, { onExit }) rồi game.start();
// onExit(result) nhận { won, time, distance, stars } khi người chơi thoát hoặc chơi xong.

// ---------- Thông số (đơn vị: mét, giây) ----------
const TIME_LIMIT = 120;       // 2 phút
const TRACK = 1150;           // quãng đường tới cổng trường
const LANES = 5;
const LANE_W = 3;
const ROAD_W = LANES * LANE_W;
const HALF = ROAD_W / 2;
const CRUISE = 9;             // tốc độ đạp bình thường
const PEDAL = 11.5;           // đạp mạnh (W)
const BOOST = 19;             // tốc độ khi giẫm vạch tăng tốc
const BOOST_TIME = 1.8;
const PUDDLE_CAP = 3.6;       // tốc độ tối đa khi bị nước làm trơn
const SLOW_TIME = 1.1;        // còn chậm thêm sau khi ra khỏi vũng nước
const BIKE_W = 0.7, BIKE_L = 1.8;
const VIEW_H = 30;            // chiều cao màn hình tính bằng mét
const PLAYER_SCREEN = 0.72;   // xe nằm ở 72% chiều cao màn hình

// Làn 0 là làn đỗ xe / để hàng (đứng yên), các làn còn lại xe chạy cùng chiều nhưng chậm hơn bạn.
const LANE_SPEED = [0, 3.6, 5.2, 6.6, 4.4];

const VEHICLES = {
  car:   { w: 2.0, l: 4.4, colors: ['#d94f4f', '#4f8fd9', '#e3c04a', '#f2f2f2', '#3d3d46', '#5bb37a'] },
  bus:   { w: 2.5, l: 11.5, colors: ['#e8872a', '#2f9e8a'] },
  truck: { w: 2.5, l: 7.8, colors: ['#8fa3b8', '#c2543b', '#6a8f5a'] },
  crate: { w: 1.3, l: 1.3, colors: ['#b98a52'] },
  pallet: { w: 2.2, l: 1.6, colors: ['#a97b45'] },
  barrel: { w: 0.9, l: 0.9, colors: ['#3a6fb0', '#c24b3a'] },
};

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------- Âm thanh đơn giản (không cần file) ----------
let actx = null;
function beep(freq, dur = 0.12, type = 'square', vol = 0.06, slideTo = 0) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = freq;
    if (slideTo) o.frequency.linearRampToValueAtTime(slideTo, actx.currentTime + dur);
    g.gain.setValueAtTime(vol, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
    o.connect(g).connect(actx.destination);
    o.start(); o.stop(actx.currentTime + dur);
  } catch { /* không có âm thanh cũng không sao */ }
}

export function createBikeGame(root, { onExit = () => {} } = {}) {
  root.textContent = '';
  const canvas = document.createElement('canvas');
  canvas.className = 'bike-canvas';
  const peBar = document.createElement('div');
  peBar.className = 'bike-pe-bar';
  peBar.innerHTML = `
    <div class="bike-pe-left">
      <button type="button" class="bike-pe-btn" data-key="KeyA">◀ Trái</button>
      <button type="button" class="bike-pe-btn" data-key="KeyD">Phải ▶</button>
    </div>
    <button type="button" class="bike-pe-exit">Thoát</button>
    <div class="bike-pe-right">
      <button type="button" class="bike-pe-btn boost" data-key="KeyW">⚡ Đạp</button>
      <button type="button" class="bike-pe-btn brake" data-key="KeyS">🛑 Phanh</button>
    </div>`;
  root.append(canvas, peBar);
  const ctx = canvas.getContext('2d');

  let open = false, raf = 0, last = 0;
  // Nhạc nền dồn dập (lặp lại) + nhạc kết thúc
  const music = new Audio('/audio/bike_theme.mp3'); music.loop = true; music.volume = 0.5;
  const stingWin = new Audio('/audio/mil_win.mp3'), stingLose = new Audio('/audio/mil_wrong.mp3');
  const stopMusic = () => { music.pause(); music.currentTime = 0; };
  const playSafe = (a) => { const p = a.play(); if (p && p.catch) p.catch(() => {}); };
  let W = 0, H = 0, S = 1; // S = pixel trên mét
  const keys = {};

  // ----- trạng thái ván chơi -----
  let g;
  function newRun() {
    const rand = rng(Date.now() & 0xffff);
    g = {
      rand, t: 0, phase: 'countdown', countdown: 3.0,
      x: 0, y: 0, vx: 0, speed: 0, boost: 0, slow: 0, stun: 0, shake: 0, tilt: 0,
      objs: [], strips: [], puddles: [], msg: '', msgT: 0, crashes: 0, pedalAnim: 0,
      result: null, doneT: 0, particles: [],
    };
    // Mỗi làn: dãy vật cản có khoảng cách ổn định (cùng tốc độ nên không đụng nhau)
    for (let lane = 0; lane < LANES; lane++) {
      let y = 30 + rand() * 25 + lane * 6;
      while (y < TRACK + 40) {
        let kind;
        const r = rand();
        if (lane === 0) kind = r < 0.3 ? 'crate' : r < 0.5 ? 'barrel' : r < 0.7 ? 'pallet' : r < 0.9 ? 'car' : 'truck';
        else kind = r < 0.55 ? 'car' : r < 0.78 ? 'truck' : 'bus';
        const def = VEHICLES[kind];
        const col = def.colors[Math.floor(rand() * def.colors.length)];
        g.objs.push({
          kind, lane, x: -HALF + LANE_W * (lane + 0.5) + (kind === 'crate' || kind === 'barrel' ? (rand() - 0.5) * 1.2 : 0),
          y0: y, y, w: def.w, l: def.l, color: col, speed: LANE_SPEED[lane], cargo: kind === 'truck' && rand() < 0.7,
          honk: 0,
        });
        // khoảng trống tới vật tiếp theo: đủ rộng để chen qua làn khác dễ dàng
        y += def.l + 16 + rand() * 38 + (lane === 0 ? 0 : 6);
      }
    }
    // Vạch tăng tốc và vũng nước: đặt ở các vị trí không bị vật cản cùng thời điểm chặn
    let y = 55;
    while (y < TRACK - 25) {
      y += 24 + rand() * 38;
      const lane = Math.floor(rand() * LANES);
      const isBoost = rand() < 0.5;
      const item = { lane, x: -HALF + LANE_W * (lane + 0.5), y, w: LANE_W * 0.8, l: isBoost ? 4.2 : 3.4, used: false };
      if (isBoost) g.strips.push(item); else g.puddles.push({ ...item, w: LANE_W * (0.8 + rand() * 0.5) });
    }
  }

  // ----- vòng lặp -----
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    S = H / VIEW_H;
    // nếu màn hình quá hẹp thì thu nhỏ để thấy đủ mặt đường
    const need = (ROAD_W + 6) * S;
    if (need > W) S = W / (ROAD_W + 6);
  }
  addEventListener('resize', () => { if (open) resize(); });

  function say(text, t = 1.1) { g.msg = text; g.msgT = t; }

  function overlap(a, b) { // a: xe đạp, b: vật cản; trả về độ chồng lấn
    const dx = a.x - b.x, dy = a.y - b.y;
    const ox = (a.w + b.w) / 2 - Math.abs(dx), oy = (a.l + b.l) / 2 - Math.abs(dy);
    return ox > 0 && oy > 0 ? { ox, oy, dx, dy } : null;
  }

  function update(dt) {
    if (g.phase === 'countdown') {
      const prev = Math.ceil(g.countdown);
      g.countdown -= dt;
      const now = Math.ceil(g.countdown);
      if (now !== prev && now >= 1) beep(440, 0.1);
      if (g.countdown <= 0) { g.phase = 'run'; beep(880, 0.25, 'square', 0.07); say('ĐẠP ĐI!', 0.9); }
    }
    // xe cộ vẫn chạy trong lúc đếm ngược để cảnh sống động
    for (const o of g.objs) o.y = o.y0 + o.speed * g.t;
    if (g.phase === 'countdown') { g.t += 0; return; }

    if (g.phase === 'run') {
      g.t += dt;
      const left = keys.KeyA || keys.ArrowLeft, right = keys.KeyD || keys.ArrowRight;
      const up = keys.KeyW || keys.ArrowUp, down = keys.KeyS || keys.ArrowDown;

      // tốc độ
      let target = down ? 3 : up ? PEDAL : CRUISE;
      let accel = 6;
      if (g.boost > 0) { target = BOOST; accel = 30; g.boost -= dt; }
      if (g.slow > 0) { target = Math.min(target, PUDDLE_CAP); accel = 14; g.slow -= dt; }
      if (g.stun > 0) { target = 0; accel = 20; g.stun -= dt; }
      g.speed += Math.sign(target - g.speed) * Math.min(Math.abs(target - g.speed), accel * dt);

      // lái
      const dir = (right ? 1 : 0) - (left ? 1 : 0);
      const grip = g.slow > 0 ? 0.45 : 1;
      const steerMax = 6.5 * grip * (g.stun > 0 ? 0.3 : 1);
      g.vx += (dir * steerMax - g.vx) * Math.min(1, dt * (g.slow > 0 ? 3 : 9));
      if (g.slow > 0) g.vx += Math.sin(g.t * 17) * 1.2 * dt * 8; // trơn trượt lắc lư
      g.x += g.vx * dt;
      g.y += g.speed * dt;
      g.tilt += ((g.vx / 6.5) * 0.35 - g.tilt) * Math.min(1, dt * 10);
      g.pedalAnim += g.speed * dt * 2.2;

      // lề đường
      const lim = HALF - BIKE_W / 2 - 0.15;
      if (g.x < -lim) { g.x = -lim; g.vx = Math.max(0, g.vx); g.speed *= 1 - dt * 2.5; }
      if (g.x > lim) { g.x = lim; g.vx = Math.min(0, g.vx); g.speed *= 1 - dt * 2.5; }

      const bike = { x: g.x, y: g.y, w: BIKE_W, l: BIKE_L };

      // va chạm vật cản
      for (const o of g.objs) {
        if (Math.abs(o.y - g.y) > 14) continue;
        const hit = overlap(bike, o);
        if (!hit) continue;
        if (hit.oy < hit.ox) { // đâm từ phía sau hoặc phía trước
          g.y += hit.dy > 0 ? hit.oy : -hit.oy;
        } else {
          g.x += hit.dx > 0 ? hit.ox : -hit.ox;
          g.vx = hit.dx > 0 ? 2.2 : -2.2;
        }
        bike.x = g.x; bike.y = g.y;
        if (g.stun <= 0) {
          g.stun = 0.45; g.shake = 0.35; g.crashes++;
          g.speed = Math.min(g.speed, 1.2);
          say('VA CHẠM!', 0.9);
          beep(120, 0.22, 'sawtooth', 0.09, 60);
          for (let i = 0; i < 10; i++) g.particles.push({ x: g.x, y: g.y + 0.8, vx: (Math.random() - 0.5) * 8, vy: Math.random() * 6, life: 0.5, c: '#ffe27a' });
        }
        // xe bị đâm bấm còi
        if (o.kind === 'car' || o.kind === 'bus' || o.kind === 'truck') o.honk = 0.8;
      }

      // vạch tăng tốc
      for (const s of g.strips) {
        if (!s.used && overlap(bike, s)) {
          s.used = true; g.boost = BOOST_TIME; g.slow = 0; say('TĂNG TỐC!', 1);
          beep(520, 0.25, 'triangle', 0.08, 1100);
        }
      }
      // vũng nước
      let inWater = false;
      for (const p of g.puddles) {
        if (overlap(bike, { x: p.x, y: p.y, w: p.w * 0.85, l: p.l * 0.85 })) {
          inWater = true;
          if (g.slow <= 0 || !p.hit) { p.hit = true; say('TRƠN! CHẬM LẠI', 1); beep(300, 0.2, 'sine', 0.07, 150); }
          g.slow = SLOW_TIME; g.boost = 0;
          if (Math.random() < 0.5) g.particles.push({ x: g.x + (Math.random() - 0.5), y: g.y, vx: (Math.random() - 0.5) * 4, vy: 1 + Math.random() * 3, life: 0.45, c: '#bfe6ff' });
        }
      }
      void inWater;

      if (g.shake > 0) g.shake -= dt;
      // nhạc nhanh dần khi tăng tốc hoặc sắp hết giờ
      music.playbackRate = 1 + (g.boost > 0 ? 0.08 : 0) + (TIME_LIMIT - g.t < 20 ? 0.07 : 0);

      // kết thúc
      if (g.y >= TRACK) finish(true);
      else if (g.t >= TIME_LIMIT) finish(false);
    }

    if (g.phase === 'done') { g.doneT += dt; g.speed *= 1 - Math.min(1, dt * 3); g.y += g.speed * dt * (g.result.won ? 1 : 0); }

    for (const p of g.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
    g.particles = g.particles.filter((p) => p.life > 0);
    if (g.msgT > 0) g.msgT -= dt;
    for (const o of g.objs) if (o.honk > 0) o.honk -= dt;
  }

  function finish(won) {
    const t = Math.min(g.t, TIME_LIMIT);
    const stars = won ? (t <= 85 ? 3 : t <= 105 ? 2 : 1) : 0;
    g.result = { won, time: t, distance: Math.min(TRACK, g.y), stars, crashes: g.crashes };
    g.phase = 'done'; g.doneT = 0;
    stopMusic(); const st = won ? stingWin : stingLose; st.currentTime = 0; st.volume = 0.8; playSafe(st);
    if (won) { beep(660, 0.15, 'triangle'); setTimeout(() => beep(880, 0.15, 'triangle'), 150); setTimeout(() => beep(1320, 0.3, 'triangle'), 300); }
    else beep(200, 0.5, 'sawtooth', 0.08, 90);
  }

  // ---------- Vẽ ----------
  // đổi tọa độ thế giới -> màn hình (camera bám theo xe)
  const sx = (x) => W / 2 + x * S;
  const sy = (y) => H * PLAYER_SCREEN - (y - g.y) * S;
  function camY() { return g.y; }

  function rect(x, y, w, l, color, r = 0.25) { // tâm (x,y), rộng w, dài l (mét)
    const px = sx(x - w / 2), py = sy(y + l / 2), pw = w * S, ph = l * S;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.roundRect(px, py, pw, ph, r * S); ctx.fill();
  }

  function drawWorld() {
    // cỏ / vỉa hè hai bên
    ctx.fillStyle = '#7fb069'; ctx.fillRect(0, 0, W, H);
    // vỉa hè
    const sw = 3.2;
    ctx.fillStyle = '#cfc8b8';
    ctx.fillRect(sx(-HALF - sw), 0, sw * S, H);
    ctx.fillRect(sx(HALF), 0, sw * S, H);
    // đường
    ctx.fillStyle = '#4a4d55'; ctx.fillRect(sx(-HALF), 0, ROAD_W * S, H);
    // mép đường
    ctx.fillStyle = '#e9e9e9';
    ctx.fillRect(sx(-HALF), 0, 0.15 * S, H); ctx.fillRect(sx(HALF) - 0.15 * S, 0, 0.15 * S, H);
    // vạch phân làn (nét đứt)
    const yTop = g.y + (H * PLAYER_SCREEN) / S + 5, yBot = g.y - (H * (1 - PLAYER_SCREEN)) / S - 5;
    ctx.fillStyle = '#e8e8e0';
    for (let l = 1; l < LANES; l++) {
      const x = -HALF + l * LANE_W;
      for (let y = Math.floor(yBot / 6) * 6; y < yTop; y += 6) ctx.fillRect(sx(x) - 0.07 * S, sy(y + 3), 0.14 * S, 3 * S);
    }
    // làn 0 là chỗ đỗ xe: vạch liền vàng
    ctx.fillStyle = '#e0b83a'; ctx.fillRect(sx(-HALF + LANE_W) - 0.08 * S, 0, 0.16 * S, H);

    // cây, cột đèn, nhà hai bên (cố định theo y)
    for (let y = Math.floor(yBot / 9) * 9; y < yTop; y += 9) {
      const k = Math.abs(Math.sin(y * 12.9898) * 43758.5453) % 1;
      // trái
      ctx.fillStyle = '#2f7d3a'; ctx.beginPath(); ctx.arc(sx(-HALF - 1.6), sy(y), (0.9 + k * 0.5) * S, 0, 7); ctx.fill();
      ctx.fillStyle = '#25692f'; ctx.beginPath(); ctx.arc(sx(-HALF - 1.6) - 0.2 * S, sy(y) - 0.2 * S, 0.5 * S, 0, 7); ctx.fill();
      // phải: cột đèn
      ctx.fillStyle = '#555'; ctx.fillRect(sx(HALF + 0.6), sy(y), 0.3 * S, 0.3 * S);
      ctx.fillStyle = 'rgba(255,230,140,.55)'; ctx.beginPath(); ctx.arc(sx(HALF + 0.75), sy(y), 0.55 * S, 0, 7); ctx.fill();
    }
    // nhà dọc hai bên (ngoài vỉa hè)
    for (let y = Math.floor(yBot / 14) * 14 - 14; y < yTop + 14; y += 14) {
      for (const side of [-1, 1]) {
        const k = Math.abs(Math.sin((y + side * 7) * 78.233) * 12345.6789) % 1;
        const w = 4 + k * 5, hgt = 12;
        const colors = ['#e8c9a0', '#d98c7a', '#9fc1d6', '#c9d6a1', '#e3d27a'];
        const x0 = side < 0 ? -HALF - sw - w : HALF + sw;
        ctx.fillStyle = colors[Math.floor(k * 5)];
        ctx.fillRect(sx(x0), sy(y + hgt - 1), w * S, (hgt - 1.5) * S);
        ctx.fillStyle = '#b04a3a';
        ctx.fillRect(sx(x0), sy(y + hgt - 1), w * S, 0.5 * S);
      }
    }
  }

  function drawStrip(s) {
    ctx.save();
    rect(s.x, s.y, s.w, s.l, '#2d8f4e', 0.2);
    ctx.fillStyle = s.used ? 'rgba(255,255,255,.35)' : '#d8ff7a';
    for (let i = 0; i < 3; i++) {
      const cy = s.y - s.l / 2 + 0.8 + i * 1.3;
      ctx.beginPath();
      ctx.moveTo(sx(s.x - 0.8), sy(cy)); ctx.lineTo(sx(s.x), sy(cy + 0.9)); ctx.lineTo(sx(s.x + 0.8), sy(cy));
      ctx.lineTo(sx(s.x + 0.8), sy(cy - 0.4)); ctx.lineTo(sx(s.x), sy(cy + 0.5)); ctx.lineTo(sx(s.x - 0.8), sy(cy - 0.4));
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  function drawPuddle(p) {
    ctx.save();
    ctx.translate(sx(p.x), sy(p.y));
    ctx.fillStyle = 'rgba(70,130,190,.85)';
    ctx.beginPath(); ctx.ellipse(0, 0, (p.w / 2) * S, (p.l / 2) * S, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(210,235,255,.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(-0.2 * S, -0.1 * S, (p.w / 4) * S, (p.l / 4) * S, 0, 0, 7); ctx.stroke();
    ctx.restore();
  }

  function drawVehicle(o) {
    const { kind, x, y, w, l, color } = o;
    if (kind === 'crate') {
      rect(x, y, w, l, '#b98a52', 0.1);
      ctx.strokeStyle = '#7a5630'; ctx.lineWidth = 2;
      ctx.strokeRect(sx(x - w / 2) + 3, sy(y + l / 2) + 3, w * S - 6, l * S - 6);
      ctx.beginPath(); ctx.moveTo(sx(x - w / 2), sy(y + l / 2)); ctx.lineTo(sx(x + w / 2), sy(y - l / 2)); ctx.stroke();
      return;
    }
    if (kind === 'pallet') {
      rect(x, y, w, l, '#a97b45', 0.1);
      ctx.fillStyle = '#c9a56d';
      for (let i = 0; i < 4; i++) rect(x, y - l / 2 + (i + 0.5) * l / 4, w - 0.2, l / 4 - 0.15, '#c9a56d', 0.05);
      rect(x - 0.3, y, 0.9, 0.9, '#d9d2c0', 0.1); rect(x + 0.5, y + 0.1, 0.8, 0.8, '#c9b48a', 0.1);
      return;
    }
    if (kind === 'barrel') {
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(sx(x), sy(y), (w / 2) * S, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx(x), sy(y), (w / 3) * S, 0, 7); ctx.stroke();
      return;
    }
    // bóng
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    ctx.beginPath(); ctx.roundRect(sx(x - w / 2) + 3, sy(y + l / 2) + 4, w * S, l * S, 0.3 * S); ctx.fill();
    // thân xe (đầu xe hướng lên trên)
    rect(x, y, w, l, color, 0.4);
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    if (kind === 'car') {
      rect(x, y + 0.3, w - 0.45, l * 0.42, '#1f2a36', 0.3);        // kính + mui
      rect(x, y + l * 0.12, w - 0.5, l * 0.22, color, 0.2);
      rect(x, y + l / 2 - 0.5, w - 0.4, 0.55, '#1f2a36', 0.2);       // kính trước
      rect(x - w / 2 + 0.3, y + l / 2 - 0.12, 0.35, 0.2, '#fff6b0', 0.05);
      rect(x + w / 2 - 0.3, y + l / 2 - 0.12, 0.35, 0.2, '#fff6b0', 0.05);
      rect(x - w / 2 + 0.3, y - l / 2 + 0.1, 0.4, 0.2, '#ff4a4a', 0.05);
      rect(x + w / 2 - 0.3, y - l / 2 + 0.1, 0.4, 0.2, '#ff4a4a', 0.05);
    } else if (kind === 'bus') {
      rect(x, y, w - 0.3, l - 0.5, 'rgba(255,255,255,.25)', 0.3);
      for (let i = 0; i < 6; i++) rect(x, y - l / 2 + 1.2 + i * 1.65, w - 0.8, 1.1, '#2a3a4a', 0.15);
      rect(x, y + l / 2 - 0.7, w - 0.4, 0.8, '#1f2a36', 0.2);
      rect(x - w / 2 + 0.35, y + l / 2 - 0.12, 0.4, 0.2, '#fff6b0', 0.05);
      rect(x + w / 2 - 0.35, y + l / 2 - 0.12, 0.4, 0.2, '#fff6b0', 0.05);
      rect(x, y - l / 2 + 0.25, w - 0.5, 0.25, '#ffd24a', 0.05);
    } else if (kind === 'truck') {
      rect(x, y + l / 2 - 1.4, w - 0.2, 2.5, '#2b3a4a', 0.3);       // cabin
      rect(x, y + l / 2 - 1.6, w - 0.6, 0.9, '#1f2a36', 0.2);
      rect(x, y - 1.3, w - 0.2, l - 3.4, '#d7d1c3', 0.15);          // thùng xe
      if (o.cargo) {
        rect(x - 0.4, y - 2.3, 1.0, 1.0, '#b98a52', 0.08); rect(x + 0.5, y - 1.2, 0.9, 0.9, '#c9a56d', 0.08);
        rect(x - 0.3, y - 0.2, 1.1, 1.0, '#a97b45', 0.08);
      }
    }
    // xi nhan / còi khi bị đâm
    if (o.honk > 0) {
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.font = `700 ${0.9 * S}px sans-serif`; ctx.textAlign = 'center';
      ctx.fillText('BÍP!', sx(x), sy(y + l / 2) - 6);
    }
  }

  function drawBike() {
    const blink = g.stun > 0 && Math.floor(g.t * 20) % 2 === 0;
    ctx.save();
    ctx.translate(sx(g.x), sy(g.y));
    ctx.rotate(g.tilt);
    ctx.scale(1, -1); // hình vẽ gốc quay đầu về phía sau: lật dọc để ghi đông + mặt hướng lên phía trước
    const u = S;
    // bóng
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0.1 * u, 0.1 * u, 0.5 * u, 1.0 * u, 0, 0, 7); ctx.fill();
    if (!blink) {
      // bánh xe
      ctx.fillStyle = '#222'; ctx.fillRect(-0.12 * u, -0.9 * u, 0.24 * u, 0.5 * u); ctx.fillRect(-0.12 * u, 0.4 * u, 0.24 * u, 0.5 * u);
      // khung + ghi đông
      ctx.fillStyle = '#d33'; ctx.fillRect(-0.06 * u, -0.7 * u, 0.12 * u, 1.5 * u);
      ctx.fillStyle = '#888'; ctx.fillRect(-0.4 * u, 0.55 * u, 0.8 * u, 0.1 * u);
      // chân đạp (xoay)
      const a = g.pedalAnim;
      ctx.fillStyle = '#2a2a2a';
      ctx.beginPath(); ctx.ellipse(-0.2 * u, Math.sin(a) * 0.3 * u - 0.05 * u, 0.12 * u, 0.2 * u, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0.2 * u, Math.sin(a + Math.PI) * 0.3 * u - 0.05 * u, 0.12 * u, 0.2 * u, 0, 0, 7); ctx.fill();
      // cặp sách + vai + đầu
      ctx.fillStyle = '#3b6fd8'; ctx.beginPath(); ctx.roundRect(-0.28 * u, -0.45 * u, 0.56 * u, 0.7 * u, 0.12 * u); ctx.fill();
      ctx.fillStyle = '#f4f1ea'; ctx.beginPath(); ctx.ellipse(0, 0.2 * u, 0.36 * u, 0.2 * u, 0, 0, 7); ctx.fill(); // áo trắng
      ctx.strokeStyle = '#f4f1ea'; ctx.lineWidth = 0.14 * u; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.3 * u, 0.2 * u); ctx.lineTo(-0.38 * u, 0.55 * u); ctx.moveTo(0.3 * u, 0.2 * u); ctx.lineTo(0.38 * u, 0.55 * u); ctx.stroke();
      ctx.fillStyle = '#2a1d15'; ctx.beginPath(); ctx.arc(0, 0.18 * u, 0.22 * u, 0, 7); ctx.fill(); // tóc
    }
    if (g.boost > 0) { // vệt tốc độ
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3;
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 0.5 * u, -1.1 * u); ctx.lineTo(i * 0.5 * u, -(2 + Math.random() * 1.5) * u); ctx.stroke(); }
    }
    ctx.restore();
  }

  function drawSchool() {
    const y = TRACK;
    if (sy(y) < -H) return;
    // vạch đích
    const cell = 0.75;
    for (let i = 0; i < ROAD_W / cell; i++) for (let j = 0; j < 2; j++) {
      ctx.fillStyle = (i + j) % 2 ? '#111' : '#fff';
      ctx.fillRect(sx(-HALF + i * cell), sy(y + (j + 1) * cell), cell * S + 1, cell * S + 1);
    }
    // sân + cổng + nhà trường (phía trước)
    const top = sy(y + 40);
    ctx.fillStyle = '#d6c9a4'; ctx.fillRect(sx(-HALF - 3.2), top, (ROAD_W + 6.4) * S, sy(y + 1.5) - top);
    ctx.fillStyle = '#f2e7b8'; ctx.fillRect(sx(-14), sy(y + 34), 28 * S, 22 * S);
    ctx.fillStyle = '#c2573a'; ctx.fillRect(sx(-14), sy(y + 34), 28 * S, 3 * S);
    ctx.fillStyle = '#8fb8d8';
    for (let i = 0; i < 8; i++) ctx.fillRect(sx(-12.5 + i * 3.4), sy(y + 30), 2 * S, 3 * S);
    ctx.fillStyle = '#1b6e3a'; ctx.fillRect(sx(-6), sy(y + 17), 12 * S, 2.6 * S);
    ctx.fillStyle = '#fff'; ctx.font = `800 ${1.5 * S}px sans-serif`; ctx.textAlign = 'center';
    ctx.fillText('TRƯỜNG HỌC', sx(0), sy(y + 17) + 1.9 * S);
    // cổng
    ctx.fillStyle = '#6b5a45'; ctx.fillRect(sx(-HALF - 0.6), sy(y + 4), 0.8 * S, 3 * S); ctx.fillRect(sx(HALF - 0.2), sy(y + 4), 0.8 * S, 3 * S);
    ctx.fillStyle = '#c9a227'; ctx.fillRect(sx(-HALF), sy(y + 4), ROAD_W * S, 0.5 * S);
    // cờ
    ctx.fillStyle = '#d82a2a'; ctx.fillRect(sx(HALF + 1.5), sy(y + 8), 3 * S, 2 * S);
    ctx.fillStyle = '#ffd400'; ctx.beginPath(); ctx.arc(sx(HALF + 3), sy(y + 7), 0.6 * S, 0, 7); ctx.fill();
  }

  function drawHUD() {
    const rem = Math.max(0, TIME_LIMIT - g.t);
    const mm = String(Math.floor(rem / 60)).padStart(1, '0'), ss = String(Math.floor(rem % 60)).padStart(2, '0');
    const urgent = rem < 15 && g.phase === 'run';
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    // thời gian
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.roundRect(14, 14, 150, 62, 12); ctx.fill();
    ctx.fillStyle = urgent && Math.floor(g.t * 4) % 2 ? '#ff6b6b' : '#fff';
    ctx.font = '800 38px "Be Vietnam Pro", sans-serif'; ctx.fillText(`${mm}:${ss}`, 26, 58);
    ctx.fillStyle = '#ffd24a'; ctx.font = '600 12px sans-serif'; ctx.fillText('CÒN LẠI', 26, 30);
    // tốc độ
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.roundRect(14, 84, 150, 40, 12); ctx.fill();
    ctx.fillStyle = g.boost > 0 ? '#9dff7a' : g.slow > 0 ? '#7ac6ff' : '#fff';
    ctx.font = '700 20px sans-serif'; ctx.fillText(`${Math.round(g.speed * 3.6)} km/h`, 26, 111);

    // thanh tiến độ bên phải
    const bx = W - 38, by = 70, bh = Math.min(H - 160, 420);
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.roundRect(bx - 12, by - 40, 48, bh + 80, 14); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(bx + 6, by, 6, bh);
    const prog = Math.max(0, Math.min(1, g.y / TRACK));
    ctx.fillStyle = '#6bd36b'; ctx.fillRect(bx + 6, by + bh * (1 - prog), 6, bh * prog);
    ctx.font = '22px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🏫', bx + 9, by - 10);
    ctx.fillText('🚲', bx + 9, by + bh * (1 - prog) + 8);
    ctx.font = '700 12px sans-serif'; ctx.fillStyle = '#fff';
    ctx.fillText(Math.max(0, Math.round(TRACK - g.y)) + 'm', bx + 9, by + bh + 34);

    // thông báo
    if (g.msgT > 0) {
      ctx.globalAlpha = Math.min(1, g.msgT * 3);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 6;
      ctx.font = '800 38px "Be Vietnam Pro", sans-serif'; ctx.textAlign = 'center';
      ctx.strokeText(g.msg, W / 2, H * 0.3); ctx.fillText(g.msg, W / 2, H * 0.3);
      ctx.globalAlpha = 1;
    }
    // đếm ngược
    if (g.phase === 'countdown') {
      const n = Math.ceil(g.countdown);
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
      ctx.font = '800 120px "Be Vietnam Pro", sans-serif'; ctx.fillText(n >= 1 ? String(n) : 'GO', W / 2, H * 0.42);
      ctx.font = '600 18px sans-serif';
      ctx.fillText('Hãy đến trường trong 2 phút!', W / 2, H * 0.5);
      ctx.fillText('A / D hoặc ← →: đổi làn   •   W / ↑: đạp nhanh   •   S / ↓: phanh   •   Esc: thoát', W / 2, H * 0.55);
      ctx.fillStyle = '#9dff7a'; ctx.fillText('▲ vạch xanh = tăng tốc', W / 2 - 150, H * 0.62);
      ctx.fillStyle = '#9fd4ff'; ctx.fillText('● vũng nước = chậm + trơn', W / 2 + 150, H * 0.62);
    }
    // kết quả
    if (g.phase === 'done' && g.doneT > 0.6) {
      const r = g.result;
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, W, H);
      const cw = Math.min(460, W - 30), ch = 330, cx = W / 2 - cw / 2, cy = H / 2 - ch / 2;
      ctx.fillStyle = '#20232b'; ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 20); ctx.fill();
      ctx.strokeStyle = r.won ? '#ffd24a' : '#ff6b6b'; ctx.lineWidth = 3; ctx.stroke();
      ctx.textAlign = 'center'; ctx.fillStyle = r.won ? '#ffd24a' : '#ff8a8a';
      ctx.font = '800 32px "Be Vietnam Pro", sans-serif';
      ctx.fillText(r.won ? 'Đến trường rồi! 🎉' : 'Trễ học mất rồi... 😭', W / 2, cy + 56);
      ctx.fillStyle = '#fff'; ctx.font = '600 18px "Be Vietnam Pro", sans-serif';
      if (r.won) {
        const m = Math.floor(r.time / 60), s = (r.time % 60).toFixed(1).padStart(4, '0');
        ctx.fillText(`Thời gian: ${m}:${s}`, W / 2, cy + 100);
        ctx.font = '40px sans-serif'; ctx.fillText('★'.repeat(r.stars) + '☆'.repeat(3 - r.stars), W / 2, cy + 150);
      } else {
        ctx.fillText(`Còn cách trường ${Math.round(TRACK - r.distance)}m khi hết giờ`, W / 2, cy + 100);
        ctx.font = '600 15px sans-serif'; ctx.fillStyle = '#cfd3dc';
        ctx.fillText('Tránh xe, ăn vạch xanh và né vũng nước để đi nhanh hơn nhé!', W / 2, cy + 135);
      }
      ctx.fillStyle = '#cfd3dc'; ctx.font = '600 15px sans-serif';
      ctx.fillText(`Số lần va chạm: ${r.crashes}`, W / 2, cy + 185);
      // nút
      const btn = (label, bx2, key) => {
        ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.roundRect(bx2, cy + 225, 180, 54, 14); ctx.fill();
        ctx.fillStyle = '#222'; ctx.font = '800 17px "Be Vietnam Pro", sans-serif'; ctx.fillText(label, bx2 + 90, cy + 258);
        ctx.fillStyle = '#9aa0ad'; ctx.font = '600 12px sans-serif'; ctx.fillText(key, bx2 + 90, cy + 300);
      };
      btn('Chơi lại', W / 2 - 195, 'phím R'); btn('Thoát', W / 2 + 15, 'phím Esc');
      buttons = [{ x: W / 2 - 195, y: cy + 225, w: 180, h: 54, act: 'retry' }, { x: W / 2 + 15, y: cy + 225, w: 180, h: 54, act: 'exit' }];
    } else buttons = [];
  }
  let buttons = [];

  function draw() {
    ctx.save();
    if (g.shake > 0) ctx.translate((Math.random() - 0.5) * 10 * g.shake * 3, (Math.random() - 0.5) * 10 * g.shake * 3);
    drawWorld();
    g.strips.forEach((s) => { if (Math.abs(s.y - g.y) < 40) drawStrip(s); });
    g.puddles.forEach((p) => { if (Math.abs(p.y - g.y) < 40) drawPuddle(p); });
    drawSchool();
    // vật cản đứng yên / xe cộ
    g.objs.forEach((o) => { if (o.y > g.y - 30 && o.y < g.y + 45 && o.y < TRACK + 2) drawVehicle(o); });
    for (const p of g.particles) { ctx.fillStyle = p.c; ctx.globalAlpha = Math.max(0, p.life * 2); ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), 3, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    drawBike();
    ctx.restore();
    drawHUD();
  }

  function frame(ts) {
    if (!open) return;
    const dt = Math.min(0.05, (ts - last) / 1000 || 0);
    last = ts;
    update(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }

  function restart() { newRun(); stingWin.pause(); stingLose.pause(); stopMusic(); music.playbackRate = 1; playSafe(music); }

  // ---------- Điều khiển ----------
  function exit() {
    if (!open) return;
    const r = g.result || { won: false, time: g.t, distance: Math.min(TRACK, g.y), stars: 0, crashes: g.crashes };
    close();
    onExit(r);
  }
  function close() {
    open = false; cancelAnimationFrame(raf); stopMusic(); stingWin.pause(); stingLose.pause();
    root.hidden = true;
    for (const k in keys) keys[k] = false;
  }
  addEventListener('keydown', (e) => {
    if (!open) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    e.stopImmediatePropagation();
    if (e.code === 'Escape') { e.preventDefault(); exit(); return; }
    if (e.code === 'KeyR' && (g.phase === 'done' || e.shiftKey)) { restart(); return; }
    keys[e.code] = true;
  }, true);
  addEventListener('keyup', (e) => { if (open) { keys[e.code] = false; e.stopImmediatePropagation(); } }, true);
  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const b = buttons.find((b2) => x >= b2.x && x <= b2.x + b2.w && y >= b2.y && y <= b2.y + b2.h);
    if (b) { if (b.act === 'retry') restart(); else exit(); }
  });
  peBar.querySelectorAll('[data-key]').forEach((btn) => {
    const code = btn.dataset.key;
    const down = (e) => { e.preventDefault(); e.stopPropagation(); keys[code] = true; btn.classList.add('active'); if (btn.setPointerCapture) try { btn.setPointerCapture(e.pointerId); } catch {} };
    const up = (e) => { e.stopPropagation(); keys[code] = false; btn.classList.remove('active'); };
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('lostpointercapture', up);
  });
  peBar.querySelector('.bike-pe-exit').addEventListener('click', (e) => { e.stopPropagation(); exit(); });
  // cảm ứng: chạm nửa trái / phải màn hình để đổi làn (nếu chạm trực tiếp lên canvas)
  canvas.addEventListener('touchstart', (e) => { if (e.target !== canvas) return; const t = e.touches[0]; keys.KeyA = t.clientX < W / 2; keys.KeyD = t.clientX >= W / 2; keys.KeyW = true; }, { passive: true });
  canvas.addEventListener('touchend', (e) => { if (e.target !== canvas) return; keys.KeyA = keys.KeyD = keys.KeyW = false; }, { passive: true });

  return {
    start() {
      newRun(); stopMusic(); music.playbackRate = 1; playSafe(music);
      root.hidden = false; open = true;
      resize();
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    isOpen: () => open,
    close,
    // phục vụ kiểm thử
    debug: { get g() { return g; }, update, draw, newRun, keys, TRACK, TIME_LIMIT },
  };
}
