// Menu: Game play (tiếp tục / reset -> chọn lớp -> đặt tên) / Cẩm nang (sẽ thêm sau) / Ending / Setting (âm lượng) / Credit và nút Menu khi đang chơi.
import { initAudio, playClick, getVolume, setVolume } from './audio.js';
import { getEndings } from './save.js';
import { ENDINGS } from './dialogue.js';

export function createUI({ hasSave, getSaveInfo, onContinue, onReset, onNewGame, onMenu }) {
  const $ = (id) => document.getElementById(id);
  const overlay = $('overlay');
  const hud = $('hud');
  const screens = {
    menu: $('menu'),
    resume: $('resume'),
    grade: $('grade'),
    naming: $('naming'),
    settings: $('settings'),
    credits: $('credits'),
    handbook: $('handbook'),
    ending: $('ending'),
  };
  let pendingGrade = 10;

  // name = tên màn hình cần hiện; null = ẩn hết menu để vào game
  function show(name) {
    for (const [key, el] of Object.entries(screens)) el.hidden = key !== name;
    overlay.hidden = name === null;
    hud.hidden = name !== null;
  }

  function renderEndings() {
    const got = getEndings();
    const list = $('ending-list');
    list.textContent = '';
    Object.entries(ENDINGS).forEach(([id, e]) => {
      const li = document.createElement('li');
      li.className = got[id] ? 'got' : 'locked';
      const b = document.createElement('b');
      b.textContent = got[id] ? `${e.title} · ${e.name}` : '??? (chưa mở khóa)';
      li.append(b);
      if (got[id]) { const p = document.createElement('span'); p.textContent = e.text; li.append(p); }
      list.append(li);
    });
  }

  function submitName() {
    const name = $('player-name').value.trim().replace(/\s+/g, ' ');
    $('name-error').hidden = !!name;
    if (!name) { $('player-name').focus(); return; }
    show(null);
    onNewGame({ grade: pendingGrade, name });
  }

  // Mỗi hàm nhận nút vừa bấm (để lấy data-grade ở màn hình chọn lớp)
  const actions = {
    play: () => {
      if (hasSave()) {
        const info = getSaveInfo();
        $('resume-info').textContent = `Nhân vật: ${info.name} · Lớp ${info.grade} · Ngày ${info.day}. Bạn muốn tiếp tục tiến trình đang dở hay reset để chơi lại từ đầu?`;
        show('resume');
      } else show('grade');
    },
    continue: () => { show(null); onContinue(); },
    reset: () => { onReset(); show('grade'); },
    'pick-grade': (button) => {
      pendingGrade = Number(button.dataset.grade);
      $('player-name').value = '';
      $('name-error').hidden = true;
      show('naming');
      $('player-name').focus();
    },
    'grade-back': () => show('grade'),
    'confirm-name': submitName,
    ending: () => { renderEndings(); show('ending'); },
    settings: () => show('settings'),
    credits: () => show('credits'),
    handbook: () => show('handbook'),
    back: () => show('menu'),
    menu: () => { show('menu'); onMenu(); },
  };

  document.addEventListener('click', (e) => {
    const button = e.target.closest('[data-action]');
    if (!button) return;
    initAudio();
    playClick();
    const run = actions[button.dataset.action];
    if (run) run(button);
  });
  $('player-name').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); initAudio(); submitName(); }
  });

  // Thanh trượt âm lượng
  const slider = $('volume');
  const label = $('volume-value');
  const render = () => { label.textContent = slider.value + '%'; };
  slider.value = Math.round(getVolume() * 100);
  render();
  slider.addEventListener('input', () => {
    setVolume(slider.value / 100);
    render();
  });
  slider.addEventListener('change', () => { initAudio(); playClick(); }); // nghe thử khi thả chuột

  show('menu');
  return { show };
}
