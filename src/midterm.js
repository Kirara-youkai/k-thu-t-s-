// Tờ giấy kiểm tra giữa kì (80 câu: 40 Toán + 40 Tiếng Anh). Hiện đè lên cảnh lớp học 3D.
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function createMidterm(root) {
  let data = null;

  function counts() {
    const total = data.questions.length;
    return { total, done: Object.keys(data.answers).length };
  }

  function updateBar() {
    const { total, done } = counts();
    root.querySelector('.mt-progress').textContent = `Đã làm ${done}/${total} câu`;
  }

  function section(title, from, to) {
    const parts = [`<h3 class="mt-section">${esc(title)}</h3>`];
    for (let i = from; i < to; i++) {
      const q = data.questions[i];
      if (!q) continue;
      parts.push(
        `<div class="mt-q"><p><b>Câu ${i + 1}.</b> ${esc(q.q)}</p><div class="mt-opts">` +
        q.options.map((o, oi) => `<button type="button" class="mt-opt" data-q="${i}" data-o="${oi}"><b>${'ABCD'[oi]}</b><span>${esc(o)}</span></button>`).join('') +
        '</div></div>');
    }
    return parts.join('');
  }

  function paint() {
    root.querySelectorAll('.mt-opt').forEach((b) => {
      b.classList.toggle('sel', data.answers[b.dataset.q] === Number(b.dataset.o));
    });
    updateBar();
  }

  function confirm() {
    const { total, done } = counts();
    const modal = root.querySelector('.mt-modal');
    modal.innerHTML = `<div class="mt-backdrop"><div class="mt-dialog" role="dialog" aria-modal="true">
      <h3>Bạn có chắc chắn nộp bài?</h3>
      <p>Bạn đã làm ${done}/${total} câu.${done < total ? ` Còn ${total - done} câu chưa làm.` : ''}</p>
      <p class="mt-warn">Sau khi nộp bài, bạn không thể sửa lại.</p>
      <div class="mt-actions"><button type="button" class="mt-back">Làm tiếp</button><button type="button" class="mt-ok">Nộp bài</button></div>
    </div></div>`;
    modal.querySelector('.mt-back').addEventListener('click', () => { modal.innerHTML = ''; });
    modal.querySelector('.mt-ok').addEventListener('click', () => { modal.innerHTML = ''; data.onSubmit(); });
  }

  return {
    open(d) {
      data = d;
      const n = d.questions.length;
      const half = d.questions.findIndex((q) => q.subject === 'english');
      const split = half < 0 ? n : half;
      root.innerHTML = `
        <div class="mt-bar"><span class="mt-progress"></span><button type="button" class="mt-submit">Nộp bài</button></div>
        <div class="mt-scroll"><article class="mt-paper">
          <header class="mt-head">
            <div class="mt-school">TRƯỜNG THPT · LỚP ${d.grade}Ax</div>
            <h2>ĐỀ KIỂM TRA GIỮA KÌ</h2>
            <div class="mt-meta">Môn: Toán + Tiếng Anh · Thời gian: 90 phút</div>
            <div class="mt-name">Họ và tên: <u>${esc(d.name)}</u></div>
            <div class="mt-meta">Mỗi câu đúng được 0,125 điểm (80 câu, tối đa 10 điểm). Bấm vào đáp án để chọn, bấm lại để bỏ chọn.</div>
          </header>
          ${section('PHẦN I. TOÁN (Câu 1 – ' + split + ')', 0, split)}
          ${section('PHẦN II. TIẾNG ANH (Câu ' + (split + 1) + ' – ' + n + ')', split, n)}
          <div class="mt-foot"><button type="button" class="mt-submit">Nộp bài</button></div>
        </article></div>
        <div class="mt-modal"></div>`;
      root.hidden = false;
      root.querySelectorAll('.mt-submit').forEach((b) => b.addEventListener('click', confirm));
      root.querySelector('.mt-scroll').addEventListener('click', (e) => {
        const b = e.target.closest('.mt-opt');
        if (!b) return;
        const i = Number(b.dataset.q), o = Number(b.dataset.o);
        if (data.answers[i] === o) { delete data.answers[i]; data.onAnswer(i, null); }
        else { data.answers[i] = o; data.onAnswer(i, o); }
        paint();
      });
      paint();
    },
    close() { root.hidden = true; root.innerHTML = ''; data = null; },
  };
}
