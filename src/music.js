// Nhạc nền mp3: mỗi địa điểm (nhà / trường học) có một danh sách bài trong public/music/playlist.json.
//  - Đổi chỗ (nhà <-> trường) hoặc sang bài mới thì hiện đĩa nhạc + tên bài ở góc dưới trái.
//  - Nhạc đi qua nhóm âm thanh trong audio.js nên chịu thanh âm lượng ở Setting.
//  - Muốn thêm / đổi bài: xem hướng dẫn trong playlist.json (không cần sửa code).
import { getMusicOutput } from './audio.js';

const BASE = '/music/';
const FALLBACK = {
  home: [{ file: 'nha.mp3', title: 'ở nhà', artist: 'claude' }],
  school: [{ file: 'truonghoc.mp3', title: 'trường học', artist: 'claude' }],
};
const FADE = 0.9;       // giây mờ dần khi đổi bài
const CARD_MS = 5200;   // đĩa nhạc hiện bao lâu

let lists = FALLBACK;
fetch(BASE + 'playlist.json')
  .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
  .then((j) => { lists = { home: j.home || FALLBACK.home, school: j.school || FALLBACK.school }; })
  .catch(() => { /* không đọc được thì dùng danh sách mặc định */ });

// Tên hiển thị: ưu tiên title trong playlist, không có thì lấy từ tên file (truong_hoc.mp3 -> truong hoc)
const titleOf = (t) => (t.title && t.title.trim()) || t.file.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');

// ---------- Đĩa nhạc góc dưới trái ----------
const card = document.createElement('div');
card.id = 'music-card';
card.innerHTML = '<div class="disc"><i></i></div><div class="mc-text"><span class="mc-name"></span></div>';
card.hidden = true;
document.body.append(card);
const nameEl = card.querySelector('.mc-name');
let cardTimer = 0, cardHideTimer = 0;

function showCard(track) {
  nameEl.textContent = titleOf(track) + ' - by: ' + (track.artist || 'claude');
  clearTimeout(cardTimer); clearTimeout(cardHideTimer);
  card.hidden = false;
  card.classList.remove('on');
  void card.offsetWidth; // chạy lại animation trượt vào
  card.classList.add('on');
  cardTimer = setTimeout(() => {
    card.classList.remove('on');
    cardHideTimer = setTimeout(() => { card.hidden = true; }, 600);
  }, CARD_MS);
}
function hideCard() {
  clearTimeout(cardTimer); clearTimeout(cardHideTimer);
  card.classList.remove('on');
  card.hidden = true;
}

// ---------- Phát nhạc ----------
const players = new Map(); // file -> { audio, gain }
let target = null;         // 'home' | 'school' | null (không phát)
let current = null;        // { place, index, track, p }
const nextIndex = { home: 0, school: 0 };
let lastShownFile = null;

function getPlayer(track, out) {
  let p = players.get(track.file);
  if (!p) {
    const audio = new Audio(BASE + track.file);
    audio.preload = 'auto';
    const src = out.ctx.createMediaElementSource(audio);
    const gain = out.ctx.createGain();
    gain.gain.value = 0;
    src.connect(gain);
    gain.connect(out.node);
    p = { audio, gain, track };
    players.set(track.file, p);
  }
  return p;
}

function fadeTo(p, v, ctx) {
  p.gain.gain.cancelScheduledValues(ctx.currentTime);
  p.gain.gain.setTargetAtTime(v, ctx.currentTime, FADE / 3);
}

function stopCurrent(out, pause = true) {
  if (!current) return;
  const p = current.p;
  fadeTo(p, 0, out.ctx);
  if (pause) setTimeout(() => { if (!current || current.p !== p) p.audio.pause(); }, FADE * 1000 + 100);
  p.audio.onended = null;
  current = null;
}

function startTrack(place, index, out, announce = true) {
  const list = lists[place] || [];
  if (!list.length) return;
  const track = list[index % list.length];
  const p = getPlayer(track, out);
  p.audio.loop = list.length === 1;   // chỉ có 1 bài thì lặp lại
  p.audio.onended = () => { // hết bài: sang bài kế tiếp trong danh sách
    if (!current || current.p !== p) return;
    nextIndex[place] = (index + 1) % list.length;
    stopCurrent(out, false);
    startTrack(place, nextIndex[place], out);
  };
  const pr = p.audio.play();
  if (pr && pr.catch) pr.catch(() => {});
  fadeTo(p, 1, out.ctx);
  current = { place, index, track, p };
  nextIndex[place] = index % list.length;
  if (announce && lastShownFile !== track.file) showCard(track);
  lastShownFile = track.file;
}

// main.js gọi mỗi khung hình với địa điểm cần phát ('home' | 'school') hoặc null để dừng
export function setMusicPlace(place) {
  if (place === target) return;
  const out = getMusicOutput();
  if (!out) return; // chưa có AudioContext (chưa bấm lần nào): thử lại khung hình sau
  target = place;
  if (!place) {
    stopCurrent(out);
    lastShownFile = null; // lần sau vào lại thì hiện đĩa nhạc lại
    hideCard();
    return;
  }
  if (out.ctx.state === 'suspended') out.ctx.resume();
  if (current) stopCurrent(out);
  startTrack(place, nextIndex[place] || 0, out);
}

// (dùng khi chạy thử) hiện thử đĩa nhạc: window.__game.showMusicCard({ title: 'tên bài', artist: 'claude' })
export function showMusicCard(track) { showCard(track); }
