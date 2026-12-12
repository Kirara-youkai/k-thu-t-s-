// Hệ thống tiền và gói đăng ký AI (Basic / Plus / Premium).
// HIỆN TẠI mới có dữ liệu + giao diện. Việc MUA gói và KIẾM tiền sẽ làm sau:
//  - Kiếm tiền: gọi addMoney(số tiền) ở nơi người chơi nhận thưởng (làm việc, bán đồ, quà...).
//  - Mua gói: hoàn thiện purchasePlan() bên dưới (đã có sẵn chỗ ghi chú).
// Số dư và gói đang dùng được lưu trong localStorage nên tải lại trang vẫn còn.
const KEY = 'game3d.wallet';
const START_BALANCE = 0; // số tiền ban đầu (đ). Cốt truyện: tiền chỉ đến từ mẹ thưởng điểm (+ bạn thân trả công ảnh chế)

// Giá và quyền lợi của từng gói. Muốn đổi giá hay chữ: sửa ở đây.
export const PLANS = [
  {
    id: 'basic', name: 'Basic', tagline: 'Dùng thử miễn phí', price: 0,
    features: [
      'Trả lời câu hỏi cơ bản',
      'Tối đa 10 tin nhắn mỗi giờ',
      'Mô hình AI tiêu chuẩn',
      'Có thể chờ khi đông người dùng',
    ],
  },
  {
    id: 'plus', name: 'Plus', tagline: 'Cho việc học hằng ngày', price: 49000, tag: 'Phổ biến',
    features: [
      'Tối đa 100 tin nhắn mỗi giờ',
      'Mô hình AI nhanh hơn',
      'Giải bài tập từng bước',
      'Ưu tiên khi đông người dùng',
    ],
  },
  {
    id: 'premium', name: 'Premium', tagline: 'Mạnh nhất, không giới hạn', price: 149000, tag: 'Tốt nhất',
    features: [
      'Không giới hạn tin nhắn',
      'Mô hình AI mạnh nhất',
      'Phân tích ảnh và tệp bài tập',
      'Giải thích chi tiết, lập kế hoạch học',
      'Hỗ trợ ưu tiên, không quảng cáo',
    ],
  },
];

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && typeof saved.balance === 'number' && PLANS.some((p) => p.id === saved.plan)) {
      return { balance: saved.balance, plan: saved.plan };
    }
  } catch (e) { /* bỏ qua: chưa có dữ liệu hoặc trình duyệt chặn localStorage */ }
  return { balance: START_BALANCE, plan: 'basic' };
}

let state = load();
const listeners = new Set();

function commit() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* bỏ qua */ }
  listeners.forEach((fn) => fn(state));
}

// ---------- Đọc ----------
export const formatMoney = (n) => Math.round(n).toLocaleString('vi-VN') + 'đ';
export const getBalance = () => state.balance;
export const getPlanId = () => state.plan;
export const findPlan = (id) => PLANS.find((p) => p.id === id);
export const getPlan = () => findPlan(state.plan);
export const canAfford = (amount) => state.balance >= amount;

// Gọi fn mỗi khi tiền hoặc gói thay đổi. Trả về hàm để hủy đăng ký.
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// ---------- Ghi ----------
// Cộng tiền (dùng cho hệ thống kiếm tiền sau này)
export function addMoney(amount) {
  if (!(amount > 0)) return false;
  state = { ...state, balance: state.balance + amount };
  commit();
  return true;
}

// Trừ tiền; trả về false nếu không đủ
export function spend(amount) {
  if (!(amount > 0) || !canAfford(amount)) return false;
  state = { ...state, balance: state.balance - amount };
  commit();
  return true;
}

// Mua / đổi gói. Giao diện gọi hàm này khi bấm "Thanh toán".
// Trả về { ok, reason }: reason = 'unknown' | 'owned' | 'insufficient' | 'coming-soon'
export function purchasePlan(id) {
  const plan = findPlan(id);
  if (!plan) return { ok: false, reason: 'unknown' };
  const currentIndex = PLANS.findIndex((p) => p.id === state.plan);
  const targetIndex = PLANS.findIndex((p) => p.id === id);
  if (targetIndex === currentIndex) return { ok: false, reason: 'owned' };
  if (targetIndex < currentIndex) return { ok: false, reason: 'downgrade' };
  if (!canAfford(plan.price)) return { ok: false, reason: 'insufficient' };

  state = { balance: state.balance - plan.price, plan: plan.id };
  commit();
  return { ok: true, reason: 'purchased' };
}

// ---------- Cốt truyện ----------
// Chơi lại từ đầu: số dư về ban đầu, gói về Basic
export function resetEconomy() {
  state = { balance: START_BALANCE, plan: 'basic' };
  commit();
}

// Khi người chơi bấm nâng cấp mà số dư không đủ, giao diện gọi notifyInsufficient(id).
// Cốt truyện (story.js) lắng nghe để kích hoạt nhiệm vụ ảnh chế.
const insufficientListeners = new Set();
export function onInsufficient(fn) {
  insufficientListeners.add(fn);
  return () => insufficientListeners.delete(fn);
}
export function notifyInsufficient(planId) {
  insufficientListeners.forEach((fn) => fn(planId));
}
