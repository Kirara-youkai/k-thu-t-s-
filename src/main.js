// Điểm khởi động: ghép thế giới 3D, nhân vật, hộp thoại Undertale, cốt truyện và các mini-game.
import * as THREE from 'three';
import { createScene } from './scene.js';
import { createRoom, ROOM } from './room.js';
import { createPlayer } from './player.js';
import { createUI } from './ui.js';
import { createDesktop } from './desktop.js';
import { createNotebook } from './notebook.js';
import { setScene, playStep, playJump, playLand, playAlarm } from './audio.js';
import { setMusicPlace, showMusicCard } from './music.js';
import { createStory } from './story.js';
import { createClassroom } from './classroom.js';
import { createHouse } from './house.js';
import { createSchool } from './school.js';
import { createBikeGame } from './bikegame.js';
import { createMillionaire } from './millionaire.js';
import { createCat } from './cat.js';
import { createTravelMenu } from './travel.js';
import { createMidterm } from './midterm.js';
import { createDialogBox } from './dialogbox.js';
import { imageURL } from './images.js';

const { scene, camera, renderer, setTimeOfDay: setSceneTime } = createScene();
const room = createRoom(scene);
const house = createHouse(scene, { roomColliders: room.colliders });
const school = createSchool(scene);
const player = createPlayer(camera, renderer.domElement, {
  bounds: house.bounds,
  colliders: house.colliders,
  sounds: { onStep: playStep, onJump: playJump, onLand: playLand },
});

const $ = (id) => document.getElementById(id);
const hintEl = $('hint');
const promptEl = $('prompt');
const screenEl = $('laptop-screen');
const desktop = createDesktop($('desktop-os'));
const notebook = createNotebook($('notebook-ui'));
const notebookEl = $('notebook-screen');
const switchBtn = $('switch-btn');
const promptText = $('prompt-text');
const questEl = $('quest');
const fadeEl = $('fade');
const fadeText = $('fade-text');
const paperEl = $('paper-screen');
const endingEl = $('ending-screen');
const classroom = createClassroom(scene);
const midterm = createMidterm(paperEl);
const travelEl = $('travel');
const crosshairEl = $('crosshair');
const dialog = createDialogBox($('dialog-ui'));

// Con mèo sống trong phòng ngủ
const cat = createCat(scene, { rects: room.colliders, bounds: ROOM, start: { x: -0.2, z: 0.6 } });
function hideClassroom() { classroom.setVisible(false); }

// Ba không gian người chơi đi lại được: nhà, trường học và lớp học (tầng 2)
const HOME_WORLD = { bounds: house.bounds, colliders: house.colliders, spawn: { x: 0.3, z: 1.2, yaw: 0 } };
const SCHOOL_WORLD = { bounds: school.bounds, colliders: school.colliders, spawn: school.spawn };
const CLASS_WORLD = { bounds: classroom.bounds, colliders: classroom.colliders, spawn: classroom.spawn };
let place = 'home'; // 'home' | 'school' | 'class'

function setPlace(id) {
  place = id;
  school.setVisible(id === 'school');
  if (id === 'class') { classroom.setMode('free'); classroom.setVisible(true); }
  else if (state !== 'classroom') classroom.setVisible(false);
  player.setWorld(id === 'school' ? SCHOOL_WORLD : id === 'class' ? CLASS_WORLD : HOME_WORLD);
  story.onEnterPlace(id);
}

const HINT_PLAY = 'Bấm vào cảnh để xoay góc nhìn. W A S D đi, Shift chạy, Space nhảy. F: dùng laptop, nói chuyện với Bố/Mẹ, mở cửa, kiểm tra xe đạp, xoa đầu mèo. Ra cổng sân nhà để đến trường (ban ngày). Esc thả chuột.';
const HINT_SCHOOL = 'W A S D đi, Shift chạy, Space nhảy. F: trò chuyện với thầy cô/bạn bè (tìm biểu tượng vàng !) hoặc vào LỚP 10A7 (tầng 2 tòa B, phòng thứ 2 từ phải qua). Ra cổng trường để về nhà. Esc thả chuột.';
const HINT_FREECLASS = 'Lớp học tầng 2 của bạn. W A S D đi lại, nhấn F để trò chuyện với Thầy T, Cô H, Tuấn, Hùng, Bạn N. Bước ra cửa sau lớp (góc phải) để quay lại hành lang tầng 2. Esc thả chuột.';
const HINT_CLASS = 'Làm bài thi cuối học kỳ trên tờ giấy. Cuộn để xem hết 80 câu, bấm Nộp bài khi làm xong.';
const HINT_LAPTOP = 'E (khi không đang gõ) hoặc nút bên dưới: chuyển sang ghi bài vào vở. Esc: rời khỏi bàn học.';
const HINT_NOTEBOOK = 'Bấm vào trang vở để viết. E (khi không đang gõ) hoặc nút bên dưới: quay lại laptop. Esc: rời khỏi bàn học.';

// 'menu' | 'playing' | 'moving' | 'laptop' | 'notebook' | 'travel' | 'cutscene' | 'classroom'
let state = 'menu';

// ---------- Camera tween ----------
const tmpCam = new THREE.PerspectiveCamera();
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function poseFacing(pos, target, up = [0, 1, 0]) {
  tmpCam.up.set(...up);
  tmpCam.position.copy(pos);
  tmpCam.lookAt(target);
  tmpCam.up.set(0, 1, 0);
  return { pos: pos.clone(), quat: tmpCam.quaternion.clone() };
}

let tween = null;
function startTween(to, dur, done) {
  tween = { fromPos: camera.position.clone(), fromQuat: camera.quaternion.clone(), to, t: 0, dur, done };
}
function stepTween(dt) {
  tween.t = Math.min(1, tween.t + dt / tween.dur);
  const e = easeInOut(tween.t);
  camera.position.lerpVectors(tween.fromPos, tween.to.pos, e);
  camera.quaternion.slerpQuaternions(tween.fromQuat, tween.to.quat, e);
  if (tween.t >= 1) {
    const done = tween.done;
    tween = null;
    if (done) done();
  }
}

// ---------- Ngồi vào bàn học ----------
const CHAIR = { x: 0.4, z: -0.95 };
let poses = null;

function nearDesk() {
  const p = player.getPosition();
  return Math.hypot(p.x - CHAIR.x, p.z - CHAIR.z) < 1.5 && p.feet < 0.3;
}

function nearBed() {
  const p = player.getPosition();
  const dx = Math.max(Math.abs(p.x + 1.9) - 0.6, 0);
  const dz = Math.max(Math.abs(p.z + 1.0) - 1.0, 0);
  return Math.hypot(dx, dz) < 0.9 && p.feet < 1.5;
}

function placeOverlay(mesh, hw, hh, containerEl, innerEl, designWidth) {
  camera.updateMatrixWorld();
  mesh.updateWorldMatrix(true, false);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  [[-hw, hh], [hw, hh], [hw, -hh], [-hw, -hh]].forEach(([cx, cy]) => {
    const v = mesh.localToWorld(new THREE.Vector3(cx, cy, 0)).project(camera);
    const sx = (v.x * 0.5 + 0.5) * innerWidth;
    const sy = (-v.y * 0.5 + 0.5) * innerHeight;
    minX = Math.min(minX, sx); maxX = Math.max(maxX, sx);
    minY = Math.min(minY, sy); maxY = Math.max(maxY, sy);
  });
  Object.assign(containerEl.style, {
    left: minX + 'px', top: minY + 'px', width: (maxX - minX) + 'px', height: (maxY - minY) + 'px',
  });
  innerEl.style.transform = 'scale(' + (maxX - minX) / designWidth + ')';
}
const placeScreen = () => placeOverlay(room.laptop.display, 0.152, 0.095, screenEl, $('desktop-os'), 960);
const placeNotebook = () => placeOverlay(room.notebook.spread, 0.17, 0.1025, notebookEl, $('notebook-ui'), 1020);

function enterLaptop() {
  state = 'moving';
  player.setEnabled(false);
  document.exitPointerLock();
  promptEl.hidden = true;
  hintEl.textContent = HINT_LAPTOP;

  scene.updateMatrixWorld(true);
  const center = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const nbCenter = new THREE.Vector3();
  room.laptop.display.getWorldPosition(center);
  room.laptop.display.getWorldDirection(normal);
  room.notebook.spread.getWorldPosition(nbCenter);

  poses = {
    seated: poseFacing(new THREE.Vector3(CHAIR.x, 1.15, -1.0), center),
    close: poseFacing(center.clone().addScaledVector(normal, 0.2), center),
    notebook: poseFacing(nbCenter.clone().add(new THREE.Vector3(0, 0.21, 0)), nbCenter, [0, 0, -1]),
    standing: poseFacing(new THREE.Vector3(CHAIR.x, 1.7, -0.3), new THREE.Vector3(CHAIR.x, 1.7, -3)),
  };

  startTween(poses.seated, 1.4, () => startTween(poses.close, 1.0, () => arrive('laptop')));
}

function hideOverlay(view) {
  if (view === 'laptop') { screenEl.classList.remove('on'); desktop.close(); }
  else if (view === 'notebook') { notebookEl.classList.remove('on'); notebook.close(); }
  switchBtn.hidden = true;
}

function arrive(view) {
  state = view;
  if (view === 'laptop') { placeScreen(); screenEl.classList.add('on'); desktop.open(); }
  else { placeNotebook(); notebookEl.classList.add('on'); notebook.open(); }
  hintEl.textContent = view === 'laptop' ? HINT_LAPTOP : HINT_NOTEBOOK;
  switchBtn.querySelector('span').textContent = view === 'laptop' ? 'Ghi bài vào vở' : 'Quay lại laptop';
  switchBtn.hidden = false;
}

function switchView() {
  if (state !== 'laptop' && state !== 'notebook') return;
  const to = state === 'laptop' ? 'notebook' : 'laptop';
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  hideOverlay(state);
  state = 'moving';
  startTween(poses.seated, 0.6, () =>
    startTween(to === 'notebook' ? poses.notebook : poses.close, 0.9, () => arrive(to)));
}

function leaveLaptop() {
  if (state !== 'laptop' && state !== 'notebook') return;
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  hideOverlay(state);
  state = 'moving';
  startTween(poses.seated, 0.9, () =>
    startTween(poses.standing, 1.2, () => {
      player.setPose(CHAIR.x, -0.3, 0, 0);
      player.setEnabled(true);
      state = 'playing';
      hintEl.textContent = HINT_PLAY;
      const p = renderer.domElement.requestPointerLock();
      if (p && p.catch) p.catch(() => {});
    }));
}

const isTyping = (t) => t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);

addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const atDesk = state === 'laptop' || state === 'notebook';
  if (e.code === 'KeyF' && state === 'playing') {
    const pp = player.getPosition();
    if (place === 'home') {
      const door = nearDoor();
      const npc = house.nearestNpc(pp);
      if (story.canSleep() && nearBed()) story.sleep();
      else if (nearDesk()) enterLaptop();
      else if (npc && !door) talkToNpc(npc);
      else if (door) house.toggleDoor(door, pp);
      else if (house.nearBike(pp)) inspectBike();
      else if (catInReach()) cat.pet();
    } else if (place === 'school') {
      const npc = school.nearestNpc(pp);
      if (npc) talkToNpc(npc);
      else if (school.atClassDoor(pp)) goClass(true);
    } else if (place === 'class') {
      const npc = classroom.nearestNpc(pp);
      if (npc) talkToNpc(npc);
    }
  } else if (e.code === 'KeyE' && atDesk && !isTyping(e.target) && !e.ctrlKey && !e.metaKey && !e.altKey) switchView();
  else if (e.code === 'Escape' && atDesk) leaveLaptop();
});
switchBtn.addEventListener('click', switchView);
addEventListener('resize', () => {
  if (state === 'laptop') placeScreen();
  else if (state === 'notebook') placeNotebook();
});

function resetLaptopUI() {
  tween = null;
  screenEl.classList.remove('on');
  desktop.close();
  notebookEl.classList.remove('on');
  notebook.close();
  switchBtn.hidden = true;
  promptEl.hidden = true;
}

// ---------- Chuyển cảnh & Hộp thoại Undertale ----------
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const setCutscene = (on) => document.body.classList.toggle('cutscene', on);
const tweenTo = (to, dur) => new Promise((res) => startTween(to, dur, res));

let bikeResolver = null;
let milResolver = null;
let alarmShake = 0;

async function blackIn(ms = 1200) {
  state = 'cutscene';
  player.setEnabled(false);
  promptEl.hidden = true;
  setCutscene(true);
  fadeEl.style.transitionDuration = ms + 'ms';
  fadeEl.classList.add('on');
  await wait(ms + 50);
}
async function blackOut(ms = 1200) {
  fadeEl.style.transitionDuration = ms + 'ms';
  fadeEl.classList.remove('on');
  await wait(ms + 50);
}
async function caption(text) {
  fadeText.textContent = text;
  fadeText.classList.add('on');
  await wait(1200 + 2100);
  fadeText.classList.remove('on');
  await wait(1100);
}

function setQuest(model) {
  if (!model) { questEl.hidden = true; questEl.innerHTML = ''; return; }
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lastTodo = model.items.map((i) => i.done).lastIndexOf(false);
  questEl.innerHTML = '<h4>' + esc(model.title) + '</h4><ul>' +
    model.items.map((it, i) => '<li class="' + (it.done ? 'done' : i === lastTodo ? 'now' : '') + '">' + esc(it.text) + '</li>').join('') + '</ul>';
  questEl.hidden = false;
}

function cleanScenes() {
  resetLaptopUI();
  dialog.close();
  document.body.classList.remove('in-dialog');
  alarmShake = 0;
  if (bikeResolver) { const r = bikeResolver; bikeResolver = null; r({ won: false, crashes: 0 }); }
  if (milResolver) { const r = milResolver; milResolver = null; r({ correct: 0, total: 15, prize: 0, won: false }); }
  if (bike.isOpen()) bike.close();
  if (millionaire.isOpen()) millionaire.close();
  tween = null;
  moveToken++;
  travel.hide();
  place = 'home';
  school.setVisible(false);
  house.resetDoors();
  syncActors(null);
  cat.reset();
  crosshairEl.hidden = true;
  midterm.close();
  hideClassroom();
  endingEl.hidden = true;
  fadeEl.style.transitionDuration = '0ms';
  fadeEl.classList.remove('on');
  fadeText.classList.remove('on');
  setCutscene(false);
}

// Hộp thoại Undertale (chuỗi lời thoại hoặc lựa chọn rẽ nhánh)
async function dialogSay(lines) {
  const wasPlaying = state === 'playing';
  if (wasPlaying) state = 'cutscene';
  player.setEnabled(false);
  document.exitPointerLock();
  promptEl.hidden = true;
  crosshairEl.hidden = true;
  document.body.classList.add('in-dialog');
  try {
    await dialog.say(lines);
  } finally {
    document.body.classList.remove('in-dialog');
    if (wasPlaying && state === 'cutscene' && endingEl.hidden && !travel.isOpen()) {
      resumePlay();
    }
  }
}

async function dialogChoose(cfg) {
  const wasPlaying = state === 'playing';
  if (wasPlaying) state = 'cutscene';
  player.setEnabled(false);
  document.exitPointerLock();
  promptEl.hidden = true;
  crosshairEl.hidden = true;
  document.body.classList.add('in-dialog');
  try {
    return await dialog.choose(cfg);
  } finally {
    document.body.classList.remove('in-dialog');
    if (wasPlaying && state === 'cutscene' && endingEl.hidden && !travel.isOpen()) {
      resumePlay();
    }
  }
}

function applyTimeOfDay(period = 'morning') {
  setSceneTime(period);
  room.setTimeOfDay(period);
  house.setTimeOfDay(period);
  school.setTimeOfDay(period);
  classroom.setTimeOfDay(period);
}

function syncActors(S, { gateBriefing = false } = {}) {
  house.resetNpcStates();
  school.resetNpcStates();
  classroom.resetNpcStates();
  if (!S) return;
  const f = S.flags || {};
  const st = S.stats || { IQ: 50, AD: 30, TR: 50, RISK: 0 };
  const step = S.step || '';

  // Nhà (Mẹ, Bố)
  if (step === 'p1_home') {
    house.setNpcState('mom', { marker: f.ev_proMom ? 'chat' : 'quest' });
    house.setNpcState('dad', { marker: f.ev_proDad ? null : 'chat' });
  } else if (S.day === 2 && /^d2_(check|exam|react|sleep)$/.test(step) && !f.ev_mom) {
    house.setNpcState('mom', { marker: 'quest' });
  } else if (S.day === 3 && /^d3_(check|exam|react|sleep)$/.test(step) && !f.ev_momTalk) {
    house.setNpcState('mom', { marker: 'quest' });
  }
  if (f.snapped) house.setNpcState('mom', { action: 'sad' });

  // Trường học
  if (gateBriefing) {
    school.setNpcState('teacher', { pos: [23.0, 0, 41.2], rotY: 0, action: 'think', marker: 'quest' });
    school.setNpcState('tuan', { pos: [24.5, 0, 41.6], rotY: -0.25, action: 'idle' });
  } else if (step === 'p1_school') {
    school.setNpcState('tuan', { action: 'wave', marker: f.ev_proTuan ? 'chat' : 'quest' });
    school.setNpcState('ban_n', { action: 'read', marker: 'chat' });
    school.setNpcState('co_h', { marker: 'chat' });
    school.setNpcState('hung', { marker: 'chat' });
    school.setNpcState('teacher', { marker: 'chat' });
  } else if (step === 'd2_class') {
    school.setNpcState('teacher', { visible: false });
    school.setNpcState('tuan', { visible: false });
    school.setNpcState('hung', { marker: 'chat' });
    school.setNpcState('ban_n', { action: 'read', marker: 'chat' });
    school.setNpcState('co_h', { marker: 'chat' });
  } else if (step === 'd3_campus') {
    const tuanMood = (st.AD >= 45 || f.gaveAnswer || f.trustedAI || f.ignoredBff) ? 'sad' : 'think';
    school.setNpcState('tuan', { action: tuanMood, marker: f.ev_friend ? 'chat' : 'quest' });
    school.setNpcState('co_h', { visible: false });
    school.setNpcState('ban_n', { visible: false });
  } else {
    if (f.ignoredBff) school.setNpcState('tuan', { action: 'sad' });
    if (f.sentMeme) school.setNpcState('ban_n', { action: 'sad' });
  }

  // Lớp 10A7
  if (step === 'p1_class') {
    classroom.setNpcState('teacher', { marker: 'quest' });
    classroom.setNpcState('co_h', { marker: 'chat' });
    classroom.setNpcState('hung', { marker: 'chat' });
    classroom.setNpcState('ban_n', { action: 'read', marker: 'chat' });
    classroom.setNpcState('tuan', { action: 'wave', marker: 'chat' });
  } else if (step === 'd2_class') {
    classroom.setNpcState('teacher', { marker: f.ev_c1_teacherDone ? null : 'quest' });
    classroom.setNpcState('tuan', { action: f.ev_bffHelp ? 'idle' : 'think', marker: f.ev_bffHelp ? null : 'quest' });
    classroom.setNpcState('co_h', { marker: 'chat' });
    classroom.setNpcState('hung', { marker: 'chat' });
    classroom.setNpcState('ban_n', { action: 'read', marker: 'chat' });
  } else if (step === 'd3_campus') {
    classroom.setNpcState('tuan', { visible: false });
    classroom.setNpcState('co_h', { marker: f.ev_teacher ? null : 'quest' });
    classroom.setNpcState('ban_n', { action: f.sentMeme ? 'sad' : 'read', marker: f.ev_mate ? null : 'quest' });
  } else {
    if (f.ignoredBff) classroom.setNpcState('tuan', { action: 'sad' });
    if (f.sentMeme) classroom.setNpcState('ban_n', { action: 'sad' });
  }
}

const stage = {
  say: dialogSay,
  choose: dialogChoose,
  setQuest,
  setTimeOfDay: applyTimeOfDay,
  syncActors,
  resumePlay,
  refreshBrowser: () => desktop.refreshBrowser(),
  async exitLaptopToFloor() {
    tween = null;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    screenEl.classList.remove('on');
    desktop.close();
    notebookEl.classList.remove('on');
    notebook.close();
    switchBtn.hidden = true;
    promptEl.hidden = true;
    state = 'cutscene';
    player.setPose(CHAIR.x, -0.3, 0, 0);
    player.setEnabled(false);
    document.exitPointerLock();
  },
  blackIn,
  blackOut,
  caption,

  async lieDown() {
    state = 'cutscene';
    setCutscene(true);
    player.setEnabled(false);
    document.exitPointerLock();
    promptEl.hidden = true;
    const sit = poseFacing(new THREE.Vector3(-1.2, 1.2, -0.9), new THREE.Vector3(-1.9, 0.6, -0.9));
    const lie = poseFacing(new THREE.Vector3(-1.9, 0.95, -1.6), new THREE.Vector3(-1.9, 2.2, -1.0), [0, 0, -1]);
    await tweenTo(sit, 1.0);
    await tweenTo(lie, 1.4);
  },

  async playAlarm() {
    state = 'cutscene';
    player.setEnabled(false);
    document.exitPointerLock();
    playAlarm();
    alarmShake = 1.6;
    await wait(1650);
    alarmShake = 0;
  },

  async toHome() {
    midterm.close();
    hideClassroom();
    resetLaptopUI();
    travel.hide();
    setPlace('home');
    player.setEnabled(true);
    state = 'playing';
    hintEl.textContent = HINT_PLAY;
    await blackOut(1200);
    setCutscene(false);
    if (!dialog.isOpen()) {
      const p = renderer.domElement.requestPointerLock();
      if (p && p.catch) p.catch(() => {});
    }
  },

  async toSchoolSpawn() {
    midterm.close();
    hideClassroom();
    resetLaptopUI();
    travel.hide();
    setPlace('school');
    player.setPose(school.spawn.x, school.spawn.z, 0, 0, 0);
    player.setEnabled(false);
    state = 'cutscene';
    await blackOut(800);
    setCutscene(false);
  },

  async toSchoolPlay() {
    midterm.close();
    hideClassroom();
    resetLaptopUI();
    travel.hide();
    setPlace('school');
    player.setPose(school.spawn.x, school.spawn.z, 0, 0, 0);
    await blackOut(900);
    setCutscene(false);
    resumePlay();
  },

  async toClassroom(data, preLines = null) {
    resetLaptopUI();
    state = 'classroom';
    setCutscene(true);
    player.setEnabled(false);
    document.exitPointerLock();
    travel.hide();
    classroom.setClassName(`${data.grade}A7`);
    classroom.setMode('exam');
    classroom.setVisible(true);
    const pose = poseFacing(classroom.seat.pos, classroom.seat.target);
    camera.position.copy(pose.pos);
    camera.quaternion.copy(pose.quat);
    hintEl.textContent = HINT_CLASS;
    if (!fadeEl.classList.contains('on')) {
      fadeEl.style.transitionDuration = '0ms';
      fadeEl.classList.add('on');
      void fadeEl.offsetWidth;
    }
    await blackOut(1200);
    setCutscene(false);
    if (preLines && preLines.length) {
      await dialogSay(preLines);
    }
    midterm.open(data);
  },

  leaveClassroom() {
    midterm.close();
    hideClassroom();
  },

  runBike() {
    return new Promise((resolve) => {
      bikeResolver = resolve;
      startBike();
    });
  },

  runMillionaire() {
    return new Promise((resolve) => {
      milResolver = resolve;
      startMillionaire();
    });
  },

  showEnding(e) {
    resetLaptopUI();
    dialog.close();
    document.body.classList.remove('in-dialog');
    travel.hide();
    moveToken++;
    state = 'cutscene';
    setCutscene(true);
    player.setEnabled(false);
    document.exitPointerLock();
    midterm.close();
    hideClassroom();
    endingEl.querySelector('.end-tag').textContent = e.title;
    endingEl.querySelector('.end-name').textContent = e.name;
    endingEl.querySelector('.end-text').textContent = e.text;
    const sumEl = endingEl.querySelector('.end-summary');
    if (sumEl) {
      sumEl.hidden = !e.summary;
      sumEl.textContent = e.summary || '';
    }
    const cert = endingEl.querySelector('.end-cert');
    cert.hidden = !e.certificate;
    if (e.certificate) cert.src = imageURL({ kind: 'certificate', name: e.certificate });
    endingEl.hidden = false;
  },
};

const story = createStory(stage);

// ---------- Giao tiếp với NPC & Xe đạp ----------
async function talkToNpc(npc) {
  if (!npc || dialog.isOpen()) return;
  await story.interactNpc(npc, place);
}

async function inspectBike() {
  await dialogSay([
    {
      who: 'player',
      speaker: 'Xe đạp của bạn',
      role: 'Ngoài hiên nhà',
      emotion: 'normal',
      text: 'Chiếc xe đạp đồng hành tới trường mỗi sáng. Khi có sự kiện vội buổi sáng, nhớ đội mũ bảo hiểm và đi đúng làn đường nhé!',
    },
  ]);
}

// ---------- Bước ra cửa: chọn địa điểm ----------
let moveToken = 0;
const travel = createTravelMenu(travelEl, { onPick: (id) => travelTo(id), onCancel: () => stayHere() });
const raycaster = new THREE.Raycaster();
const screenCenter = new THREE.Vector2(0, 0);
const nearDoor = () => house.nearestDoor(player.getPosition());
const inBedroom = (p) => p.feet < 1.5 && p.x > ROOM.minX - 0.1 && p.x < ROOM.maxX + 0.1 && p.z > ROOM.minZ && p.z < ROOM.maxZ + 0.1;

function openTravel() {
  state = 'travel';
  player.setEnabled(false);
  document.exitPointerLock();
  promptEl.hidden = true;
  crosshairEl.hidden = true;
  travel.show(place, { timeOfDay: story.getTimeOfDay() });
}

function resumePlay() {
  state = 'playing';
  hintEl.textContent = place === 'school' ? HINT_SCHOOL : place === 'class' ? HINT_FREECLASS : HINT_PLAY;
  player.setEnabled(true);
  const p = renderer.domElement.requestPointerLock();
  if (p && p.catch) p.catch(() => {});
}

function stayHere() {
  travel.hide();
  if (place === 'school') player.setPose(school.spawn.x, school.spawn.z, 0, 0);
  else player.setPose(house.spawnInside.x, house.spawnInside.z, 0, 0);
  resumePlay();
}

const bike = createBikeGame($('bike'), {
  onExit: (res) => {
    if (bikeResolver) { const r = bikeResolver; bikeResolver = null; r(res || { won: false, crashes: 0 }); }
    else backFromBike();
  },
});
const millionaire = createMillionaire(scene, $('mil'), {
  camera,
  onExit: (res) => {
    if (milResolver) { const r = milResolver; milResolver = null; r(res || { correct: 0, total: 15, prize: 0, won: false }); }
    else backFromBike();
  },
});

function startMillionaire() {
  moveToken++;
  travel.hide();
  state = 'cutscene';
  player.setEnabled(false);
  document.exitPointerLock();
  promptEl.hidden = true;
  crosshairEl.hidden = true;
  millionaire.start();
}
function startBike() {
  moveToken++;
  travel.hide();
  state = 'cutscene';
  player.setEnabled(false);
  document.exitPointerLock();
  promptEl.hidden = true;
  crosshairEl.hidden = true;
  bike.start();
}
function backFromBike() {
  if (place === 'school') player.setPose(school.spawn.x, school.spawn.z, 0, 0);
  else player.setPose(house.spawnInside.x, house.spawnInside.z, 0, 0);
  resumePlay();
}

async function travelTo(id) {
  if (id === 'bike') { startBike(); return; }
  if (id === 'millionaire') { startMillionaire(); return; }
  if (id === place) { stayHere(); return; }
  const token = ++moveToken;
  travel.hide();
  state = 'cutscene';
  await blackIn(500);
  if (token !== moveToken) return;
  setPlace(id);
  if (id === 'home') {
    house.frontDoor.setOpen(true, true);
    player.setPose(house.spawnInside.x, house.spawnInside.z, 0, 0);
  }
  await blackOut(500);
  if (token !== moveToken) return;
  setCutscene(false);
  resumePlay();
}

// Vào lớp 10A7 (tầng 2, into = true) hoặc bước ra hành lang tầng 2 (into = false)
async function goClass(into) {
  const token = ++moveToken;
  promptEl.hidden = true;
  state = 'cutscene';
  player.setEnabled(false);
  document.exitPointerLock();
  await blackIn(450);
  if (token !== moveToken) return;
  if (into) {
    const info = story.getInfo();
    classroom.setClassName(`${info ? info.grade : 10}A7`);
    setPlace('class');
    player.setPose(classroom.spawn.x, classroom.spawn.z, 0, 0);
  } else {
    setPlace('school');
    player.setPose(school.classExit.x, school.classExit.z, school.classExit.yaw, 0, school.classExit.feet);
  }
  await blackOut(450);
  if (token !== moveToken) return;
  setCutscene(false);
  resumePlay();
}

function aimingAtCat() {
  camera.updateMatrixWorld();
  raycaster.setFromCamera(screenCenter, camera);
  return cat.raycast(raycaster, 2.4);
}
function catInReach() {
  const p = player.getPosition();
  if (!inBedroom(p)) return false;
  return cat.distanceTo(p.x, p.z) < 1.9 || aimingAtCat();
}
renderer.domElement.addEventListener('mousedown', (e) => {
  if (e.button !== 0 || state !== 'playing' || place !== 'home') return;
  const locked = document.pointerLockElement === renderer.domElement;
  const ndc = locked ? screenCenter : new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  camera.updateMatrixWorld();
  raycaster.setFromCamera(ndc, camera);
  if (cat.raycast(raycaster, 2.4)) cat.pet();
});

// ---------- Menu ----------
function enterGame() {
  cleanScenes();
  desktop.closeAll();
  applyTimeOfDay('morning');
  state = 'playing';
  setScene('game');
  hintEl.textContent = HINT_PLAY;
  setPlace('home');
  player.setEnabled(true);
  const p = renderer.domElement.requestPointerLock();
  if (p && p.catch) p.catch(() => {});
}

function backToMenu() {
  story.pause();
  cleanScenes();
  state = 'menu';
  setScene('menu');
  player.setEnabled(false);
  document.exitPointerLock();
}

const ui = createUI({
  hasSave: () => story.hasProgress(),
  getSaveInfo: () => story.getInfo(),
  onContinue() { enterGame(); story.resume(); },
  onReset() { story.resetAll(); },
  onNewGame({ grade, name }) { enterGame(); story.startNew({ grade, name }); },
  onMenu: backToMenu,
});
endingEl.querySelector('.end-btn').addEventListener('click', () => { backToMenu(); ui.show('menu'); });

if (import.meta.env && import.meta.env.DEV) {
  window.__game = { enterClass: () => goClass(true), showMusicCard, camera, player, cat, house, school, bike, millionaire, travelTo, openTravel, dialog, get state() { return state; }, get place() { return place; } };
}

const clock = new THREE.Clock();
function loop() {
  const dt = Math.min(clock.getDelta(), 0.05);
  document.body.classList.toggle('at-laptop', state === 'laptop' || state === 'notebook');
  document.body.classList.toggle('minigame', millionaire.isOpen() || bike.isOpen());
  setMusicPlace(state === 'menu' || state === 'classroom' || !endingEl.hidden || millionaire.isOpen() || bike.isOpen() ? null : place === 'class' ? 'school' : place);

  if (state === 'menu') {
    const t = clock.elapsedTime;
    camera.position.set(1.7, 1.6, 1.6);
    camera.rotation.set(-0.08, 0.65 + Math.sin(t * 0.2) * 0.3, 0, 'YXZ');
  } else if (state === 'playing') {
    player.update(dt);
    const pp = player.getPosition();
    if (place === 'home') {
      const bed = story.canSleep() && nearBed();
      const door = nearDoor();
      const npc = house.nearestNpc(pp);
      if (bed) { promptText.textContent = 'để đi ngủ'; promptEl.hidden = false; }
      else if (nearDesk()) { promptText.textContent = 'để ngồi vào bàn học'; promptEl.hidden = false; }
      else if (npc && !door) { promptText.textContent = 'để nói chuyện với ' + npc.name; promptEl.hidden = false; }
      else if (door) { promptText.textContent = (door.open ? 'để đóng ' : 'để mở ') + door.name; promptEl.hidden = false; }
      else if (house.nearBike(pp)) { promptText.textContent = 'để kiểm tra xe đạp'; promptEl.hidden = false; }
      else if (!cat.isSpinning() && catInReach()) { promptText.textContent = 'để xoa đầu mèo (hoặc bấm chuột trái)'; promptEl.hidden = false; }
      else promptEl.hidden = true;
      if (house.atExit(pp)) openTravel();
    } else if (place === 'school') {
      const npc = school.nearestNpc(pp);
      if (school.atExit(pp)) openTravel();
      else if (npc) { promptText.textContent = 'để nói chuyện với ' + npc.name; promptEl.hidden = false; }
      else if (school.atClassDoor(pp)) {
        const info = story.getInfo();
        promptText.textContent = `để vào lớp ${info ? info.grade : 10}A7 (tầng 2)`;
        promptEl.hidden = false;
      }
      else promptEl.hidden = true;
    } else {
      const npc = classroom.nearestNpc(pp);
      if (npc) { promptText.textContent = 'để nói chuyện với ' + npc.name; promptEl.hidden = false; }
      else promptEl.hidden = true;
      if (classroom.atDoor(pp)) goClass(false);
    }
  } else if (tween) {
    stepTween(dt);
  } else if (alarmShake > 0) {
    alarmShake = Math.max(0, alarmShake - dt);
    const t = clock.elapsedTime;
    camera.rotation.z = Math.sin(t * 28) * 0.035;
    camera.position.y = 1.68 + Math.sin(t * 22) * 0.015;
  }

  if (millionaire.isOpen()) millionaire.update(dt);
  room.update(dt);
  const pp = player.getPosition();
  house.update(dt, place === 'home' ? pp : null);
  school.update(dt, place === 'school' ? pp : null);
  classroom.update(dt, place === 'class' ? pp : null);
  cat.update(dt, place === 'home' && inBedroom(pp) ? pp : null);
  crosshairEl.hidden = state !== 'playing';
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}
loop();
