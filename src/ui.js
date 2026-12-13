// Menu: Game play / Cẩm nang (mở khóa sau 1 ending) / Ending / Setting (Âm thanh, PC/PE, Hướng dẫn) / Credit.
import { initAudio, playClick, getVolume, setVolume } from './audio.js';
import { getEndings, getControlMode, setControlMode } from './save.js';
import { ENDINGS } from './dialogue.js';

const HANDBOOK_TOPICS = {
  about: {
    title: '📖 Về game · LIFE CHAPTERS · Năm học mới',
    sections: [
      {
        h: 'Bối cảnh & Hành trình',
        p: 'Bạn nhập vai một học sinh lớp 10Ax/11Ax/12Ax bước vào năm học mới cùng gia đình, thầy cô và bạn bè. Trải qua 4 ngày học — từ những buổi sáng ở nhà, giờ lên lớp ở tòa B tầng 2, bài kiểm tra trực tuyến, đến kỳ thi cuối học kỳ — mọi lựa chọn của bạn đều tạo nên kết cục riêng.',
      },
      {
        h: '4 chỉ số thầm lặng theo dõi lựa chọn của bạn',
        list: [
          'Tư duy độc lập (IQ): tăng khi bạn tự nháp, tự suy nghĩ và đối chiếu lại nguồn kiến thức.',
          'Phụ thuộc AI (AD): tăng khi bạn giao phó toàn bộ bài làm hoặc tin ngay đáp án không kiểm chứng.',
          'Niềm tin (TR): tăng khi bạn trung thực với thầy cô, bố mẹ và tôn trọng bạn bè.',
          'Rủi ro dữ liệu (RISK): tăng nếu gửi mật khẩu, SĐT gia đình hoặc ảnh cá nhân bạn bè lên mạng.',
        ],
      },
    ],
  },
  message: {
    title: '💡 Nội dung truyền đạt cốt lõi',
    sections: [
      {
        h: 'Công nghệ phát triển, nhưng tư duy vẫn là của bạn',
        p: 'AI không phải điều xấu — điều quyết định nằm ở cách chúng ta sử dụng. Khi dùng AI như một trợ lý giúp gợi ý và rà lỗi, bạn tiến bộ nhanh hơn; nhưng nếu để AI làm hộ toàn bộ, bước vào phòng thi giấy thật bạn sẽ hổng kiến thức ngay.',
      },
      {
        h: 'Trung thực và trách nhiệm số',
        list: [
          'Thành tích thật đến từ sự hiểu bài, không phải điểm số đi chép.',
          'Dù sở hữu gói AI cao cấp nhất cũng không thể thay thế kỷ luật tự học.',
          'Giữ sự chân thành với bố mẹ, thầy cô và bạn bè — công cụ máy móc không thể thay thế kết nối con người.',
        ],
      },
    ],
  },
  ai_tips: {
    title: '🤖 Cách sử dụng A.I hiệu quả trong học tập',
    sections: [
      {
        h: 'Nguyên tắc 3 bước "Học cùng AI"',
        list: [
          'Bước 1 — Tự thử trước: Luôn đọc kỹ đề và tự nháp hướng giải trong 5–10 phút trước khi mở công cụ.',
          'Bước 2 — Hỏi gợi ý từng bước: Yêu cầu AI giải thích phương pháp, công thức hoặc chỉ ra chỗ sai thay vì xin đáp án trọn gói.',
          'Bước 3 — Luôn tự kiểm chứng: AI có thể diễn đạt rất trôi chảy nhưng sai số liệu ("ảo giác"). Hãy đối chiếu sách giáo khoa, vở ghi hoặc hỏi thầy cô.',
        ],
      },
      {
        h: 'Áp dụng vào bài thi & thực tế',
        p: 'Ngay cả trong cuộc thi "AI là triệu phú", quyền trợ giúp AI mô phỏng vẫn có tỉ lệ sai nhất định! Tập thói quen đặt câu hỏi "Vì sao lại ra kết quả này?" sẽ giúp bạn làm chủ công nghệ lâu dài.',
      },
    ],
  },
  safety: {
    title: '🛡️ An toàn dữ liệu & Đạo đức trên không gian mạng',
    sections: [
      {
        h: 'Nguyên tắc 3 KHÔNG khi dùng Web & AI',
        list: [
          'KHÔNG cung cấp thừa dữ liệu: Chỉ điền thông tin tối thiểu cần thiết (Họ tên, Lớp) trên trang chính thống (.edu.vn · HTTPS). Tuyệt đối không nhập mật khẩu dùng chung, số CCCD hay SĐT gia đình.',
          'KHÔNG đưa ảnh/thông tin riêng tư của người khác lên AI lạ để chỉnh sửa, chế giễu hay trêu chọc.',
          'KHÔNG đánh đổi sự an toàn và tình bạn lấy lợi ích nhất thời trước mắt.',
        ],
      },
    ],
  },
  endings: {
    title: '🏆 Bí kíp mở các Ending',
    sections: [
      {
        h: 'Nhánh Ending chính (Ngày 4)',
        list: [
          'Secret Ending 01 (Không cần chiếc phao): Không dùng AI giải hộ suốt hành trình, giữ điểm trung bình >= 8.0.',
          'Secret Ending 02 (Người làm chủ tương lai): Biết dùng AI đúng mực, luôn kiểm chứng, trung thực với mọi người, bảo vệ dữ liệu và đạt điểm >= 8.0.',
          'Good Ending 01 / 02 / 03: Học nghiêm túc, giúp Tuấn & Bạn N, thành thật với Mẹ và từ chối cám dỗ 500.000đ.',
          'Bad / Neutral Ending: Phát sinh khi lộ thông tin cá nhân, chỉnh ảnh bạn bè, lệ thuộc AI hoàn toàn hoặc điểm thi cuối kỳ thấp.',
        ],
      },
      {
        h: '2 Hidden Ending (Tuyến phụ Ngày 3)',
        p: 'Mở Trình duyệt Web trên laptop vào Ngày 3 để đăng ký và hoàn thành cuộc thi "AI là triệu phú" (tuyến phụ không bắt buộc): trả lời đúng hết 15 câu sẽ mở Ending ẩn "Bạn đã là triệu phú", dừng bước giữa chừng sẽ mở Ending ẩn "Chúc bạn may mắn lần sau".',
      },
    ],
  },
};

export function createUI({ hasSave, getSaveInfo, onContinue, onReset, onNewGame, onMenu, onControlModeChange }) {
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

  // Tạm mở khóa Cẩm nang để test trước nội dung (mặc định: Object.keys(getEndings()).length > 0)
  const hasUnlockedHandbook = () => true;

  function refreshHandbookLock() {
    const btn = document.querySelector('[data-action="handbook"]');
    if (!btn) return;
    const unlocked = hasUnlockedHandbook();
    btn.disabled = !unlocked;
    btn.classList.toggle('is-locked', !unlocked);
    btn.innerHTML = unlocked
      ? 'Cẩm nang'
      : '🔒 Cẩm nang <small class="menu-lock-note">(Đạt 1 Ending để mở)</small>';
  }

  function renderHandbook(topicId = 'about') {
    const topic = HANDBOOK_TOPICS[topicId] || HANDBOOK_TOPICS.about;
    const titleEl = $('hb-title');
    const bodyEl = $('hb-content');
    if (titleEl) titleEl.textContent = topic.title;
    if (bodyEl) {
      bodyEl.innerHTML = topic.sections.map((s) => `
        <div class="hb-section">
          <h4>${s.h}</h4>
          ${s.p ? `<p>${s.p}</p>` : ''}
          ${s.list ? `<ul>${s.list.map((li) => `<li>${li}</li>`).join('')}</ul>` : ''}
        </div>
      `).join('');
    }
    document.querySelectorAll('.hb-nav-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.topic === topicId);
    });
  }

  // name = tên màn hình cần hiện; null = ẩn hết menu để vào game
  function show(name) {
    if (name === 'menu') refreshHandbookLock();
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
      b.textContent = got[id]
        ? `${e.title} · ${e.name}`
        : e.hidden
          ? '??? (Ending ẩn · chưa mở khóa)'
          : '??? (chưa mở khóa)';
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
    handbook: () => {
      if (!hasUnlockedHandbook()) return;
      renderHandbook('about');
      show('handbook');
    },
    back: () => show('menu'),
    menu: () => { show('menu'); onMenu(); },
  };

  document.addEventListener('click', (e) => {
    const button = e.target.closest('[data-action]');
    if (!button || button.disabled) return;
    initAudio();
    playClick();
    const run = actions[button.dataset.action];
    if (run) run(button);
  });
  $('player-name').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); initAudio(); submitName(); }
  });

  // Cẩm nang sidebar clicks
  document.querySelectorAll('.hb-nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      initAudio();
      playClick();
      renderHandbook(btn.dataset.topic);
    });
  });

  // Cài đặt: Tabs (Âm thanh & Điều khiển | Hướng dẫn PC & PE)
  document.querySelectorAll('[data-set-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      initAudio();
      playClick();
      const target = tab.dataset.setTab;
      document.querySelectorAll('[data-set-tab]').forEach((t) => t.classList.toggle('active', t === tab));
      const pAudio = $('set-panel-audio');
      const pGuide = $('set-panel-guide');
      if (pAudio) pAudio.hidden = target !== 'audio';
      if (pGuide) pGuide.hidden = target !== 'guide';
    });
  });

  // Cài đặt: Chế độ điều khiển (Tự động / PC / PE)
  const MODE_DESC = {
    auto: 'Tự động nhận diện thiết bị: máy tính dùng chuột/phím (PC), điện thoại/máy tính bảng cảm ứng dùng chế độ PE màn hình ngang.',
    pc: 'Chế độ PC: dùng bàn phím (W A S D, Shift, Space, F, E) và khóa con trỏ chuột để xoay góc nhìn.',
    pe: 'Chế độ PE (Cảm ứng): hiển thị cần điều khiển ảo, nút Nhảy/Chạy/Tương tác trên màn hình và yêu cầu xoay ngang trên thiết bị di động.',
  };
  function syncModeUI(mode) {
    document.querySelectorAll('[data-ctrl-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.ctrlMode === mode);
    });
    const desc = $('ctrl-mode-desc');
    if (desc) desc.textContent = MODE_DESC[mode] || MODE_DESC.auto;
  }
  syncModeUI(getControlMode());
  document.querySelectorAll('[data-ctrl-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      initAudio();
      playClick();
      const m = btn.dataset.ctrlMode;
      setControlMode(m);
      syncModeUI(m);
      if (onControlModeChange) onControlModeChange(m);
    });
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
  return { show, refreshHandbookLock };
}
