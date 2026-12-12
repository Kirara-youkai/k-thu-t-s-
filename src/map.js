// Bảng chọn địa điểm (bấm F ở cửa nhà hoặc ở bảng bản đồ trong trường).
// Muốn thêm địa điểm mới: thêm một mục vào LOCATIONS (available: true khi đã có không gian để đi tới),
// rồi xử lý id đó trong travel() và useWorld() của main.js.
export const LOCATIONS = [
  { id: 'home', name: 'Nhà', desc: 'Phòng của bạn', available: true },
  { id: 'school', name: 'Trường học', desc: 'Sân trường, sân bóng, hồ bơi', available: true },
  { id: 'bookstore', name: 'Hiệu sách', desc: 'Sắp có', available: false },
  { id: 'market', name: 'Siêu thị', desc: 'Sắp có', available: false },
  { id: 'park', name: 'Công viên', desc: 'Sắp có', available: false },
];

const NAMES = Object.fromEntries(LOCATIONS.map((l) => [l.id, l.name]));
export const locationName = (id) => NAMES[id] || id;

export function createMapMenu({ onPick, onClose }) {
  const root = document.getElementById('map-menu');
  const list = document.getElementById('map-list');
  const here = root.querySelector('.map-here');
  let current = 'home';

  function render() {
    here.textContent = 'Bạn đang ở: ' + locationName(current);
    list.textContent = '';
    LOCATIONS.forEach((loc) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = loc.id === current ? 'here' : '';
      b.disabled = !loc.available || loc.id === current;
      const name = document.createElement('span');
      name.textContent = loc.name;
      const small = document.createElement('small');
      small.textContent = loc.id === current ? 'Bạn đang ở đây' : loc.desc;
      b.append(name, small);
      b.addEventListener('click', () => onPick(loc.id));
      li.append(b);
      list.append(li);
    });
  }

  document.getElementById('map-close').addEventListener('click', () => onClose());
  return {
    open(where) { current = where; render(); root.hidden = false; },
    close() { root.hidden = true; },
    isOpen: () => !root.hidden,
  };
}
