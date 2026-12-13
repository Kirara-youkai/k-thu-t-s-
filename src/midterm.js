// Tờ giấy thi cuối kỳ / giữa kì chuẩn định dạng THPT gồm 3 trang:
// Trang 1: Môn Toán · Trang 2: Môn Ngữ văn (tự luận viết trên giấy) · Trang 3: Môn Tiếng Anh.
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const countWords = (t) => String(t || '').trim().split(/\s+/).filter(Boolean).length;

const MATH_PARTS = [
  {
    key: 'math_1',
    title: 'PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn — Nhận biết & Thông hiểu',
    note: 'Thí sinh trả lời câu hỏi thuộc phần cơ bản. Mỗi câu hỏi thí sinh chỉ chọn một phương án.',
  },
  {
    key: 'math_2',
    title: 'PHẦN II. Câu trắc nghiệm Vận dụng & Phân hóa chuẩn THPT',
    note: 'Thí sinh vận dụng kiến thức tổng hợp để chọn phương án đúng nhất.',
  },
];

const ENGLISH_PARTS = [
  {
    key: 'en_phonetics',
    title: 'PART 1. PHONETICS & PRIMARY STRESS',
    note: 'Mark the letter A, B, C, or D on your answer sheet to indicate the word whose underlined part or primary stress differs from the other three.',
  },
  {
    key: 'en_grammar',
    title: 'PART 2. LEXICO – GRAMMAR & COMMUNICATION',
    note: 'Mark the letter A, B, C, or D on your answer sheet to indicate the correct answer to each of the following questions.',
  },
  {
    key: 'en_writing',
    title: 'PART 3. ARRANGEMENT, ERROR IDENTIFICATION & TRANSFORMATION',
    note: 'Mark the letter A, B, C, or D on your answer sheet to indicate the correct arrangement, mistake, or sentence closest in meaning.',
  },
  {
    key: 'en_reading',
    title: 'PART 4. READING COMPREHENSION',
    note: 'Read the following passage carefully and mark the letter A, B, C, or D to indicate the correct answer to each of the questions.',
  },
];

const PAGE_META = [
  { subject: 'TOÁN', duration: 90, code: '101', label: 'Trang 1: Toán' },
  { subject: 'NGỮ VĂN', duration: 120, code: '201', label: 'Trang 2: Ngữ văn' },
  { subject: 'TIẾNG ANH', duration: 60, code: '301', label: 'Trang 3: Tiếng Anh' },
];

export function createMidterm(root) {
  let data = null;
  let page = 0;

  function stats() {
    const mathIdx = [];
    const enIdx = [];
    data.questions.forEach((q, i) => {
      if (q.subject === 'english') enIdx.push(i);
      else mathIdx.push(i);
    });
    const mathDone = mathIdx.filter((i) => data.answers[i] !== undefined).length;
    const enDone = enIdx.filter((i) => data.answers[i] !== undefined).length;
    const essayWords = countWords(data.essay);
    return {
      mathDone,
      mathTotal: mathIdx.length,
      enDone,
      enTotal: enIdx.length,
      essayWords,
    };
  }

  function updateBar() {
    const s = stats();
    const prog = root.querySelector('.mt-progress');
    if (prog) {
      prog.textContent = `Toán ${s.mathDone}/${s.mathTotal} · Văn ${s.essayWords} chữ · Anh ${s.enDone}/${s.enTotal}`;
    }
    const b0 = root.querySelector('[data-page-tab="0"] small');
    const b1 = root.querySelector('[data-page-tab="1"] small');
    const b2 = root.querySelector('[data-page-tab="2"] small');
    if (b0) b0.textContent = `${s.mathDone}/${s.mathTotal}`;
    if (b1) b1.textContent = s.essayWords ? `${s.essayWords} chữ` : 'Chưa viết';
    if (b2) b2.textContent = `${s.enDone}/${s.enTotal}`;
    root.querySelectorAll('[data-page-tab]').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.pageTab) === page);
    });
  }

  function renderMcqGroup(items, startDisplayNo) {
    let no = startDisplayNo;
    return items.map(({ q, i }) => {
      const qNo = no++;
      return (
        `<div class="mt-q">` +
          `<p><b>Câu ${qNo}.</b> ${esc(q.q)}</p>` +
          `<div class="mt-opts">` +
            q.options.map((o, oi) =>
              `<button type="button" class="mt-opt" data-q="${i}" data-o="${oi}"><b>${'ABCD'[oi]}</b><span>${esc(o)}</span></button>`
            ).join('') +
          `</div>` +
        `</div>`
      );
    }).join('');
  }

  function renderThptHeader(meta) {
    return `
      <header class="mt-thpt-head">
        <div class="mt-thpt-top">
          <div class="mt-thpt-left">
            <div>SỞ GIÁO DỤC VÀ ĐÀO TẠO</div>
            <b>TRƯỜNG THPT · KHỐI ${esc(data.grade)}</b>
            <div class="mt-thpt-official">ĐỀ CHÍNH THỨC</div>
            <small>(Đề thi gồm có 03 trang)</small>
          </div>
          <div class="mt-thpt-right">
            <b>KỲ THI CUỐI HỌC KỲ · CHUẨN CẤU TRÚC THPT</b>
            <div>Môn thi: <b>${meta.subject}</b></div>
            <div>Thời gian làm bài: ${meta.duration} phút, không kể thời gian phát đề</div>
            <div class="mt-code-box">Mã đề thi: ${meta.code}</div>
          </div>
        </div>
        <div class="mt-thpt-student">
          <span>Họ, tên thí sinh: <u>${esc(data.name)}</u></span>
          <span>Lớp: <b>${esc(data.grade)}Ax</b></span>
          <span>Số báo danh: <b>00${esc(data.grade)}086</b></span>
        </div>
      </header>`;
  }

  function renderMathPage() {
    const mathItems = [];
    data.questions.forEach((q, i) => {
      if (q.subject !== 'english') mathItems.push({ q, i });
    });

    let qCursor = 1;
    const sectionsHtml = MATH_PARTS.map((part) => {
      const group = mathItems.filter(({ q }) => (q.part || 'math_1') === part.key);
      if (!group.length) return '';
      const html = `
        <section class="mt-part">
          <h3 class="mt-section">${esc(part.title)}</h3>
          <p class="mt-part-note">${esc(part.note)}</p>
          ${renderMcqGroup(group, qCursor)}
        </section>`;
      qCursor += group.length;
      return html;
    }).join('');

    return `
      <p class="mt-sheet-note">Thang điểm 10,0 (${mathItems.length} câu trắc nghiệm, mỗi câu đúng được ${(10 / Math.max(1, mathItems.length)).toFixed(2).replace('.', ',')} điểm). Bấm vào đáp án để chọn, bấm lại để bỏ chọn.</p>
      ${sectionsHtml}
      <div class="mt-thpt-end">— Hết phần Môn Toán · Trang 1/3 —</div>`;
  }

  function renderLiteraturePage() {
    const topicTitle = (data.essayTopic && data.essayTopic.title) || 'Em hãy viết một bài văn ngắn bày tỏ cảm nhận chân thực của bản thân.';
    const words = countWords(data.essay);
    return `
      <section class="mt-part">
        <h3 class="mt-section">I. HƯỚNG DẪN &amp; CẤU TRÚC BÀI THI NGỮ VĂN THPT (10,0 điểm)</h3>
        <div class="mt-lit-guide">
          <p><b>Yêu cầu chung:</b> Thí sinh trình bày bài viết bằng chính suy nghĩ, cảm xúc chân thực của bản thân; đảm bảo bố cục rõ ràng gồm Mở bài – Thân bài – Kết bài, diễn đạt mạch lạc và chuẩn chính tả tiếng Việt.</p>
          <p><b>Lưu ý phòng thi:</b> Không sử dụng tài liệu hay công cụ hỗ trợ bên ngoài. Bài viết cần thể hiện rõ các ý chính và cảm nhận sâu sắc theo yêu cầu đề bài.</p>
        </div>
      </section>
      <section class="mt-part">
        <h3 class="mt-section">II. PHẦN LÀM VĂN</h3>
        <div class="mt-essay-prompt">
          <b>Đề bài:</b> ${esc(topicTitle)}
        </div>
        <div class="mt-essay-wrap">
          <label class="mt-essay-label" for="mt-essay-input">Bài làm của thí sinh (Giấy thi môn Ngữ văn):</label>
          <textarea id="mt-essay-input" class="mt-essay" spellcheck="false" placeholder="Thí sinh trình bày bài làm Ngữ văn tại đây..."></textarea>
          <div class="mt-essay-foot">
            <span>Tự động lưu bài làm trên giấy thi</span>
            <span class="mt-essay-count">${words} chữ</span>
          </div>
        </div>
      </section>
      <div class="mt-thpt-end">— Hết phần Môn Ngữ văn · Trang 2/3 —</div>`;
  }

  function renderEnglishPage() {
    const enItems = [];
    data.questions.forEach((q, i) => {
      if (q.subject === 'english') enItems.push({ q, i });
    });

    let qCursor = 1;
    const sectionsHtml = ENGLISH_PARTS.map((part) => {
      const group = enItems.filter(({ q }) => (q.part || 'en_grammar') === part.key);
      if (!group.length) return '';
      let passageHtml = '';
      if (part.key === 'en_reading') {
        const firstReading = group.find(({ q }) => q.passage)?.q;
        if (firstReading && firstReading.passage) {
          const paras = firstReading.passage.split('\n\n').map((p) => `<p>${esc(p)}</p>`).join('');
          passageHtml = `<div class="mt-passage"><div class="mt-passage-label">READING PASSAGE</div>${paras}</div>`;
        }
      }
      const html = `
        <section class="mt-part">
          <h3 class="mt-section">${esc(part.title)}</h3>
          <p class="mt-part-note">${esc(part.note)}</p>
          ${passageHtml}
          ${renderMcqGroup(group, qCursor)}
        </section>`;
      qCursor += group.length;
      return html;
    }).join('');

    return `
      <p class="mt-sheet-note">Thang điểm 10,0 (${enItems.length} câu trắc nghiệm, mỗi câu đúng được ${(10 / Math.max(1, enItems.length)).toFixed(2).replace('.', ',')} điểm). Bấm vào đáp án để chọn, bấm lại để bỏ chọn.</p>
      ${sectionsHtml}
      <div class="mt-thpt-end">— HẾT —<br><small>Thí sinh không được sử dụng tài liệu. Cán bộ coi thi không giải thích gì thêm. (Trang 3/3)</small></div>`;
  }

  function renderPager() {
    const prevBtn = page > 0
      ? `<button type="button" class="mt-nav-btn" data-nav="${page - 1}">← Quay lại ${PAGE_META[page - 1].label}</button>`
      : '<span></span>';
    const nextBtn = page < 2
      ? `<button type="button" class="mt-nav-btn primary" data-nav="${page + 1}">Sang ${PAGE_META[page + 1].label} →</button>`
      : `<button type="button" class="mt-submit">Nộp bài thi</button>`;
    return `
      <div class="mt-pager">
        ${prevBtn}
        <span class="mt-page-ind">Trang ${page + 1} / 3</span>
        ${nextBtn}
      </div>`;
  }

  function paintSelections() {
    root.querySelectorAll('.mt-opt').forEach((b) => {
      b.classList.toggle('sel', data.answers[b.dataset.q] === Number(b.dataset.o));
    });
    updateBar();
  }

  function renderPage() {
    const paper = root.querySelector('.mt-paper');
    const scroll = root.querySelector('.mt-scroll');
    const meta = PAGE_META[page] || PAGE_META[0];
    const body = page === 0
      ? renderMathPage()
      : page === 1
        ? renderLiteraturePage()
        : renderEnglishPage();

    paper.innerHTML = renderThptHeader(meta) + body + renderPager();

    if (page === 1) {
      const area = paper.querySelector('#mt-essay-input');
      const countEl = paper.querySelector('.mt-essay-count');
      if (area) {
        area.value = data.essay || '';
        area.addEventListener('input', () => {
          data.essay = area.value;
          if (data.onEssay) data.onEssay(area.value);
          if (countEl) countEl.textContent = `${countWords(area.value)} chữ`;
          updateBar();
        });
      }
    }

    paper.querySelectorAll('.mt-submit').forEach((b) => b.addEventListener('click', confirm));
    paper.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', () => {
      goPage(Number(b.dataset.nav));
    }));

    if (scroll) scroll.scrollTop = 0;
    paintSelections();
  }

  function goPage(nextPage) {
    const clamped = Math.max(0, Math.min(2, nextPage));
    if (clamped === page) return;
    page = clamped;
    if (data.onPage) data.onPage(page);
    renderPage();
  }

  function confirm() {
    const s = stats();
    const missing = [];
    if (s.mathDone < s.mathTotal) missing.push(`Môn Toán còn ${s.mathTotal - s.mathDone} câu chưa chọn`);
    if (s.essayWords === 0) missing.push('Môn Ngữ văn chưa viết bài');
    if (s.enDone < s.enTotal) missing.push(`Môn Tiếng Anh còn ${s.enTotal - s.enDone} câu chưa chọn`);

    const modal = root.querySelector('.mt-modal');
    modal.innerHTML = `<div class="mt-backdrop"><div class="mt-dialog" role="dialog" aria-modal="true">
      <h3>Xác nhận nộp bài thi?</h3>
      <ul class="mt-sum-list">
        <li><b>Trang 1 · Toán:</b> ${s.mathDone}/${s.mathTotal} câu</li>
        <li><b>Trang 2 · Ngữ văn:</b> ${s.essayWords ? `${s.essayWords} chữ` : 'Chưa viết'}</li>
        <li><b>Trang 3 · Tiếng Anh:</b> ${s.enDone}/${s.enTotal} câu</li>
      </ul>
      ${missing.length ? `<p class="mt-warn">Lưu ý: ${esc(missing.join('; '))}.</p>` : ''}
      <p class="mt-warn">Sau khi nộp bài, bạn không thể sửa lại.</p>
      <div class="mt-actions"><button type="button" class="mt-back">Làm tiếp</button><button type="button" class="mt-ok">Nộp bài</button></div>
    </div></div>`;
    modal.querySelector('.mt-back').addEventListener('click', () => { modal.innerHTML = ''; });
    modal.querySelector('.mt-ok').addEventListener('click', () => { modal.innerHTML = ''; data.onSubmit(); });
  }

  return {
    open(d) {
      data = d;
      page = Number.isInteger(d.page) ? Math.max(0, Math.min(2, d.page)) : 0;
      root.innerHTML = `
        <div class="mt-bar">
          <div class="mt-tabs" role="tablist" aria-label="Các môn thi">
            ${PAGE_META.map((m, idx) =>
              `<button type="button" class="mt-tab" data-page-tab="${idx}"><span>${m.label}</span><small></small></button>`
            ).join('')}
          </div>
          <span class="mt-progress"></span>
          <button type="button" class="mt-submit">Nộp bài</button>
        </div>
        <div class="mt-scroll"><article class="mt-paper"></article></div>
        <div class="mt-modal"></div>`;
      root.hidden = false;

      root.querySelector('.mt-bar .mt-submit').addEventListener('click', confirm);
      root.querySelectorAll('[data-page-tab]').forEach((btn) => {
        btn.addEventListener('click', () => goPage(Number(btn.dataset.pageTab)));
      });
      root.querySelector('.mt-scroll').addEventListener('click', (e) => {
        const b = e.target.closest('.mt-opt');
        if (!b) return;
        const i = Number(b.dataset.q), o = Number(b.dataset.o);
        if (data.answers[i] === o) { delete data.answers[i]; data.onAnswer(i, null); }
        else { data.answers[i] = o; data.onAnswer(i, o); }
        paintSelections();
      });

      renderPage();
    },
    close() { root.hidden = true; root.innerHTML = ''; data = null; },
  };
}
