// Hệ điều hành mô phỏng trên màn hình laptop: Desktop, Start, Taskbar và các cửa sổ ứng dụng.
import { createZalo, zaloOnIncoming, zaloFocus } from './zalo.js';
import { createChatGPT } from './chatgpt.js';
import { createExam } from './exam.js';
import { formatMoney, getBalance, subscribe } from './economy.js';
import { isTutorialSeen, markTutorialSeen } from './save.js';
import { getPhotos, subscribePhotos, makeImgElement, photoTitle } from './images.js';
import { playNotify } from './audio.js';

let websiteHooks = {
  getState: () => ({
    playerName: 'M',
    grade: '10',
    registered: false,
    safeInfo: true,
    checkedSource: false,
    canStart: false,
    done: false,
    timeOfDay: 'morning',
  }),
  onRegister: () => {},
  onTrustCheck: () => {},
  onStartContest: () => {},
};

export function setWebsiteHooks(hooks) {
  websiteHooks = { ...websiteHooks, ...hooks };
}

const APP_LIST = [
  { id: 'zalo', name: 'Zalo', icon: '💬', color: '#087cf0' },
  { id: 'chatgpt', name: 'ChatGPT', icon: '✳', color: '#202b29' },
  { id: 'exam', name: 'Kiểm tra online', icon: '📝', color: '#d9534f' },
  { id: 'wikipedia', name: 'Trình duyệt Web', icon: '🌐', color: '#1b6be6' },
  { id: 'photos', name: 'Ảnh', icon: '🖼️', color: '#8e44ad' },
  { id: 'thispc', name: 'This PC', icon: '🖥️', color: '#547bba' },
  { id: 'files', name: 'File Explorer', icon: '📁', color: '#e8b83e' },
  { id: 'settings', name: 'Settings', icon: '⚙️', color: '#687887' },
];

const DOC_FILES = [
  {
    name: 'Thong_bao_nam_hoc_moi.txt',
    title: 'Thông báo Đầu Năm Học Mới · Lớp 10Ax',
    body: 'Chào mừng các bạn bước vào năm học mới tại Trường THPT Lê Quý Đôn.\n\n• Vị trí lớp học: Tòa B, Tầng 2, phòng thứ hai từ phải qua.\n• Lưu ý thời gian: Buổi sáng đi học đúng giờ; ban đêm cổng trường đóng cửa không tiếp nhận học sinh vào trường.\n• Sự kiện nổi bật: Cuộc thi "AI là triệu phú – Thử thách kiến thức và tư duy" mở đăng ký qua Trình duyệt Web trên máy tính.',
  },
  {
    name: 'Huong_dan_su_dung_AI.txt',
    title: 'Nguyên tắc 3 Bước Học Tập Cùng AI',
    body: '1. Tự suy nghĩ trước khi hỏi: Luôn thử phác thảo hướng giải trước.\n2. Yêu cầu gợi ý từng bước thay vì chép đáp án trọn gói.\n3. Luôn tự kiểm chứng lại dữ kiện và kết quả từ AI — kể cả trong cuộc thi "AI là triệu phú", trợ giúp từ AI vẫn có thể sai sót!',
  },
  {
    name: 'Bao_mat_du_lieu_ca_nhan.txt',
    title: 'Lưu ý An toàn Thông tin Cá nhân',
    body: '• Chỉ cung cấp thông tin tối thiểu cần thiết (Họ tên, Lớp) khi đăng ký các hoạt động trường lớp.\n• Không nhập mật khẩu, số CCCD, địa chỉ nhà riêng hay SĐT cá nhân lên các biểu mẫu không rõ nguồn.\n• Tuyệt đối tôn trọng hình ảnh và quyền riêng tư của bạn bè.',
  },
];

export function createDesktop(root) {
  root.innerHTML = `
    <div class="os">
      <main class="os-desktop">
        <div class="os-icons">
          ${APP_LIST.map(a => `<button class="os-icon" data-open-app="${a.id}"><span class="os-app-icon" style="--app-color:${a.color}">${a.icon}</span><span>${a.name}</span></button>`).join('')}
        </div>
        <div class="os-windows"></div>
        <div class="os-start-menu" hidden>
          <div class="os-start-search">🔎 <span>Tìm kiếm ứng dụng</span></div>
          <div class="os-start-title">Đã ghim</div>
          <div class="os-start-grid">
            ${APP_LIST.map(a => `<button data-open-app="${a.id}"><span>${a.icon}</span>${a.name}</button>`).join('')}
          </div>
          <div class="os-start-footer"><span>👤 Học sinh</span><button class="os-power" title="Đóng menu">⏻</button></div>
        </div>
      </main>
      <footer class="os-taskbar">
        <button class="os-start-btn" title="Start">⊞</button>
        <div class="os-task-apps"></div>
        <div class="os-tray"><span class="os-wallet" title="Số dư ví"></span><span>◖</span><span class="os-clock"></span></div>
      </footer>
      <div class="os-toast" hidden></div>
      <div class="os-tutorial" hidden>
        <div class="os-tutorial-card">
          <h2>👋 Chào mừng đến với máy tính của bạn</h2>
          <p class="os-tutorial-sub">Đọc nhanh cách sử dụng nhé:</p>
          <ul>
            <li><b>Mở ứng dụng:</b> nhấp đúp vào biểu tượng trên màn hình, hoặc bấm nút <b>⊞</b> ở góc trái dưới.</li>
            <li><b>💬 Zalo:</b> xem tin nhắn từ thầy cô, bạn bè và mẹ. Tin chưa đọc có số đỏ bên cạnh. Bấm biểu tượng ảnh để gửi ảnh trong album.</li>
            <li><b>📝 Kiểm tra online:</b> làm bài thầy cô giao. Môn nào chưa được giao sẽ bị khóa 🔒. Nộp bài xong sẽ <b>không làm lại được</b>.</li>
            <li><b>🌐 Trình duyệt Web:</b> xem tin tức năm học mới và <b>đăng ký / dự thi "AI là triệu phú"</b>.</li>
            <li><b>✳ ChatGPT (A.I mô phỏng):</b> hỏi bài, chọn gợi ý từng bước hay giải hết. Số lượt dùng có giới hạn theo gói.</li>
            <li><b>Phím tắt:</b> <kbd>E</kbd> chuyển sang vở ghi bài, <kbd>Esc</kbd> rời khỏi bàn học.</li>
          </ul>
          <button type="button" class="os-tutorial-ok">Đã hiểu</button>
        </div>
      </div>
    </div>`;

  const $ = s => root.querySelector(s);
  const desktop = $('.os-desktop');
  const windows = $('.os-windows');
  const taskApps = $('.os-task-apps');
  const startMenu = $('.os-start-menu');
  const walletEl = $('.os-wallet');
  const renderWallet = () => { walletEl.textContent = '💰 ' + formatMoney(getBalance()); };
  renderWallet();
  subscribe(renderWallet);
  const toastEl = $('.os-toast');
  const tutorialEl = $('.os-tutorial');
  $('.os-tutorial-ok').addEventListener('click', () => { markTutorialSeen(); tutorialEl.hidden = true; });
  const controllers = new Map();
  const openWindows = new Map();
  let z = 2;
  let active = null;
  let clockTimer = null;

  const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function buildBrowserApp() {
    const el = document.createElement('div');
    el.className = 'os-browser web-portal';
    let currentTab = 'contest'; // 'portal' | 'contest' | 'guide'
    let checkedHere = false;
    let privacyChoice = 'safe';
    let lastSig = '';

    const URLS = {
      portal: 'https://thpt-lqd.edu.vn/nam-hoc-moi',
      contest: 'https://ai-trieuphu.thpt-lqd.edu.vn/dang-ky',
      guide: 'https://thpt-lqd.edu.vn/cam-nang-ai',
    };

    function render(force = false) {
      const st = websiteHooks.getState ? websiteHooks.getState() : {};
      checkedHere = checkedHere || !!st.checkedSource;
      const clsName = (st.grade || '10') + 'Ax';
      const sig = [
        currentTab,
        st.playerName || 'M',
        st.grade || '10',
        st.registered ? 1 : 0,
        st.canStart ? 1 : 0,
        st.done ? 1 : 0,
        st.timeOfDay || 'morning',
        checkedHere ? 1 : 0,
        privacyChoice,
      ].join('|');
      if (!force && sig === lastSig) return;
      lastSig = sig;

      el.innerHTML = `
        <div class="browser-bar">
          <div class="web-tabs">
            <button type="button" data-tab="contest" class="${currentTab === 'contest' ? 'active' : ''}">🏆 AI là triệu phú</button>
            <button type="button" data-tab="portal" class="${currentTab === 'portal' ? 'active' : ''}">🏫 Cổng Trường</button>
            <button type="button" data-tab="guide" class="${currentTab === 'guide' ? 'active' : ''}">📘 Cẩm nang AI</button>
          </div>
          <input readonly value="${URLS[currentTab]}" aria-label="Địa chỉ web">
        </div>
        <div class="web-body"></div>`;

      el.querySelectorAll('[data-tab]').forEach(btn => {
        btn.addEventListener('click', () => { currentTab = btn.dataset.tab; render(true); });
      });

      const body = el.querySelector('.web-body');
      if (currentTab === 'portal') {
        body.innerHTML = `
          <div class="web-hero">
            <span class="web-badge">NĂM HỌC MỚI · THPT LÊ QUÝ ĐÔN</span>
            <h2>Cổng Thông Tin Học Đường</h2>
            <p>Chào mừng <b>${esc(st.playerName || 'bạn')}</b> (${clsName}) bước vào một năm học mới đầy cơ hội khám phá tri thức và công nghệ!</p>
          </div>
          <div class="web-cards">
            <article class="web-card">
              <h4>🏆 Cuộc thi "AI là triệu phú – Thử thách kiến thức và tư duy"</h4>
              <p>Đoàn trường phối hợp cùng CLB Tin học tổ chức sân chơi trực tuyến giúp học sinh vừa rèn kiến thức tổng hợp vừa thực hành kiểm chứng thông tin AI.</p>
              <button type="button" class="web-link-btn" data-go-contest>Xem thể lệ & Đăng ký →</button>
            </article>
            <article class="web-card">
              <h4>⏰ Nhắc nhở nếp sống học đường</h4>
              <p>Các buổi sáng đến trường đúng giờ. Buổi tối là thời gian tự học, nghỉ ngơi bên gia đình — cổng trường đóng cửa vào ban đêm.</p>
            </article>
            <article class="web-card">
              <h4>🤖 Công nghệ AI là trợ lý</h4>
              <p>Hãy để AI gợi ý cách tư duy, đừng giao phó hoàn toàn bài vở hay chia sẻ thông tin cá nhân nhạy cảm lên mạng.</p>
            </article>
          </div>`;
        body.querySelector('[data-go-contest]').addEventListener('click', () => { currentTab = 'contest'; render(true); });
        return;
      }

      if (currentTab === 'guide') {
        body.innerHTML = `
          <div class="web-hero compact">
            <span class="web-badge">KỸ NĂNG SỐ HỌC ĐƯỜNG</span>
            <h2>Sử Dụng AI Thông Minh & An Toàn</h2>
          </div>
          <div class="web-article">
            <h4>1. AI không xấu — cách chúng ta dùng mới quan trọng</h4>
            <p>AI giúp giải thích khái niệm khó, tạo câu hỏi ôn tập và gợi ý ý tưởng. Nhưng nếu chép nguyên xi lời giải mà không hiểu, bạn sẽ hổng kiến thức khi vào phòng thi thật.</p>
            <h4>2. Luôn giữ thái độ kiểm chứng</h4>
            <p>AI có thể tạo câu trả lời nghe rất trôi chảy nhưng sai dữ kiện. Hãy đối chiếu với sách giáo khoa, thầy cô hoặc bạn bè.</p>
            <h4>3. Tối giản dữ liệu cá nhân</h4>
            <p>Chỉ điền đúng thông tin cần thiết (tên, lớp). Không nhập số điện thoại gia đình, mật khẩu hay gửi ảnh riêng tư của người khác cho bất kỳ công cụ trực tuyến nào.</p>
          </div>`;
        return;
      }

      // Tab: Cuộc thi "AI là triệu phú – Thử thách kiến thức và tư duy"
      const canJoinNow = st.registered && st.canStart && !st.done && st.timeOfDay !== 'night';
      const lockedReason = st.done
        ? 'Bạn đã hoàn thành vòng thi chính thức trong hành trình này.'
        : st.timeOfDay === 'night'
          ? '🌙 Ban đêm hệ thống thi trực tuyến tạm nghỉ để học sinh nghỉ ngơi. Hãy quay lại vào ban ngày!'
          : !st.registered
            ? 'Hãy hoàn tất đăng ký ở biểu mẫu bên dưới trước khi vào thi.'
            : !st.canStart
              ? '✅ Đã ghi nhận đăng ký! Vòng thi chính thức sẽ mở vào Ngày 3 theo lịch thông báo.'
              : '';

      body.innerHTML = `
        <div class="web-hero contest">
          <span class="web-badge">CUỘC THI TRỰC TUYẾN NĂM HỌC MỚI</span>
          <h2>AI LÀ TRIỆU PHÚ – THỬ THÁCH KIẾN THỨC VÀ TƯ DUY</h2>
          <p>Dẫn chương trình đặc biệt: <b>Mèo MC</b> · Kết nối tri thức học đường & bản lĩnh thời đại số</p>
        </div>

        <div class="web-info-grid">
          <div><b>🎯 Giới thiệu & Mục đích</b><p>Sân chơi rèn luyện tư duy đa môn học và kỹ năng đánh giá, chọn lọc gợi ý từ AI trong bối cảnh thực tế.</p></div>
          <div><b>📜 Thể lệ & Thời gian</b><p>15 câu hỏi trắc nghiệm tăng dần, 30 giây/câu. Có 3 quyền trợ giúp: <i>50:50</i>, <i>Hỏi người thân</i>, <i>Hỏi AI mô phỏng</i>.</p></div>
          <div><b>💻 Hình thức thi</b><p>Thi trực tuyến ngay trên Website cổng trường (mở vòng thi chính thức vào Ngày 3).</p></div>
          <div><b>📚 Lĩnh vực câu hỏi</b><p>Toán học, Ngữ văn, Khoa học, Lịch sử, Địa lý, Tin học, Kiến thức đời sống và Kiến thức về AI & An toàn dữ liệu.</p></div>
        </div>

        <div class="web-trust-bar">
          <button type="button" class="web-check-btn" data-trust>${checkedHere ? '✅ Đã kiểm chứng nguồn trang (.edu.vn · HTTPS hợp lệ)' : '🔍 Kiểm chứng độ tin cậy của trang web'}</button>
          ${checkedHere ? '<small>Trang chính thức của Đoàn trường THPT Lê Quý Đôn. Chỉ yêu cầu Họ tên & Lớp, không thu thập mật khẩu hay CCCD.</small>' : '<small>Nên kiểm tra nguồn trang trước khi điền thông tin cá nhân!</small>'}
        </div>

        <form class="web-form">
          <h3>📝 Thông tin đăng ký tham gia</h3>
          <div class="web-form-row">
            <label>Họ và tên <input type="text" name="name" value="${esc(st.playerName || 'M')}" required></label>
            <label>Lớp <input type="text" name="cls" value="${clsName}" required></label>
          </div>
          <div class="web-privacy-opts">
            <p>Mức độ thông tin gửi kèm hồ sơ:</p>
            <label class="web-radio">
              <input type="radio" name="privacy" value="safe" ${privacyChoice !== 'overshare' ? 'checked' : ''}>
              <span><b>Chỉ gửi Họ tên & Lớp học sinh</b> <small>(Khuyên dùng — đủ điều kiện dự thi, bảo vệ dữ liệu riêng tư)</small></span>
            </label>
            <label class="web-radio">
              <input type="radio" name="privacy" value="overshare" ${privacyChoice === 'overshare' ? 'checked' : ''}>
              <span><b>Nhập thêm SĐT gia đình, địa chỉ nhà & mật khẩu dùng chung</b> <small>(Không cần thiết — dễ phát sinh rủi ro lộ thông tin)</small></span>
            </label>
          </div>
          <div class="web-form-actions">
            <button type="submit" class="web-submit" ${st.registered ? 'disabled' : ''}>${st.registered ? '✅ Đã đăng ký tham gia' : 'Đăng ký dự thi'}</button>
            <button type="button" class="web-launch" ${canJoinNow ? '' : 'disabled'}>${st.done ? '🏆 Đã dự thi xong' : '🚀 Vào thi AI là triệu phú'}</button>
          </div>
          ${lockedReason ? `<p class="web-status-note">${lockedReason}</p>` : '<p class="web-status-note ok">🎉 Hệ thống thi đang mở! Tuyến phụ (không bắt buộc): bấm "Vào thi AI là triệu phú" để lên sân khấu cùng Mèo MC.</p>'}
        </form>`;

      body.querySelector('[data-trust]').addEventListener('click', () => {
        checkedHere = true;
        if (websiteHooks.onTrustCheck) websiteHooks.onTrustCheck();
        render(true);
      });

      const form = body.querySelector('.web-form');
      form.querySelectorAll('[name="privacy"]').forEach((r) => {
        r.addEventListener('change', () => { privacyChoice = r.value; });
      });
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (st.registered) return;
        const fd = new FormData(form);
        const safeInfo = fd.get('privacy') !== 'overshare';
        if (websiteHooks.onRegister) websiteHooks.onRegister({ safeInfo, checkedSource: checkedHere });
        render(true);
      });

      const launchBtn = body.querySelector('.web-launch');
      launchBtn.addEventListener('click', () => {
        if (!canJoinNow) return;
        if (websiteHooks.onStartContest) websiteHooks.onStartContest();
      });
    }

    render(true);
    el._refresh = () => render(false);
    return el;
  }

  function buildExplorerApp(id) {
    const el = document.createElement('div');
    el.className = 'os-explorer';
    let view = 'root'; // 'root' | 'docs'
    let activeDoc = null;

    function render() {
      if (view === 'docs') {
        el.innerHTML = `<aside><b>Truy cập nhanh</b><p data-nav="root">🏠 Home</p><p data-nav="docs" class="active">📄 Documents</p><p data-nav="photos">🖼️ Pictures</p></aside>
          <section><div class="ex-path">←　→　↑　　This PC &gt; Documents</div>
          <h3>Tài liệu học tập (${DOC_FILES.length} tệp)</h3>
          <div class="ex-doc-list">${DOC_FILES.map((d, i) => `<button type="button" class="ex-doc-btn ${activeDoc === i ? 'sel' : ''}" data-doc="${i}">📄 <b>${d.name}</b></button>`).join('')}</div>
          ${activeDoc !== null ? `<div class="ex-doc-view"><h4>${esc(DOC_FILES[activeDoc].title)}</h4><pre>${esc(DOC_FILES[activeDoc].body)}</pre></div>` : '<p class="ex-doc-tip">Chọn một tệp tài liệu để đọc nội dung.</p>'}</section>`;
      } else {
        const folders = [
          ['📁', 'Desktop', '2 mục', 'desktop'],
          ['📄', 'Documents', `${DOC_FILES.length} tài liệu`, 'docs'],
          ['📥', 'Downloads', '0 mục', 'none'],
          ['🖼️', 'Pictures', 'Album ảnh', 'photos'],
          ['🎵', 'Music', 'Nhạc nền học tập', 'none'],
          ['🎬', 'Videos', '0 mục', 'none'],
        ];
        el.innerHTML = `<aside><b>Truy cập nhanh</b><p data-nav="root" class="active">🏠 Home</p><p data-nav="docs">📄 Documents</p><p data-nav="photos">🖼️ Pictures</p></aside>
          <section><div class="ex-path">←　→　↑　　${id === 'thispc' ? 'This PC' : 'Home'}</div>
          <h3>${id === 'thispc' ? 'Thư mục cá nhân' : 'Tệp gần đây'}</h3>
          <div class="ex-grid">${folders.map(f => `<button type="button" class="ex-folder" data-folder="${f[3]}"><span>${f[0]}</span><b>${f[1]}</b><small>${f[2]}</small></button>`).join('')}
          ${id === 'thispc' ? `<div class="ex-drive">💽 <b>Local Disk (C:)</b><small> 128 GB · Máy tính học tập</small><div><i></i></div></div>` : ''}</div></section>`;
      }

      el.querySelectorAll('[data-nav]').forEach(p => {
        p.addEventListener('click', () => {
          const t = p.dataset.nav;
          if (t === 'photos') openApp('photos');
          else { view = t; activeDoc = t === 'docs' ? 0 : null; render(); }
        });
      });
      el.querySelectorAll('[data-folder]').forEach(f => {
        f.addEventListener('click', () => {
          const kind = f.dataset.folder;
          if (kind === 'photos') openApp('photos');
          else if (kind === 'docs') { view = 'docs'; activeDoc = 0; render(); }
        });
      });
      el.querySelectorAll('[data-doc]').forEach(d => {
        d.addEventListener('click', () => { activeDoc = Number(d.dataset.doc); render(); });
      });
    }

    render();
    return el;
  }

  function appContent(id) {
    if (id === 'zalo') {
      const host = document.createElement('div');
      host.className = 'os-zalo-host';
      controllers.set('zalo', createZalo(host));
      return host;
    }
    if (id === 'chatgpt') return createChatGPT(() => closeApp('chatgpt'));
    if (id === 'exam') return createExam();
    if (id === 'photos') {
      const el = document.createElement('div'); el.className = 'os-photos';
      const lightbox = document.createElement('div'); lightbox.className = 'os-photos-light'; lightbox.hidden = true;
      lightbox.addEventListener('click', () => { lightbox.hidden = true; lightbox.textContent = ''; });
      const grid = document.createElement('div'); grid.className = 'os-photos-grid';
      const render = () => {
        grid.textContent = '';
        const list = getPhotos();
        if (!list.length) { const p = document.createElement('p'); p.className = 'os-photos-empty'; p.textContent = 'Album chưa có ảnh nào.'; grid.append(p); return; }
        list.forEach(pid => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'os-photo';
          b.append(makeImgElement({ kind: 'photo', id: pid }));
          const t = document.createElement('span'); t.textContent = photoTitle(pid); b.append(t);
          b.addEventListener('click', () => { lightbox.textContent = ''; lightbox.append(makeImgElement({ kind: 'photo', id: pid })); lightbox.hidden = false; });
          grid.append(b);
        });
      };
      const unsub = subscribePhotos(() => { if (!el.isConnected) unsub(); else render(); });
      const head = document.createElement('h3'); head.textContent = '🖼️ Album ảnh';
      el.append(head, grid, lightbox);
      render();
      return el;
    }
    if (id === 'thispc' || id === 'files') return buildExplorerApp(id);
    if (id === 'settings') {
      const el = document.createElement('div'); el.className = 'os-settings';
      el.innerHTML = `<h2>⚙️ Cài đặt</h2><p>Cá nhân hóa máy tính học tập</p>
        <label>Chế độ nền <select><option>Sáng</option><option>Tối</option></select></label>
        <label>Âm lượng hệ thống <input type="range" min="0" max="100" value="70"></label>
        <label>Thông tin thiết bị <span>Laptop Học Tập · OS 1.0</span></label>`;
      return el;
    }
    const browser = buildBrowserApp();
    controllers.set('wikipedia', { open: () => browser._refresh && browser._refresh() });
    return browser;
  }

  function focusWindow(id) {
    const item = openWindows.get(id); if (!item) return;
    const wasFocused = active === id;
    active = id; item.node.style.zIndex = ++z;
    windows.querySelectorAll('.os-window').forEach(w => w.classList.toggle('focused', w.dataset.app === id));
    taskApps.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.task === id));
    const ctl = controllers.get(id);
    if (!wasFocused && ctl && ctl.open) ctl.open();
  }
  function closeApp(id) {
    const item = openWindows.get(id); if (!item) return;
    item.node.remove(); item.task.remove(); openWindows.delete(id);
    const ctl = controllers.get(id); if (ctl) { if (ctl.destroy) ctl.destroy(); controllers.delete(id); }
    if (active === id) {
      active = null;
      const last = [...openWindows.keys()].pop(); if (last) focusWindow(last);
    }
  }
  function openApp(id) {
    const app = APP_LIST.find(a => a.id === id); if (!app) return;
    startMenu.hidden = true;
    if (openWindows.has(id)) { const item = openWindows.get(id); item.node.classList.remove('minimized'); focusWindow(id); return; }
    const win = document.createElement('section');
    win.className = 'os-window focused'; win.dataset.app = id;
    win.style.left = (90 + (openWindows.size % 4) * 38) + 'px';
    win.style.top = (40 + (openWindows.size % 4) * 28) + 'px';
    win.innerHTML = `<header class="os-titlebar"><span><i>${app.icon}</i>${app.name}</span><nav><button data-min>—</button><button data-max>□</button><button data-close>×</button></nav></header><div class="os-window-body"></div>`;
    win.querySelector('.os-window-body').append(appContent(id));
    const task = document.createElement('button'); task.className = 'os-task-item'; task.dataset.task = id; task.textContent = app.icon;
    task.title = app.name; task.addEventListener('click', () => {
      if (win.classList.contains('minimized')) { win.classList.remove('minimized'); focusWindow(id); }
      else if (active === id) { win.classList.add('minimized'); active = null; task.classList.remove('active'); }
      else focusWindow(id);
    });
    taskApps.append(task); windows.append(win);
    openWindows.set(id, { node: win, task }); focusWindow(id);
    win.querySelector('[data-close]').addEventListener('click', () => closeApp(id));
    win.querySelector('[data-min]').addEventListener('click', () => { win.classList.add('minimized'); active = null; task.classList.remove('active'); });
    win.querySelector('[data-max]').addEventListener('click', () => win.classList.toggle('maximized'));
    win.addEventListener('pointerdown', () => focusWindow(id));
    const bar = win.querySelector('.os-titlebar');
    bar.addEventListener('pointerdown', e => {
      if (e.target.closest('button') || win.classList.contains('maximized')) return;
      focusWindow(id);
      const startX = e.clientX, startY = e.clientY, left = win.offsetLeft, top = win.offsetTop;
      bar.setPointerCapture(e.pointerId);
      const move = ev => { win.style.left = Math.max(0, left + ev.clientX - startX) + 'px'; win.style.top = Math.max(0, top + ev.clientY - startY) + 'px'; };
      const up = () => { bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); };
      bar.addEventListener('pointermove', move); bar.addEventListener('pointerup', up);
    });
  }

  root.querySelectorAll('[data-open-app]').forEach(b => {
    b.addEventListener('click', () => {
      const id = b.dataset.openApp;
      const singleTap = document.body.classList.contains('pe-mode') || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
      if (b.classList.contains('os-icon') && !singleTap) {
        const now = Date.now();
        if (b.dataset.lastClick && now - Number(b.dataset.lastClick) < 450) openApp(id);
        else b.dataset.lastClick = String(now);
      } else openApp(id);
    });
  });
  $('.os-start-btn').addEventListener('click', () => { startMenu.hidden = !startMenu.hidden; });
  $('.os-power').addEventListener('click', () => { startMenu.hidden = true; });
  desktop.addEventListener('dblclick', e => { if (e.target === desktop) startMenu.hidden = true; });
  let toastTimer = null;
  zaloOnIncoming((channel, msg, watching) => {
    playNotify();
    if (watching || !root.classList.contains('visible')) return;
    toastEl.textContent = '';
    const head = document.createElement('b'); head.textContent = '💬 Zalo · ' + channel.name;
    const body = document.createElement('span');
    body.textContent = (msg.who && channel.group ? msg.who.split(' (')[0] + ': ' : '') + (msg.img ? '[Hình ảnh] ' : '') + msg.text;
    toastEl.append(head, body);
    toastEl.hidden = false;
    toastEl.onclick = () => { toastEl.hidden = true; openApp('zalo'); zaloFocus(channel.id); };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 4500);
  });
  function updateClock() {
    const d = new Date();
    $('.os-clock').textContent = d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + '\n' + d.toLocaleDateString('vi-VN');
  }
  updateClock();
  return {
    closeAll() { [...openWindows.keys()].forEach(closeApp); },
    openApp,
    refreshBrowser() { const ctl = controllers.get('wikipedia'); if (ctl && ctl.open) ctl.open(); },
    open() {
      root.classList.add('visible'); updateClock(); clockTimer = setInterval(updateClock, 1000);
      tutorialEl.hidden = isTutorialSeen();
      controllers.forEach(c => c.open && c.open());
    },
    close() {
      root.classList.remove('visible'); if (clockTimer) clearInterval(clockTimer); clockTimer = null; startMenu.hidden = true;
      toastEl.hidden = true;
      controllers.forEach(c => c.close && c.close());
    },
  };
}
