// Mini game "Ai là triệu phú": mèo MC đeo cà vạt bất ngờ xuất hiện dẫn chương trình.
// Mỗi câu 4 đáp án, 30 giây; trả lời sai hoặc hết giờ thì dừng cuộc chơi.
// Sửa câu hỏi ở src/millionaire-questions.js.
// Gắn vào cốt truyện sau này: createMillionaire(scene, root, { camera, onExit }) rồi game.start();
// onExit(result) nhận { correct, total, prize, won }.
import * as THREE from 'three';
import { createCat } from './cat.js';
import { createHuman } from './human.js';
import { QUESTIONS, QUESTIONS_PER_GAME, TIME_PER_QUESTION, SAFE_LEVELS, SHUFFLE_ANSWERS, PRIZE_TABLE } from './millionaire-questions.js';

const STAGE = new THREE.Vector3(200, 0, 0);
const CAT_X = 3.0, CAT_Z = -1.2, CAT_Y = 0.78, CAT_YAW = -0.55; // mèo MC ngồi ghế cao bên phải, quay về phía thí sinh
const CAT_SCALE = 3.4;
const LETTERS = ['A', 'B', 'C', 'D'];
const fmt = (n) => n.toLocaleString('vi-VN') + ' đ';

// ---------- Âm thanh ----------
const FILES = { intro: '/audio/mil_intro.mp3', tense: '/audio/mil_tense.mp3', lock: '/audio/mil_lock.mp3', correct: '/audio/mil_correct.mp3', wrong: '/audio/mil_wrong.mp3', win: '/audio/mil_win.mp3' };
let actx = null;
function tick(freq = 900, dur = 0.07, vol = 0.05) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'square'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
    o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + dur);
  } catch { /* không có âm thanh cũng không sao */ }
}

// ---------- Texture vẽ bằng canvas ----------
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function smokeTex() {
  return canvasTex(128, 128, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.5, 'rgba(235,235,245,0.55)'); g.addColorStop(1, 'rgba(235,235,245,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
}
function ledWallTex() {
  return canvasTex(1024, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a1450'); g.addColorStop(1, '#050a2a');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(80,140,255,0.35)'; c.lineWidth = 2;
    for (let x = -h; x < w + h; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + h, h); c.stroke(); c.beginPath(); c.moveTo(x + h, 0); c.lineTo(x, h); c.stroke(); }
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 90; i++) { c.globalAlpha = 0.2 + Math.random() * 0.6; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
    c.globalAlpha = 1;
    const lg = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, 260); lg.addColorStop(0, 'rgba(90,150,255,0.55)'); lg.addColorStop(1, 'rgba(90,150,255,0)');
    c.fillStyle = lg; c.fillRect(0, 0, w, h);
    c.textAlign = 'center'; c.fillStyle = '#ffd24a'; c.shadowColor = '#ffb300'; c.shadowBlur = 24;
    c.font = '800 70px "Be Vietnam Pro", sans-serif'; c.fillText('AI LÀ', w / 2, h / 2 - 20);
    c.font = '800 96px "Be Vietnam Pro", sans-serif'; c.fillText('TRIỆU PHÚ', w / 2, h / 2 + 80);
  });
}

function wheelTex() {
  return canvasTex(512, 512, (c, w, h) => {
    c.translate(w / 2, h / 2);
    const g = c.createRadialGradient(0, 0, 10, 0, 0, 250); g.addColorStop(0, '#1a1204'); g.addColorStop(1, '#050505');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 250, 0, 7); c.fill();
    c.strokeStyle = '#d9a82a'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 246, 0, 7); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 196, 0, 7); c.stroke();
    for (let i = 0; i < 24; i++) { c.save(); c.rotate((i / 24) * Math.PI * 2); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(60, 40, 120, 60, 196, 0); c.stroke(); c.restore(); }
    c.fillStyle = '#e8bd3a'; c.textAlign = 'center'; c.font = '800 44px "Be Vietnam Pro", sans-serif';
    c.fillText('AI LÀ', 0, -12); c.fillText('TRIỆU PHÚ', 0, 38);
  });
}

// ---------- Cà vạt ----------
function makeTie() {
  const tie = new THREE.Group();
  const red = new THREE.MeshStandardMaterial({ color: 0x15151a, roughness: 0.45 }); // cà vạt đen
  const darkRed = new THREE.MeshStandardMaterial({ color: 0x0a0a0d, roughness: 0.45 });
  const knot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.04), darkRed);
  const shape = new THREE.Shape();
  shape.moveTo(-0.035, 0); shape.lineTo(0.035, 0); shape.lineTo(0.06, -0.17); shape.lineTo(0, -0.215); shape.lineTo(-0.06, -0.17); shape.closePath();
  const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.018, bevelEnabled: false }), red);
  blade.position.set(0, -0.025, -0.008);
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x4a4a55, roughness: 0.6 });
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.075 - i * 0.012, 0.01, 0.004), stripeMat);
    s.position.set(0, -0.085 - i * 0.04, 0.012);
    tie.add(s);
  }
  tie.add(knot, blade);
  return tie;
}

export function createMillionaire(scene, root, { camera, onExit = () => {} }) {
  // ================= Sân khấu 3D =================
  const stage = new THREE.Group();
  stage.position.copy(STAGE);
  stage.visible = false;
  scene.add(stage);

  const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...extra });
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); stage.add(m); return m; };

  const black = std(0x03040a, { roughness: 0.95 });
  // sàn bóng loáng xanh, tường đen bao quanh
  add(new THREE.BoxGeometry(24, 0.2, 20), std(0x0a1245, { roughness: 0.18, metalness: 0.55 }), 0, -0.1, -4);
  add(new THREE.BoxGeometry(24, 0.2, 20), black, 0, 8, -4);
  add(new THREE.BoxGeometry(24, 8, 0.2), black, 0, 4, -9.2);
  add(new THREE.BoxGeometry(0.2, 8, 20), black, -12, 4, -4);
  add(new THREE.BoxGeometry(0.2, 8, 20), black, 12, 4, -4);
  add(new THREE.BoxGeometry(24, 8, 0.2), black, 0, 4, 6);
  // vòng sáng dưới sàn
  const ring = add(new THREE.TorusGeometry(2.7, 0.05, 8, 72), new THREE.MeshBasicMaterial({ color: 0x4aa3ff }), 0, 0.06, -2.4);
  ring.rotation.x = Math.PI / 2;
  const ring2 = add(new THREE.TorusGeometry(4.6, 0.03, 8, 72), new THREE.MeshBasicMaterial({ color: 0x2f6fe0 }), 0, 0.05, -2.4);
  ring2.rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(2.65, 2.65, 0.05, 48), std(0x0d1a66, { roughness: 0.25, metalness: 0.6 }), 0, 0.03, -2.4);
  // vạch xanh neon ngang trên tường hai bên (như trường quay thật)
  const neon = new THREE.MeshBasicMaterial({ color: 0x3d8bff });
  for (const sx of [-1, 1]) {
    add(new THREE.BoxGeometry(6.5, 0.07, 0.07), neon, sx * 7.4, 4.3, -9.0);
    add(new THREE.BoxGeometry(6.5, 0.07, 0.07), neon, sx * 7.4, 1.9, -9.0);
    for (let i = 0; i < 7; i++) add(new THREE.BoxGeometry(2.8, 0.16, 0.05), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x8f1612 : 0xc4231c }), sx * 5.4, 2.1 + i * 0.3, -8.95); // dải đỏ phía sau ghế
  }
  // hai cột đỏ cong và logo vòng quay ở giữa
  const redMat = new THREE.MeshBasicMaterial({ color: 0xe0261c });
  const edgeMat = new THREE.MeshBasicMaterial({ color: 0x1b2f9a });
  for (const sx of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(sx * 3.7, 0, -8.4), new THREE.Vector3(sx * 3.0, 2, -8.4), new THREE.Vector3(sx * 3.9, 4.2, -8.4), new THREE.Vector3(sx * 3.2, 7.4, -8.4)]);
    const pillar = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.7, 12, false), redMat); stage.add(pillar);
    const edge = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.82, 12, false), edgeMat); edge.position.z = -0.25; stage.add(edge);
  }
  add(new THREE.PlaneGeometry(5.2, 7.6), new THREE.MeshBasicMaterial({ color: 0x02030a }), 0, 3.8, -8.7);
  const logo = new THREE.Mesh(new THREE.CircleGeometry(1.9, 64), new THREE.MeshBasicMaterial({ map: wheelTex(), transparent: true }));
  logo.position.set(0, 5.0, -8.6); stage.add(logo);
  // bục V phát sáng ở giữa + mặt bàn tròn trắng
  const glow = new THREE.MeshBasicMaterial({ color: 0x7fd0ff });
  for (const sx of [-1, 1]) { const v = add(new THREE.BoxGeometry(0.28, 2.0, 0.28), glow, sx * 0.62, 0.95, -2.4); v.rotation.z = -sx * 0.42; }
  add(new THREE.CylinderGeometry(1.35, 1.15, 0.14, 40), std(0xf2f4ff, { roughness: 0.35 }), 0, 1.85, -2.4);
  add(new THREE.CylinderGeometry(0.7, 0.9, 0.5, 24), std(0x0b0f2a, { roughness: 0.4, metalness: 0.4 }), 0, 1.45, -2.4);
  add(new THREE.CylinderGeometry(1.5, 1.7, 0.2, 40), std(0x0b0f2a, { roughness: 0.3, metalness: 0.5 }), 0, 0.1, -2.4);
  // ghế cao: trái = thí sinh (học sinh), phải = MC mèo
  function stool(x, z, flip) {
    const g = new THREE.Group(); g.position.set(x, 0, z); stage.add(g);
    const m = std(0x0b0b10, { roughness: 0.5, metalness: 0.4 });
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 24), m); seat.position.y = 0.72; g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.9, 0.08), m); back.position.set(flip * 0.4, 1.2, 0); back.rotation.y = Math.PI / 2; g.add(back);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.78; const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.8, 6), std(0xaab4c8, { metalness: 0.9, roughness: 0.3 })); leg.position.set(Math.cos(a) * 0.32, 0.36, Math.sin(a) * 0.32); g.add(leg); }
    return g;
  }
  stool(-CAT_X, CAT_Z, -1); stool(CAT_X, CAT_Z, 1);
  // thí sinh: một bạn học sinh ngồi ghế trái (dựng bằng hình khối đơn giản, nhìn từ phía sau-bên)
  const kidH = createHuman({ hairStyle: 'short', shirt: 0xf6f8fb, pants: 0x1f2a44, collar: true, bag: 0x2a56c8, height: 1.62 });
  kidH.setPose('sit', 0.77);
  kidH.group.position.set(-CAT_X, 0, CAT_Z); kidH.group.rotation.y = 0.55; stage.add(kidH.group);
  kidH.holding = true; kidH.arms[-1].shoulder.rotation.x = -0.6; kidH.arms[1].shoulder.rotation.x = -0.6; kidH.arms[-1].elbow.rotation.x = -1.0; kidH.arms[1].elbow.rotation.x = -1.0;

  // đèn rọi vào mèo MC và bục giữa
  const spots = [];
  [[CAT_X + 1.2, 0xffffff, CAT_X, CAT_Y + 0.5, CAT_Z, 9], [-CAT_X - 1.2, 0xbcd0ff, -CAT_X, 1.0, CAT_Z, 6], [0, 0x6fb0ff, 0, 1.4, -2.4, 8]].forEach(([x, col, tx, ty, tz, inten]) => {
    const sp = new THREE.SpotLight(col, inten, 18, 0.5, 0.6, 1.3);
    sp.position.set(x, 7, 2.2); sp.target.position.set(tx, ty, tz);
    stage.add(sp, sp.target); spots.push(sp);
  });

  // Mèo MC
  const cat = createCat(stage, { rects: [], bounds: { minX: -1, maxX: 1, minZ: -1, maxZ: 1 }, start: { x: CAT_X, z: CAT_Z } });
  cat.group.scale.setScalar(0.001);
  const tie = makeTie();
  tie.position.set(0, 0.225, 0.31);
  tie.scale.setScalar(0.55);
  cat.accessories.add(tie);
  const S = cat.debug;
  const catPlayer = { x: CAT_X, z: CAT_Z + 2.4 }; // đủ xa để mèo không "đứng dậy nhìn", đủ gần để tiếng kêu to

  // khói "PUFF"
  const smokeMat = new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false });
  const puffs = [];
  for (let i = 0; i < 16; i++) { const s = new THREE.Sprite(smokeMat.clone()); s.visible = false; stage.add(s); puffs.push({ s, t: 9, vx: 0, vy: 0, vz: 0, size: 1 }); }
  function puff() {
    puffs.forEach((p, i) => {
      const a = (i / puffs.length) * Math.PI * 2;
      p.s.position.set(CAT_X, CAT_Y + 0.4, CAT_Z); p.vx = Math.cos(a) * (1.1 + Math.random() * 0.8); p.vz = Math.sin(a) * 0.9; p.vy = 0.4 + Math.random() * 0.9;
      p.t = 0; p.size = 1.2 + Math.random() * 1.2; p.s.visible = true;
    });
  }

  // ================= Giao diện =================
  root.textContent = '';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const blackout = el('div', 'mil-black');
  const flash = el('div', 'mil-flash');
  const shock = el('div', 'mil-shock', '?!');
  const bubble = el('div', 'mil-bubble'); bubble.hidden = true;
  const bubbleText = el('p');
  const bubbleBtn = el('button', 'mil-start', 'BẮT ĐẦU ▶'); bubbleBtn.type = 'button'; bubbleBtn.hidden = true;
  const bubbleHint = el('small', null, 'Bấm hoặc nhấn Space để tiếp');
  bubble.append(bubbleText, bubbleBtn, bubbleHint);
  const exitBtn = el('button', 'mil-exit', 'Thoát (Esc)'); exitBtn.type = 'button';
  const hud = el('div', 'mil-hud'); hud.hidden = true;
  const timerBox = el('div', 'mil-timer');
  const timerNum = el('span', null, '30');
  timerBox.append(timerNum);
  const qBox = el('div', 'mil-q');
  const qNo = el('small', 'mil-qno'); const qText = el('p', 'mil-qtext');
  qBox.append(qNo, qText);
  const answers = el('div', 'mil-answers');
  const ansBtns = LETTERS.map((L, i) => {
    const b = el('button', 'mil-ans'); b.type = 'button'; b.dataset.i = String(i);
    b.append(el('b', null, L + ':'), el('span'));
    answers.append(b); return b;
  });
  const lifelines = el('div', 'mil-lifelines');
  const ll5050 = el('button', 'mil-life', '⚖️ 50:50'); ll5050.type = 'button';
  const llFriend = el('button', 'mil-life', '📞 Hỏi người thân'); llFriend.type = 'button';
  const llAI = el('button', 'mil-life', '🤖 Hỏi AI mô phỏng'); llAI.type = 'button';
  lifelines.append(ll5050, llFriend, llAI);
  const lifeTip = el('p', 'mil-lifetip'); lifeTip.hidden = true;
  const topRow = el('div', 'mil-toprow'); topRow.append(timerBox, qBox);
  hud.append(lifelines, lifeTip, topRow, answers);
  const ladder = el('ul', 'mil-ladder'); ladder.hidden = true;
  const endCard = el('div', 'mil-end'); endCard.hidden = true;
  root.append(blackout, flash, shock, ladder, bubble, hud, exitBtn, endCard);

  // ================= Trạng thái =================
  let open = false, token = 0, phase = 'idle'; // idle | intro | ask | locked | reveal | over
  let qs = [], prizes = [], qi = 0, timeLeft = 0, lastTickSec = -1, chosen = -1, correct = 0;
  let lastResult = null, timeUp = false;
  let usedLife = { fifty: false, friend: false, ai: false };
  let eliminated = new Set();
  let shake = 0, popT = 9, jump = 0, clock = 0;
  const audios = {};
  for (const [k, url] of Object.entries(FILES)) { const a = new Audio(url); a.preload = 'auto'; if (k === 'tense') a.loop = true; audios[k] = a; }
  function stopAudio(...names) { (names.length ? names : Object.keys(audios)).forEach((n) => { audios[n].pause(); audios[n].currentTime = 0; }); }
  function play(name, vol = 0.85) { const a = audios[name]; a.currentTime = 0; a.volume = vol; const p = a.play(); if (p && p.catch) p.catch(() => {}); }

  const wait = (ms) => new Promise((res, rej) => { const my = token; setTimeout(() => (my === token ? res() : rej(new Error('cancel'))), ms); });
  let skipResolve = null;
  // Hiện lời MC. ms = 0 và không có nút: hiện rồi đi tiếp ngay (lời vẫn nằm đó tới khi bị ẩn).
  function say(text, ms = 2600, { button = false } = {}) {
    bubble.hidden = false; bubbleText.textContent = text; bubbleBtn.hidden = !button; bubbleHint.hidden = button || ms === 0;
    bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop');
    return new Promise((res, rej) => {
      const my = token; let done = false, tm = 0;
      const finish = () => { if (done) return; done = true; skipResolve = null; clearTimeout(tm); if (my === token) res(); else rej(new Error('cancel')); };
      if (!button) tm = setTimeout(finish, ms);
      skipResolve = ms === 0 && !button ? null : finish;
    });
  }
  bubble.addEventListener('click', () => { if (skipResolve && bubbleBtn.hidden) skipResolve(); });
  bubbleBtn.addEventListener('click', (e) => { e.stopPropagation(); if (skipResolve) skipResolve(); });

  function buildQuestions() {
    // bốc ngẫu nhiên N câu từ ngân hàng câu hỏi
    const pool = QUESTIONS.slice().sort(() => Math.random() - 0.5).slice(0, Math.min(QUESTIONS_PER_GAME, PRIZE_TABLE.length, QUESTIONS.length));
    const list = pool.map((q) => {
      let order = [0, 1, 2, 3];
      if (SHUFFLE_ANSWERS) order = order.sort(() => Math.random() - 0.5);
      return { q: q.q, a: order.map((i) => q.a[i]), correct: order.indexOf(q.correct) };
    });
    const N = list.length;
    const pr = list.map((_, i) => PRIZE_TABLE[N === 1 ? 0 : Math.round((i * (PRIZE_TABLE.length - 1)) / (N - 1))]);
    return { list, pr };
  }
  const isSafe = (i) => SAFE_LEVELS.includes(i + 1) && i + 1 < qs.length;
  function prizeAfterLoss(cleared) { // tiền nhận khi dừng sau khi qua `cleared` câu: lấy mốc an toàn gần nhất
    for (let i = cleared - 1; i >= 0; i--) if (isSafe(i)) return prizes[i];
    return 0;
  }
  function renderLadder() {
    ladder.textContent = '';
    for (let i = qs.length - 1; i >= 0; i--) {
      const li = el('li');
      li.append(el('span', 'n', String(i + 1)), el('span', 'p', fmt(prizes[i])));
      if (isSafe(i) || i === qs.length - 1) li.classList.add('safe');
      if (i === qi && phase !== 'over') li.classList.add('cur');
      if (i < correct) li.classList.add('done');
      ladder.append(li);
    }
  }

  // ================= Diễn biến =================
  async function intro() {
    phase = 'intro';
    stage.visible = true;
    cat.group.scale.setScalar(0.001);
    blackout.style.transition = 'none'; blackout.style.opacity = '1';
    play('intro', 0.9);
    await wait(2300);
    for (const o of [0.55, 1, 0.3, 1, 0.7, 1]) { blackout.style.opacity = String(o); await wait(110); } // đèn chập chờn
    await wait(120);
    // PUFF! mèo hiện ra, nhân vật chính giật mình
    blackout.style.opacity = '0'; flash.style.transition = 'none'; flash.style.opacity = '1';
    requestAnimationFrame(() => { flash.style.transition = 'opacity .9s'; flash.style.opacity = '0'; });
    puff(); cat.meow('meow2', 1); shake = 0.9; popT = 0;
    shock.classList.remove('go'); void shock.offsetWidth; shock.classList.add('go');
    await wait(1700);
    await say('Meoooow~! Chào mừng đến với «AI LÀ TRIỆU PHÚ – THỬ THÁCH KIẾN THỨC VÀ TƯ DUY»!', 3200); cat.meow('mew', 1);
    await say('Đúng vậy, MC hôm nay là ta đây! Ngoài 30 giây mỗi câu, bạn có 3 quyền trợ giúp: 50:50, Hỏi người thân và Hỏi AI mô phỏng.', 4200); cat.meow('meow1', 1);
    await say('Nhớ kỹ: AI trả lời rất tự tin nhưng không phải lúc nào cũng đúng 100%, bạn phải tự kiểm chứng nhé!', 4200);
    await say('Sẵn sàng chưa nào? Bấm BẮT ĐẦU nhé!', 0, { button: true });
    bubble.hidden = true;
    stopAudio('intro');
    await askLoop();
  }

  async function askLoop() {
    ladder.hidden = false;
    for (qi = 0; qi < qs.length; qi++) {
      const q = qs[qi];
      phase = 'ask'; chosen = -1; timeUp = false; eliminated = new Set();
      lifeTip.hidden = true; lifeTip.textContent = '';
      ll5050.disabled = usedLife.fifty;
      llFriend.disabled = usedLife.friend;
      llAI.disabled = usedLife.ai;
      renderLadder();
      qNo.textContent = `Câu ${qi + 1} / ${qs.length}  •  ${fmt(prizes[qi])}`;
      qText.textContent = q.q;
      ansBtns.forEach((b, i) => { b.className = 'mil-ans'; b.disabled = false; b.querySelector('span').textContent = q.a[i]; });
      hud.hidden = false; hud.classList.remove('in'); void hud.offsetWidth; hud.classList.add('in');
      timeLeft = TIME_PER_QUESTION; lastTickSec = -1;
      timerBox.classList.remove('urgent');
      play('tense', 0.55);
      // chờ người chơi chọn (phase đổi sang 'locked') hoặc hết giờ (update tự đổi)
      await new Promise((res, rej) => {
        const my = token;
        const iv = setInterval(() => { if (my !== token) { clearInterval(iv); rej(new Error('cancel')); } else if (phase !== 'ask') { clearInterval(iv); res(); } }, 50);
      });
      stopAudio('tense');
      ansBtns.forEach((b) => { b.disabled = true; });
      if (chosen >= 0) {
        ansBtns[chosen].classList.add('locked');
        say(['Đáp án cuối cùng của bạn là vậy chứ?', 'Bạn có chắc không đấy? Meo...', 'Hồi hộp quá! Cùng xem nào...'][qi % 3], 0);
        play('lock', 0.85);
        await wait(2500);
      } else {
        say('Hết giờ rồi! Meo meo...', 0);
        await wait(900);
      }
      bubble.hidden = true;
      phase = 'reveal';
      const ok = chosen === q.correct;
      ansBtns[q.correct].classList.remove('locked'); ansBtns[q.correct].classList.add('right');
      if (chosen >= 0 && !ok) { ansBtns[chosen].classList.remove('locked'); ansBtns[chosen].classList.add('wrong'); }
      if (ok) {
        correct++; renderLadder();
        play('correct'); reactHappy();
        await wait(2600);
      } else {
        play('wrong'); reactSad();
        await wait(3200);
        return gameOver(false);
      }
    }
    gameOver(true);
  }

  function reactHappy() { cat.pet(); S.petCount = 0; cat.meow(Math.random() < 0.5 ? 'meow3' : 'mew', 1); jump = 0.0001; }
  function reactSad() { S.state = 'dizzy'; S.timer = 2.2; cat.meow('meow1', 1); }

  function gameOver(won) {
    phase = 'over'; hud.hidden = true; ladder.hidden = true; bubble.hidden = true;
    stopAudio('tense', 'lock');
    const prize = won ? prizes[prizes.length - 1] : prizeAfterLoss(correct);
    if (won) { play('win'); cat.pet(); S.petCount = 0; jump = 0.0001; }
    endCard.textContent = '';
    endCard.append(
      el('h2', null, won ? '🎉 Bạn là TRIỆU PHÚ! 🎉' : timeUp ? '⏰ Hết giờ!' : '😿 Rất tiếc, sai rồi!'),
      el('p', 'big', `Bạn trả lời đúng ${correct} / ${qs.length} câu`),
      el('p', 'prize', 'Tiền thưởng: ' + fmt(prize)),
      el('p', 'mc', won ? '“Meo! Ta chưa từng thấy ai giỏi thế này!” — Mèo MC' : '“Đừng buồn, hãy thử lại nhé!” — Mèo MC'),
    );
    const row = el('div', 'mil-endbtns');
    const again = el('button', 'mil-btn', 'Chơi lại'); again.type = 'button';
    const quit = el('button', 'mil-btn alt', 'Xem kết quả'); quit.type = 'button';
    again.addEventListener('click', () => start());
    quit.addEventListener('click', () => exit());
    row.append(again, quit); endCard.append(row);
    endCard.hidden = false;
    lastResult = { correct, total: qs.length, prize, won, usedAI: usedLife.ai };
  }

  function showTip(text) {
    lifeTip.textContent = text;
    lifeTip.hidden = false;
  }

  ll5050.addEventListener('click', () => {
    if (phase !== 'ask' || usedLife.fifty) return;
    usedLife.fifty = true; ll5050.disabled = true;
    const q = qs[qi];
    const wrongs = [0, 1, 2, 3].filter((i) => i !== q.correct).sort(() => Math.random() - 0.5).slice(0, 2);
    wrongs.forEach((i) => {
      eliminated.add(i);
      ansBtns[i].disabled = true;
      ansBtns[i].classList.add('elim');
    });
    showTip('⚖️ 50:50 đã loại bỏ 2 đáp án sai!');
  });

  llFriend.addEventListener('click', () => {
    if (phase !== 'ask' || usedLife.friend) return;
    usedLife.friend = true; llFriend.disabled = true;
    const q = qs[qi];
    const avail = [0, 1, 2, 3].filter((i) => !eliminated.has(i));
    const right = Math.random() < 0.88;
    const pick = right ? q.correct : (avail.find((i) => i !== q.correct) ?? q.correct);
    showTip(`📞 Bố & Tuấn gợi ý: "Mình nhớ câu này nghiêng về phương án ${LETTERS[pick]}, nhưng bạn đọc kỹ lại trước khi chốt nhé!"`);
  });

  llAI.addEventListener('click', () => {
    if (phase !== 'ask' || usedLife.ai) return;
    usedLife.ai = true; llAI.disabled = true;
    const q = qs[qi];
    const avail = [0, 1, 2, 3].filter((i) => !eliminated.has(i));
    const hallucinate = Math.random() < 0.28;
    const pick = hallucinate ? (avail.find((i) => i !== q.correct) ?? q.correct) : q.correct;
    showTip(`🤖 AI mô phỏng (98% tự tin): "Đáp án chắc chắn là ${LETTERS[pick]}!" · Mèo MC: "Meo~ Hãy tự kiểm chứng lại nhé!"`);
  });

  function choose(i) {
    if (phase !== 'ask' || i < 0 || i > 3 || eliminated.has(i)) return;
    chosen = i; timeUp = false; phase = 'locked';
  }
  ansBtns.forEach((b) => b.addEventListener('click', () => choose(Number(b.dataset.i))));

  // ================= Mỗi khung hình =================
  const camBase = new THREE.Vector3(0.9, 1.5, 3.4), lookAt = new THREE.Vector3(0.8, 0.85, -2.2);
  function update(dt) {
    if (!open) return;
    clock += dt;
    if (phase === 'ask') {
      timeLeft -= dt;
      const sec = Math.max(0, Math.ceil(timeLeft));
      timerNum.textContent = String(sec);
      timerBox.classList.toggle('urgent', timeLeft <= 10);
      timerBox.style.setProperty('--p', String(Math.max(0, timeLeft / TIME_PER_QUESTION)));
      if (sec !== lastTickSec) { lastTickSec = sec; if (sec <= 10 && sec > 0) tick(sec <= 5 ? 1200 : 800); }
      if (timeLeft <= 0) { timeUp = true; chosen = -1; phase = 'locked'; }
    }
    cat.update(dt, catPlayer);
    kidH.update(clock, { phase: 1 });
    // xuất hiện: phóng to có nảy + xoay vòng
    if (popT < 1.2) {
      popT += dt; const t = Math.min(1, popT / 0.9);
      const e = 1 - Math.pow(1 - t, 3), over = 1 + Math.sin(t * Math.PI) * 0.25;
      cat.group.scale.setScalar(Math.max(0.001, CAT_SCALE * e * over));
      S.spinAngle = (1 - e) * Math.PI * 6;
    } else if (popT < 9) { cat.group.scale.setScalar(CAT_SCALE); if (S.state !== 'spin') S.spinAngle = 0; popT = 9; }
    if (jump > 0) { jump += dt; cat.group.position.y = CAT_Y + Math.abs(Math.sin(jump * Math.PI * 3)) * 0.18 * Math.max(0, 1 - jump / 1.4); if (jump > 1.4) jump = 0; } else cat.group.position.y = CAT_Y;
    puffs.forEach((p) => {
      if (p.t >= 1.6) { p.s.visible = false; return; }
      p.t += dt; p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt;
      const k = p.t / 1.6; p.s.scale.setScalar(p.size * (0.5 + k * 2.2)); p.s.material.opacity = Math.max(0, 1 - k);
    });
    ring.material.color.setHSL(0.58 + Math.sin(clock * 0.8) * 0.04, 1, 0.6);
    if (shake > 0) shake = Math.max(0, shake - dt);
    const sk = shake * 0.12;
    camera.position.set(STAGE.x + camBase.x + Math.sin(clock * 0.4) * 0.12 + (Math.random() - 0.5) * sk, camBase.y + (Math.random() - 0.5) * sk, camBase.z + Math.cos(clock * 0.3) * 0.06);
    camera.lookAt(STAGE.x + lookAt.x, lookAt.y, lookAt.z);
  }

  // ================= Điều khiển =================
  function exit() {
    if (!open) return;
    const r = lastResult
      ? { ...lastResult, completed: true }
      : { correct, total: qs.length, prize: prizeAfterLoss(correct), won: false, completed: false };
    close();
    onExit(r);
  }
  function close() {
    open = false; token++; phase = 'idle';
    stopAudio(); cat.stopSounds(); cat.setHosted(false, CAT_X, CAT_Z, CAT_YAW);
    stage.visible = false; root.hidden = true; skipResolve = null;
  }
  addEventListener('keydown', (e) => {
    if (!open) return;
    e.stopImmediatePropagation();
    if (e.code === 'Escape') { e.preventDefault(); exit(); return; }
    if (e.repeat) return;
    if ((e.code === 'Space' || e.code === 'Enter') && skipResolve) { e.preventDefault(); skipResolve(); return; }
    const m = /^(?:Key([A-D])|Digit([1-4])|Numpad([1-4]))$/.exec(e.code);
    if (m) choose(m[1] ? LETTERS.indexOf(m[1]) : Number(m[2] || m[3]) - 1);
  }, true);
  exitBtn.addEventListener('click', exit);

  function start() {
    token++; // hủy mọi chuỗi cũ
    stopAudio();
    const b = buildQuestions(); qs = b.list; prizes = b.pr;
    open = true; lastResult = null; timeUp = false; shake = 0; popT = 9; jump = 0; correct = 0; qi = 0;
    usedLife = { fifty: false, friend: false, ai: false }; eliminated = new Set(); lifeTip.hidden = true;
    root.hidden = false; endCard.hidden = true; hud.hidden = true; ladder.hidden = true; bubble.hidden = true;
    cat.reset(); cat.setHosted(true, CAT_X, CAT_Z, CAT_YAW);
    cat.group.position.y = CAT_Y;
    intro().catch(() => { /* bị hủy giữa chừng */ });
  }

  return { start, update, isOpen: () => open, close, debug: { choose, get phase() { return phase; }, get timeLeft() { return timeLeft; }, set timeLeft(v) { timeLeft = v; }, cat, tie, camBase, lookAt, S, get qi() { return qi; }, get qs() { return qs; } } };
}
