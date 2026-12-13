// Âm thanh của game, tạo hoàn toàn bằng Web Audio API (chưa cần file âm thanh nào).
//  - Menu: nhạc nền nhẹ kiểu ngũ cung, có vọng nhẹ.
//  - Trong game: tiếng quạt trần, thỉnh thoảng có tiếng chim hót và xe máy chạy ngoài đường.
//  - Hiệu ứng: tiếng click nút, bước chân, nhảy, tiếp đất.
// Khi chuyển giữa menu và game, hai nhóm âm thanh mờ dần vào nhau.
// Sau này có file nhạc thật (mp3/ogg): nạp bằng <audio> hoặc fetch + decodeAudioData rồi nối vào menuBus/gameBus.
const KEY = 'game3d.volume';

let volume = 0.6;
try {
  const saved = parseFloat(localStorage.getItem(KEY));
  if (!Number.isNaN(saved)) volume = Math.min(1, Math.max(0, saved));
} catch (e) { /* bỏ qua nếu trình duyệt chặn localStorage */ }

let ctx = null;
let master = null;   // âm lượng tổng (thanh trượt Setting)
let menuBus = null;  // nhóm âm thanh của menu
let gameBus = null;  // nhóm âm thanh trong game
let musicBus = null; // nhạc mp3 (nhà / trường học) - do music.js điều khiển, vẫn chịu thanh âm lượng ở Setting
let whiteBuf = null;
let scene = 'menu';  // 'menu' hoặc 'game'

export function getVolume() { return volume; }

// Cho music.js: AudioContext + nhóm nhạc (null nếu người chơi chưa bấm/nhấn phím lần đầu)
export function getMusicOutput() { return ctx && musicBus ? { ctx, node: musicBus } : null; }

export function setVolume(v) {
  volume = v;
  try { localStorage.setItem(KEY, String(v)); } catch (e) { /* bỏ qua */ }
  if (master) master.gain.setTargetAtTime(v, ctx.currentTime, 0.02);
}

// Chuyển nhóm âm thanh: 'menu' hoặc 'game'
export function setScene(name) {
  scene = name;
  if (ctx) applyScene();
}

function applyScene() {
  const t = ctx.currentTime;
  menuBus.gain.setTargetAtTime(scene === 'menu' ? 1 : 0, t, 0.4);
  gameBus.gain.setTargetAtTime(scene === 'game' ? 1 : 0, t, 0.4);
}

// Trình duyệt chỉ cho phát âm thanh sau khi người dùng bấm/nhấn phím lần đầu,
// nên nhạc menu sẽ bắt đầu ngay sau cú bấm đầu tiên.
export function initAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = volume;
    master.connect(ctx.destination);
    menuBus = ctx.createGain();
    gameBus = ctx.createGain();
    menuBus.gain.value = 0;
    gameBus.gain.value = 0;
    menuBus.connect(master);
    gameBus.connect(master);
    musicBus = ctx.createGain();
    musicBus.gain.value = 0.4; // file nhạc khá to so với tiếng nền nên hạ bớt
    musicBus.connect(master);
    whiteBuf = makeNoise(2, false);
    startMenuMusic();
    startGameAmbient();
    applyScene();
    loadSamples();
  }
  if (ctx.state === 'suspended') ctx.resume();
}
['pointerdown', 'keydown'].forEach((ev) => addEventListener(ev, initAudio, { once: true }));

// ---------- File âm thanh mp3 (tiếng mèo, nhạc meme) ----------
// Các file nằm trong public/audio/. Muốn đổi giọng/nhạc khác: chép file mp3 mới đè lên đúng tên cũ.
//   meow1/meow2/meow3: các kiểu tiếng meo   mew: tiếng kêu ngắn khi được xoa đầu
//   purr: tiếng rù rù                       uia: nhạc meme mèo xoay
const SAMPLE_FILES = {
  meow1: '/audio/meow1.mp3',
  meow2: '/audio/meow2.mp3',
  meow3: '/audio/meow3.mp3',
  mew: '/audio/mew.mp3',
  purr: '/audio/purr.mp3',
  uia: '/audio/uia.mp3',
};
const samples = {};          // tên -> AudioBuffer đã giải mã
const livePlays = new Set(); // các âm đang phát (để dừng khi rời lớp học)
let samplesStarted = false;

function loadSamples() {
  if (samplesStarted) return;
  samplesStarted = true;
  Object.entries(SAMPLE_FILES).forEach(([name, url]) => {
    fetch(url)
      .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then((data) => new Promise((ok, fail) => ctx.decodeAudioData(data, ok, fail)))
      .then((buffer) => { samples[name] = buffer; })
      .catch(() => { /* thiếu file thì chỉ là không có tiếng, game vẫn chạy */ });
  });
}

export const sampleDuration = (name) => (samples[name] ? samples[name].duration : 0);

// Phát một file đã nạp (qua nhóm âm thanh trong game, nên chịu thanh âm lượng ở Setting).
// Trả về { duration, stop() } hoặc null nếu chưa phát được.
export function playSample(name, { volume = 1, rate = 1, onEnd } = {}) {
  if (!ctx || scene !== 'game' || !samples[name] || volume <= 0.001) return null;
  const src = ctx.createBufferSource();
  src.buffer = samples[name];
  src.playbackRate.value = rate;
  const gain = ctx.createGain();
  gain.gain.value = volume;
  src.connect(gain);
  gain.connect(gameBus);
  let cancelled = false;
  const handle = {
    duration: src.buffer.duration / rate,
    stop() { cancelled = true; try { src.stop(); } catch (e) { /* đã dừng */ } },
  };
  src.onended = () => {
    livePlays.delete(handle);
    gain.disconnect();
    if (!cancelled && onEnd) onEnd();
  };
  src.start();
  livePlays.add(handle);
  return handle;
}

export function stopAllSamples() { [...livePlays].forEach((h) => h.stop()); }

function makeNoise(seconds, brown) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (brown) { last = (last + 0.02 * w) / 1.02; data[i] = last * 3.5; }
    else data[i] = w;
  }
  return buffer;
}

// ---------- Hiệu ứng ----------
export function playClick() {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(700, t);
  osc.frequency.exponentialRampToValueAtTime(420, t + 0.08);
  gain.gain.setValueAtTime(0.25, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + 0.12);
}

// Bước chân trên sàn gạch
export function playStep() {
  if (!ctx || scene !== 'game') return;
  const t = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = whiteBuf;
  src.playbackRate.value = 0.8 + Math.random() * 0.4;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 500 + Math.random() * 300;
  filter.Q.value = 0.8;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(0.22, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(gameBus);
  src.start(t, Math.random());
  src.stop(t + 0.1);
}

export function playJump() {
  if (!ctx || scene !== 'game') return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(220, t);
  osc.frequency.exponentialRampToValueAtTime(380, t + 0.12);
  gain.gain.setValueAtTime(0.08, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
  osc.connect(gain);
  gain.connect(gameBus);
  osc.start(t);
  osc.stop(t + 0.16);
}

export function playLand() {
  if (!ctx || scene !== 'game') return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(130, t);
  osc.frequency.exponentialRampToValueAtTime(55, t + 0.12);
  gain.gain.setValueAtTime(0.3, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
  osc.connect(gain);
  gain.connect(gameBus);
  osc.start(t);
  osc.stop(t + 0.18);
  playStep();
}

// ---------- Nhạc menu ----------
const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
const CHORDS = [
  [130.81, 196.0, 329.63],
  [110.0, 164.81, 261.63],
  [174.61, 261.63, 349.23],
  [98.0, 146.83, 246.94],
];

function startMenuMusic() {
  // Vọng nhẹ: tiếng đàn đi qua một đường trễ có hồi tiếp
  const input = ctx.createGain();
  const delay = ctx.createDelay(1);
  const feedback = ctx.createGain();
  const wet = ctx.createGain();
  delay.delayTime.value = 0.42;
  feedback.gain.value = 0.38;
  wet.gain.value = 0.5;
  input.connect(menuBus);
  input.connect(delay);
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(wet);
  wet.connect(menuBus);

  const pluck = (freq, t, peak) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(peak, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    osc.connect(gain);
    gain.connect(input);
    osc.start(t);
    osc.stop(t + 1.7);
  };

  const pad = (freqs, t, dur) => {
    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.05, t + 2.5);
      gain.gain.linearRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(input);
      osc.start(t);
      osc.stop(t + dur + 0.1);
    });
  };

  const STEP = 0.55; // giây mỗi nhịp
  let nextTime = 0;
  let step = 0;
  setInterval(() => {
    if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05;
    while (nextTime < ctx.currentTime + 0.3) {
      if (scene === 'menu') {
        if (step % 16 === 0) pad(CHORDS[(step / 16) % CHORDS.length], nextTime, 9);
        if (step % 8 === 0) pluck(CHORDS[(step / 16 | 0) % CHORDS.length][0] * 2, nextTime, 0.1);
        if (step % 2 === 0 ? Math.random() < 0.6 : Math.random() < 0.25) {
          const note = PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)];
          pluck(Math.random() < 0.25 ? note / 2 : note, nextTime, 0.09);
        }
      }
      nextTime += STEP;
      step++;
    }
  }, 100);
}

// ---------- Âm thanh nền trong game ----------
function startGameAmbient() {
  // Quạt trần: nhiễu trầm lọc thấp
  const noise = ctx.createBufferSource();
  noise.buffer = makeNoise(2, true);
  noise.loop = true;
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 500;
  const fanGain = ctx.createGain();
  fanGain.gain.value = 0.35;
  noise.connect(lowpass);
  lowpass.connect(fanGain);
  fanGain.connect(gameBus);
  noise.start();

  // Thỉnh thoảng có chim hót hoặc xe máy chạy ngoài đường
  const scheduleEvent = () => {
    setTimeout(() => {
      if (scene === 'game') (Math.random() < 0.65 ? bird : motorbike)();
      scheduleEvent();
    }, 5000 + Math.random() * 9000);
  };
  scheduleEvent();
}

function bird() {
  const t0 = ctx.currentTime;
  const count = 2 + Math.floor(Math.random() * 3);
  const base = 2200 + Math.random() * 1200;
  for (let i = 0; i < count; i++) {
    const t = t0 + i * 0.13;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.exponentialRampToValueAtTime(base * 1.4, t + 0.07);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.04, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    osc.connect(gain);
    gain.connect(gameBus);
    osc.start(t);
    osc.stop(t + 0.12);
  }
}

function motorbike() {
  const t = ctx.currentTime;
  const dur = 4.5;
  const src = ctx.createBufferSource();
  src.buffer = whiteBuf;
  src.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.Q.value = 2;
  band.frequency.setValueAtTime(250, t);
  band.frequency.linearRampToValueAtTime(600, t + dur / 2);
  band.frequency.linearRampToValueAtTime(220, t + dur);
  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(70, t);
  osc.frequency.linearRampToValueAtTime(95, t + dur / 2);
  osc.frequency.linearRampToValueAtTime(60, t + dur);
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 700;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(0.07, t + dur / 2);
  gain.gain.linearRampToValueAtTime(0.0001, t + dur);
  src.connect(band);
  band.connect(lowpass);
  osc.connect(lowpass);
  lowpass.connect(gain);
  gain.connect(gameBus);
  src.start(t);
  osc.start(t);
  src.stop(t + dur);
  osc.stop(t + dur);
}

// ---------- Âm thanh của laptop / chat ----------
export function playSend() {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(520, t);
  osc.frequency.exponentialRampToValueAtTime(780, t + 0.06);
  gain.gain.setValueAtTime(0.15, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + 0.14);
}

// Tiếng báo tin nhắn mới: hai nốt đi lên
export function playNotify() {
  if (!ctx) return;
  [[880, 0], [1174.66, 0.12]].forEach(([freq, delay]) => {
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t);
    osc.stop(t + 0.32);
  });
}

// ---------- Giọng nói nhân vật kiểu Undertale & hiệu ứng hội thoại ----------
const VOICE_PROFILES = {
  dad:      { wave: 'triangle', f0: 142, span: 28, dur: 0.055, vol: 0.14, rate: 58 },
  mom:      { wave: 'sine',     f0: 295, span: 48, dur: 0.05,  vol: 0.12, rate: 54 },
  teacher:  { wave: 'sawtooth', f0: 176, span: 24, dur: 0.048, vol: 0.075, rate: 62, lp: 950 },
  mai:      { wave: 'sine',     f0: 340, span: 55, dur: 0.05,  vol: 0.11, rate: 52 },
  co_h:     { wave: 'sine',     f0: 340, span: 55, dur: 0.05,  vol: 0.11, rate: 52 },
  tuan:     { wave: 'square',   f0: 248, span: 46, dur: 0.04,  vol: 0.065, rate: 48, lp: 1400 },
  hung:     { wave: 'triangle', f0: 212, span: 30, dur: 0.046, vol: 0.11, rate: 54 },
  yen:      { wave: 'sine',     f0: 410, span: 64, dur: 0.045, vol: 0.11, rate: 48 },
  ban_n:    { wave: 'sine',     f0: 410, span: 64, dur: 0.045, vol: 0.11, rate: 48 },
  cat:      { wave: 'triangle', f0: 560, span: 140, dur: 0.052, vol: 0.11, rate: 56, slide: 1.18 },
  player:   { wave: 'triangle', f0: 265, span: 36, dur: 0.044, vol: 0.10, rate: 52 },
  narrator: { wave: 'square',   f0: 195, span: 16, dur: 0.028, vol: 0.055, rate: 46, lp: 1100 },
};
let lastVoiceAt = 0;

export function playVoice(voiceId = 'narrator', ch = '') {
  if (!ctx) return;
  if (ch && /[\s.,!?;:…"'()\-–—]/.test(ch)) return;
  const now = performance.now();
  const prof = VOICE_PROFILES[voiceId] || VOICE_PROFILES.narrator;
  if (now - lastVoiceAt < prof.rate) return;
  lastVoiceAt = now;

  const t = ctx.currentTime;
  const code = ch ? ch.charCodeAt(0) : Math.floor(Math.random() * 19);
  const jitter = ((code % 11) / 10 - 0.5) * prof.span;
  const freq = Math.max(85, prof.f0 + jitter);

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = prof.wave;
  osc.frequency.setValueAtTime(freq, t);
  if (prof.slide) osc.frequency.exponentialRampToValueAtTime(freq * prof.slide, t + prof.dur);

  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(prof.vol, t + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + prof.dur);

  if (prof.lp) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = prof.lp;
    osc.connect(filter);
    filter.connect(gain);
  } else {
    osc.connect(gain);
  }
  gain.connect(master);
  osc.start(t);
  osc.stop(t + prof.dur + 0.015);
}

export function playUiMove() {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(440, t);
  gain.gain.setValueAtTime(0.06, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + 0.05);
}

export function playUiConfirm() {
  if (!ctx) return;
  [[587.33, 0], [880, 0.06]].forEach(([f, d]) => {
    const t = ctx.currentTime + d;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f, t);
    gain.gain.setValueAtTime(0.11, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t);
    osc.stop(t + 0.1);
  });
}

export function playAlarm() {
  if (!ctx) return;
  for (let b = 0; b < 4; b++) {
    const t0 = ctx.currentTime + b * 0.24;
    [0, 0.1].forEach((off) => {
      const t = t0 + off;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1280, t);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 0.085);
    });
  }
}

