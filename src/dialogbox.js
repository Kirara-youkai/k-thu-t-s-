// Khung hội thoại kiểu Undertale: khung đen viền trắng sắc nét ở đáy màn hình,
// chân dung biểu cảm có chớp mắt & mấp máy môi theo nhịp chữ, giọng nói riêng từng nhân vật,
// và lựa chọn câu trả lời bằng con trỏ trái tim ♥.
import { playVoice, playUiMove, playUiConfirm } from './audio.js';

const PORTRAITS = {
  dad: {
    name: 'Bố', role: 'Phụ huynh · Gia đình', accent: '#64b5f6',
    skin: '#d9a479', hair: '#231d19', shirt: '#3b6a94', glasses: true, mustache: true, hairType: 'short',
  },
  mom: {
    name: 'Mẹ', role: 'Phụ huynh · Gia đình', accent: '#f48fb1',
    skin: '#ebc09c', hair: '#241812', shirt: '#e08aa0', bun: true, hairType: 'bun',
  },
  teacher: {
    name: 'Thầy T', role: 'GV Toán · Lớp 10Ax', accent: '#90caf9',
    skin: '#e0b084', hair: '#1d1612', shirt: '#dce8f5', tie: '#283593', glasses: true, hairType: 'side',
  },
  co_h: {
    name: 'Cô H', role: 'GV Ngữ văn · Đoàn trường', accent: '#ce93d8',
    skin: '#efd0b0', hair: '#1a120e', shirt: '#b388c9', hairType: 'long', female: true,
  },
  mai: {
    name: 'Cô H', role: 'GV Ngữ văn · Đoàn trường', accent: '#ce93d8',
    skin: '#efd0b0', hair: '#1a120e', shirt: '#b388c9', hairType: 'long', female: true,
  },
  tuan: {
    name: 'Tuấn', role: 'Bạn thân · Lớp 10Ax', accent: '#ffb74d',
    skin: '#e6b788', hair: '#181412', shirt: '#f4f6fa', hairType: 'spiky',
  },
  hung: {
    name: 'Hùng', role: 'Lớp trưởng 10Ax', accent: '#81c784',
    skin: '#dfb085', hair: '#141214', shirt: '#f4f6fa', tie: '#c62828', glasses: true, hairType: 'part',
  },
  ban_n: {
    name: 'Bạn N', role: 'Bạn cùng lớp 10Ax', accent: '#ff8a80',
    skin: '#f2caa6', hair: '#1f1510', shirt: '#f4f6fa', ribbon: '#d32f2f', hairType: 'ponytail', female: true,
  },
  yen: {
    name: 'Bạn N', role: 'Bạn cùng lớp 10Ax', accent: '#ff8a80',
    skin: '#f2caa6', hair: '#1f1510', shirt: '#f4f6fa', ribbon: '#d32f2f', hairType: 'ponytail', female: true,
  },
  cat: {
    name: 'Mèo MC', role: 'Dẫn chương trình · AI là triệu phú', accent: '#ffd54f',
    cat: true,
  },
  player: {
    name: 'M', role: 'Học sinh Lớp 10Ax', accent: '#4dd0e1',
    skin: '#e8bc90', hair: '#171210', shirt: '#f4f6fa', hairType: 'short',
  },
  narrator: {
    name: 'Tình huống', role: 'Nhật ký năm học mới', accent: '#ffd54f',
    narrator: true,
  },
};

function drawPortrait(ctx, who, emotion = 'normal', mouthOpen = false, blink = false, t = 0) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  ctx.clearRect(0, 0, W, H);
  const p = PORTRAITS[who] || PORTRAITS.narrator;

  // Nền tối có lưới nhẹ phong cách retro
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#101420');
  bg.addColorStop(1, '#1b2236');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let y = 12; y < H; y += 16) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

  if (p.narrator) {
    ctx.save();
    ctx.translate(W / 2, H / 2);
    const pulse = 1 + Math.sin(t * 3) * 0.06;
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.moveTo(0, -28); ctx.lineTo(22, 0); ctx.lineTo(0, 28); ctx.lineTo(-22, 0); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
    return;
  }

  if (p.cat) {
    const bob = mouthOpen ? -2 : Math.sin(t * 3) * 1.5;
    ctx.save();
    ctx.translate(W / 2, H / 2 + 6 + bob);
    // vai + vest + cà vạt
    ctx.fillStyle = '#1b1d28';
    ctx.beginPath(); ctx.ellipse(0, 44, 34, 22, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(-10, 26); ctx.lineTo(10, 26); ctx.lineTo(0, 46); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d32f2f';
    ctx.beginPath(); ctx.moveTo(-4, 28); ctx.lineTo(4, 28); ctx.lineTo(6, 48); ctx.lineTo(0, 54); ctx.lineTo(-6, 48); ctx.closePath(); ctx.fill();
    // tai mèo
    ctx.fillStyle = '#e8c488';
    ctx.beginPath(); ctx.moveTo(-26, -16); ctx.lineTo(-32, -44); ctx.lineTo(-8, -28); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(26, -16); ctx.lineTo(32, -44); ctx.lineTo(8, -28); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f48fb1';
    ctx.beginPath(); ctx.moveTo(-24, -19); ctx.lineTo(-28, -37); ctx.lineTo(-12, -26); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(24, -19); ctx.lineTo(28, -37); ctx.lineTo(12, -26); ctx.closePath(); ctx.fill();
    // mặt mèo
    ctx.fillStyle = '#f3d49b';
    ctx.beginPath(); ctx.ellipse(0, 0, 30, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(0, 10, 18, 13, 0, 0, Math.PI * 2); ctx.fill();
    // mắt
    ctx.fillStyle = '#1d1b18';
    if (blink) {
      ctx.fillRect(-17, -4, 11, 3); ctx.fillRect(6, -4, 11, 3);
    } else if (emotion === 'happy') {
      ctx.lineWidth = 3; ctx.strokeStyle = '#1d1b18';
      ctx.beginPath(); ctx.arc(-12, -2, 6, Math.PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.arc(12, -2, 6, Math.PI, 0); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.ellipse(-12, -3, 5, 6.5, 0, 0, Math.PI * 2); ctx.ellipse(12, -3, 5, 6.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-13.5, -5.5, 2, 0, Math.PI * 2); ctx.arc(10.5, -5.5, 2, 0, Math.PI * 2); ctx.fill();
    }
    // mũi + miệng `:3`
    ctx.fillStyle = '#e57373';
    ctx.beginPath(); ctx.moveTo(-4, 5); ctx.lineTo(4, 5); ctx.lineTo(0, 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#222'; ctx.lineWidth = 2.2;
    if (mouthOpen) {
      ctx.fillStyle = '#b71c1c';
      ctx.beginPath(); ctx.ellipse(0, 15, 6, 5, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(-4.5, 12, 4.5, 0, Math.PI); ctx.stroke();
      ctx.beginPath(); ctx.arc(4.5, 12, 4.5, 0, Math.PI); ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Chân dung người
  const bob = mouthOpen ? -1.5 : 0;
  ctx.save();
  ctx.translate(W / 2, H / 2 + 8 + bob);

  // Tóc sau cho nữ
  if (p.female || p.hairType === 'long') {
    ctx.fillStyle = p.hair;
    ctx.beginPath();
    ctx.roundRect(-29, -24, 58, 56, 18);
    ctx.fill();
  }
  if (p.hairType === 'ponytail') {
    ctx.fillStyle = p.hair;
    ctx.beginPath(); ctx.ellipse(26, -6, 10, 22, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e53935'; ctx.fillRect(19, -22, 7, 5);
  }
  if (p.bun) {
    ctx.fillStyle = p.hair;
    ctx.beginPath(); ctx.arc(0, -37, 13, 0, Math.PI * 2); ctx.fill();
  }

  // Vai + cổ áo
  ctx.fillStyle = p.shirt;
  ctx.beginPath(); ctx.ellipse(0, 46, 36, 22, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = p.skin;
  ctx.fillRect(-9, 17, 18, 16);
  // Cổ áo sơ mi / cà vạt / nơ
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(-12, 26); ctx.lineTo(-2, 34); ctx.lineTo(-9, 38); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(12, 26); ctx.lineTo(2, 34); ctx.lineTo(9, 38); ctx.closePath(); ctx.fill();
  if (p.tie) {
    ctx.fillStyle = p.tie;
    ctx.beginPath(); ctx.moveTo(-3.5, 32); ctx.lineTo(3.5, 32); ctx.lineTo(5, 48); ctx.lineTo(-5, 48); ctx.closePath(); ctx.fill();
  }
  if (p.ribbon) {
    ctx.fillStyle = p.ribbon;
    ctx.beginPath(); ctx.arc(0, 33, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-8, 30, 16, 4);
  }

  // Tai
  ctx.fillStyle = p.skin;
  ctx.beginPath(); ctx.ellipse(-25, 1, 5, 8, 0, 0, Math.PI * 2); ctx.ellipse(25, 1, 5, 8, 0, 0, Math.PI * 2); ctx.fill();

  // Khuôn mặt (oval cằm thon)
  ctx.fillStyle = p.skin;
  ctx.beginPath();
  ctx.moveTo(-24, -12);
  ctx.quadraticCurveTo(-24, 21, 0, 24);
  ctx.quadraticCurveTo(24, 21, 24, -12);
  ctx.quadraticCurveTo(24, -34, 0, -34);
  ctx.quadraticCurveTo(-24, -34, -24, -12);
  ctx.fill();

  // Tóc mái trước
  ctx.fillStyle = p.hair;
  ctx.beginPath();
  ctx.arc(0, -14, 26, Math.PI * 0.96, Math.PI * 2.04);
  ctx.fill();
  if (p.hairType === 'spiky') {
    ctx.beginPath();
    ctx.moveTo(-22, -18); ctx.lineTo(-12, -39); ctx.lineTo(-4, -24);
    ctx.lineTo(4, -40); ctx.lineTo(12, -24); ctx.lineTo(22, -36); ctx.lineTo(24, -18);
    ctx.fill();
  } else if (p.hairType === 'side' || p.hairType === 'part') {
    ctx.beginPath();
    ctx.moveTo(-24, -15); ctx.quadraticCurveTo(-4, -22, 18, -12);
    ctx.quadraticCurveTo(6, -30, -24, -22); ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-24, -14); ctx.quadraticCurveTo(0, -25, 24, -14);
    ctx.lineTo(24, -26); ctx.lineTo(-24, -26); ctx.fill();
  }

  // Má ửng nhẹ
  if (emotion === 'happy' || p.female) {
    ctx.fillStyle = 'rgba(235, 100, 100, 0.24)';
    ctx.beginPath(); ctx.ellipse(-14, 6, 5, 3, 0, 0, Math.PI * 2); ctx.ellipse(14, 6, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Chân mày theo cảm xúc
  ctx.strokeStyle = p.hair; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  const browTilt = emotion === 'angry' ? 3 : emotion === 'worried' || emotion === 'shock' ? -3 : 0;
  const browLift = emotion === 'shock' ? -3 : 0;
  ctx.beginPath(); ctx.moveTo(-16, -9 - browTilt + browLift); ctx.lineTo(-6, -9 + browTilt + browLift); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -9 + browTilt + browLift); ctx.lineTo(16, -9 - browTilt + browLift); ctx.stroke();

  // Mắt
  if (blink) {
    ctx.strokeStyle = '#201815'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-15, -2); ctx.lineTo(-7, -2); ctx.moveTo(7, -2); ctx.lineTo(15, -2); ctx.stroke();
  } else if (emotion === 'happy') {
    ctx.strokeStyle = '#201815'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(-11, 0, 5, Math.PI * 1.1, -Math.PI * 0.1); ctx.stroke();
    ctx.beginPath(); ctx.arc(11, 0, 5, Math.PI * 1.1, -Math.PI * 0.1); ctx.stroke();
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(-11, -2, 5.2, 4, 0, 0, Math.PI * 2); ctx.ellipse(11, -2, 5.2, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1b1410';
    ctx.beginPath(); ctx.arc(-11, -2, 3, 0, Math.PI * 2); ctx.arc(11, -2, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-12.2, -3.2, 1.1, 0, Math.PI * 2); ctx.arc(9.8, -3.2, 1.1, 0, Math.PI * 2); ctx.fill();
  }

  // Kính
  if (p.glasses) {
    ctx.strokeStyle = '#263238'; ctx.lineWidth = 1.8;
    ctx.strokeRect(-18, -7, 13, 10);
    ctx.strokeRect(5, -7, 13, 10);
    ctx.beginPath(); ctx.moveTo(-5, -2); ctx.lineTo(5, -2); ctx.stroke();
  }

  // Mũi
  ctx.strokeStyle = 'rgba(130, 80, 50, 0.48)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(-1.5, 6); ctx.lineTo(2, 6.5); ctx.stroke();

  // Ria bố
  if (p.mustache) {
    ctx.fillStyle = p.hair;
    ctx.fillRect(-7, 9, 14, 3);
  }

  // Miệng (mở khi nói)
  if (mouthOpen) {
    ctx.fillStyle = '#8b2635';
    ctx.beginPath();
    ctx.ellipse(0, 14, emotion === 'shock' ? 4.5 : 6, emotion === 'shock' ? 5.5 : 4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (emotion === 'happy') {
    ctx.strokeStyle = p.female ? '#b84048' : '#7a3b34'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, 11.5, 6.5, 0.18 * Math.PI, 0.82 * Math.PI); ctx.stroke();
  } else if (emotion === 'worried' || emotion === 'angry') {
    ctx.strokeStyle = '#7a3b34'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, 18, 6, 1.2 * Math.PI, 1.8 * Math.PI); ctx.stroke();
  } else {
    ctx.strokeStyle = p.female ? '#b84048' : '#7a3b34'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-5.5, 14); ctx.quadraticCurveTo(0, 15.5, 5.5, 14); ctx.stroke();
  }

  ctx.restore();
}

export function createDialogBox(root) {
  root.textContent = '';
  root.className = 'ut-wrap';
  root.hidden = true;

  const box = document.createElement('div');
  box.className = 'ut-box';

  const left = document.createElement('div');
  left.className = 'ut-portrait';
  const canvas = document.createElement('canvas');
  canvas.width = 96; canvas.height = 96;
  const ctx = canvas.getContext('2d');
  left.append(canvas);

  const right = document.createElement('div');
  right.className = 'ut-body';

  const header = document.createElement('div');
  header.className = 'ut-head';
  const nameEl = document.createElement('span');
  nameEl.className = 'ut-name';
  const roleEl = document.createElement('span');
  roleEl.className = 'ut-role';
  header.append(nameEl, roleEl);

  const textEl = document.createElement('div');
  textEl.className = 'ut-text';

  const choicesEl = document.createElement('div');
  choicesEl.className = 'ut-choices';
  choicesEl.hidden = true;

  const hintEl = document.createElement('div');
  hintEl.className = 'ut-hint';
  hintEl.textContent = 'Space / Enter hoặc Nhấp chuột để tiếp';

  right.append(header, textEl, choicesEl, hintEl);
  box.append(left, right);
  root.append(box);

  let open = false;
  let typingTimer = 0;
  let animRaf = 0;
  let currentLine = null;
  let fullText = '';
  let shownChars = 0;
  let isTyping = false;
  let awaitingAdvance = null;
  let choiceResolver = null;
  let choiceButtons = [];
  let selectedChoice = 0;
  let nextBlinkAt = performance.now() + 2400;
  let blinkUntil = 0;

  function renderPortraitLoop() {
    if (!open) { animRaf = 0; return; }
    const now = performance.now();
    if (now > nextBlinkAt) {
      blinkUntil = now + 130;
      nextBlinkAt = now + 2200 + Math.random() * 2600;
    }
    const blinking = now < blinkUntil;
    const ch = fullText[Math.max(0, shownChars - 1)] || '';
    const mouthOpen = isTyping && !/[\s.,!?;:…]/.test(ch) && (Math.floor(now / 75) % 2 === 0);
    if (currentLine) {
      drawPortrait(ctx, currentLine.who, currentLine.emotion || 'normal', mouthOpen, blinking, now / 1000);
    }
    animRaf = requestAnimationFrame(renderPortraitLoop);
  }

  function finishTyping() {
    clearTimeout(typingTimer);
    isTyping = false;
    shownChars = fullText.length;
    textEl.textContent = '* ' + fullText;
    hintEl.style.visibility = choicesEl.hidden ? 'visible' : 'hidden';
  }

  function showLine(line) {
    currentLine = line;
    const prof = PORTRAITS[line.who] || PORTRAITS.narrator;
    const speaker = line.speaker || prof.name;
    const role = line.role !== undefined ? line.role : prof.role;
    nameEl.textContent = speaker;
    nameEl.style.color = line.accent || prof.accent || '#ffd54f';
    roleEl.textContent = role ? '· ' + role : '';

    fullText = line.text || '';
    shownChars = 0;
    isTyping = true;
    textEl.textContent = '* ';
    choicesEl.hidden = true;
    choicesEl.textContent = '';
    hintEl.style.visibility = 'hidden';

    const voiceId = line.voice || line.who || 'narrator';
    const step = () => {
      if (!open || !isTyping) return;
      if (shownChars >= fullText.length) {
        finishTyping();
        return;
      }
      const ch = fullText[shownChars++];
      textEl.textContent = '* ' + fullText.slice(0, shownChars);
      playVoice(voiceId, ch);
      const delay = /[.!?…]/.test(ch) ? 130 : /[,;:]/.test(ch) ? 75 : 23;
      typingTimer = setTimeout(step, delay);
    };
    clearTimeout(typingTimer);
    typingTimer = setTimeout(step, 20);
  }

  function openBox() {
    if (!open) {
      open = true;
      root.hidden = false;
      document.body.classList.add('in-dialog');
      if (!animRaf) animRaf = requestAnimationFrame(renderPortraitLoop);
    }
  }

  function closeBox() {
    open = false;
    clearTimeout(typingTimer);
    isTyping = false;
    const adv = awaitingAdvance;
    const ch = choiceResolver;
    awaitingAdvance = null;
    choiceResolver = null;
    choiceButtons = [];
    choicesEl.hidden = true;
    choicesEl.textContent = '';
    root.hidden = true;
    document.body.classList.remove('in-dialog');
    if (adv) adv();
    if (ch) ch(0);
  }

  function advanceOrSkip() {
    if (!open) return;
    if (isTyping) {
      finishTyping();
      return;
    }
    if (awaitingAdvance) {
      playUiConfirm();
      const fn = awaitingAdvance;
      awaitingAdvance = null;
      fn();
    }
  }

  function highlightChoice(idx) {
    if (!choiceButtons.length) return;
    selectedChoice = (idx + choiceButtons.length) % choiceButtons.length;
    choiceButtons.forEach((b, i) => b.classList.toggle('sel', i === selectedChoice));
  }

  function pickChoice(idx) {
    if (!choiceResolver) return;
    playUiConfirm();
    const fn = choiceResolver;
    choiceResolver = null;
    choiceButtons = [];
    choicesEl.hidden = true;
    choicesEl.textContent = '';
    fn(idx);
  }

  box.addEventListener('click', (e) => {
    if (e.target.closest('.ut-choice-btn')) return;
    advanceOrSkip();
  });

  addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (choiceResolver && !isTyping) {
        pickChoice(selectedChoice);
      } else {
        advanceOrSkip();
      }
      return;
    }
    if (choiceResolver && !isTyping) {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault(); e.stopImmediatePropagation(); playUiMove(); highlightChoice(selectedChoice - 1);
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault(); e.stopImmediatePropagation(); playUiMove(); highlightChoice(selectedChoice + 1);
      } else {
        const m = /^(?:Digit|Numpad)([1-4])$/.exec(e.code);
        if (m) {
          const i = Number(m[1]) - 1;
          if (i < choiceButtons.length) { e.preventDefault(); e.stopImmediatePropagation(); pickChoice(i); }
        }
      }
    }
  }, true);

  async function say(lines, { keepOpen = false } = {}) {
    const arr = (Array.isArray(lines) ? lines : lines ? [lines] : []).filter(Boolean);
    if (!arr.length) return;
    openBox();
    for (const raw of arr) {
      if (!open) return;
      const line = typeof raw === 'string' ? { who: 'narrator', text: raw } : raw;
      await new Promise((resolve) => {
        awaitingAdvance = resolve;
        showLine(line);
      });
    }
    if (!keepOpen) closeBox();
  }

  async function choose({ who = 'narrator', speaker, role, emotion = 'normal', text, options, after }) {
    openBox();
    // Gõ hết câu dẫn trước khi hiện lựa chọn
    await new Promise((resolve) => {
      awaitingAdvance = null;
      showLine({ who, speaker, role, emotion, text });
      const checkDone = setInterval(() => {
        if (!open) { clearInterval(checkDone); resolve(); return; }
        if (!isTyping) {
          clearInterval(checkDone);
          resolve();
        }
      }, 40);
    });
    if (!open) return 0;

    choicesEl.textContent = '';
    choicesEl.hidden = false;
    hintEl.style.visibility = 'hidden';
    choiceButtons = options.map((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ut-choice-btn';
      btn.innerHTML = '<span class="ut-heart">♥</span><span class="ut-choice-num">' + (i + 1) + '.</span><span class="ut-choice-txt"></span>';
      btn.querySelector('.ut-choice-txt').textContent = opt;
      btn.addEventListener('mouseenter', () => { if (selectedChoice !== i) { playUiMove(); highlightChoice(i); } });
      btn.addEventListener('click', (e) => { e.stopPropagation(); pickChoice(i); });
      choicesEl.append(btn);
      return btn;
    });
    highlightChoice(0);

    const idx = await new Promise((resolve) => { choiceResolver = resolve; });
    if (!open) return idx;
    if (after && after[idx]) {
      const follow = typeof after[idx] === 'string'
        ? { who: 'narrator', speaker: speaker || undefined, role: 'Kết quả', emotion: 'normal', text: after[idx] }
        : after[idx];
      await say([follow], { keepOpen: true });
    }
    closeBox();
    return idx;
  }

  return {
    say,
    choose,
    close: closeBox,
    isOpen: () => open,
  };
}
