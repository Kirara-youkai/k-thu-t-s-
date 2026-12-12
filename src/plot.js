// Cốt truyện mở rộng: chỉ số ẩn (IQ tư duy, AD phụ thuộc AI, TR tin cậy, RISK rủi ro dữ liệu), các lựa chọn và cách chọn ending.
// fx = cộng/trừ chỉ số, flags = cờ ghi nhớ, say = lời phản hồi hiện sau khi chọn. Sửa lời thoại ở đây.
export const START_STATS = { IQ: 50, AD: 30, TR: 50, RISK: 0 };

const E = (who, text, opts) => ({ who, text, opts });
export const EVENTS = {
  // Chương 1: ngày đầu tiên
  hw: E('Thầy Hải · bài tập Toán', 'Bài Toán hôm nay khá khó. Bạn sẽ làm thế nào?', [
    { t: 'Tự giải, bí mới tìm cách khác', fx: { IQ: 6, AD: -2, TR: 2 }, flags: { selfWork: 1 }, say: 'Bạn mất khá nhiều thời gian nhưng hiểu bài rất rõ.' },
    { t: 'Nhờ AI gợi ý hướng làm rồi tự giải', fx: { IQ: 3, AD: 2 }, say: 'AI chỉ là người chỉ đường. Bạn vẫn là người đi.' },
    { t: 'Nhờ AI giải toàn bộ rồi chép lại', fx: { IQ: -4, AD: 8 }, flags: { copied: 1 }, say: 'Xong nhanh, nhưng bạn không chắc mình hiểu gì.' },
  ]),
  bffHelp: E('Tuấn (bạn thân)', '"Tối nay đi chơi không? À mà giúp t bài tập với, t chưa làm gì hết."', [
    { t: 'Từ chối, bảo bạn tự làm', fx: { TR: -2 }, say: 'Tuấn hơi tiu nghỉu nhưng không nói gì.' },
    { t: 'Giảng lại cho bạn tự làm', fx: { IQ: 3, TR: 6 }, flags: { helpedBff: 1 }, say: 'Tuấn hiểu bài và cảm ơn bạn rất nhiều.' },
    { t: 'Dùng AI tìm hướng rồi cùng kiểm tra lại', fx: { IQ: 1, TR: 4 }, flags: { helpedBff: 1 }, say: 'Hai đứa cùng nhau kiểm tra từng bước.' },
    { t: 'Đưa đáp án AI cho bạn chép', fx: { AD: 5, TR: -6 }, flags: { gaveAnswer: 1 }, say: 'Tuấn chép ngay, và chắc chắn sẽ còn nhờ nữa.' },
  ]),
  // Chương 2: Premium và tiền bạc
  mom: E('Mẹ', '"Nếu điểm kiểm tra trên 7, mẹ thưởng 50.000đ nhé."', [
    { t: 'Hứa sẽ tự học chăm chỉ', fx: { IQ: 3, TR: 5 }, say: 'Mẹ mỉm cười: "Mẹ tin con."' },
    { t: 'Đồng ý, nhưng định để AI làm hết', fx: { AD: 6, TR: -3 }, flags: { momBonus: 1 }, say: 'Bạn thầm tính toán trong đầu...' },
    { t: 'Từ chối tiền thưởng', fx: { IQ: 4, TR: 6 }, say: 'Mẹ hơi bất ngờ: "Con lớn thật rồi."' },
  ]),
  offer: E('Tuấn · đề nghị 500.000đ', '"Dùng AI chế ảnh thằng N cho vui đi, t trả m 500k."', [
    { t: 'Từ chối', fx: { TR: 8, IQ: 2 }, flags: { noMeme: 1, refused500: 1 }, say: 'Bạn giữ nguyên tắc của mình.' },
    { t: 'Đồng ý nhưng không làm tổn thương bạn ấy', fx: { TR: 1 }, flags: { noMeme: 1 }, say: 'Bạn chỉ chỉnh ảnh cho vui, không chê bai ai.' },
    { t: 'Đồng ý vì 500.000đ', fx: { TR: -4, AD: 3 }, flags: { acceptedMoney: 1 }, say: 'Tiền đúng là hấp dẫn...' },
  ]),
  friend: E('Tuấn', '"M dùng AI nhiều quá, nói chuyện với t cũng nhờ AI nghĩ giùm à?"', [
    { t: 'Xin lỗi và dành thời gian cho bạn', fx: { TR: 8 }, say: 'Hai đứa làm hòa, tình bạn khăng khít hơn.' },
    { t: 'Giải thích là để tiết kiệm thời gian', fx: { TR: 2 }, say: 'Tuấn hiểu, nhưng vẫn mong được bạn quan tâm hơn.' },
    { t: 'Phớt lờ', fx: { TR: -9 }, flags: { ignoredBff: 1 }, say: 'Tuấn im lặng. Có gì đó đã nguội đi.' },
  ]),
  // Chương 3: Premium có thực sự tốt hơn?
  p1: E('Premium · đáp án sai', 'AI Premium đưa một đáp án nghe rất thuyết phục. Bạn…', [
    { t: 'Kiểm chứng lại từng bước', fx: { IQ: 5, AD: -3 }, say: 'Bạn phát hiện một bước tính sai. May mà đã kiểm tra.' },
    { t: 'Tin ngay vì đã trả tiền', fx: { IQ: -3, AD: 6 }, flags: { trustedAI: 1 }, say: 'Bài của bạn có một lỗi mà bạn không hề hay biết.' },
  ]),
  p2: E('Premium · giải thích quá phức tạp', 'Lời giải của AI dài và khó hiểu. Bạn…', [
    { t: 'Tự học kiến thức nền rồi đọc lại', fx: { IQ: 5, AD: -2 }, say: 'Đọc lại lần hai, mọi thứ sáng ra.' },
    { t: 'Bỏ qua, chép luôn kết quả', fx: { IQ: -2, AD: 5 }, flags: { trustedAI: 1 }, say: 'Có kết quả rồi, nhưng chẳng hiểu gì thêm.' },
  ]),
  p3: E('Premium · AI làm nhanh hơn mình', 'AI làm bài nhanh gấp mấy lần bạn. Bạn…', [
    { t: 'Tự làm trước rồi nhờ AI đối chiếu', fx: { IQ: 5, AD: -2 }, say: 'Bạn dùng AI như người bạn học giỏi hơn.' },
    { t: 'Giao hết cho AI cho nhanh', fx: { IQ: -5, AD: 9 }, say: 'Nhanh thật, nhưng đầu óc bạn dần trống rỗng.' },
  ]),
  // Tương tác phụ
  teacher: E('Cô Mai (Ngữ văn)', '"Bài văn em viết rất hay. Em có thật sự hiểu những gì mình viết không?"', [
    { t: 'Thật thà: em có nhờ AI hỗ trợ', fx: { TR: 6, AD: -2 }, say: 'Cô hướng dẫn bạn cách dùng AI đúng đắn.' },
    { t: 'Nói là tự viết hoàn toàn', fx: { TR: -5 }, flags: { lied: 1 }, say: 'Cô nhìn bạn rất lâu, rồi không nói gì thêm.' },
    { t: 'Nhờ AI viết sẵn câu trả lời đối phó', fx: { TR: -8, AD: 6, IQ: -3 }, say: 'Câu trả lời trôi chảy nhưng thiếu hẳn cảm xúc.' },
  ]),
  mate: E('Yến (bạn cùng lớp)', '"Bạn kiểm tra giúp mình bài này nhé?"', [
    { t: 'Tự kiểm tra và giải thích cho bạn', fx: { IQ: 4, TR: 5 }, say: 'Yến hiểu ra lỗi sai của mình.' },
    { t: 'Dùng AI kiểm tra rồi đối chiếu lại', fx: { IQ: 2, TR: 3 }, say: 'Bạn xem kỹ từng nhận xét của AI trước khi gửi.' },
    { t: 'Giao hết cho AI rồi gửi lại, không xem', fx: { AD: 6, TR: -4 }, flags: { trustedAI: 1 }, say: 'Yến nhận về lời nhận xét có vài chỗ sai.' },
  ]),
  momTalk: E('Mẹ', '"Dạo này con ngồi máy tính nhiều quá. Việc học vẫn ổn chứ?"', [
    { t: 'Kể thật về việc mình hay dựa vào AI', fx: { TR: 8, AD: -3 }, flags: { honestMom: 1 }, say: 'Mẹ lắng nghe, rồi hai mẹ con cùng đặt ra vài quy tắc.' },
    { t: 'Nói vẫn đang học bình thường', fx: { TR: 0 }, say: 'Mẹ gật đầu, nhưng ánh mắt vẫn còn lo lắng.' },
    { t: 'Cáu: "Mẹ không hiểu công nghệ đâu!"', fx: { TR: -9 }, flags: { snapped: 1 }, say: 'Căn phòng chợt im ắng.' },
  ]),
  leak: E('Ảnh vừa gửi', 'Bạn nhận ra tấm ảnh có thể chứa thông tin riêng tư của người khác. Bạn…', [
    { t: 'Dừng lại, thu hồi và xóa ngay', fx: { RISK: -5, TR: 3 }, say: 'Bạn kịp thời chặn lại. Không ai bị ảnh hưởng.' },
    { t: 'Kệ, chắc không sao đâu', fx: { RISK: 60, TR: -6 }, flags: { leak: 1 }, say: 'Bạn không biết rằng đã có người đang để mắt tới tấm ảnh đó...' },
  ]),
};

// Thứ tự sự kiện: khi nào hiện (day1..3 = trước khi đi ngủ)
export const SCHEDULE = {
  open1: ['hw'],
  sleep1: ['bffHelp'],
  sleep2: ['mom', 'offer', 'friend'],
  sleep3: ['teacher', 'mate', 'momTalk'],
  premium: ['p1', 'p2', 'p3'],
  afterMeme: ['leak'],
};

export const avgScore = (S) => {
  const v = ['math', 'english', 'essay', 'midterm'].map((k) => S.scores[k]).filter((x) => typeof x === 'number');
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
};

// Chọn ending theo thứ tự ưu tiên: lộ dữ liệu -> các bad -> secret -> good -> neutral
export function pickEnding(S, premium) {
  const st = S.stats, f = S.flags, avg = avgScore(S);
  const trusted = (f.trustedAI || 0) >= 2;
  if (f.leak) return 'bad01';
  if (st.AD >= 80) return 'bad05';
  if (st.TR <= 20 && (f.gaveAnswer || f.ignoredBff || f.lied)) return 'bad03';
  if (trusted && avg < 6) return 'bad04';
  if (avg < 5) return 'bad02';
  if (!f.usedAI && avg >= 8) return 'secret01';
  if (st.IQ >= 70 && st.AD <= 35 && st.TR >= 70 && st.RISK <= 10 && avg >= 8) return 'secret02';
  if (st.IQ >= 65 && st.TR >= 65 && f.helpedBff && !f.gaveAnswer) return 'good02';
  if (f.refused500 && f.honestMom && avg >= 6 && st.RISK <= 10) return 'good03';
  if (avg >= 7 && st.AD <= 50) return 'good01';
  if (avg < 6 && premium) return 'neutral02';
  return 'neutral01';
}
