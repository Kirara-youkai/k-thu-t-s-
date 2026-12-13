// Lưu / đọc dữ liệu game bằng localStorage.
//  - Tiến trình đang chơi dở (save): xóa khi bấm "Chơi lại từ đầu" hoặc khi đã xem xong một ending.
//  - Hồ sơ người chơi (profile): KHÔNG bị xóa khi reset. Gồm: đã xem bảng hướng dẫn laptop chưa,
//    và các ending đã mở khóa (hiện ở mục Ending trong menu).
const SAVE_KEY = 'game3d.save.v1';
const PROFILE_KEY = 'game3d.profile.v1';

function read(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* trình duyệt chặn localStorage */ }
}

// ---------- Tiến trình đang chơi ----------
export function loadSave() {
  const s = read(SAVE_KEY);
  return s && s.v === 1 ? s : null;
}
export function writeSave(state) { write(SAVE_KEY, state); }
export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* bỏ qua */ }
}

// ---------- Hồ sơ (giữ nguyên khi reset) ----------
function profile() {
  return { tutorialSeen: false, controlMode: 'auto', endings: {}, ...(read(PROFILE_KEY) || {}) };
}
export const isTutorialSeen = () => !!profile().tutorialSeen;
export function markTutorialSeen() {
  const p = profile();
  p.tutorialSeen = true;
  write(PROFILE_KEY, p);
}
export const getControlMode = () => profile().controlMode || 'auto';
export function setControlMode(mode) {
  const p = profile();
  p.controlMode = mode === 'pc' || mode === 'pe' ? mode : 'auto';
  write(PROFILE_KEY, p);
}
export const getEndings = () => profile().endings || {};
export function unlockEnding(id) {
  const p = profile();
  p.endings = { ...(p.endings || {}), [id]: Date.now() };
  write(PROFILE_KEY, p);
}
