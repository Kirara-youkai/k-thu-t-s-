// Vở ghi bài: hiện đè lên trang vở 3D khi bấm E lúc đang ngồi ở bàn.
// Hiện có: viết chữ lên 2 trang, đổi tên môn, lật trang (tối đa 20 tờ), tự lưu vào localStorage.
// Các tính năng làm bài tập, chấm điểm... sẽ thêm sau: lấy dữ liệu bằng getData().
const KEY = 'game3d.notebook';
const MAX_SPREADS = 20;

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && Array.isArray(saved.spreads) && saved.spreads.length) {
      const spreads = saved.spreads.slice(0, MAX_SPREADS).map((s) => ({
        subject: String(s.subject || 'Toán'),
        left: String(s.left || ''),
        right: String(s.right || ''),
      }));
      return { index: Math.min(Math.max(0, saved.index | 0), spreads.length - 1), spreads };
    }
  } catch (e) { /* chưa có dữ liệu hoặc trình duyệt chặn localStorage */ }
  return { index: 0, spreads: [{ subject: 'Toán', left: '', right: '' }] };
}

export function createNotebook(root) {
  let data = load();

  root.innerHTML = `
    <div class="nb">
      <section class="nb-page">
        <div class="nb-head"><label>Môn: <input class="nb-subject" maxlength="20" spellcheck="false" autocomplete="off"></label></div>
        <textarea class="nb-text" data-side="left" spellcheck="false" placeholder="Bấm vào đây để ghi bài..."></textarea>
        <div class="nb-foot"><button type="button" class="nb-prev">‹ Trang trước</button><span class="nb-num nb-num-left"></span></div>
      </section>
      <section class="nb-page">
        <div class="nb-head"><span class="nb-date"></span></div>
        <textarea class="nb-text" data-side="right" spellcheck="false"></textarea>
        <div class="nb-foot"><span class="nb-num nb-num-right"></span><button type="button" class="nb-next"></button></div>
      </section>
      <div class="nb-spine"></div>
    </div>`;

  const $ = (s) => root.querySelector(s);
  const nb = $('.nb');
  const subjectEl = $('.nb-subject');
  const leftEl = $('[data-side="left"]');
  const rightEl = $('[data-side="right"]');
  const prevBtn = $('.nb-prev');
  const nextBtn = $('.nb-next');
  $('.nb-date').textContent = 'Ngày ' + new Date().toLocaleDateString('vi-VN');

  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* bỏ qua */ }
  };
  const current = () => data.spreads[data.index];

  function render(animate) {
    const s = current();
    subjectEl.value = s.subject;
    leftEl.value = s.left;
    rightEl.value = s.right;
    $('.nb-num-left').textContent = String(data.index * 2 + 1);
    $('.nb-num-right').textContent = String(data.index * 2 + 2);
    prevBtn.disabled = data.index === 0;
    const last = data.index === data.spreads.length - 1;
    nextBtn.disabled = last && data.spreads.length >= MAX_SPREADS;
    nextBtn.textContent = last ? (data.spreads.length >= MAX_SPREADS ? 'Hết vở' : 'Trang mới ›') : 'Trang sau ›';
    if (animate) {
      nb.classList.remove('turn');
      void nb.offsetWidth; // khởi động lại animation lật trang
      nb.classList.add('turn');
    }
  }

  leftEl.addEventListener('input', () => { current().left = leftEl.value; save(); });
  rightEl.addEventListener('input', () => { current().right = rightEl.value; save(); });
  subjectEl.addEventListener('input', () => { current().subject = subjectEl.value; save(); });

  prevBtn.addEventListener('click', () => {
    if (data.index > 0) { data.index--; save(); render(true); }
  });
  nextBtn.addEventListener('click', () => {
    if (data.index === data.spreads.length - 1) {
      if (data.spreads.length >= MAX_SPREADS) return;
      data.spreads.push({ subject: current().subject, left: '', right: '' });
    }
    data.index++;
    save();
    render(true);
  });

  render(false);

  return {
    open() { render(false); },
    close() { if (root.contains(document.activeElement)) document.activeElement.blur(); },
    getData() { return data; }, // để các tính năng sau này đọc nội dung vở
  };
}
