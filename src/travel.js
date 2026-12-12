// Bảng chọn địa điểm: hiện ra khi người chơi bước ra cửa (nhà hoặc lớp học).
// Muốn thêm địa điểm mới: thêm một dòng vào LOCATIONS rồi xử lý id đó trong travelTo() ở main.js.
import { playClick } from './audio.js';

export const LOCATIONS = [
  { id: 'home', name: 'Nhà', icon: '🏠', desc: 'Căn nhà của bạn' },
  { id: 'school', name: 'Trường học', icon: '🏫', desc: 'Tòa nhà 5 tầng, lớp 10A7, thư viện, sân bóng, nhà thi đấu, hồ bơi' },
  { id: 'millionaire', name: 'Ai là triệu phú', icon: '💰', desc: 'Mini game hỏi đáp, mèo MC dẫn chương trình (bản thử)' },
  { id: 'bike', name: 'Đạp xe đến trường', icon: '🚲', desc: 'Mini game 2 phút (bản thử, sau này gắn vào cốt truyện)' },
];

export function createTravelMenu(root, { onPick, onCancel }) {
  let current = 'home';
  let open = false;

  function render() {
    root.textContent = '';
    const card = document.createElement('div');
    card.className = 'travel-card';

    const h = document.createElement('h2');
    h.textContent = 'Bạn muốn đi đâu?';
    const here = LOCATIONS.find((l) => l.id === current);
    const sub = document.createElement('p');
    sub.className = 'travel-sub';
    sub.textContent = 'Đang ở: ' + (here ? here.name : '');
    card.append(h, sub);

    const list = document.createElement('div');
    list.className = 'travel-list';
    LOCATIONS.filter((l) => l.id !== current).forEach((l, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'travel-btn';
      b.dataset.id = l.id;
      const icon = document.createElement('span');
      icon.className = 'travel-icon';
      icon.textContent = l.icon;
      const text = document.createElement('span');
      text.className = 'travel-text';
      const name = document.createElement('b');
      name.textContent = l.name;
      const desc = document.createElement('small');
      desc.textContent = l.desc;
      text.append(name, desc);
      const key = document.createElement('kbd');
      key.textContent = String(i + 1);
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
    if (!b || !open) return;
    playClick();
    if (b.dataset.id) onPick(b.dataset.id); else onCancel();
  });

  addEventListener('keydown', (e) => {
    if (!open || e.repeat) return;
    if (e.code === 'Escape') { e.preventDefault(); playClick(); onCancel(); return; }
    const m = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
    if (m) {
      const target = LOCATIONS.filter((l) => l.id !== current)[Number(m[1]) - 1];
      if (target) { playClick(); onPick(target.id); }
    }
  });

  return {
    show(currentId) { current = currentId; render(); root.hidden = false; open = true; },
    hide() { root.hidden = true; open = false; },
    isOpen: () => open,
  };
}
