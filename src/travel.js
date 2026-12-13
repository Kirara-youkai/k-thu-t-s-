// Bảng chọn địa điểm: hiện ra khi người chơi bước ra cửa (nhà hoặc cổng trường).
// Đã ẩn các minigame (đạp xe, ai là triệu phú) khỏi menu di chuyển — minigame được kích hoạt qua cốt truyện & website.
// Ban đêm: khóa không cho di chuyển đến trường học.
import { playClick } from './audio.js';

export const LOCATIONS = [
  { id: 'home', name: 'Nhà', icon: '🏠', desc: 'Ngôi nhà 2 tầng của gia đình bạn (số 12)' },
  { id: 'school', name: 'Trường học', icon: '🏫', desc: 'Tòa B (lớp 10Ax ở tầng 2, phòng thứ hai từ phải qua), sân bóng, thư viện, nhà thi đấu' },
];

const TIME_LABEL = {
  morning: '☀️ Buổi sáng',
  evening: '🌇 Chiều tối',
  night: '🌙 Ban đêm',
};

export function createTravelMenu(root, { onPick, onCancel }) {
  let current = 'home';
  let timeOfDay = 'morning';
  let open = false;

  const isLocked = (loc) => timeOfDay === 'night' && loc.id === 'school';

  function render() {
    root.textContent = '';
    const card = document.createElement('div');
    card.className = 'travel-card';

    const h = document.createElement('h2');
    h.textContent = 'Bạn muốn đi đâu?';
    const here = LOCATIONS.find((l) => l.id === current);
    const sub = document.createElement('p');
    sub.className = 'travel-sub';
    sub.textContent = `Đang ở: ${here ? here.name : ''} · ${TIME_LABEL[timeOfDay] || TIME_LABEL.morning}`;
    card.append(h, sub);

    const list = document.createElement('div');
    list.className = 'travel-list';
    LOCATIONS.filter((l) => l.id !== current).forEach((l, i) => {
      const locked = isLocked(l);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'travel-btn' + (locked ? ' locked' : '');
      b.dataset.id = l.id;
      b.disabled = locked;
      const icon = document.createElement('span');
      icon.className = 'travel-icon';
      icon.textContent = locked ? '🔒' : l.icon;
      const text = document.createElement('span');
      text.className = 'travel-text';
      const name = document.createElement('b');
      name.textContent = locked ? `${l.name} (Đóng cửa ban đêm)` : l.name;
      const desc = document.createElement('small');
      desc.textContent = locked
        ? 'Trường học đã đóng cổng vào ban đêm. Hãy quay vào nhà nghỉ ngơi để sang ngày mới!'
        : l.desc;
      text.append(name, desc);
      const key = document.createElement('kbd');
      key.textContent = locked ? '✕' : String(i + 1);
      b.append(icon, text, key);
      list.append(b);
    });
    card.append(list);

    const stay = document.createElement('button');
    stay.type = 'button';
    stay.className = 'travel-btn travel-stay';
    stay.dataset.id = '';
    stay.textContent = 'Ở lại đây (Esc)';
    card.append(stay);
    root.append(card);
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('.travel-btn');
    if (!b || !open || b.disabled) return;
    playClick();
    if (b.dataset.id) onPick(b.dataset.id); else onCancel();
  });

  addEventListener('keydown', (e) => {
    if (!open || e.repeat) return;
    if (e.code === 'Escape') { e.preventDefault(); playClick(); onCancel(); return; }
    const m = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
    if (m) {
      const target = LOCATIONS.filter((l) => l.id !== current)[Number(m[1]) - 1];
      if (target && !isLocked(target)) { playClick(); onPick(target.id); }
    }
  });

  return {
    show(currentId, opts = {}) {
      current = currentId;
      timeOfDay = opts.timeOfDay || 'morning';
      render();
      root.hidden = false;
      open = true;
    },
    hide() { root.hidden = true; open = false; },
    isOpen: () => open,
  };
}
