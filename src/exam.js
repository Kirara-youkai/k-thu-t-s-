// Kiểm tra online: nộp bài 4 môn (Toán, Tiếng Anh, Làm văn, Mĩ thuật).
import {
  generateQuizExam,
  gradeQuizExam,
  generateEssayExam,
  gradeEssayExam,
  isValidQuizExam,
  normalizeGrade,
  DEFAULT_GRADE
} from './examsystem.js';

// Mỗi lớp (10 / 11 / 12) có bài làm, điểm và đề riêng, lưu ở khóa riêng trong localStorage.
const keyOf = (grade) => 'game3d.exam.g' + grade;
const artKeyOf = (grade) => 'game3d.exam.art.g' + grade;
let currentGrade = DEFAULT_GRADE;

// Bộ nhớ tạm sao chép câu hỏi để dán nhanh sang ChatGPT
let copiedQuestion = '';
const clipboardListeners = new Set();
export const getCopiedQuestion = () => copiedQuestion;
export function setCopiedQuestion(text) {
  copiedQuestion = String(text || '').trim();
  clipboardListeners.forEach((fn) => fn(copiedQuestion));
}
export function subscribeClipboard(fn) {
  clipboardListeners.add(fn);
  return () => clipboardListeners.delete(fn);
}

// Danh sách 4 môn học
export const SUBJECTS = [
  { id: 'math', name: 'Toán', icon: '🧮', type: 'choice' },
  { id: 'english', name: 'Tiếng Anh', icon: '🔤', type: 'choice' },
  { id: 'essay', name: 'Làm văn', icon: '✍️', type: 'essay' },
  {
    id: 'art', name: 'Mĩ thuật', icon: '🎨', type: 'draw',
    topic: 'Vẽ tranh theo đề tài: "Ngôi nhà mơ ước của em". Em có thể dùng màu tự do.',
  },
];

const COLORS = ['#1f2933', '#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa', '#8d6e63'];
const CANVAS_W = 1160;
const CANVAS_H = 580;

// ---------- Lưu trữ ----------
function loadStore(grade) {
  const store = {
    answers: {},
    essay: '',
    submitted: {},
    scores: {},        // Lưu điểm từng môn sau khi nộp
    generatedQuiz: {}, // Lưu đề trắc nghiệm đã random để không bị đổi đề khi F5
    generatedEssay: null, // Lưu đề văn đã random
    art: ''
  };
  try {
    const s = JSON.parse(localStorage.getItem(keyOf(grade)));
    if (s && typeof s === 'object') {
      store.answers = s.answers && typeof s.answers === 'object' ? s.answers : {};
      store.essay = typeof s.essay === 'string' ? s.essay : '';
      store.submitted = s.submitted && typeof s.submitted === 'object' ? s.submitted : {};
      store.scores = s.scores && typeof s.scores === 'object' ? s.scores : {};
      store.generatedQuiz = s.generatedQuiz && typeof s.generatedQuiz === 'object' ? s.generatedQuiz : {};
      store.generatedEssay = s.generatedEssay && typeof s.generatedEssay === 'object' ? s.generatedEssay : null;
    }
    const art = localStorage.getItem(artKeyOf(grade));
    if (art && art.startsWith('data:image/')) store.art = art;
  } catch (e) { /* chưa có dữ liệu hoặc trình duyệt chặn localStorage */ }
  return store;
}
let store = loadStore(currentGrade);

// Khởi tạo đề thi nếu chưa có trong localStorage (đề lấy từ ngân hàng của lớp đang chọn)
function ensureExams() {
  if (!isValidQuizExam(currentGrade, 'math', store.generatedQuiz.math)) {
    store.generatedQuiz.math = generateQuizExam(currentGrade, 'math');
  }
  if (!isValidQuizExam(currentGrade, 'english', store.generatedQuiz.english)) {
    store.generatedQuiz.english = generateQuizExam(currentGrade, 'english');
  }
  if (!store.generatedEssay) {
    store.generatedEssay = generateEssayExam();
  }
}
ensureExams();

function saveStore() {
  try {
    localStorage.setItem(keyOf(currentGrade), JSON.stringify({
      answers: store.answers,
      essay: store.essay,
      submitted: store.submitted,
      scores: store.scores,
      generatedQuiz: store.generatedQuiz,
      generatedEssay: store.generatedEssay
    }));
  } catch (e) { /* bỏ qua */ }
}
saveStore();

// Chọn lớp từ menu: nạp bài làm + đề của lớp đó (đề random theo ngân hàng lớp đó)
export function setExamGrade(grade, force = false) {
  const g = normalizeGrade(grade);
  if (g === currentGrade && !force) return;
  currentGrade = g;
  store = loadStore(g);
  ensureExams();
  saveStore();
}
export const getExamGrade = () => currentGrade;

// ---------- Cốt truyện: tên nhân vật, môn được giao, thông báo khi nộp bài ----------
let playerName = 'Em';
export function setExamPlayerName(name) { playerName = name || 'Em'; }

// Môn nào chưa được giao (chưa có cốt truyện) thì bị khóa. Mĩ thuật không có cốt truyện nên luôn khóa.
let unlockedSubjects = {};
const instances = new Set(); // các cửa sổ Kiểm tra online đang mở (để cập nhật khi mở khóa / reset)
export function setUnlockedSubjects(map) {
  unlockedSubjects = { ...(map || {}) };
  instances.forEach((fn) => fn(false));
}
const isUnlocked = (id) => !!unlockedSubjects[id];

const submitListeners = new Set();
// fn(subjectId, kết quả chấm) được gọi mỗi khi người chơi nộp bài
export function onExamSubmit(fn) {
  submitListeners.add(fn);
  return () => submitListeners.delete(fn);
}

// Chơi lại từ đầu: xóa bài làm, điểm, đề của cả 3 lớp
export function resetExamStore() {
  try {
    [10, 11, 12].forEach((g) => {
      localStorage.removeItem(keyOf(g));
      localStorage.removeItem(artKeyOf(g));
    });
  } catch (e) { /* bỏ qua */ }
  unlockedSubjects = {};
  store = loadStore(currentGrade);
  ensureExams();
  saveStore();
  instances.forEach((fn) => fn(true));
}

function saveArt() {
  try {
    if (store.art) localStorage.setItem(artKeyOf(currentGrade), store.art);
    else localStorage.removeItem(artKeyOf(currentGrade));
  } catch (e) { /* ảnh quá lớn hoặc bị chặn */ }
}

// Dữ liệu bài làm & điểm hiện tại
export const getExamState = () => store;

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;
const formatTime = (iso) => {
  const d = new Date(iso);
  return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) +
    ' · ' + d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
};

export function createExam() {
  const el = document.createElement('div');
  el.className = 'ko';
  el.innerHTML = `
    <aside class="ko-side">
      <div class="ko-student"><b>${esc(playerName)}</b><span>Lớp ${currentGrade}Ax</span></div>
      <nav class="ko-tabs"></nav>
    </aside>
    <section class="ko-main">
      <header class="ko-head">
        <h2></h2>
        <span class="ko-chip"></span>
        <button type="button" class="ko-action"></button>
      </header>
      <div class="ko-banner" hidden></div>
      <div class="ko-lockpanel" hidden><div class="ko-lockicon">🔒</div><b>Môn này chưa được giao bài</b><p>Hãy kiểm tra tin nhắn trên Zalo để xem thầy cô có giao bài mới không nhé.</p></div>
      <div class="ko-body"></div>
    </section>
    <div class="ko-toast" hidden></div>
    <div class="ko-modal"></div>`;

  const $ = (s) => el.querySelector(s);
  const tabsEl = $('.ko-tabs');
  const titleEl = $('.ko-head h2');
  const chipEl = $('.ko-chip');
  const actionBtn = $('.ko-action');
  const bannerEl = $('.ko-banner');
  const bodyEl = $('.ko-body');
  const lockEl = $('.ko-lockpanel');
  const toastEl = $('.ko-toast');
  const modalEl = $('.ko-modal');

  const CLIPBOARD_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="4" rx="1"/><path d="M9 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3"/></svg>';
  let toastTimer = null;
  function copyQuestionText(text, btn) {
    setCopiedQuestion(text);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    if (btn) {
      el.querySelectorAll('.ko-copy.copied').forEach((other) => {
        if (other !== btn) {
          other.classList.remove('copied');
          other.innerHTML = CLIPBOARD_SVG;
        }
      });
      btn.classList.add('copied');
      btn.innerHTML = '✓ <span>Đã sao chép</span>';
      clearTimeout(btn._copyTimer);
      btn._copyTimer = setTimeout(() => {
        btn.classList.remove('copied');
        btn.innerHTML = CLIPBOARD_SVG;
      }, 1800);
    }
    toastEl.textContent = '✓ Đã sao chép câu hỏi';
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2200);
  }

  let current = SUBJECTS[0].id;
  const panels = {};
  const tabBtns = {};
  const subjectOf = (id) => SUBJECTS.find((s) => s.id === id);
  const getQuestions = (id) => store.generatedQuiz[id]?.questions || [];

  // ---------- Trạng thái ----------
  const answered = (s) => Object.keys(store.answers[s.id] || {}).length;

  function progressText(s) {
    if (s.type === 'choice') {
      const total = getQuestions(s.id).length;
      return answered(s) ? 'Đã chọn ' + answered(s) + '/' + total : 'Chưa làm';
    }
    if (s.type === 'essay') { const w = countWords(store.essay); return w ? w + ' chữ' : 'Chưa làm'; }
    return store.art ? 'Đã vẽ' : 'Chưa làm';
  }

  function applyLock(s) {
    const locked = !!store.submitted[s.id];
    const panel = panels[s.id];
    panel.classList.toggle('ko-locked', locked);
    panel.querySelectorAll('.ko-opt').forEach((b) => b.setAttribute('aria-disabled', locked ? 'true' : 'false'));
    panel.querySelectorAll('textarea').forEach((t) => { t.readOnly = locked; });
    panel.querySelectorAll('.ko-tool, .ko-swatch, input[type="range"]').forEach((b) => { b.disabled = locked; });
  }

  function refresh() {
    SUBJECTS.forEach((s) => {
      const b = tabBtns[s.id];
      const sub = store.submitted[s.id];
      const sc = store.scores[s.id];
      const locked = !isUnlocked(s.id);
      if (locked) {
        b.querySelector('small').textContent = '🔒 Chưa được giao';
      } else if (sub) {
        b.querySelector('small').textContent = (s.type === 'draw') ? 'Đã nộp ✓' : `Điểm: ${sc?.score ?? 0}/10`;
      } else {
        b.querySelector('small').textContent = progressText(s);
      }
      b.classList.toggle('locked', locked);
      b.classList.toggle('done', !!sub);
      b.classList.toggle('active', s.id === current);
    });

    const s = subjectOf(current);
    const sub = store.submitted[s.id];
    const sc = store.scores[s.id];

    titleEl.textContent = s.icon + ' ' + s.name;
    const subjectLocked = !isUnlocked(s.id);
    lockEl.hidden = !subjectLocked;
    bodyEl.hidden = subjectLocked;
    if (subjectLocked) {
      chipEl.textContent = '🔒 Chưa được giao';
      chipEl.classList.remove('ok');
      actionBtn.hidden = true;
      bannerEl.hidden = true;
      return;
    }
    if (sub) {
      chipEl.textContent = (s.type === 'draw')
        ? 'Đã nộp lúc ' + formatTime(sub)
        : `Điểm: ${sc?.score ?? 0}/10 · ${formatTime(sub)}`;
    } else {
      chipEl.textContent = progressText(s);
    }
    chipEl.classList.toggle('ok', !!sub);
    actionBtn.hidden = !!sub; // nộp bài xong thì không còn nút Làm lại
    actionBtn.textContent = 'Nộp bài';
    actionBtn.classList.remove('redo');
    actionBtn.disabled = !sub && s.type === 'choice' && getQuestions(s.id).length !== 20;

    if (sub) {
      bannerEl.hidden = false;
      if (s.type === 'choice' && sc) {
        bannerEl.textContent = `Bài đã được nộp. Bạn làm đúng ${sc.correctCount}/${sc.total} câu — Đạt ${sc.score}/10 điểm.`;
      } else if (s.type === 'essay' && sc) {
        const matched = sc.matchedKeywords || sc.matched || [];
        const kwInfo = matched.length ? ` (Từ khóa đạt: ${matched.join(', ')})` : ' (Chưa khớp từ khóa nào)';
        bannerEl.textContent = `Bài đã được nộp. Đạt ${sc.score}/10 điểm${kwInfo}.`;
      } else {
        bannerEl.textContent = 'Bài vẽ đã được nộp. Môn Mĩ thuật không tính điểm.';
      }
    } else {
      bannerEl.hidden = true;
    }

    applyLock(s);
  }

  // ---------- Trắc nghiệm ----------
  function buildChoice(s, panel) {
    const questions = getQuestions(s.id);
    if (!questions.length) {
      panel.innerHTML = '<div class="ko-topic ko-bank-warning"><b>Chưa thể tạo đề thi</b><p>' + esc(store.generatedQuiz[s.id]?.error || 'Ngân hàng câu hỏi chưa hợp lệ.') + '</p><p>Hãy mở <b>src/examsystem.js</b>, bổ sung câu hỏi vào QUIZ_BANK.' + s.name + '.questions. Mỗi môn cần 40 câu, trong đó đúng 1 câu có fixed: true.</p></div>';
      return;
    }
    panel.innerHTML =
      '<p class="ko-info">Kiến thức lớp ' + currentGrade + '. Đề gồm đúng 20 câu được chọn ngẫu nhiên từ ngân hàng 40 câu. Luôn có 1 câu bắt buộc. Mỗi câu đúng 0,5 điểm.</p>' +
      questions.map((q, qi) =>
        '<div class="ko-q"><div class="ko-q-head"><p><b>Câu ' + (qi + 1) + '.</b> ' + esc(q.q) + '</p>' +
        '<button type="button" class="ko-copy" data-copy-q="' + qi + '" title="Sao chép câu hỏi" aria-label="Sao chép câu hỏi">' + CLIPBOARD_SVG + '</button></div><div class="ko-opts">' +
        q.options.map((o, oi) =>
          '<button type="button" class="ko-opt" data-q="' + qi + '" data-o="' + oi + '"><b>' + 'ABCD'[oi] + '</b><span>' + esc(o) + '</span></button>').join('') +
        '</div></div>').join('');

    const paint = () => {
      const picked = store.answers[s.id] || {};
      panel.querySelectorAll('.ko-opt').forEach((b) => {
        b.classList.toggle('sel', picked[b.dataset.q] === Number(b.dataset.o));
      });
    };
    panel.addEventListener('click', (e) => {
      const copyBtn = e.target.closest('.ko-copy');
      if (copyBtn) {
        const qi = Number(copyBtn.dataset.copyQ);
        const q = questions[qi];
        if (q) copyQuestionText(q.q, copyBtn);
        return;
      }
      const b = e.target.closest('.ko-opt');
      if (!b || store.submitted[s.id]) return;
      const answers = store.answers[s.id] || (store.answers[s.id] = {});
      const qi = b.dataset.q;
      const oi = Number(b.dataset.o);
      if (answers[qi] === oi) delete answers[qi]; else answers[qi] = oi;
      saveStore();
      paint();
      refresh();
    });
    paint();
  }

  // ---------- Làm văn ----------
  function buildEssay(s, panel) {
    const topicText = store.generatedEssay?.topic || store.generatedEssay?.title || '';
    panel.innerHTML =
      '<div class="ko-topic ko-topic-head"><div><b>Đề bài:</b> ' + esc(topicText) + '</div>' +
      '<button type="button" class="ko-copy" title="Sao chép câu hỏi" aria-label="Sao chép câu hỏi">' + CLIPBOARD_SVG + '</button></div>' +
      '<textarea class="ko-essay" spellcheck="false" placeholder="Viết bài làm của em ở đây..."></textarea>' +
      '<div class="ko-count"></div>';
    const copyTopicBtn = panel.querySelector('.ko-copy');
    if (copyTopicBtn) copyTopicBtn.addEventListener('click', () => copyQuestionText(topicText, copyTopicBtn));
    const area = panel.querySelector('textarea');
    const count = panel.querySelector('.ko-count');
    area.value = store.essay;
    const update = () => { count.textContent = countWords(area.value) + ' chữ'; };
    area.addEventListener('input', () => {
      store.essay = area.value;
      saveStore();
      update();
      refresh();
    });
    update();
  }

  // ---------- Mĩ thuật (vẽ) ----------
  function buildArt(s, panel) {
    panel.innerHTML =
      '<div class="ko-topic"><b>Đề bài:</b> ' + esc(s.topic) + '</div>' +
      '<div class="ko-tools">' +
        '<button type="button" class="ko-tool active" data-tool="pen">✏️ Bút</button>' +
        '<button type="button" class="ko-tool" data-tool="eraser">🧽 Tẩy</button>' +
        '<span class="ko-swatches">' + COLORS.map((c, i) =>
          '<button type="button" class="ko-swatch' + (i === 0 ? ' active' : '') + '" data-color="' + c + '" style="background:' + c + '" aria-label="Màu ' + (i + 1) + '"></button>').join('') + '</span>' +
        '<label class="ko-size">Nét <input type="range" min="2" max="28" value="6"></label>' +
        '<button type="button" class="ko-tool" data-act="undo">↶ Hoàn tác</button>' +
        '<button type="button" class="ko-tool" data-act="clear">🗑 Xóa hết</button>' +
      '</div>' +
      '<div class="ko-canvas-wrap"><canvas width="' + CANVAS_W + '" height="' + CANVAS_H + '"></canvas></div>';

    const canvas = panel.querySelector('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    let tool = 'pen';
    let color = COLORS[0];
    let size = 6;
    let ink = false;
    const undo = [];

    if (store.art) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
      img.src = store.art;
      ink = true;
    }

    const pushUndo = () => {
      undo.push({ data: ctx.getImageData(0, 0, CANVAS_W, CANVAS_H), ink });
      if (undo.length > 15) undo.shift();
    };
    const persist = () => {
      store.art = ink ? canvas.toDataURL('image/jpeg', 0.9) : '';
      saveArt();
      refresh();
    };
    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) * CANVAS_W) / r.width, y: ((e.clientY - r.top) * CANVAS_H) / r.height };
    };

    let drawing = false;
    let last = null;
    canvas.addEventListener('pointerdown', (e) => {
      if (store.submitted[s.id] || e.button > 0) return;
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      pushUndo();
      drawing = true;
      last = pos(e);
      ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
      ctx.lineWidth = tool === 'eraser' ? size * 4.4 : size * 2;
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(last.x + 0.01, last.y);
      ctx.stroke();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const p = pos(e);
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      last = p;
    });
    const endStroke = () => {
      if (!drawing) return;
      drawing = false;
      ink = true;
      persist();
    };
    canvas.addEventListener('pointerup', endStroke);
    canvas.addEventListener('pointercancel', endStroke);

    panel.querySelector('.ko-tools').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      if (b.dataset.tool) {
        tool = b.dataset.tool;
        panel.querySelectorAll('[data-tool]').forEach((x) => x.classList.toggle('active', x === b));
      } else if (b.dataset.color) {
        color = b.dataset.color;
        tool = 'pen';
        panel.querySelectorAll('[data-tool]').forEach((x) => x.classList.toggle('active', x.dataset.tool === 'pen'));
        panel.querySelectorAll('.ko-swatch').forEach((x) => x.classList.toggle('active', x === b));
      } else if (b.dataset.act === 'undo') {
        const u = undo.pop();
        if (!u) return;
        ctx.putImageData(u.data, 0, 0);
        ink = u.ink;
        persist();
      } else if (b.dataset.act === 'clear') {
        pushUndo();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        ink = false;
        persist();
      }
    });
    panel.querySelector('input[type="range"]').addEventListener('input', (e) => { size = Number(e.target.value); });
  }

  function renderPanel(s) {
    // Thay panel bằng bản trống để không bị chồng nhiều trình lắng nghe sự kiện khi dựng lại
    const old = panels[s.id];
    const panel = old.cloneNode(false);
    old.replaceWith(panel);
    panels[s.id] = panel;
    panel.hidden = s.id !== current;
    if (s.type === 'choice') buildChoice(s, panel);
    else if (s.type === 'essay') buildEssay(s, panel);
    else buildArt(s, panel);
  }

  // ---------- Hộp thoại xác nhận ----------
  function closeModal() { modalEl.innerHTML = ''; }
  function confirmDialog({ title, body, warn, okText, onOk }) {
    modalEl.innerHTML =
      '<div class="ko-backdrop"><div class="ko-dialog" role="dialog" aria-modal="true">' +
      '<h3></h3><p class="ko-dialog-body"></p><p class="ko-warn" hidden></p>' +
      '<div class="ko-actions"><button type="button" class="ko-cancel">Hủy</button><button type="button" class="ko-ok"></button></div></div></div>';
    modalEl.querySelector('h3').textContent = title;
    modalEl.querySelector('.ko-dialog-body').textContent = body;
    if (warn) { const w = modalEl.querySelector('.ko-warn'); w.hidden = false; w.textContent = warn; }
    modalEl.querySelector('.ko-ok').textContent = okText;
    modalEl.querySelector('.ko-cancel').addEventListener('click', closeModal);
    modalEl.querySelector('.ko-backdrop').addEventListener('click', (e) => {
      if (e.target.classList.contains('ko-backdrop')) closeModal();
    });
    modalEl.querySelector('.ko-ok').addEventListener('click', () => { onOk(); closeModal(); });
    modalEl.querySelector('.ko-ok').focus();
  }

  actionBtn.addEventListener('click', () => {
    const s = subjectOf(current);
    if (store.submitted[s.id] || !isUnlocked(s.id)) return;

    let body;
    if (s.type === 'choice') {
      const total = getQuestions(s.id).length;
      const left = total - answered(s);
      body = 'Bạn đã chọn ' + answered(s) + '/' + total + ' câu.' + (left ? ' Còn ' + left + ' câu chưa chọn.' : '');
    } else if (s.type === 'essay') {
      body = 'Bài làm hiện có ' + countWords(store.essay) + ' chữ.';
    } else {
      body = store.art ? 'Bài vẽ của bạn sẽ được nộp.' : 'Bạn chưa vẽ gì cả.';
    }

    confirmDialog({
      title: 'Nộp bài môn ' + s.name + '?',
      body,
      warn: 'Sau khi nộp, bạn không thể sửa bài.',
      okText: 'Nộp bài',
      onOk() {
        store.submitted[s.id] = new Date().toISOString();

        // Chấm điểm ngay khi nộp bài
        if (s.type === 'choice') {
          store.scores[s.id] = gradeQuizExam(
            getQuestions(s.id),
            store.answers[s.id],
            store.generatedQuiz[s.id]?.pointPerQuestion ?? 0.5
          );
        } else if (s.type === 'essay') {
          store.scores[s.id] = gradeEssayExam(store.generatedEssay, store.essay);
        } else {
          store.scores[s.id] = { score: null }; // Mĩ thuật không tính điểm
        }

        saveStore();
        refresh();
        submitListeners.forEach((fn) => fn(s.id, store.scores[s.id]));
      },
    });
  });

  // ---------- Dựng giao diện ----------
  function select(id) {
    current = id;
    SUBJECTS.forEach((s) => { panels[s.id].hidden = s.id !== id; });
    bodyEl.scrollTop = 0;
    refresh();
  }

  SUBJECTS.forEach((s) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'ko-tab';
    tab.innerHTML = '<span>' + s.icon + ' ' + s.name + '</span><small></small>';
    tab.addEventListener('click', () => select(s.id));
    tabsEl.appendChild(tab);
    tabBtns[s.id] = tab;

    const panel = document.createElement('div');
    panel.className = 'ko-panel';
    panel.hidden = true;
    bodyEl.appendChild(panel);
    panels[s.id] = panel;
    renderPanel(s);
  });

  // Khi môn được mở khóa / dữ liệu bị reset thì dựng lại giao diện
  const instance = (full) => {
    if (!el.isConnected) { instances.delete(instance); return; }
    if (full) SUBJECTS.forEach((s) => renderPanel(s));
    select(current);
  };
  instances.add(instance);

  select(current);
  return el;
}