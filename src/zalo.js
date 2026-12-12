// Giao diện "Zalo" mô phỏng hiện trên màn hình laptop.
// Tin nhắn được lưu ở mức module (và localStorage) nên đóng/mở lại Zalo vẫn còn đủ lịch sử.
// Cốt truyện (story.js) gửi tin theo kịch bản qua zaloPost(); nội dung các kênh nằm trong dialogue.js.
import { playSend, playNotify } from './audio.js';
import { channelDefs } from './dialogue.js';
import { getPhotos, subscribePhotos, makeImgElement, photoTitle } from './images.js';

// Biểu tượng (bộ Feather, giấy phép MIT)
const ICONS = {
  chat: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  cloud: '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>',
  sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  video: '<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
  clip: '<path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
  send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
};
const icon = (name) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';

const EMOJIS = ['😀', '😂', '😍', '🥰', '😎', '🤔', '😭', '😅', '👍', '🙏', '❤️', '🎉', '📚', '✏️', '😴', '🔥'];

// ---------- Kho tin nhắn dùng chung (module) ----------
const KEY = 'game3d.zalo.v1';
let playerName = 'Em';
let channels = loadStored();
let lastSelected = null;
const views = new Set();           // các cửa sổ Zalo đang mở
const pendingReply = new Set();    // kênh đang chờ bạn chat trả lời
const typingSet = new Set();       // kênh đang hiện "đang nhập..."
const openListeners = new Set();
const sendListeners = new Set();
const incomingListeners = new Set();

function loadStored() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.channels) && s.channels.length) {
      if (s.playerName) playerName = s.playerName;
      return s.channels;
    }
  } catch (e) { /* chưa có dữ liệu */ }
  return null;
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify({ playerName, channels })); } catch (e) { /* bỏ qua */ }
}
const hhmm = () => {
  const d = new Date();
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
};
const findChannel = (id) => (channels || []).find((c) => c.id === id);

// ---------- API cho cốt truyện ----------
export function zaloEnsure(ctx = {}) {
  if (!channels) { channels = channelDefs({ grade: 10, ...ctx }); persist(); }
}
export function zaloReset(ctx = {}) {
  channels = channelDefs({ grade: 10, ...ctx });
  lastSelected = null;
  pendingReply.clear();
  typingSet.clear();
  persist();
  views.forEach((v) => v.sync());
}
export function zaloSetPlayerName(name) {
  playerName = name || 'Em';
  persist();
  views.forEach((v) => v.sync());
}
export function zaloSetAutoReply(id, value) {
  const c = findChannel(id);
  if (c) { c.autoReply = !!value; persist(); }
}
export const zaloOnOpen = (fn) => { openListeners.add(fn); return () => openListeners.delete(fn); };
export const zaloOnSend = (fn) => { sendListeners.add(fn); return () => sendListeners.delete(fn); };
export const zaloOnIncoming = (fn) => { incomingListeners.add(fn); return () => incomingListeners.delete(fn); };
export function zaloFocus(id) { views.forEach((v) => v.select(id)); }

// msg: { from: 'them' | 'me', who?, text?, img? }
export function zaloPost(channelId, msg) {
  zaloEnsure();
  const c = findChannel(channelId);
  if (!c) return;
  views.forEach((v) => { if (v.dead && v.dead()) views.delete(v); });
  const m = { from: msg.from || 'them', who: msg.who, text: msg.text || '', img: msg.img || null, time: hhmm() };
  c.messages.push(m);
  const watching = [...views].some((v) => v.watching(c.id));
  if (m.from === 'them' && !watching) c.unread = (c.unread || 0) + 1;
  channels.splice(channels.indexOf(c), 1);
  channels.unshift(c);
  persist();
  views.forEach((v) => v.onMessage(c, m));
  if (m.from === 'them') {
    incomingListeners.forEach((fn) => fn(c, m, watching));
    if (watching) openListeners.forEach((fn) => fn(c.id)); // đang xem đúng kênh này = đã đọc
  }
}

// ---------- Tiện ích ----------
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const initial = (name) => name.trim().charAt(0).toUpperCase();

export function createZalo(root) {
  zaloEnsure();
  let current = findChannel(lastSelected) || channels[0];
  let visible = true;
  let query = '';
  let tab = 'all';
  let toastTimer = null;

  root.innerHTML = `
    <div class="zl">
      <aside class="zl-rail">
        <div class="zl-me" title="${playerName}"></div>
        <button class="zl-rail-btn active" aria-label="Tin nhắn">${icon('chat')}</button>
        <button class="zl-rail-btn" data-soon aria-label="Danh bạ">${icon('users')}</button>
        <button class="zl-rail-btn" data-soon aria-label="Cloud của tôi">${icon('cloud')}</button>
        <span class="zl-grow"></span>
        <button class="zl-rail-btn" data-soon aria-label="Cài đặt">${icon('sliders')}</button>
      </aside>
      <section class="zl-list">
        <label class="zl-search">${icon('search')}<input class="zl-search-input" placeholder="Tìm kiếm" autocomplete="off"></label>
        <div class="zl-tabs">
          <button class="zl-tab active" data-tab="all">Tất cả</button>
          <button class="zl-tab" data-tab="unread">Chưa đọc</button>
        </div>
        <div class="zl-items"></div>
      </section>
      <section class="zl-chat">
        <header class="zl-head">
          <div class="zl-avatar zl-head-avatar"></div>
          <div class="zl-head-info"><div class="zl-head-name"></div><div class="zl-head-sub"></div></div>
          <span class="zl-grow"></span>
          <button class="zl-icon-btn" data-soon aria-label="Gọi thoại">${icon('phone')}</button>
          <button class="zl-icon-btn" data-soon aria-label="Gọi video">${icon('video')}</button>
        </header>
        <div class="zl-messages"></div>
        <footer class="zl-compose">
          <div class="zl-tools">
            <button class="zl-icon-btn zl-emoji-btn" aria-label="Emoji">${icon('smile')}</button>
            <button class="zl-icon-btn zl-photo-btn" aria-label="Gửi ảnh">${icon('image')}</button>
            <button class="zl-icon-btn" data-soon aria-label="Đính kèm">${icon('clip')}</button>
          </div>
          <div class="zl-row">
            <input class="zl-input" autocomplete="off">
            <button class="zl-send" aria-label="Gửi">${icon('send')}</button>
          </div>
          <div class="zl-emojis" hidden></div>
          <div class="zl-photos" hidden></div>
        </footer>
      </section>
      <div class="zl-toast" hidden>Tính năng này sẽ được thêm sau</div>
    </div>`;

  const $ = (sel) => root.querySelector(sel);
  const itemsEl = $('.zl-items');
  const messagesEl = $('.zl-messages');
  const inputEl = $('.zl-input');
  const emojiEl = $('.zl-emojis');
  const photosEl = $('.zl-photos');
  const toastEl = $('.zl-toast');

  const refreshMe = () => {
    const me = $('.zl-me');
    me.textContent = initial(playerName);
    me.title = playerName;
  };

  const toast = () => {
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 1600);
  };

  const avatar = (c, small) => {
    const a = el('div', 'zl-avatar' + (small ? ' small' : ''), initial(c.name));
    a.style.background = c.color;
    return a;
  };

  const last = (c) => c.messages[c.messages.length - 1];
  const previewOf = (c) => {
    const m = last(c);
    if (!m) return '';
    const body = m.img ? '[Hình ảnh]' + (m.text ? ' ' + m.text : '') : m.text;
    if (m.from === 'me') return 'Bạn: ' + body;
    return (c.group && m.who ? m.who.split(' (')[0] + ': ' : '') + body;
  };

  // ---------- Danh sách kênh ----------
  function renderList() {
    itemsEl.textContent = '';
    const q = query.trim().toLowerCase();
    const shown = channels.filter((c) =>
      (!q || c.name.toLowerCase().includes(q)) && (tab === 'all' || c.unread > 0));
    if (!shown.length) {
      itemsEl.appendChild(el('div', 'zl-empty', 'Không tìm thấy kết quả'));
      return;
    }
    shown.forEach((c) => {
      const item = el('button', 'zl-item' + (c === current ? ' active' : ''));
      item.appendChild(avatar(c));
      const body = el('div', 'zl-item-body');
      body.appendChild(el('div', 'zl-item-name', c.name));
      body.appendChild(el('div', 'zl-item-preview', previewOf(c)));
      item.appendChild(body);
      const meta = el('div', 'zl-item-meta');
      meta.appendChild(el('div', 'zl-item-time', last(c) ? last(c).time : ''));
      if (c.unread > 0) meta.appendChild(el('div', 'zl-badge', String(c.unread)));
      item.appendChild(meta);
      item.addEventListener('click', () => select(c));
      itemsEl.appendChild(item);
    });
  }

  // ---------- Khung chat ----------
  function bubble(m, c) {
    const row = el('div', 'zl-msg ' + (m.from === 'me' ? 'me' : 'them'));
    if (m.from !== 'me' && c.group) {
      const a = el('div', 'zl-avatar small', initial(m.who || '?'));
      a.style.background = '#90a4ae';
      row.appendChild(a);
    } else if (m.from !== 'me') {
      row.appendChild(avatar(c, true));
    }
    const b = el('div', 'zl-bubble');
    if (m.from !== 'me' && c.group && m.who) b.appendChild(el('div', 'zl-who', m.who));
    if (m.img) b.appendChild(makeImgElement(m.img, 'zl-img'));
    if (m.text) b.appendChild(el('div', 'zl-text', m.text));
    b.appendChild(el('div', 'zl-time', m.time));
    row.appendChild(b);
    return row;
  }

  function typingRow(c) {
    const row = el('div', 'zl-msg them zl-typing-row');
    row.appendChild(avatar(c, true));
    const b = el('div', 'zl-bubble zl-dots');
    b.innerHTML = '<span></span><span></span><span></span>';
    row.appendChild(b);
    return row;
  }

  const scrollBottom = () => { messagesEl.scrollTop = messagesEl.scrollHeight; };

  function renderHeader() {
    const head = $('.zl-head-avatar');
    head.textContent = initial(current.name);
    head.style.background = current.color;
    $('.zl-head-name').textContent = current.name;
    $('.zl-head-sub').textContent = typingSet.has(current.id)
      ? 'đang nhập...'
      : current.group ? current.members + ' thành viên' : current.status;
  }

  function renderChat() {
    renderHeader();
    messagesEl.textContent = '';
    messagesEl.appendChild(el('div', 'zl-divider', 'Hôm nay'));
    current.messages.forEach((m) => messagesEl.appendChild(bubble(m, current)));
    if (typingSet.has(current.id)) messagesEl.appendChild(typingRow(current));
    inputEl.placeholder = 'Nhập @, tin nhắn tới ' + current.name;
    scrollBottom();
    // ảnh tải xong làm khung cao thêm -> cuộn xuống đáy lần nữa
    messagesEl.querySelectorAll('img').forEach((img) => img.addEventListener('load', scrollBottom, { once: true }));
  }

  function refreshTyping(c) {
    if (c !== current) return;
    renderHeader();
    const existing = messagesEl.querySelector('.zl-typing-row');
    if (existing) existing.remove();
    if (typingSet.has(c.id)) messagesEl.appendChild(typingRow(c));
    scrollBottom();
  }

  function select(c) {
    current = c;
    lastSelected = c.id;
    c.unread = 0;
    persist();
    renderList();
    renderChat();
    inputEl.focus();
    openListeners.forEach((fn) => fn(c.id));
  }

  // ---------- Gửi tin và trả lời tự động ----------
  function scheduleReply(c) {
    if (!c.autoReply || !c.replies || !c.replies.length || pendingReply.has(c.id)) return;
    pendingReply.add(c.id);
    setTimeout(() => {
      typingSet.add(c.id);
      refreshTyping(c);
      setTimeout(() => {
        typingSet.delete(c.id);
        pendingReply.delete(c.id);
        const r = pick(c.replies);
        zaloPost(c.id, { from: 'them', who: r.who, text: r.text });
        refreshTyping(c);
        playNotify();
      }, 1200 + Math.random() * 1200);
    }, 700 + Math.random() * 700);
  }

  function send() {
    const text = inputEl.value.trim();
    if (!text) return;
    inputEl.value = '';
    emojiEl.hidden = true;
    const c = current;
    zaloPost(c.id, { from: 'me', text });
    playSend();
    sendListeners.forEach((fn) => fn({ channelId: c.id, text, img: null }));
    scheduleReply(c);
    inputEl.focus();
  }

  function sendPhoto(id) {
    photosEl.hidden = true;
    const c = current;
    const img = { kind: 'photo', id };
    zaloPost(c.id, { from: 'me', img });
    playSend();
    sendListeners.forEach((fn) => fn({ channelId: c.id, text: '', img }));
  }

  function renderPhotoPicker() {
    photosEl.textContent = '';
    const list = getPhotos();
    if (!list.length) {
      photosEl.appendChild(el('div', 'zl-photos-empty', 'Album chưa có ảnh nào.'));
      return;
    }
    list.forEach((id) => {
      const b = el('button', 'zl-photo-item');
      b.type = 'button';
      b.title = photoTitle(id);
      b.appendChild(makeImgElement({ kind: 'photo', id }, 'zl-photo-thumb'));
      b.appendChild(el('span', '', photoTitle(id)));
      b.addEventListener('click', () => sendPhoto(id));
      photosEl.appendChild(b);
    });
  }

  // ---------- Sự kiện ----------
  $('.zl-send').addEventListener('click', send);
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); send(); }
  });
  $('.zl-search-input').addEventListener('input', (e) => { query = e.target.value; renderList(); });
  root.querySelectorAll('.zl-tab').forEach((b) => b.addEventListener('click', () => {
    tab = b.dataset.tab;
    root.querySelectorAll('.zl-tab').forEach((x) => x.classList.toggle('active', x === b));
    renderList();
  }));
  root.querySelectorAll('[data-soon]').forEach((b) => b.addEventListener('click', toast));

  EMOJIS.forEach((emo) => {
    const b = el('button', 'zl-emoji', emo);
    b.addEventListener('click', () => { inputEl.value += emo; inputEl.focus(); });
    emojiEl.appendChild(b);
  });
  $('.zl-emoji-btn').addEventListener('click', () => { photosEl.hidden = true; emojiEl.hidden = !emojiEl.hidden; });
  $('.zl-photo-btn').addEventListener('click', () => {
    emojiEl.hidden = true;
    photosEl.hidden = !photosEl.hidden;
    if (!photosEl.hidden) renderPhotoPicker();
  });
  const unsubPhotos = subscribePhotos(() => { if (!root.isConnected) unsubPhotos(); else if (!photosEl.hidden) renderPhotoPicker(); });

  // ---------- Kết nối với kho tin nhắn ----------
  const view = {
    watching: (id) => visible && root.isConnected && current.id === id,
    dead: () => seen && !root.isConnected, // cửa sổ đã bị đóng (xóa khỏi DOM)
    onMessage(c) {
      if (c === current) renderChat();
      renderList();
    },
    sync() {
      current = findChannel(current.id) || channels[0];
      refreshMe();
      renderList();
      renderChat();
    },
    select(id) {
      const c = findChannel(id);
      if (c) select(c);
    },
  };
  views.add(view);
  let seen = false;
  setTimeout(() => { seen = root.isConnected; }, 0);

  refreshMe();
  renderList();
  renderChat();
  // Vừa mở cửa sổ Zalo: kênh đang hiện được tính là đã xem
  if (current.unread > 0) { current.unread = 0; persist(); renderList(); }
  setTimeout(() => openListeners.forEach((fn) => fn(current.id)), 0);

  return {
    open() {
      visible = true;
      if (current.unread > 0) { current.unread = 0; persist(); }
      renderList();
      renderChat();
      setTimeout(() => inputEl.focus(), 300);
      openListeners.forEach((fn) => fn(current.id));
    },
    close() {
      visible = false;
      emojiEl.hidden = true;
      photosEl.hidden = true;
      toastEl.hidden = true;
      inputEl.blur();
    },
    destroy() { views.delete(view); },
  };
}
