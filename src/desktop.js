// Hệ điều hành mô phỏng trên màn hình laptop: Desktop, Start, Taskbar và các cửa sổ ứng dụng.
import { createZalo, zaloOnIncoming, zaloFocus } from './zalo.js';
import { createChatGPT } from './chatgpt.js';
import { createExam } from './exam.js';
import { formatMoney, getBalance, subscribe } from './economy.js';
import { isTutorialSeen, markTutorialSeen } from './save.js';
import { getPhotos, subscribePhotos, makeImgElement, photoTitle } from './images.js';
import { playNotify } from './audio.js';

const APP_LIST = [
  { id: 'zalo', name: 'Zalo', icon: '💬', color: '#087cf0' },
  { id: 'chatgpt', name: 'ChatGPT', icon: '✳', color: '#202b29' },
  { id: 'exam', name: 'Kiểm tra online', icon: '📝', color: '#d9534f' },
  { id: 'photos', name: 'Ảnh', icon: '🖼️', color: '#8e44ad' },
  { id: 'thispc', name: 'This PC', icon: '🖥️', color: '#547bba' },
  { id: 'files', name: 'File Explorer', icon: '📁', color: '#e8b83e' },
  { id: 'settings', name: 'Settings', icon: '⚙️', color: '#687887' },
  { id: 'wikipedia', name: 'wikipedia', icon: '🌐', color: '#3989d6' },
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
          <div class="os-start-footer"><span>👤 Người dùng</span><button class="os-power" title="Đóng menu">⏻</button></div>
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
            <li><b>✳ ChatGPT (A.I mô phỏng):</b> hỏi bài, nhưng số lượt dùng có giới hạn theo gói. Có thể nâng cấp gói bằng tiền trong ví.</li>
            <li><b>🖼️ Ảnh:</b> album ảnh trên máy. <b>💰</b> ở góc phải dưới là số dư của bạn.</li>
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
  // Bảng hướng dẫn chỉ hiện ở lần đầu tiên dùng laptop; bấm "Đã hiểu" là không hiện lại nữa (kể cả sau khi chơi lại)
  $('.os-tutorial-ok').addEventListener('click', () => { markTutorialSeen(); tutorialEl.hidden = true; });
  const controllers = new Map(); // các ứng dụng cần biết khi laptop mở / đóng (Zalo)
  const openWindows = new Map();
  let z = 2;
  let active = null;
  let clockTimer = null;

  const safe = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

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
      const head = document.createElement('h3'); head.textContent = '🖼️ Album';
      el.append(head, grid, lightbox);
      render();
      return el;
    }
    if (id === 'thispc' || id === 'files') {
      const el = document.createElement('div'); el.className = 'os-explorer';
      el.addEventListener('click', e => {
        const f = e.target.closest('.ex-folder');
        if (f && f.textContent.includes('Pictures')) openApp('photos');
      });
      const folders = [
        ['📁','Desktop','2 mục'],['📁','Documents','4 mục'],['📥','Downloads','0 mục'],
        ['🖼️','Pictures','3 mục'],['🎵','Music','0 mục'],['🎬','Videos','0 mục']
      ];
      el.innerHTML = `<aside><b>Truy cập nhanh</b><p>🏠 Home</p><p>🖥️ This PC</p><p>📁 Desktop</p><p>📄 Documents</p><p>📥 Downloads</p></aside>
        <section><div class="ex-path">←　→　↑　　${id === 'thispc' ? 'This PC' : 'Home'}</div>
        <h3>${id === 'thispc' ? 'Thư mục' : 'Tệp gần đây'}</h3>
        <div class="ex-grid">${folders.map(f => `<button class="ex-folder"><span>${f[0]}</span><b>${f[1]}</b><small>${f[2]}</small></button>`).join('')}
        ${id === 'thispc' ? `<div class="ex-drive">💽 <b>Local Disk (C:)</b><small> 128 GB · Máy tính ảo</small><div><i></i></div></div>` : ''}</div></section>`;
      return el;
    }
    if (id === 'settings') {
      const el = document.createElement('div'); el.className = 'os-settings';
      el.innerHTML = `<h2>⚙️ Cài đặt</h2><p>Cá nhân hóa máy tính ảo</p>
        <label>Chế độ nền <select><option>Sáng</option><option>Tối</option></select></label>
        <label>Âm lượng hệ thống <input type="range" min="0" max="100" value="70"></label>
        <label>Thông tin thiết bị <span>Virtual Laptop · OS 1.0</span></label>`;
      return el;
    }
    const el = document.createElement('div'); el.className = 'os-browser';
    el.innerHTML = `<div class="browser-bar"><span>←</span><span>→</span><span>↻</span><input value="https://example.com" aria-label="Địa chỉ web"><button>Đi</button></div>
      <div class="browser-page"><div class="browser-logo">🌐</div><h2>Chào mừng đến Browser</h2><p>Trình duyệt mô phỏng trong máy tính ảo.</p><div class="browser-search"><input placeholder="Tìm kiếm hoặc nhập địa chỉ"><button>Tìm kiếm</button></div><small>Chưa tải trang web bên ngoài trong bản demo.</small></div>`;
    const go = () => { const q = el.querySelector('.browser-search input').value.trim(); if (q) el.querySelector('.browser-page p').textContent = 'Bạn vừa tìm: ' + q + ' · Trình duyệt hiện đang ở chế độ mô phỏng.'; };
    el.querySelector('.browser-search button').addEventListener('click', go);
    el.querySelector('.browser-search input').addEventListener('keydown', e => { if(e.key === 'Enter') go(); });
    return el;
  }

  function focusWindow(id) {
    const item = openWindows.get(id); if (!item) return;
    active = id; item.node.style.zIndex = ++z;
    windows.querySelectorAll('.os-window').forEach(w => w.classList.toggle('focused', w.dataset.app === id));
    taskApps.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.task === id));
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
    win.style.left = (100 + (openWindows.size % 4) * 42) + 'px';
    win.style.top = (48 + (openWindows.size % 4) * 30) + 'px';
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
      const rect = win.getBoundingClientRect(), startX = e.clientX, startY = e.clientY, left = win.offsetLeft, top = win.offsetTop;
      bar.setPointerCapture(e.pointerId);
      const move = ev => { win.style.left = Math.max(0, left + ev.clientX - startX) + 'px'; win.style.top = Math.max(0, top + ev.clientY - startY) + 'px'; };
      const up = () => { bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); };
      bar.addEventListener('pointermove', move); bar.addEventListener('pointerup', up);
    });
  }

  root.querySelectorAll('[data-open-app]').forEach(b => {
    b.addEventListener('click', () => {
      const id = b.dataset.openApp;
      if (b.classList.contains('os-icon')) {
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
    $('.os-clock').textContent = d.toLocaleTimeString('vi-VN', {hour:'2-digit',minute:'2-digit'}) + '\n' + d.toLocaleDateString('vi-VN');
  }
  updateClock();
  return {
    closeAll() { [...openWindows.keys()].forEach(closeApp); },
    openApp,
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
