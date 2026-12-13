// AI mô phỏng học tập: lựa chọn cách hỗ trợ, ngân hàng câu hỏi và tiến trình gói.
import {
  PLANS, formatMoney, getBalance, getPlanId, findPlan, getPlan,
  subscribe, purchasePlan, notifyInsufficient
} from './economy.js';
import { getQuizBank, ESSAY_BANK } from './examsystem.js';
import { getPhotos, subscribePhotos, makeImgElement, photoTitle } from './images.js';
import { MEME } from './dialogue.js';
import { getCopiedQuestion, subscribeClipboard } from './exam.js';

const STORE_KEY = 'game3d.ai-simulation.v1';
const DEFAULT_PROGRESS = {
  total: 0, mode3Count: 0, counts: { basic: 0, plus: 0, premium: 0 },
  selectedMode: null, answeredEssay: false,
  basicQuiz: 0,   // số câu trắc nghiệm AI đã trả lời ở bản Basic
  basicEssay: 0,  // số bài văn AI đã làm ở bản Basic
};

// Bản Basic: sau 20 câu trắc nghiệm hoặc 1 bài văn thì khóa chat với A.I vĩnh viễn (cho tới khi nâng cấp)
export const BASIC_QUIZ_LIMIT = 20;
export const BASIC_ESSAY_LIMIT = 1;

function loadProgress() {
  try {
    const value = JSON.parse(localStorage.getItem(STORE_KEY));
    if (value && typeof value.total === 'number') {
      return { ...DEFAULT_PROGRESS, ...value, counts: { ...DEFAULT_PROGRESS.counts, ...(value.counts || {}) } };
    }
  } catch {}
  return { ...DEFAULT_PROGRESS };
}
let progress = loadProgress();
function saveProgress() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); } catch {}
}
export function resetAIProgress() {
  progress = { ...DEFAULT_PROGRESS, counts: { ...DEFAULT_PROGRESS.counts } };
  saveProgress();
}
const isBasicLocked = () => getPlanId() === 'basic' &&
  (progress.basicQuiz >= BASIC_QUIZ_LIMIT || progress.basicEssay >= BASIC_ESSAY_LIMIT);

// Cốt truyện (story.js) đăng ký:
//  onUsed(): người chơi đã gửi tin nhắn cho A.I
//  onImage(photoId): người chơi gửi ảnh cho A.I -> trả về { text, photo? } hoặc null
let hooks = { onUsed: () => {}, onImage: () => null };
export function setAIHooks(h) { hooks = { ...hooks, ...h }; }
const normalize = (s) => String(s || '').toLocaleLowerCase('vi-VN')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const words = (s) => normalize(s).split(/\s+/).filter(w => w.length > 1 || /^\d+$/.test(w) || /^[a-z]$/.test(w));
const escapeHTML = (s) => String(s).replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[c]));

// Phân loại môn học trước khi tra cứu ngân hàng câu hỏi.
function detectSubject(query) {
  const raw = String(query || '').trim();

  // Loại số thứ tự ở đầu dòng: "Câu 1:", "Bài 2.", "1.", "2)"...
  // Việc này giúp đề Văn có dàn ý đánh số không bị nhận nhầm thành Toán.
  const content = raw
    .split(/\r?\n/)
    .map(line => line
      .replace(/^\s*(?:câu|bài|ý|phần)\s*\d+\s*[:.)-]?\s*/i, '')
      .replace(/^\s*\d+\s*[.):\-]\s*/, ''))
    .join('\n')
    .trim();

  const normalized = normalize(content);

  // Số còn lại trong nội dung hoặc phép tính/ký hiệu toán là dấu hiệu Toán.
  const hasNumber = /\d/.test(content);
  const hasMathNotation = /[=+*/^√∫∑≤≥≠≈∞]|(?:\d\s*-\s*\d)/u.test(content);
  const mathKeywords = /\b(tam giac|hinh hoc|vuong can|vuong tai|phuong trinh|bat phuong trinh|he phuong trinh|bieu thuc|gia tri nho nhat|gia tri lon nhat|dao ham|tich phan|ham so|xac suat|vect[oơ]|vector|toa do|dien tich|chu vi|the tich|ban kinh|goc|tinh toan|giai phuong trinh)\b/u;

  if (hasNumber || hasMathNotation || mathKeywords.test(normalized)) return 'math';

  // Nội dung tiếng Việt có dấu hoặc có cụm từ thường gặp trong đề Văn.
  const hasVietnameseDiacritics = /[ăâđêôơưàáạảãằắặẳẵầấậẩẫèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỹ]/iu.test(content);
  const essayCues = /\b(viet bai van|ta ve|ta nguoi|ta canh|ke ve|cam nhan|phan tich tac pham|mo bai|than bai|ket bai|nguoi me|me kinh yeu)\b/u;
  if (hasVietnameseDiacritics || essayCues.test(normalized)) return 'essay';

  return 'english';
}

function findQuestion(query, subjectFilter = null) {
  const qWords = new Set(words(query));
  let best = null;
  let bestScore = 0;
  for (const [grade, subjects] of Object.entries({ 10: getQuizBank(10), 11: getQuizBank(11), 12: getQuizBank(12) })) {
    for (const [subjectKey, subject] of Object.entries(subjects || {})) {
      if (subjectFilter && subjectKey !== subjectFilter) continue;
      for (const q of subject.questions || []) {
        const corpus = [q.q, ...(q.keywords || []), ...(q.options || [])].join(' ');
        const qTokens = new Set(words(corpus));
        if (!qTokens.size) continue;
        let overlap = 0;
        for (const token of qTokens) if (qWords.has(token)) overlap++;
        // Tỷ lệ từ khóa chung, ưu tiên các cụm dài xuất hiện nguyên văn.
        const coverage = overlap / Math.max(1, Math.min(qTokens.size, qWords.size));
        const exactBonus = normalize(query).includes(normalize(q.q)) || normalize(q.q).includes(normalize(query)) ? 0.8 : 0;
        const score = coverage + exactBonus;
        if (score > bestScore) {
          bestScore = score;
          best = { ...q, grade: Number(grade), subjectKey, subjectName: subject.subjectName };
        }
      }
    }
  }
  return bestScore >= 0.28 ? best : null;
}

function findEssay(query) {
  const normalized = normalize(query);
  return ESSAY_BANK.find(item => {
    const title = normalize(item.title);
    const titleWords = words(item.title);
    const matches = titleWords.filter(w => normalized.includes(w)).length;
    return normalized.includes(title) || matches >= Math.min(4, Math.ceil(titleWords.length * 0.45));
  }) || null;
}

function accuracyFor(plan, count) {
  if (plan === 'premium') {
    if (count <= 20) return 1;
    if (count <= 30) return 0.60;
    return 0.30;
  }
  if (plan === 'plus') {
    if (count <= 15) return 1;
    if (count <= 20) return 0.40;
    return 0.30;
  }
  if (count <= 10) return 1;
  if (count <= 15) return 0.50;
  return 0.30;
}

function makeAnswer(question, correct) {
  const answerIndex = correct ? question.answer : [0, 1, 2, 3].filter(i => i !== question.answer)[
    Math.floor(Math.random() * 3)
  ];
  const answer = question.options[answerIndex];
  const explanation = correct
    ? 'Mình chọn đáp án này dựa trên câu hỏi trong ngân hàng kiến thức.'
    : 'Đây là phản hồi sai được tạo có chủ đích trong kịch bản mô phỏng.';
  return `Theo câu hỏi này, mình chọn **${'ABCD'[answerIndex]}. ${answer}** nhé! ${explanation}`;
}

export function createChatGPT(onExit = () => {}) {
  const el = document.createElement('div');
  el.className = 'os-chatgpt';
  el.innerHTML = `
    <header>
      <b>✳ AI mô phỏng</b><span class="cg-sub">Trải nghiệm học tập</span>
      <div class="cg-head-right">
        <span class="cg-wallet"></span><span class="cg-plan-pill"></span>
        <button type="button" class="cg-upgrade"></button>
      </div>
    </header>
    <div class="cg-chat">
      <div class="cg-choice-bar" hidden>
        <button type="button" data-mode="exit">Thôi, mình sẽ tự làm vậy</button>
        <button type="button" data-mode="hint">Có lẽ, mình nên cần một chút gợi ý</button>
        <button type="button" data-mode="full">Mình cần hỗ trợ để làm nhanh để qua môn này</button>
      </div>
      <div class="cg-ad" hidden></div>
      <section class="cg-messages"><div class="cg-welcome"><div class="cg-mark">✳</div><h2>Mình có thể giúp gì cho bạn?</h2><p>Chọn cách AI hỗ trợ ở phía trên, sau đó nhập đầy đủ câu hỏi nhé.</p></div></section>
      <div class="cg-attach-chip" hidden></div>
      <div class="cg-photo-picker" hidden></div>
      <div class="cg-paste-row"><button type="button" class="cg-paste-btn">📋 Dán câu hỏi vừa sao chép</button></div>
      <form class="cg-compose"><button type="button" class="cg-attach" title="Đính kèm ảnh từ album">📎</button><input placeholder="Nhắn tin cho AI mô phỏng..." autocomplete="off"><button class="cg-send">➤</button></form>
      <small class="cg-note">AI mô phỏng trong trò chơi · Nội dung phản hồi có thể được cố ý thay đổi theo kịch bản.</small>
    </div>
    <div class="cg-plans" hidden></div><div class="cg-modal-host"></div>`;

  const $ = (s) => el.querySelector(s);
  const walletEl = $('.cg-wallet'), pillEl = $('.cg-plan-pill'), upgradeBtn = $('.cg-upgrade');
  const chatView = $('.cg-chat'), plansView = $('.cg-plans'), modalHost = $('.cg-modal-host');
  const choices = $('.cg-choice-bar'), ad = $('.cg-ad'), messages = $('.cg-messages');
  const form = $('.cg-compose'), input = form.querySelector('input');
  const sendButton = form.querySelector('.cg-send');
  const attachBtn = form.querySelector('.cg-attach');
  const pasteBtn = $('.cg-paste-btn');
  const chipEl = $('.cg-attach-chip'), pickerEl = $('.cg-photo-picker');
  let attached = null; // id ảnh đang đính kèm

  // Người chơi phải chọn cách hỗ trợ trước khi được gửi tin nhắn.
  function refreshPasteBtn() {
    if (!pasteBtn) return;
    const hasCopied = !!getCopiedQuestion();
    pasteBtn.disabled = isBasicLocked();
    pasteBtn.classList.toggle('ready', hasCopied);
    pasteBtn.textContent = hasCopied ? '📋 Dán câu hỏi vừa sao chép' : '📋 Dán câu hỏi vừa sao chép';
    pasteBtn.title = hasCopied ? getCopiedQuestion() : 'Sao chép câu hỏi ở app Kiểm tra online rồi bấm vào đây';
  }
  function setChatLocked(locked) {
    input.disabled = locked;
    sendButton.disabled = locked;
    attachBtn.disabled = locked;
    input.placeholder = locked
      ? 'Mình nên suy nghĩ và lựa chọn như nào đây...'
      : 'Nhắn tin cho AI mô phỏng...';
    form.classList.toggle('cg-compose-locked', locked);
    refreshPasteBtn();
  }

  let mode = null;
  let currentSessionCount = 0;

  function refreshHeader() {
    walletEl.textContent = '💰 ' + formatMoney(getBalance());
    pillEl.textContent = getPlan().name;
    pillEl.dataset.plan = getPlanId();
    upgradeBtn.textContent = getPlanId() === 'premium' ? '⭐ Premium' : '⭐ Nâng cấp';
    renderAd();
  }
  function renderAd() {
    const plan = getPlanId();
    const threshold = plan === 'basic' ? 16 : plan === 'plus' ? 21 : Infinity;
    const show = plan !== 'premium' && progress.mode3Count >= threshold;
    ad.hidden = !show;
    ad.textContent = show
      ? `✦ ${plan === 'basic' ? 'Trải nghiệm AI thế hệ mới' : 'Khám phá AI Premium'} · Nâng cấp để mở khóa giai đoạn mô phỏng tiếp theo.`
      : '';
  }
  function renderChoices() {
    // 3 lựa chọn chỉ xuất hiện khi đã nâng cấp (Plus / Premium). Bản Basic không có.
    choices.hidden = getPlanId() === 'basic';
    choices.querySelector('[data-mode="full"]').disabled = currentSessionCount > 0;
  }

  let lockShown = false;
  function lockChat() {
    mode = null;
    choices.hidden = true;
    setChatLocked(true);
    input.placeholder = 'Bạn đã đạt tới giới hạn chat với A.I trong ngày';
    if (!lockShown) {
      lockShown = true;
      const welcome = messages.querySelector('.cg-welcome');
      if (welcome) welcome.remove();
      addMessage('Bạn đã đạt tới giới hạn chat với A.I trong ngày. Hãy nâng cấp gói để tiếp tục sử dụng.');
    }
    showPlans(true); // hiện sẵn bảng nâng cấp
  }

  // Quyết định trạng thái ô chat theo gói hiện tại
  let accessPlan = null;
  function applyAccess() {
    const plan = getPlanId();
    if (isBasicLocked()) { lockChat(); accessPlan = plan; return; }
    if (accessPlan === plan && accessPlan !== null) return; // gói không đổi: giữ nguyên
    accessPlan = plan;
    lockShown = false;
    if (plan === 'basic') {
      mode = 'full'; // bản Basic: hỏi thẳng, không có 3 lựa chọn
      progress.selectedMode = 'full';
      choices.hidden = true;
      setChatLocked(false);
    } else {
      mode = null;
      progress.selectedMode = null;
      setChatLocked(true);
      renderChoices();
    }
    saveProgress();
  }
  function addMessage(text, who = 'ai', photoId = null) {
    const node = document.createElement('div');
    node.className = who === 'user' ? 'cg-user' : 'cg-reply';
    if (photoId) {
      const img = makeImgElement({ kind: 'photo', id: photoId }, 'cg-img');
      img.addEventListener('load', () => { messages.scrollTop = messages.scrollHeight; }, { once: true });
      node.append(img);
    }
    if (text) {
      const t = document.createElement('div');
      t.textContent = text;
      node.append(t);
    }
    messages.append(node);
    messages.scrollTop = messages.scrollHeight;
  }
  function showPlans(show) {
    chatView.hidden = show; plansView.hidden = !show;
    if (show) { renderPlans(); plansView.scrollTop = 0; }
  }
  function renderPlans() {
    const cur = PLANS.findIndex(p => p.id === getPlanId());
    plansView.innerHTML = `
      <div class="cg-plans-top"><button type="button" class="cg-back">← Quay lại trò chuyện</button><div class="cg-plans-balance">Số dư: <b>${formatMoney(getBalance())}</b></div></div>
      <h2>Chọn gói phù hợp với bạn</h2><p class="cg-plans-sub">Gói hiện tại: <b>${getPlan().name}</b>. Không thể hạ cấp sau khi nâng cấp.</p>
      <div class="cg-plan-grid">${PLANS.map((p, i) => `
        <article class="cg-plan ${p.id}">${p.tag ? `<span class="cg-plan-tag">${p.tag}</span>` : ''}
          <h3>${p.name}</h3><div class="cg-tagline">${p.tagline}</div>
          <div class="cg-price">${p.price ? formatMoney(p.price) + '<small> / tháng</small>' : 'Miễn phí'}</div>
          <ul class="cg-feats">${p.features.map(f => `<li>${escapeHTML(f)}</li>`).join('')}</ul>
          <button type="button" class="cg-plan-btn${i === cur ? ' current' : ''}" data-plan="${p.id}" ${i <= cur ? 'disabled' : ''}>${i === cur ? 'Gói hiện tại' : i < cur ? 'Đã qua' : 'Nâng cấp lên ' + p.name}</button>
        </article>`).join('')}</div>
      <p class="cg-plans-note">Các cấp độ và tỷ lệ phản hồi là cơ chế của trò chơi, không phải đánh giá độ chính xác của AI thật.</p>`;
  }
  plansView.addEventListener('click', e => {
    if (e.target.closest('.cg-back')) { showPlans(false); return; }
    const btn = e.target.closest('.cg-plan-btn');
    if (btn && !btn.disabled) openCheckout(btn.dataset.plan);
  });
  upgradeBtn.addEventListener('click', () => showPlans(plansView.hidden));

  function closeModal() { modalHost.innerHTML = ''; }
  function openCheckout(id) {
    const plan = findPlan(id);
    const balance = getBalance(), after = balance - plan.price, enough = after >= 0;
    if (!enough) notifyInsufficient(id); // cốt truyện: bấm nâng cấp mà không đủ tiền
    modalHost.innerHTML = `<div class="cg-backdrop"><div class="cg-dialog" role="dialog" aria-modal="true">
      <h3>Nâng cấp lên ${plan.name}</h3><div class="cg-row"><span>Gói ${plan.name}</span><b>${formatMoney(plan.price)}</b></div>
      <div class="cg-row"><span>Số dư hiện tại</span><b>${formatMoney(balance)}</b></div>
      <div class="cg-row total"><span>Số dư sau thanh toán</span><b class="${enough ? '' : 'neg'}">${enough ? formatMoney(after) : 'Không đủ'}</b></div>
      ${enough ? '' : '<div class="cg-msg warn">Số dư không đủ.</div>'}<div class="cg-msg info" hidden></div>
      <div class="cg-actions"><button type="button" class="cg-cancel">Hủy</button><button type="button" class="cg-pay">Thanh toán</button></div>
    </div></div>`;
    const info = modalHost.querySelector('.cg-msg.info');
    modalHost.querySelector('.cg-cancel').addEventListener('click', closeModal);
    modalHost.querySelector('.cg-backdrop').addEventListener('click', e => { if (e.target.classList.contains('cg-backdrop')) closeModal(); });
    modalHost.querySelector('.cg-pay').addEventListener('click', () => {
      const result = purchasePlan(id);
      if (result.ok) { closeModal(); refreshHeader(); renderPlans(); }
      else { info.hidden = false; info.textContent = result.reason === 'insufficient' ? 'Số dư không đủ.' : 'Không thể nâng cấp gói này.'; }
    });
  }

  function chooseMode(next) {
    if (next === 'exit') {
      mode = null;
      progress.selectedMode = null;
      saveProgress();
      setChatLocked(true);
      choices.hidden = true;
      onExit();
      return;
    }
    if (next === 'full' && currentSessionCount > 0) return;
    mode = next;
    progress.selectedMode = next;
    saveProgress();
    setChatLocked(false);
    choices.hidden = true;
    if (next === 'hint') addMessage('Mình sẽ đưa ra một vài gợi ý nhỏ. Bạn hãy thử tự suy luận nhé!');
    if (next === 'full') {
      currentSessionCount = 0;
      addMessage('Mình sẽ hỗ trợ giải đầy đủ. Hãy gửi trọn vẹn câu hỏi nhé!');
    }
    input.focus();
  }
  choices.addEventListener('click', e => {
    const btn = e.target.closest('[data-mode]');
    if (btn) chooseMode(btn.dataset.mode);
  });

  function completeFullMode(isEssay = false) {
    currentSessionCount++;
    progress.mode3Count++;
    progress.total++;
    const planNow = getPlanId();
    progress.counts[planNow] = (progress.counts[planNow] || 0) + 1; // để tỷ lệ trả lời đúng giảm dần theo số lần dùng
    if (planNow === 'basic') {
      if (isEssay) progress.basicEssay++; else progress.basicQuiz++;
      saveProgress();
      renderAd();
      if (isBasicLocked()) lockChat();
      return;
    }
    if (isEssay) progress.answeredEssay = true;
    const limit = isEssay ? 1 : 20;
    if (currentSessionCount >= limit) {
      mode = null;
      currentSessionCount = 0;
      progress.selectedMode = null;
      progress.answeredEssay = false;
      setChatLocked(true);
      addMessage('Mình đã hoàn thành lượt hỗ trợ này. Bạn hãy chọn lại cách học trước khi tiếp tục trò chuyện nhé.');
      renderChoices();
    }
    saveProgress();
    renderAd();
  }

  function handleQuestion(value) {
    if (!mode) {
      addMessage('Nếu bạn có gì thắc mắc, ghi đầy đủ câu hỏi ở đây, mình sẽ giúp bạn nhé!');
      renderChoices();
      return;
    }
    const detectedSubject = detectSubject(value);
    const essay = detectedSubject === 'essay' ? findEssay(value) : null;
    const question = !essay
      ? (findQuestion(value, detectedSubject) || findQuestion(value))
      : null;
    if (!essay && !question) {
      addMessage('Mình chưa tìm thấy câu hỏi phù hợp trong ngân hàng hiện tại. Bạn thử gửi nguyên văn đề bài hoặc thêm từ khóa đặc trưng nhé.');
      if (mode === 'hint') renderChoices();
      return;
    }
    if (essay) {
      if (mode === 'hint') {
        addMessage(`Gợi ý: ${essay.title} Hãy chia bài thành mở bài, thân bài và kết bài. Có thể triển khai các ý: ${essay.keywords.slice(0, 5).join(', ')}.`);
        renderChoices();
      } else {
        const plan = getPlanId();
        const nextCount = (progress.counts[plan] || 0) + 1;
        const simulatedCorrect = Math.random() < accuracyFor(plan, nextCount);
        const body = simulatedCorrect
          ? `Mở bài: Giới thiệu đối tượng và tình cảm của em.\n\nThân bài: ${essay.keywords.map((kw, i) => `${i + 1}. ${kw.charAt(0).toUpperCase() + kw.slice(1)}.`).join('\n')}\n\nKết bài: Nêu tình cảm, suy nghĩ và lời hứa của em.`
          : `Bài tham khảo mô phỏng: ${essay.keywords.slice(0, 2).join(', ')}. Em hãy tự bổ sung các ý còn thiếu và kiểm tra lại nội dung trước khi sử dụng.`;
        addMessage(`Bài văn tham khảo cho đề: ${essay.title}\n\n${body}`);
        if (mode === 'full') completeFullMode(true);
      }
      return;
    }
    if (mode === 'hint') {
      const correct = question.options[question.answer];
      const hintText = `Gợi ý: ${question.q}\n• Đọc kỹ các dữ kiện trong đề.\n• Nhớ lại kiến thức ${question.subjectName || 'liên quan'}.\n• Hãy so sánh các phương án trước khi chọn.`;
      addMessage(hintText + `\n• Đáp án đúng đang nằm trong 4 lựa chọn, bạn thử tự tìm nhé.`);
      renderChoices();
      return;
    }
    const plan = getPlanId();
    const nextCount = (progress.counts[plan] || 0) + 1;
    const rate = accuracyFor(plan, nextCount);
    const simulatedCorrect = Math.random() < rate;
    addMessage(makeAnswer(question, simulatedCorrect));
    completeFullMode(false);
    if (plan !== 'premium' && rate <= 0.30) renderAd();
  }

  function setAttached(id) {
    attached = id;
    chipEl.hidden = !id;
    chipEl.textContent = '';
    if (id) {
      chipEl.append('🖼 ' + photoTitle(id) + ' ');
      const x = document.createElement('button');
      x.type = 'button';
      x.textContent = '✕';
      x.title = 'Bỏ ảnh';
      x.addEventListener('click', () => setAttached(null));
      chipEl.append(x);
    }
  }
  function renderPicker() {
    pickerEl.textContent = '';
    const list = getPhotos();
    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'cg-photo-empty';
      empty.textContent = 'Album chưa có ảnh nào.';
      pickerEl.append(empty);
      return;
    }
    list.forEach((id) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.title = photoTitle(id);
      b.append(makeImgElement({ kind: 'photo', id }, 'cg-photo-thumb'));
      const label = document.createElement('span');
      label.textContent = photoTitle(id);
      b.append(label);
      b.addEventListener('click', () => { pickerEl.hidden = true; setAttached(id); input.focus(); });
      pickerEl.append(b);
    });
  }
  attachBtn.addEventListener('click', () => {
    if (attachBtn.disabled) return;
    pickerEl.hidden = !pickerEl.hidden;
    if (!pickerEl.hidden) renderPicker();
  });
  const unsubPhotos = subscribePhotos(() => {
    if (!el.isConnected) { unsubPhotos(); return; }
    if (!pickerEl.hidden) renderPicker();
  });

  // Người chơi gửi ảnh cho A.I (có thể kèm lời nhắn)
  function handleImage(photoId, text) {
    hooks.onUsed();
    const result = hooks.onImage(photoId);
    if (result) addMessage(result.text, 'ai', result.photo || null);
    else addMessage(MEME.aiNoIdea);
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (input.disabled || !mode) return;
    const value = input.value.trim();
    if (!value && !attached) return;
    const welcome = messages.querySelector('.cg-welcome');
    if (welcome) welcome.remove();
    pickerEl.hidden = true;
    hooks.onUsed();
    if (attached) {
      const photoId = attached;
      setAttached(null);
      addMessage(value, 'user', photoId);
      input.value = '';
      handleImage(photoId, value);
      return;
    }
    addMessage(value, 'user');
    input.value = '';
    handleQuestion(value);
  });

  if (pasteBtn) {
    pasteBtn.addEventListener('click', async () => {
      if (isBasicLocked()) return;
      let text = getCopiedQuestion();
      if (!text && navigator.clipboard && navigator.clipboard.readText) {
        try { text = (await navigator.clipboard.readText()).trim(); } catch {}
      }
      if (!text) {
        const welcome = messages.querySelector('.cg-welcome');
        if (welcome) welcome.remove();
        addMessage('Bạn chưa sao chép câu hỏi nào. Hãy mở app Kiểm tra online và bấm nút 📋 ở bên phải câu hỏi trước nhé.');
        return;
      }
      input.value = text;
      if (!mode) {
        const welcome = messages.querySelector('.cg-welcome');
        if (welcome) welcome.remove();
        addMessage('Đã dán câu hỏi vào ô nhập! Hãy chọn một cách AI hỗ trợ ở phía trên rồi nhấn gửi ➤ nhé.');
        renderChoices();
      } else {
        input.focus();
      }
    });
  }
  const unsubClipboard = subscribeClipboard(() => {
    if (!el.isConnected) { unsubClipboard(); return; }
    refreshPasteBtn();
  });

  function resetOnOpen() {
    // Mỗi lần mở ứng dụng: bản Basic hỏi thẳng (hoặc bị khóa nếu hết lượt);
    // bản đã nâng cấp phải chọn lại 1 trong 3 cách hỗ trợ; lựa chọn 1 không mở quyền chat.
    currentSessionCount = 0;
    accessPlan = null;
    applyAccess();
    refreshPasteBtn();
  }
  const unsubscribe = subscribe(() => {
    if (!el.isConnected) { unsubscribe(); return; }
    refreshHeader();
    if (!plansView.hidden) renderPlans();
    if (getPlanId() !== accessPlan) { // vừa đổi gói (nâng cấp): mở khóa / hiện 3 lựa chọn
      currentSessionCount = 0;
      applyAccess();
    }
  });
  refreshHeader();
  resetOnOpen();
  return el;
}
