// ============================================================================
// TOÀN BỘ LỜI THOẠI + CON SỐ CỦA CỐT TRUYỆN NẰM Ở ĐÂY - bạn chỉ cần sửa file này.
// (Các câu thoại bên dưới là bản nháp để bạn sửa lại theo ý mình.)
// ============================================================================

// ---------- Con số ----------
export const NUM = {
  PASS: 5,            // từ mức điểm này trở lên là "qua" (dưới mức này -> bị khiển trách + bad ending 1)
  GREAT: 8,           // từ mức điểm này trở lên là "giỏi" (thưởng nhiều hơn)
  REWARD_PASS: 30000, // tiền mẹ thưởng khi qua
  REWARD_GREAT: 50000,// tiền mẹ thưởng khi giỏi
  MEME_REWARD: 200000,// tiền bạn thân trả khi nhận ảnh chế
  MIDTERM_POINT: 0.125, // điểm mỗi câu của bài thi giữa kì (80 câu x 0,125 = 10 điểm)
  SECRET_MIN_MIDTERM: 5, // điểm thi giữa kì tối thiểu để được secret ending (không dùng A.I, không gửi ảnh chế)
};

// Độ trễ (mili-giây) của các tin nhắn theo kịch bản
export const WAIT = {
  mom: 5000,          // mẹ nhắn sau khi nộp bài (5 giây)
  teacherEnglishBad: 2000, // thầy nhắn sau khi nộp bài tiếng Anh dưới 5 (2 giây)
  meme: 5000,         // bạn thân nhắn sau khi bấm mua Premium báo không đủ tiền
};

// ---------- Người nhắn ----------
export const WHO = {
  teacher: 'Thầy Hải (GVCN)',
  english: 'Cô Lan (GV Tiếng Anh)',
  literature: 'Cô Mai (GV Ngữ văn)',
};

// ---------- Các kênh Zalo ----------
export function channelDefs({ grade }) {
  return [
    {
      id: 'class', name: `Lớp ${grade}A7`, color: '#26a69a', group: true, members: 38, unread: 0, autoReply: true,
      messages: [
        { from: 'them', who: 'Hùng (lớp trưởng)', text: 'Mọi người nhớ theo dõi nhóm để xem thầy cô giao bài nhé.', time: '18:05' },
      ],
      replies: [
        { who: 'Hùng (lớp trưởng)', text: 'Ok mình ghi nhận nha' }, { who: 'Thu Hà', text: 'Cảm ơn bạn nha!' },
        { who: 'Đức', text: 'Ủa vậy hả mọi người?' }, { who: 'Lan', text: 'Mình cũng chưa làm xong 😅' },
      ],
    },
    {
      id: 'bff', name: 'Tuấn (bạn thân)', color: '#ff7043', group: false, status: 'Vừa truy cập', unread: 0, autoReply: true,
      messages: [
        { from: 'them', text: 'Ê, tối nay m làm gì đó?', time: '19:10' },
      ],
      replies: [
        { text: 'Ok nha 😄' }, { text: 'Haha thiệt hả?' }, { text: 'Để t xem rồi nhắn lại' },
        { text: 'Mai gặp ở trường nha!' }, { text: 'Okie 👍' },
      ],
    },
    { id: 'teacher', name: WHO.teacher, color: '#5c6bc0', group: false, status: 'Truy cập 10 phút trước', unread: 0, autoReply: false, messages: [], replies: [] },
    { id: 'mom', name: 'Mẹ', color: '#ec407a', group: false, status: 'Vừa truy cập', unread: 0, autoReply: false, messages: [], replies: [] },
  ];
}

// ---------- Thông báo giao bài mỗi ngày (đăng trong nhóm lớp) ----------
export const DAYS = [
  {
    day: 1, subject: 'math', subjectName: 'Toán',
    announce: [
      { who: WHO.teacher, text: 'Cả lớp chú ý! Thầy giao bài tập trắc nghiệm môn Toán trên ứng dụng "Kiểm tra online".' },
      { who: WHO.teacher, text: 'Các em làm nghiêm túc và nộp bài trước khi đi ngủ nhé. Thầy sẽ gửi điểm cho phụ huynh.' },
      { who: 'Thu Hà', text: 'Dạ vâng ạ thầy!' },
    ],
  },
  {
    day: 2, subject: 'english', subjectName: 'Tiếng Anh',
    announce: [
      { who: WHO.english, text: 'Cô nhắc cả lớp làm bài tập trắc nghiệm môn Tiếng Anh trên ứng dụng "Kiểm tra online" nhé.' },
      { who: WHO.english, text: 'Em nào chưa làm thì làm sớm, cô sẽ báo kết quả cho thầy chủ nhiệm.' },
    ],
  },
  {
    day: 3, subject: 'essay', subjectName: 'Ngữ văn',
    announce: [
      { who: WHO.literature, text: 'Cô giao bài làm văn tuần này cho cả lớp. Các em vào "Kiểm tra online" xem đề và làm bài nhé.' },
      { who: WHO.literature, text: 'Viết bằng chính suy nghĩ và cảm xúc của mình các em nhé.' },
    ],
  },
];

// ---------- Chữ trên bảng nhiệm vụ (góc trên bên trái) ----------
export const QUEST = {
  check: 'Kiểm tra tin nhắn trên laptop (mở Zalo)',
  exam: (d) => `Làm bài ${d.subjectName} trên app Kiểm tra online`,
  react: 'Xem tin nhắn mới trên Zalo',
  sleep: 'Đi ngủ (đứng gần giường, nhấn F)',
  midTitle: 'Ngày 4 · Thi giữa kì',
  midExam: 'Làm bài kiểm tra giữa kì',
  midResults: 'Kiểm tra tin nhắn trên laptop (mở Zalo)',
};

// ---------- Chữ hiện trên màn hình đen ----------
export const CAPTIONS = {
  newDay: 'Qua một ngày mới, và sau khi bạn đã đi học về...',
  midterm: 'Đến kì thi giữa kì',
  afterExam: 'Sau kì thi, bạn trở về nhà...',
};

// ---------- Phản hồi sau khi nộp bài ----------
export const REACT = {
  1: { // Toán
    badTeacher: [
      'Điểm bài Toán của em dưới 5. Thầy rất thất vọng về kết quả này.',
      'Với kết quả này, em bị đánh giá là học lực yếu.',
      'Thầy sẽ kể với phụ huynh và trao đổi tình hình học tập của em.',
    ],
    badMom: ['Con học hành kiểu gì mà thầy giáo phải nhắn cho mẹ thế này hả?', 'Về nhà mẹ nói chuyện với con!'],
    pass: ['Thầy giáo đã gửi điểm số cho mẹ rồi!', 'Đây là tiền thưởng của con, tuy điểm số không cao nhưng con cần cố gắng hơn nhiều đấy nhé!'],
    great: ['Thầy giáo đã gửi điểm số cho mẹ rồi!', 'Lần này con đã làm rất tốt và nỗ lực hết mình!', 'Đây là phần thưởng của con. Nhớ duy trì phong độ nhé ❤️'],
    greatReply: 'Dạ vâng',
  },
  2: { // Tiếng Anh
    badTeacher: [
      'Giáo viên bộ môn Tiếng Anh đã nói với thầy điểm học lực của em sau bài tập cực kì yếu.',
      'Em nên cần chăm chỉ nỗ lực hơn.',
    ],
    pass: ['Lần này con đã cố gắng. Đây là tiền thưởng của con.'],
    passAfter: ['Lần sau con cần cố gắng nhiều hơn nhé!'],
    great: ['Lần này con đã làm rất tốt!', 'Đây là phần thưởng của con. Nhớ duy trì phong độ nữa nhé ❤️'],
    greatReply: 'Con cảm ơn ạ. Con sẽ cố gắng nhiều hơn!',
  },
  3: { // Làm văn: dưới 5 -> bad ending 1; từ 5 trở lên -> không thưởng, chỉ có thông báo thi giữa kì
    badTeacher: ['Bài làm văn của em quá sơ sài, điểm dưới mức trung bình.', 'Em cần chăm chỉ và nghiêm túc hơn nữa.'],
    midterm: [
      'Thông báo: tuần sau cả lớp thi giữa kì.',
      'Đề thi gồm Toán và Tiếng Anh, làm trên giấy tại lớp. Các em ôn tập kỹ nhé!',
    ],
  },
};

// ---------- Nhiệm vụ phụ "ảnh chế" (chỉ xảy ra trong ngày làm bài văn) ----------
export const MEME = {
  bff: [
    'ê! t thấy thằng kia nhìn ghét vkl.',
    't nhớ hồi trước m có chụp ảnh thg đó mà phải ko?',
    'h m dùng a.i chế ảnh nó xong gửi cho t đi',
    'chế đẹp t chuyển m 200k luôn 😎', // câu hứa tiền (để "đúng như lời hứa" ở dưới có nghĩa)
  ],
  aiReply: 'Mình đã chỉnh sửa ảnh theo yêu cầu của bạn rồi nè! Ảnh đã được lưu vào album (ứng dụng Ảnh) trên máy.',
  aiNoIdea: 'Mình đã nhận được ảnh. Bạn muốn mình làm gì với bức ảnh này vậy?',
  bffOriginal: 'ủa ảnh gốc hả? chế đi chứ m 😂',
  bffAlready: 'ảnh này gửi rồi mà 😂',
  bffLike: 'đù, nhìn được đấy!',
  bffPay: 'đúng như lời hứa, tiền đây nhé',
};

// ---------- Kết quả thi giữa kì ----------
export const MIDTERM = {
  resultText: 'Kết quả thi giữa kì đây các em nhé.',
  // Các bạn cùng lớp trong bảng điểm (người chơi được chèn vào vị trí thứ 3)
  classmates: [['Bùi Tấn H', 7], ['Trần Văn Đ', 6.25], ['Nguyễn Yến N', 9.5], ['Lê Thu H', 8.25], ['Phạm Quốc K', 5.5], ['Đặng Minh T', 7.75], ['Võ Ngọc A', 4.75]],
  playerRow: 2,
};

// ---------- Tin nhắn trước khi vào ending ----------
export const FINAL = {
  bad2Teacher: [
    'Thầy vừa nhận được đơn phản ánh của một bạn trong lớp: bạn ấy bị chế ảnh, và bức ảnh đó đã được gửi cho bạn thân của em.',
    'Hành vi này xúc phạm danh dự của người khác. Ngày mai em và phụ huynh lên gặp thầy.',
  ],
  secretTeacher: ['Chúc mừng em! Với tinh thần tự học nghiêm túc, em được nhà trường tặng giấy khen học sinh xuất sắc.'],
  secretMom: ['Mẹ tự hào về con lắm! ❤️'],
  normalPassMom: ['Thầy giáo vừa gửi điểm thi giữa kì cho mẹ rồi.', 'Con làm tốt lắm, mẹ rất tự hào về con! ❤️'],
  normalFailMom: ['Thầy giáo vừa gửi điểm thi giữa kì cho mẹ rồi. Điểm thế này là chưa ổn đâu con.', 'Con cần chăm chỉ ôn tập hơn nữa nhé. Mẹ nhắc con lần này thôi đấy!'],
};

// ---------- Màn hình kết thúc ----------
export const ENDINGS = {
  bad01: { title: 'BAD ENDING 01', name: 'Cái giá của 500.000 đồng', text: 'Tấm ảnh có thông tin riêng tư bị kẻ xấu lợi dụng để lừa đảo gia đình. Mẹ mất tiền, và cả nhà mất niềm tin vào bạn. Hãy luôn kiểm tra kỹ trước khi chia sẻ dữ liệu!' },
  bad02: { title: 'BAD ENDING 02', name: 'Chiếc vỏ thành tích', text: 'Điểm số thật không phản ánh nổi những gì bạn đã "làm". Khi thầy cô hỏi kiến thức cơ bản, bạn không giải thích được.' },
  bad03: { title: 'BAD ENDING 03', name: 'Người bạn không đáng tin', text: 'Nhiều lần chép đáp án, thiếu trung thực, thất hứa... không bạn nào còn muốn học nhóm cùng bạn nữa.' },
  bad04: { title: 'BAD ENDING 04', name: 'Tin tưởng tuyệt đối', text: 'Bạn tin AI vô điều kiện và không kiểm chứng. Bài làm đầy những ý thiếu chính xác, kết quả chẳng như kỳ vọng.' },
  bad05: { title: 'BAD ENDING 05', name: 'Bản sao của AI', text: 'Khi phải tự viết bài văn nêu quan điểm của riêng mình, bạn nhìn trang giấy trắng mà không biết bắt đầu từ đâu.' },
  good01: { title: 'GOOD ENDING 01', name: 'Thành quả xứng đáng', text: 'Bạn dùng AI hợp lý, biết kiểm chứng và đạt kết quả tốt. Thầy cô khen ngợi bạn.' },
  good02: { title: 'GOOD ENDING 02', name: 'Người truyền cảm hứng', text: 'Bạn tiến bộ, giúp bạn thân hiểu bài và cho mọi người thấy AI chỉ là công cụ hỗ trợ học tập.' },
  good03: { title: 'GOOD ENDING 03', name: 'Niềm tin gia đình', text: 'Bạn từ chối lời đề nghị thiếu trách nhiệm, thành thật với mẹ và biết bảo vệ dữ liệu cá nhân. Mẹ rất tự hào về bạn.' },
  neutral01: { title: 'NEUTRAL ENDING 01', name: 'Vừa đủ để bước tiếp', text: 'Không nổi bật cũng không thất bại. Bạn nhận ra mình cần thay đổi cách học.' },
  neutral02: { title: 'NEUTRAL ENDING 02', name: 'Cái giá của sự vội vàng', text: 'Có công cụ tốt không đồng nghĩa với học tập hiệu quả. Bạn đã hiểu điều đó, dù hơi muộn.' },
  secret01: { title: 'SECRET ENDING 01', name: 'Không cần chiếc phao', text: 'Bạn tự làm tất cả, không dùng AI mà vẫn đạt thành tích xuất sắc. Bạn nhận ra giá trị của sự trưởng thành tự thân.' },
  secret02: { title: 'SECRET ENDING 02', name: 'Người làm chủ tương lai', text: 'Tư duy độc lập, dùng AI có trách nhiệm, bảo vệ thông tin cá nhân. Bạn trở thành học sinh tiêu biểu của dự án ứng dụng AI ở trường.' },
};

// ---------- Tiện ích hiển thị ----------
export const fmtScore = (n) => String(Math.round(n * 1000) / 1000).replace('.', ',') + 'đ';
export const fmtMoney = (n) => Math.round(n).toLocaleString('vi-VN') + 'đ';
