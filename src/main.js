// Điểm khởi động: ghép phòng, người chơi, menu và laptop lại với nhau.
import * as THREE from 'three';
import { createScene } from './scene.js';
import { createRoom, ROOM } from './room.js';
import { createPlayer } from './player.js';
import { createUI } from './ui.js';
import { createDesktop } from './desktop.js';
import { createNotebook } from './notebook.js';
import { setScene, playStep, playJump, playLand } from './audio.js';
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
import { imageURL } from './images.js';

const { scene, camera, renderer } = createScene();
const room = createRoom(scene);
const house = createHouse(scene, { roomColliders: room.colliders }); // phòng khách, bếp, nhà vệ sinh, cửa
const school = createSchool(scene);                                   // ngôi trường (chỉ hiện khi đang ở trường)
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

// Con mèo sống trong phòng ngủ
const cat = createCat(scene, { rects: room.colliders, bounds: ROOM, start: { x: -0.2, z: 0.6 } });
function hideClassroom() { classroom.setVisible(false); }

// Hai không gian người chơi đi lại được: nhà và trường học
const HOME_WORLD = { bounds: house.bounds, colliders: house.colliders, spawn: { x: 0.3, z: 1.2, yaw: 0 } };
const SCHOOL_WORLD = { bounds: school.bounds, colliders: school.colliders, spawn: school.spawn };
const CLASS_WORLD = { bounds: classroom.bounds, colliders: classroom.colliders, spawn: classroom.spawn };
let place = 'home'; // 'home' | 'school' | 'class' (đi lại trong lớp 10A7)
function setPlace(id) {
  place = id;
  school.setVisible(id === 'school');
  if (id === 'class') { classroom.setMode('free'); classroom.setVisible(true); }
  else if (state !== 'classroom') classroom.setVisible(false);
  player.setWorld(id === 'school' ? SCHOOL_WORLD : id === 'class' ? CLASS_WORLD : HOME_WORLD);
}

const HINT_PLAY = 'Bấm vào cảnh để nhìn quanh. W A S D đi, Shift chạy, Space nhảy. F: dùng laptop (gần bàn học), đi ngủ (gần giường, lúc đến giờ), mở / đóng cửa, xoa đầu mèo (hoặc bấm chuột trái vào mèo). Mở cửa chính rồi bước ra ngoài để chọn địa điểm. Esc thả chuột.';
const HINT_SCHOOL = 'W A S D đi, Shift chạy, Space nhảy. Đi dạo sân bóng rổ, sân bóng đá, hồ bơi, nhà thi đấu, thư viện. Đi bộ thẳng vào các lớp ở tòa B, cầu thang ở hai đầu tòa nhà. Muốn đi nơi khác thì đi ra cổng trường. Esc thả chuột.';
const HINT_FREECLASS = 'Lớp 10A7 của bạn. W A S D đi lại, ra cửa sau lớp (góc phải phía sau) để về sân trường. Esc thả chuột.';
const HINT_CLASS = 'Làm bài kiểm tra giữa kì trên tờ giấy. Cuộn để xem hết 80 câu, bấm Nộp bài khi làm xong.';
const HINT_LAPTOP = 'E (khi không đang gõ) hoặc nút bên dưới: chuyển sang ghi bài vào vở. Esc: rời khỏi bàn học.';
const HINT_NOTEBOOK = 'Bấm vào trang vở để viết. E (khi không đang gõ) hoặc nút bên dưới: quay lại laptop. Esc: rời khỏi bàn học.';

// 'menu' | 'playing' | 'moving' (đang chuyển cảnh camera) | 'laptop' | 'notebook' | 'travel' (đang chọn địa điểm)
let state = 'menu';

// ---------- Camera tween (animation ngồi xuống / đứng lên / zoom vào màn hình) ----------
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
let poses = null; // { seated, close (laptop), notebook, standing }

function nearDesk() {
  const p = player.getPosition();
  return Math.hypot(p.x - CHAIR.x, p.z - CHAIR.z) < 1.5 && p.feet < 0.3;
}

// Gần giường (kể cả đang đứng trên giường) thì có thể đi ngủ
function nearBed() {
  const p = player.getPosition();
  const dx = Math.max(Math.abs(p.x + 1.9) - 0.6, 0);
  const dz = Math.max(Math.abs(p.z + 1.0) - 1.0, 0);
  return Math.hypot(dx, dz) < 0.9 && p.feet < 1.5; // (tầng 2 không tính)
}

// Đặt khung giao diện (laptop / vở) đúng lên mặt phẳng 3D tương ứng:
// chiếu 4 góc của mặt phẳng ra tọa độ pixel rồi co giãn giao diện cho vừa khít.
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
// Kích thước nửa màn hình / nửa trang vở khớp PlaneGeometry trong room.js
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
    // Nhìn thẳng xuống trang vở; "lên" của camera là phía sau bàn để chữ không bị ngược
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

// Hiện màn hình laptop hoặc trang vở sau khi camera đã đến nơi
function arrive(view) {
  state = view;
  if (view === 'laptop') { placeScreen(); screenEl.classList.add('on'); desktop.open(); }
  else { placeNotebook(); notebookEl.classList.add('on'); notebook.open(); }
  hintEl.textContent = view === 'laptop' ? HINT_LAPTOP : HINT_NOTEBOOK;
  switchBtn.querySelector('span').textContent = view === 'laptop' ? 'Ghi bài vào vở' : 'Quay lại laptop';
  switchBtn.hidden = false;
}

// E: đổi qua lại giữa laptop và vở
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

// Đang gõ chữ trong ô nhập thì phím E là chữ "e", không phải lệnh chuyển
const isTyping = (t) => t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);

addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const atDesk = state === 'laptop' || state === 'notebook';
  if (e.code === 'KeyF' && state === 'playing' && place === 'home' && story.canSleep() && nearBed()) story.sleep();
  else if (e.code === 'KeyF' && state === 'playing' && place === 'home' && nearDesk()) enterLaptop();
  else if (e.code === 'KeyF' && state === 'playing' && place === 'home' && nearDoor()) house.toggleDoor(nearDoor(), player.getPosition());
  else if (e.code === 'KeyF' && state === 'playing' && place === 'home' && house.nearestNpc(player.getPosition())) npcSay(house.nearestNpc(player.getPosition()));
  else if (e.code === 'KeyF' && state === 'playing' && place === 'home' && catInReach()) cat.pet();
  else if (e.code === 'KeyF' && state === 'playing' && place === 'school' && school.atClassDoor(player.getPosition())) goClass(true);
  else if (e.code === 'KeyE' && atDesk && !isTyping(e.target) && !e.ctrlKey && !e.metaKey && !e.altKey) switchView();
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

// ---------- Chuyển cảnh (màn hình đen, chữ, ngủ, lớp học) ----------
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const setCutscene = (on) => document.body.classList.toggle('cutscene', on);
const tweenTo = (to, dur) => new Promise((res) => startTween(to, dur, res));

async function blackIn(ms = 1200) {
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
// Chữ hiện dần trên nền đen, giữ một lúc rồi mờ đi (màn hình vẫn đen)
async function caption(text) {
  fadeText.textContent = text;
  fadeText.classList.add('on');
  await wait(1200 + 2200);
  fadeText.classList.remove('on');
  await wait(1200);
}

function setQuest(model) {
  if (!model) { questEl.hidden = true; questEl.innerHTML = ''; return; }
  const lastTodo = model.items.map((i) => i.done).lastIndexOf(false);
  questEl.innerHTML = '<h4>' + esc(model.title) + '</h4><ul>' +
    model.items.map((it, i) => '<li class="' + (it.done ? 'done' : i === lastTodo ? 'now' : '') + '">' + esc(it.text) + '</li>').join('') + '</ul>';
  questEl.hidden = false;
}

// Mọi thứ cần dọn khi về menu / bắt đầu lại
function cleanScenes() {
  resetLaptopUI();
  tween = null;
  moveToken++;           // huỷ chuyến đi đang dở (nếu có)
  travel.hide();
  place = 'home';
  school.setVisible(false);
  house.resetDoors();
  cat.reset();
  crosshairEl.hidden = true;
  npcBubble.hidden = true;
  midterm.close();
  hideClassroom();
  endingEl.hidden = true;
  fadeEl.style.transitionDuration = '0ms';
  fadeEl.classList.remove('on');
  fadeText.classList.remove('on');
  setCutscene(false);
}

// Hộp thoại lựa chọn: hiện câu hỏi + các nút, chọn xong hiện lời phản hồi rồi mới đóng
function choose({ title, text, options, after }) {
  return new Promise((resolve) => {
    document.exitPointerLock();
    const box = document.createElement('div');
    box.className = 'choice-box';
    const done = (i) => {
      box.innerHTML = '<h4>' + esc(title) + '</h4><p>' + esc(after[i] || '') + '</p><button class="choice-btn">Tiếp tục</button>';
      box.querySelector('button').onclick = () => { box.remove(); resolve(i); };
    };
    box.innerHTML = '<h4>' + esc(title) + '</h4><p>' + esc(text) + '</p>' + options.map((o, i) => '<button class="choice-btn" data-i="' + i + '">' + esc(o) + '</button>').join('');
    box.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => done(+b.dataset.i); });
    document.body.appendChild(box);
  });
}

const stage = {
  choose,
  setQuest,
  blackIn,
  caption,

  // Nằm xuống giường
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

  // Về lại phòng (đứng ở chỗ xuất phát) rồi sáng dần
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
    const p = renderer.domElement.requestPointerLock();
    if (p && p.catch) p.catch(() => {});
  },

  // Vào lớp học, ngồi vào chỗ và mở tờ giấy thi
  async toClassroom(data) {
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
    midterm.open(data);
    if (!fadeEl.classList.contains('on')) {
      fadeEl.style.transitionDuration = '0ms';
      fadeEl.classList.add('on');
      void fadeEl.offsetWidth;
    }
    await blackOut(1200);
    setCutscene(false);
  },

  leaveClassroom() {
    midterm.close();
    hideClassroom();
  },

  // Màn hình kết thúc
  showEnding(e) {
    resetLaptopUI();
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
    const cert = endingEl.querySelector('.end-cert');
    cert.hidden = !e.certificate;
    if (e.certificate) cert.src = imageURL({ kind: 'certificate', name: e.certificate });
    endingEl.hidden = false;
  },
};

const story = createStory(stage);

// ---------- Bước ra cửa: chọn địa điểm ----------
let moveToken = 0;
const travel = createTravelMenu(travelEl, { onPick: (id) => travelTo(id), onCancel: () => stayHere() });
const raycaster = new THREE.Raycaster();
const screenCenter = new THREE.Vector2(0, 0);
// Lời nói của bố / mẹ hiện ở giữa phía dưới màn hình vài giây
const npcBubble = document.createElement('div');
npcBubble.id = 'npc-say'; npcBubble.hidden = true;
document.body.append(npcBubble);
let npcBubbleTimer = 0;
function npcSay(n) {
  npcBubble.textContent = '';
  const who = document.createElement('b'); who.textContent = n.name + ': ';
  npcBubble.append(who, document.createTextNode(house.talk(n)));
  npcBubble.hidden = false;
  clearTimeout(npcBubbleTimer);
  npcBubbleTimer = setTimeout(() => { npcBubble.hidden = true; }, 4200);
}
const nearDoor = () => house.nearestDoor(player.getPosition());
const inBedroom = (p) => p.feet < 1.5 && p.x > ROOM.minX - 0.1 && p.x < ROOM.maxX + 0.1 && p.z > ROOM.minZ && p.z < ROOM.maxZ + 0.1;

function openTravel() {
  state = 'travel';
  player.setEnabled(false);
  document.exitPointerLock();
  promptEl.hidden = true;
  crosshairEl.hidden = true;
  travel.show(place);
}

function resumePlay() {
  state = 'playing';
  hintEl.textContent = place === 'school' ? HINT_SCHOOL : place === 'class' ? HINT_FREECLASS : HINT_PLAY;
  player.setEnabled(true);
  const p = renderer.domElement.requestPointerLock();
  if (p && p.catch) p.catch(() => {});
}

// Không đi đâu nữa: lùi lại khỏi cửa một chút rồi chơi tiếp
function stayHere() {
  travel.hide();
  if (place === 'school') player.setPose(school.spawn.x, school.spawn.z, 0, 0);
  else player.setPose(house.spawnInside.x, house.spawnInside.z, 0, 0);
  resumePlay();
}

// Mini game đạp xe (bản thử): chơi xong quay về đúng chỗ đang đứng
const bike = createBikeGame($('bike'), { onExit: () => backFromBike() });
// Mini game Ai là triệu phú (bản thử): sân khấu riêng ở xa, camera do mini game điều khiển
const millionaire = createMillionaire(scene, $('mil'), { camera, onExit: () => backFromBike() });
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
    // vừa đi từ trường về: đứng trong nhà, sau cánh cửa chính vừa mở
    house.frontDoor.setOpen(true, true);
    player.setPose(house.spawnInside.x, house.spawnInside.z, 0, 0);
  }
  await blackOut(500);
  if (token !== moveToken) return;
  setCutscene(false);
  resumePlay();
}

// Vào lớp 10A7 (into = true) hoặc bước ra sân trường (into = false)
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
    player.setPose(school.classExit.x, school.classExit.z, school.classExit.yaw, 0);
  }
  await blackOut(450);
  if (token !== moveToken) return;
  setCutscene(false);
  resumePlay();
}

// Mèo trong tầm xoa đầu: đứng gần, hoặc đang ngắm trúng nó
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
// Bấm chuột trái vào mèo (đang khóa chuột thì ngắm giữa màn hình, chưa khóa thì theo con trỏ)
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
  desktop.closeAll(); // đóng các cửa sổ cũ để bài kiểm tra / Zalo nạp lại đúng dữ liệu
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

// Muốn thêm model ngoài: dùng loader.js, đặt file .glb vào public/models/
// import { loadModel } from './loader.js';
// loadModel(scene, '/models/ten-file.glb', { position: [0, 0, 0] });

// Chỉ dùng khi chạy thử (npm run dev), không có trong bản build
if (import.meta.env && import.meta.env.DEV) {
  window.__game = { enterClass: () => goClass(true), showMusicCard, camera, player, cat, house, school, bike, millionaire, travelTo, openTravel, get state() { return state; }, get place() { return place; } };
}

const clock = new THREE.Clock();
function loop() {
  const dt = Math.min(clock.getDelta(), 0.05);
  document.body.classList.toggle('at-laptop', state === 'laptop' || state === 'notebook');
  document.body.classList.toggle('minigame', millionaire.isOpen() || bike.isOpen()); // ẩn HUD chính khi đang chơi mini game
  // Nhạc nền mp3: chỉ phát khi đi lại ở nhà / trường (menu, phòng thi, mini game, màn ending thì tắt)
  setMusicPlace(state === 'menu' || state === 'classroom' || !endingEl.hidden || millionaire.isOpen() || bike.isOpen() ? null : place === 'class' ? 'school' : place);

  if (state === 'menu') {
    // Phía sau menu: camera đứng ở góc phòng, quay chậm qua lại cho đẹp
    const t = clock.elapsedTime;
    camera.position.set(1.7, 1.6, 1.6);
    camera.rotation.set(-0.08, 0.65 + Math.sin(t * 0.2) * 0.3, 0, 'YXZ');
  } else if (state === 'playing') {
    player.update(dt);
    if (place === 'home') {
      const bed = story.canSleep() && nearBed();
      const door = nearDoor();
      if (bed) { promptText.textContent = 'để đi ngủ'; promptEl.hidden = false; }
      else if (nearDesk()) { promptText.textContent = 'để ngồi vào bàn học'; promptEl.hidden = false; }
      else if (house.nearestNpc(player.getPosition()) && !door) { promptText.textContent = 'để nói chuyện với ' + house.nearestNpc(player.getPosition()).name.toLowerCase(); promptEl.hidden = false; }
      else if (door) { promptText.textContent = (door.open ? 'để đóng ' : 'để mở ') + door.name; promptEl.hidden = false; }
      else if (!cat.isSpinning() && catInReach()) { promptText.textContent = 'để xoa đầu mèo (hoặc bấm chuột trái)'; promptEl.hidden = false; }
      else promptEl.hidden = true;
      if (house.atExit(player.getPosition())) openTravel();
    } else if (place === 'school') {
      const pp = player.getPosition();
      if (school.atExit(pp)) openTravel();
      else if (school.atClassDoor(pp)) { promptText.textContent = 'để vào lớp 10A7'; promptEl.hidden = false; }
      else promptEl.hidden = true;
    } else {
      promptEl.hidden = true;
      if (classroom.atDoor(player.getPosition())) goClass(false);
    }
  } else if (tween) {
    stepTween(dt);
  }

  if (millionaire.isOpen()) millionaire.update(dt);
  room.update(dt);
  house.update(dt, place === 'home' ? player.getPosition() : null);
  school.update(dt);
  classroom.update(dt);
  { const pp = player.getPosition(); cat.update(dt, place === 'home' && inBedroom(pp) ? pp : null); }
  crosshairEl.hidden = state !== 'playing';
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}
loop();
