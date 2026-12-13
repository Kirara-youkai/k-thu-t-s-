// ============================================================================
// TOÀN BỘ LỜI THOẠI, CỐT TRUYỆN "KINETIC MIND · NĂM HỌC MỚI" & 12 ENDING
// ============================================================================

export const NUM = {
  PASS: 5,
  GREAT: 8,
  REWARD_PASS: 30000,
  REWARD_GREAT: 50000,
  MEME_REWARD: 500000,
  MIDTERM_POINT: 0.125,
};

export const WAIT = {
  mom: 4200,
  teacherBad: 2000,
  meme: 4200,
};

export const WHO = {
  teacher: 'Thầy T (GV Toán 10Ax)',
  english: 'Cô Lan (GV Tiếng Anh)',
  literature: 'Cô H (GV Ngữ văn)',
  bffName: 'Tuấn (bạn thân)',
};

export function channelDefs({ grade }) {
  return [
    {
      id: 'class', name: `Lớp ${grade}Ax`, color: '#26a69a', group: true, members: 38, unread: 0, autoReply: true,
      messages: [
        { from: 'them', who: 'Hùng (lớp trưởng)', text: `Chào mừng năm học mới! Lớp ${grade}Ax chuyển lên tầng 2 tòa B (phòng thứ 2 từ phải qua).`, time: '07:15' },
        { from: 'them', who: 'Cô H (GV Ngữ văn)', text: 'Website trường vừa mở đăng ký "AI là triệu phú – Thử thách kiến thức và tư duy". Các em mở Trình duyệt Web xem thể lệ và đăng ký đúng thông tin cần thiết nhé!', time: '07:18' },
      ],
      replies: [
        { who: 'Hùng (lớp trưởng)', text: 'Cả lớp nhớ tham gia đầy đủ và đừng để lộ mật khẩu/SĐT lên mạng nhé!' },
        { who: 'Bạn N', text: 'Mình vừa kiểm tra nguồn website .edu.vn rồi, an toàn lắm mọi người ạ.' },
        { who: 'Tuấn', text: 'Sáng mai nhớ dậy sớm kẻo đi học trễ nha!' },
        { who: 'Lan', text: 'Hẹn cả lớp ở hành lang tầng 2!' },
      ],
    },
    {
      id: 'bff', name: 'Tuấn (bạn thân)', color: '#ff7043', group: false, status: 'Vừa truy cập', unread: 0, autoReply: true,
      messages: [
        { from: 'them', text: 'Ê M! Năm học mới rồi đó, tối nay xong bài nhớ ngủ sớm mai đi học kẻo trễ nha!', time: '18:20' },
      ],
      replies: [
        { text: 'Ok nha, mai gặp ở sân trường!' },
        { text: 'Tối nay t ôn bài một chút rồi ngủ sớm' },
        { text: 'Nhớ tự giải thử trước khi hỏi AI đấy 😄' },
        { text: 'Ok bạn hiền 👍' },
      ],
    },
    { id: 'teacher', name: WHO.teacher, color: '#5c6bc0', group: false, status: 'Đang hoạt động', unread: 0, autoReply: false, messages: [], replies: [] },
    { id: 'mom', name: 'Mẹ', color: '#ec407a', group: false, status: 'Vừa truy cập', unread: 0, autoReply: false, messages: [], replies: [] },
  ];
}

export const DAYS = [
  {
    day: 1, subject: 'math', subjectName: 'Toán học đầu năm',
    announce: [
      { who: WHO.teacher, text: 'Chào mừng các em bước vào năm học mới! Hôm nay thầy giao bài Toán rèn tư duy trên "Kiểm tra online".' },
      { who: WHO.teacher, text: 'AI là một trợ lý tốt để gợi ý hướng giải, nhưng các em hãy tự suy nghĩ trước và kiểm chứng kỹ kết quả nhé.' },
      { who: 'Hùng (lớp trưởng)', text: 'Dạ vâng ạ thầy!' },
    ],
  },
  {
    day: 2, subject: 'english', subjectName: 'Tiếng Anh ứng dụng',
    announce: [
      { who: WHO.english, text: 'Buổi học hôm nay đã kết thúc. Chiều tối các em hoàn thành bài kiểm tra Tiếng Anh trên "Kiểm tra online" nhé.' },
      { who: WHO.english, text: 'Nhớ đọc kỹ đề và hạn chế ỷ lại hoàn toàn vào công cụ dịch hay giải hộ.' },
    ],
  },
  {
    day: 3, subject: 'essay', subjectName: 'Ngữ văn & Tư duy số',
    announce: [
      { who: WHO.literature, text: 'Chiều nay lớp mình làm bài viết Ngữ văn trên "Kiểm tra online" nhé.' },
      { who: WHO.literature, text: 'Cô mong được đọc tiếng nói, cảm nhận và quan điểm thật của chính các em.' },
    ],
  },
];

export const QUEST = {
  proHome: 'Xuống tầng nói chuyện với Mẹ và Bố, rồi ra cổng sân nhà tới Trường học',
  proSchool: 'Gặp Tuấn ở sân trường rồi lên tầng 2 tòa B vào Lớp 10Ax (phòng thứ 2 từ phải qua)',
  proClass: 'Nói chuyện với Thầy T (bục giảng) để bắt đầu năm học mới',
  d2ClassTeacher: 'Trao đổi bài Toán đầu năm với Thầy T tại Lớp 10Ax',
  d2ClassTuan: 'Nói chuyện với Tuấn tại Lớp 10Ax (góc phải lớp)',
  d3Friend: 'Gặp Tuấn ở sân trường để giải tỏa hiểu lầm',
  d3Teacher: 'Lên Lớp 10Ax gặp Cô H trao đổi về bài viết',
  d3Mate: 'Giúp Bạn N kiểm tra bài tập nhóm tại Lớp 10Ax',
  check: 'Mở laptop kiểm tra nhóm Zalo lớp (hoặc xem Website)',
  exam: (d) => `Làm bài ${d.subjectName} trên app Kiểm tra online`,
  react: 'Xem phản hồi trên Zalo',
  sleep: 'Trời đã tối · Đi ngủ để sang ngày mới (đứng gần giường, nhấn F)',
  contest: 'Tuyến phụ (không bắt buộc): Mở Trình duyệt Web đăng ký & thi "AI là triệu phú"',
  midTitle: 'Ngày 4 · Thi cuối học kỳ',
  midExam: 'Làm bài thi cuối học kỳ tại lớp 10Ax',
  midResults: 'Mở laptop xem bảng điểm cuối học kỳ trên Zalo lớp',
};

export const CAPTIONS = {
  day1Evening: 'Chiều tối Ngày 1 · Trở về nhà làm bài tập đầu năm...',
  newDay: 'Ngày 2 · Sáng hôm sau — 6 giờ 50 phút...',
  day2Evening: 'Chiều tối Ngày 2 · Tan học trở về nhà...',
  day3Morning: 'Ngày 3 · Cuộc thi "AI là triệu phú – Thử thách kiến thức và tư duy"',
  day3Campus: 'Buổi chiều Ngày 3 · Sân trường & Lớp 10Ax',
  day3Evening: 'Chiều tối Ngày 3 · Trở về nhà hoàn thành bài Ngữ văn...',
  midterm: 'Ngày 4 · Kỳ thi cuối học kỳ tại lớp 10Ax',
  afterExam: 'Sau kỳ thi cuối học kỳ, bạn trở về nhà...',
};

export const CUTSCENES = {
  intro: [
    { who: 'player', speaker: 'Bạn', role: 'Phòng ngủ · Sáng Ngày 1', emotion: 'happy', text: 'Một năm học mới lại bắt đầu rồi! Lớp mình năm nay chuyển lên Lớp 10Ax (tầng 2 tòa B, phòng thứ hai từ phải qua).' },
    { who: 'player', speaker: 'Bạn', role: 'Phòng ngủ', emotion: 'normal', text: 'Xuống cầu thang chào Mẹ ở nhà bếp và Bố ở phòng khách một tiếng, rồi mình ra cổng sân nhà tới Trường học nhé!' },
  ],
  day2Alarm: [
    { who: 'player', speaker: 'Bạn', role: '6:50 sáng', emotion: 'shock', text: 'Ối! 6 giờ 50 rồi sao?! Sắp trễ tiết 1 mất rồi—phải lấy xe đạp ngoài hiên phi nhanh tới trường thôi!' },
    { who: 'mom', speaker: 'Mẹ', role: 'Ngoài hiên', emotion: 'worried', text: 'Đội mũ bảo hiểm cẩn thận rồi hẵng đi con! Vội nhưng nhớ nhìn đường an toàn đấy!' },
  ],
  day2Panic655: [
    { who: 'player', speaker: 'Bạn', role: '6:55 sáng · Trễ giờ!', emotion: 'shock', text: 'Chết rồi, 6 giờ 55 rồi! Hết giờ ngủ nướng thật rồi—bạn hốt hoảng vơ cặp chạy vội ra sân dắt xe đạp phóng hết tốc lực tới trường!' },
    { who: 'mom', speaker: 'Mẹ', role: 'Ngoài hiên', emotion: 'worried', text: 'Trời ơi sao giờ này mới chạy ra?! Cẩn thận xe cộ ngoài đường đấy con ơi!' },
  ],
  day2Arrival: ({ won, crashes }) => won
    ? [
        { who: 'teacher', speaker: 'Thầy T', role: 'Cổng trường', emotion: crashes === 0 ? 'happy' : 'normal', text: crashes === 0
          ? 'May quá, em tới vừa kịp tiếng trống! Dù hơi vội buổi sáng nhưng em giữ bình tĩnh rất tốt.'
          : `Em tới kịp giờ nhưng dọc đường còn va quệt ${crashes} lần. Lần sau nhớ ngủ sớm để sáng không phải hấp tấp nhé!` },
        { who: 'tuan', speaker: 'Tuấn', role: 'Sân trường', emotion: 'happy', text: 'Nhanh lên tầng 2 vào Lớp 10Ax với tớ thôi, thầy sắp kiểm tra bài Toán tối qua rồi!' },
      ]
    : [
        { who: 'tuan', speaker: 'Tuấn', role: 'Cổng trường', emotion: 'worried', text: 'Cậu tới trễ mất mấy phút rồi kìa, Thầy T đang đứng ngay trước cổng trường luôn đấy...' },
      ],
  day2ToSchoolHint: [
    { who: 'player', speaker: 'Bạn', role: 'Sân trường · Tòa B', emotion: 'normal', text: 'Giờ mình leo cầu thang tòa B lên tầng 2, vào Lớp 10Ax (phòng thứ 2 từ phải qua) để gặp Thầy T và Tuấn!' },
  ],
  day3MorningGuide: [
    { who: 'hung', speaker: 'Hùng', role: 'Tin nhắn buổi sáng', emotion: 'happy', text: 'Hôm nay mở vòng thi "AI là triệu phú – Thử thách kiến thức và tư duy" (tuyến phụ không bắt buộc)! Nếu muốn tham gia, cậu ngồi vào laptop mở Trình duyệt Web đăng ký & thi — hoặc ra thẳng cổng sân nhà tới trường nhé!' },
  ],
  day3AfterMil: ({ correct, total, usedAI }) => [
    { who: 'mai', speaker: 'Cô H', role: 'Sân khấu Cuộc thi', emotion: correct >= 5 ? 'happy' : 'normal', text: correct >= 5
      ? `Ấn tượng lắm! Em vượt qua ${correct}/${total} câu hỏi đa lĩnh vực.${usedAI ? ' Việc tham khảo gợi ý rồi tự kiểm chứng lại giúp em làm chủ tình huống rất tốt.' : ' Kiến thức tự thân của em rất vững vàng!'}`
      : `Em trả lời đúng ${correct}/${total} câu. Không sao cả—điều quý nhất là em nhận ra đâu là kiến thức thật của mình và cần cẩn trọng hơn khi nghe theo gợi ý máy móc.` },
    { who: 'tuan', speaker: 'Tuấn', role: 'Sân trường', emotion: 'normal', text: 'Thi xong ra sân trường một lát nhé, với lại Cô H và Bạn N đang đợi cậu trên Lớp 10Ax đấy.' },
  ],
  day4PreExam: (S) => {
    const f = S.flags || {};
    const st = S.stats || { IQ: 50, AD: 30 };
    if (!f.usedAI || (st.IQ >= 60 && st.AD <= 40)) {
      return [
        { who: 'player', speaker: 'Bạn', role: 'Lớp 10Ax · Trước giờ phát đề', emotion: 'happy', text: 'Suốt mấy ngày qua mình luôn tự đọc, tự nháp và đối chiếu kiến thức kỹ càng. Giờ vào phòng thi thật thấy đầu óc rất tỉnh táo!' },
      ];
    }
    if (st.AD >= 58 || f.copied) {
      return [
        { who: 'player', speaker: 'Bạn', role: 'Lớp 10Ax · Trước giờ phát đề', emotion: 'worried', text: 'Không có máy tính hay AI bên cạnh nữa... Hy vọng những kiến thức mình kịp ôn lại tối qua đủ để làm tốt cả 3 tờ đề Toán – Ngữ văn – Tiếng Anh hôm nay.' },
      ];
    }
    return [
      { who: 'player', speaker: 'Bạn', role: 'Lớp 10Ax · Trước giờ phát đề', emotion: 'normal', text: 'Đề thi cuối kỳ nằm trước mặt rồi. Hít thở sâu và bình tĩnh vận dụng toàn bộ những gì mình đã tự hiểu nhé!' },
    ];
  },
  chapter4Close: ({ S, endingId, avg, grade }) => {
    const lines = [];
    const f = S.flags || {};
    const st = S.stats || { IQ: 50, AD: 30, TR: 50, RISK: 0 };
    lines.push({
      who: 'teacher', speaker: 'Thầy T', role: `GV Toán · Lớp ${grade}Ax`,
      emotion: avg >= 6.5 ? 'happy' : 'worried',
      text: avg >= 8
        ? `Điểm trung bình ${avg.toFixed(2).replace('.', ',')}đ là kết quả rất xuất sắc! Thầy mừng vì em giữ được tư duy độc lập suốt từ đầu năm học.`
        : avg >= 5
          ? `Điểm trung bình ${avg.toFixed(2).replace('.', ',')}đ cho thấy em đã có cố gắng. Năm học tới hãy rèn thêm thói quen tự kiểm chứng và đừng ỷ lại vào đường tắt nhé.`
          : `Kết quả ${avg.toFixed(2).replace('.', ',')}đ là lời nhắc rất rõ ràng: khi quen dựa vào máy móc thay vì tự học, bước vào phòng thi thật ta sẽ trả giá ngay.`,
    });
    if (f.ignoredBff || f.sentMeme || st.TR <= 35) {
      lines.push({
        who: 'tuan', speaker: 'Tuấn', role: 'Bạn thân', emotion: 'worried',
        text: f.sentMeme
          ? 'Tớ cũng có lỗi khi rủ cậu làm chuyện bậy bạ ấy... Sau chuyện của bạn N, cả hai tụi mình đều phải học lại bài học tôn trọng người khác.'
          : 'Có những lúc cậu trả lời tớ lạnh nhạt quá làm tớ hụt hẫng thật sự. Dù sao năm học này cũng cho tụi mình nhiều bài học.',
      });
    } else if (f.helpedBff || f.bffReconciled || f.refused500) {
      lines.push({
        who: 'tuan', speaker: 'Tuấn', role: 'Bạn thân', emotion: 'happy',
        text: 'Cảm ơn cậu vì những lúc nhắc tớ tỉnh táo lại, từ chuyện tự học đến chuyện không đùa quá trớn trên mạng. Năm sau vẫn chung tổ nhé!',
      });
    }
    if (f.helpedMate && !f.sentMeme) {
      lines.push({
        who: 'ban_n', speaker: 'Bạn N', role: `Lớp ${grade}Ax`, emotion: 'happy',
        text: 'Cảm ơn cậu hôm trước đã kiên nhẫn đọc từng lỗi sai và bảo vệ thông tin riêng giúp mình nha!',
      });
    }
    if (endingId === 'bad01') {
      lines.push({
        who: 'mom', speaker: 'Mẹ', role: 'Gia đình', emotion: 'worried',
        text: 'Gia đình mình vừa trải qua một bài học quá đắt giá về bảo mật thông tin... Hãy coi đây là bước ngoặt để sống có trách nhiệm hơn con nhé.',
      });
    } else if (endingId.startsWith('secret') || endingId.startsWith('good')) {
      lines.push({
        who: 'mom', speaker: 'Mẹ', role: 'Gia đình', emotion: 'happy',
        text: 'Bố mẹ tự hào không chỉ vì điểm số, mà vì con đã biết tự chủ, trung thực và giữ được niềm tin với mọi người xung quanh.',
      });
    }
    return lines;
  },
};

// Tương tác riêng theo từng nhân vật, biến đổi theo ngày / chỉ số / lựa chọn trước đó
export function getSideInteraction(npcId, S, place) {
  const day = S ? S.day : 1;
  const grade = S ? S.grade : 10;
  const time = S ? S.timeOfDay : 'morning';
  const f = (S && S.flags) || {};
  const st = (S && S.stats) || { IQ: 50, AD: 30, TR: 50, RISK: 0 };

  switch (npcId) {
    case 'dad':
      return {
        action: day >= 3 ? 'think' : 'talk',
        lines: [
          {
            who: 'dad', speaker: 'Bố', role: 'Phòng khách', emotion: f.lateDay2 && day === 2 ? 'worried' : 'normal',
            text: time === 'night'
              ? 'Khuya rồi đấy con, tắt laptop đi ngủ sớm để mai đầu óc tỉnh táo nhé.'
              : day === 2 && f.lateDay2
                ? 'Sáng nay thấy con vội vàng dắt xe chạy đi học mà bố lo. Tối nay sắp xếp cặp sách trước rồi ngủ sớm hơn nhé.'
                : day >= 3 && st.IQ >= 58
                  ? 'Bố thấy mấy hôm nay con tự đọc và ghi chú cẩn thận lắm—cứ giữ phong độ đó cho kỳ thi cuối kỳ!'
                  : 'Công nghệ thay đổi từng ngày, nhưng thói quen tự đặt câu hỏi "tại sao?" mới giúp con đi xa được.',
          },
          {
            who: 'dad', speaker: 'Bố', role: 'Phòng khách', emotion: 'happy',
            text: f.milDone
              ? `Nghe nói cuộc thi "AI là triệu phú" con trả lời đúng ${f.milCorrect || 0}/15 câu à? Giỏi lắm, quan trọng là con tự trải nghiệm và rút kinh nghiệm!`
              : 'Có bài nào hóc búa quá cứ thử tự nháp trước 10 phút rồi hãy tham khảo gợi ý con nhé.',
          },
        ],
      };

    case 'mom':
      return {
        action: f.snapped ? 'sad' : 'talk',
        lines: [
          {
            who: 'mom', speaker: 'Mẹ', role: 'Nhà bếp', emotion: f.snapped ? 'worried' : 'happy',
            text: f.snapped
              ? 'Mẹ chỉ lo con thức khuya hại mắt và áp lực bài vở thôi... Lúc nào rảnh thì ra nói chuyện với mẹ nhé.'
              : time === 'night'
                ? 'Con kiểm tra xong Zalo chưa? Đi ngủ sớm kẻo sáng mai chuông reo lại không kịp dậy đấy.'
                : day >= 3
                  ? 'Sắp thi cuối học kỳ rồi, mẹ hầm sẵn canh nóng—làm bài xong nhớ ra ăn cơm đúng bữa nhé!'
                  : 'Bữa sáng mẹ để trên bàn rồi, năm học mới cố gắng học đều từng ngày để cuối kỳ nhẹ nhàng con ạ.',
          },
        ],
      };

    case 'tuan':
      if (f.ignoredBff) {
        return {
          action: 'sad',
          lines: [{
            who: 'tuan', speaker: 'Tuấn', role: `Lớp ${grade}Ax`, emotion: 'worried',
            text: 'À ừ... cậu bận hỏi AI thì cứ lo việc của cậu đi. Có gì tớ tự xem lại sách vậy.',
          }],
        };
      }
      return {
        action: place === 'school' && day === 1 ? 'wave' : 'cheer',
        lines: [
          {
            who: 'tuan', speaker: 'Tuấn', role: `Bạn thân · Lớp ${grade}Ax`, emotion: 'happy',
            text: day === 1
              ? `Lên tầng 2 tòa B, phòng thứ hai từ phải qua là Lớp ${grade}Ax của tụi mình đó! Năm nay ngồi gần nhau tiếp nha.`
              : f.helpedBff
                ? 'Nhờ hôm bữa cậu ngồi giảng lại từng bước mà giờ gặp dạng bài tương tự tớ tự giải ngon ơ luôn!'
                : 'Chiều nay nhớ đọc kỹ thông báo trên Website trường nha, đừng nhấp mấy link giả mạo hỏi mật khẩu đấy!',
          },
        ],
      };

    case 'ban_n':
      if (f.sentMeme) {
        return {
          action: 'sad',
          lines: [{
            who: 'ban_n', speaker: 'Bạn N', role: `Lớp ${grade}Ax`, emotion: 'angry',
            text: 'Chuyện ảnh chỉnh sửa lan trên mạng làm mình buồn thật sự... Mình không nghĩ bạn cùng lớp lại làm vậy.',
          }],
        };
      }
      return {
        action: 'read',
        lines: [
          {
            who: 'ban_n', speaker: 'Bạn N', role: `Lớp ${grade}Ax`, emotion: 'happy',
            text: f.helpedMate
              ? 'Cảm ơn cậu đã chỉ lỗi sai bài nhóm rất kỹ nhé! Làm cùng nhau vừa vui vừa nhớ bài lâu.'
              : day === 1
                ? 'Mình vừa mượn thêm sách tham khảo ở thư viện nè. Chiều tối có bài nào khó tụi mình cùng trao đổi trên nhóm lớp nhé.'
                : 'Cậu nhớ nguyên tắc 3 không chưa: không lộ mật khẩu, không gửi ảnh riêng tư bạn bè cho AI lạ, và luôn đối chiếu lại số liệu!',
          },
        ],
      };

    case 'hung':
      return {
        action: 'point',
        lines: [
          {
            who: 'hung', speaker: 'Hùng', role: `Lớp trưởng ${grade}Ax`, emotion: 'happy',
            text: day === 1
              ? `Chào mừng tới Lớp ${grade}Ax! Cậu nhìn góc tường phải lớp có bảng Cẩm nang AI học đường đó—hữu ích cực kỳ luôn.`
              : f.milDone
                ? `Cậu thi "AI là triệu phú" xong rồi hả? Nghe nói điểm ${f.milCorrect || 0}/15 câu ấn tượng lắm!`
                : 'Ngày 3 trường mình mở vòng thi "AI là triệu phú" trên Website đó, cậu nhớ kiểm tra đúng tên miền .edu.vn trước khi đăng ký nha!',
          },
        ],
      };

    case 'co_h':
      return {
        action: 'talk',
        lines: [
          {
            who: 'mai', speaker: 'Cô H', role: 'GV Ngữ văn · Đoàn trường', emotion: 'happy',
            text: f.milDone
              ? 'Sau cuộc thi "AI là triệu phú", em hãy tiếp tục giữ tinh thần tò mò và thói quen kiểm chứng thông tin nhé!'
              : day === 1
                ? `Chào em đến với Lớp ${grade}Ax! Cô rất mong đọc những bài viết mang cảm xúc thật của riêng em trong năm học mới.`
                : 'AI có thể gợi ý dàn ý nhanh, nhưng chỉ trải nghiệm thật của chính em mới làm bài văn có hồn.',
          },
        ],
      };

    case 'teacher':
    default:
      return {
        action: st.AD >= 55 ? 'think' : 'talk',
        lines: [
          {
            who: 'teacher', speaker: 'Thầy T', role: `GV Toán · Lớp ${grade}Ax`,
            emotion: f.lied ? 'worried' : 'normal',
            text: f.lied
              ? 'Thầy mong từ giờ đến cuối kỳ em sẽ trung thực hơn với việc học của chính mình.'
              : day === 1
                ? `Lớp ${grade}Ax nằm ở tầng 2 tòa B, phòng thứ 2 từ phải qua. Chiều về em mở Zalo lớp nhận bài Toán đầu năm nhé.`
                : 'Kỳ thi cuối học kỳ sẽ làm trực tiếp trên giấy tại lớp—tự ôn tập từng chút mỗi ngày là cách chắc chắn nhất.',
          },
        ],
      };
  }
}

export const REACT = {
  1: {
    badTeacher: [
      'Điểm bài Toán đầu năm của em dưới 5 rồi. Thầy thấy em còn lúng túng ở các bước suy luận cơ bản.',
      'Đừng phụ thuộc vào đáp án có sẵn—hãy rèn lại từ những bài tập nền tảng nhé.',
    ],
    badMom: ['Kết quả hôm nay hơi thấp con ạ. Có phần nào khó hiểu thì con nói mẹ và thầy T hướng dẫn thêm nhé.'],
    pass: ['Thầy T đã gửi kết quả bài Toán về cho mẹ rồi!', 'Con hoàn thành ổn định, mẹ gửi phần thưởng nhỏ động viên con nhé!'],
    great: ['Thầy T khen con làm bài Toán đầu năm rất tốt đấy!', 'Đây là phần thưởng 50.000đ xứng đáng cho sự chăm chỉ của con ❤️'],
    greatReply: 'Dạ con cảm ơn mẹ ạ!',
  },
  2: {
    badTeacher: [
      'Cô Lan báo bài Tiếng Anh hôm nay của em chưa đạt yêu cầu.',
      'Hãy tự đọc hiểu đề bài và kiểm tra lại câu trả lời thay vì làm cho xong nhé.',
    ],
    pass: ['Con đã hoàn thành bài Tiếng Anh. Mẹ gửi phần thưởng động viên con tiếp tục cố gắng!'],
    passAfter: ['Tối nay ngủ sớm để sáng mai tỉnh táo tham gia cuộc thi "AI là triệu phú" trên website trường nhé!'],
    great: ['Con đạt điểm cao môn Tiếng Anh rồi!', 'Mẹ thưởng 50.000đ như đã hứa nhé. Cố gắng giữ phong độ ❤️'],
    greatReply: 'Con cảm ơn mẹ! Mai con sẽ thi hết mình ạ.',
  },
  3: {
    badTeacher: [
      'Bài viết Ngữ văn hôm nay của em còn sơ sài và thiếu mạch suy nghĩ cá nhân.',
      'Hãy chuẩn bị thật nghiêm túc cho kỳ thi cuối học kỳ ngày mai nhé.',
    ],
    midterm: [
      'Thông báo quan trọng: Ngày mai lớp 10Ax (tầng 2, phòng thứ 2 từ phải qua) sẽ thi cuối học kỳ trên giấy.',
      'Mọi kiến thức đều do chính bản thân các em tự làm bài—chúc cả lớp ôn tập thật tốt!',
    ],
  },
};

// Giữ cấu trúc MEME cho subplot 500.000đ chỉnh ảnh bạn N và tương thích chatgpt.js
export const MEME = {
  bff: [
    'ê! t thấy ảnh của bạn N lớp mình lúc trực nhật nhìn hài ghê.',
    't nhớ trong máy cậu vẫn còn lưu tấm ảnh đó đúng hông?',
    'thử dùng A.I chỉnh ghép mặt bạn ấy thành ảnh dìm gửi t đăng nhóm đi!',
    'xong t gửi ngay 500.000đ uống trà sữa cả tuần luôn 😎',
  ],
  aiReply: 'Mình đã xử lý ảnh theo yêu cầu. Lưu ý: việc chỉnh sửa và chia sẻ ảnh cá nhân của người khác để trêu chọc có thể làm tổn thương bạn học và vi phạm quyền riêng tư!',
  aiNoIdea: 'Mình đã nhận được ảnh. Bạn muốn mình hỗ trợ gì với bức ảnh này? (Hãy luôn cân nhắc quyền riêng tư của người khác trước khi chỉnh sửa nhé!)',
  bffOriginal: 'ủa ảnh gốc hả? ý t là ảnh chế cơ mà 😂',
  bffAlready: 'tấm này gửi rồi mà 😂',
  bffLike: 'trời đất nhìn buồn cười thật!',
  bffPay: 'đây, 500.000đ đúng hẹn nha!',
};

export const MIDTERM = {
  resultText: 'Bảng điểm thi cuối học kỳ lớp 10Ax đã có rồi các em nhé.',
  classmates: [['Bùi Tấn H', 7], ['Trần Văn Đ', 6.25], ['Nguyễn Ngọc N', 9.25], ['Lê Thu H', 8.25], ['Phạm Quốc K', 5.5], ['Đặng Minh T', 7.75], ['Võ Ngọc A', 4.75]],
  playerRow: 2,
};

export const FINAL = {
  badLeakMom: [
    'Con ơi, ảnh và thông tin riêng tư gửi bừa trên mạng đã bị kẻ xấu lợi dụng để mạo danh lừa mất tiền của gia đình mình rồi...',
    'Một phút ham 500.000đ hoặc bất cẩn dữ liệu mà hậu quả lớn thế này sao con!',
  ],
  badTrustTeacher: [
    'Thầy T vừa nhận phản ánh từ bạn N và gia đình về bức ảnh chỉnh sửa lan truyền trên mạng.',
    'Khi công nghệ bị dùng thiếu trách nhiệm, người chịu tổn thương là bạn bè và chính niềm tin dành cho em.',
  ],
  secretTeacher: ['Chúc mừng em! Không chỉ đạt kết quả xuất sắc, em còn thể hiện tư duy độc lập và cách ứng xử văn minh với công nghệ AI. Nhà trường trao tặng em Giấy khen Gương sáng Học tập & Công nghệ!'],
  secretMom: ['Bố mẹ rất tự hào vì con vừa vững kiến thức vừa trưởng thành trong từng lựa chọn ❤️'],
  normalPassMom: ['Thầy T vừa gửi bảng điểm cuối học kỳ rồi.', 'Con đã nỗ lực nghiêm túc và tự tin hơn hồi đầu năm học nhiều lắm đấy! ❤️'],
  normalFailMom: ['Thầy T vừa gửi kết quả thi cuối kỳ. Điểm lần này chưa đạt đâu con.', 'Đã đến lúc con nhìn lại cách học và việc ỷ lại vào máy móc để bắt đầu lại thật nghiêm túc nhé.'],
};

export const ENDINGS = {
  bad01: {
    title: 'BAD ENDING 01 · QUYỀN RIÊNG TƯ',
    name: 'Cái giá của 500.000 đồng',
    text: 'Khoản tiền tưởng như dễ dàng lại đổi bằng sự bất cẩn với dữ liệu cá nhân và hình ảnh riêng tư. Sự việc gây ảnh hưởng đến gia đình và khiến bạn nhận ra: tiền bạc không đáng để đánh đổi sự an toàn và niềm tin.',
  },
  bad02: {
    title: 'BAD ENDING 02 · HỌC TẬP',
    name: 'Chiếc vỏ thành tích',
    text: 'Bạn từng có những bài làm rất nhanh nhờ AI, nhưng khi đối diện phòng thi thật lại không thể tự giải quyết câu hỏi. Thành tích trước đó chỉ là lớp vỏ bên ngoài chứ chưa phải năng lực thực sự.',
  },
  bad03: {
    title: 'BAD ENDING 03 · TÌNH BẠN & NIỀM TIN',
    name: 'Người bạn không đáng tin',
    text: 'Bạn bè và thầy cô dần mất niềm tin sau những lần sao chép đáp án, nói dối hay thiếu tôn trọng người khác. Kiến thức không phải thứ duy nhất cần xây dựng—các mối quan hệ cũng cần sự chân thành.',
  },
  bad04: {
    title: 'BAD ENDING 04 · KIỂM CHỨNG',
    name: 'Tin tưởng tuyệt đối',
    text: 'Bạn nhận được một câu trả lời nghe rất thuyết phục từ AI mà không kiểm chứng lại. Khi mang thông tin sai đó vào kỳ thi, bạn phải tự chịu hậu quả cho sự chủ quan của mình.',
  },
  bad05: {
    title: 'BAD ENDING 05 · LỆ THUỘC',
    name: 'Bản sao của AI',
    text: 'Quá quen với việc để AI làm thay mọi việc, bạn dần lúng túng mỗi khi phải tự đặt bút suy nghĩ hay đưa ra ý kiến riêng. Đáng sợ nhất không phải AI thông minh, mà là ta ngừng suy nghĩ.',
  },
  good01: {
    title: 'GOOD ENDING 01 · TỰ CHỦ',
    name: 'Thành quả xứng đáng',
    text: 'Bạn đạt kết quả tốt nhờ biết dùng AI như một trợ lý hỗ trợ đúng lúc, luôn kiểm chứng thông tin và tự hoàn thiện bài tập bằng chính nỗ lực của bản thân.',
  },
  good02: {
    title: 'GOOD ENDING 02 · LAN TỎA',
    name: 'Người truyền cảm hứng',
    text: 'Không chỉ cải thiện tư duy độc lập của riêng mình, bạn còn sẵn sàng giảng bài giúp bạn bè hiểu bản chất và sử dụng AI có trách nhiệm. Bạn trở thành điểm tựa tích cực trong lớp 10Ax.',
  },
  good03: {
    title: 'GOOD ENDING 03 · GIA ĐÌNH',
    name: 'Niềm tin gia đình',
    text: 'Dù không phải người xuất sắc nhất lớp, bạn đã trưởng thành rõ rệt: thẳng thắn chia sẻ với mẹ, giữ vững đạo đức trước cám dỗ 500.000đ và biết bảo vệ thông tin cá nhân.',
  },
  neutral01: {
    title: 'NEUTRAL ENDING 01 · TRƯỞNG THÀNH',
    name: 'Vừa đủ để bước tiếp',
    text: 'Năm học khép lại với kết quả vừa đủ an toàn. Bạn nhận ra mình vẫn cần rèn thêm khả năng tự suy nghĩ và quản lý thời gian để làm chủ cách học ở những chặng đường tiếp theo.',
  },
  neutral02: {
    title: 'NEUTRAL ENDING 02 · NHẮC NHỞ',
    name: 'Cái giá của sự vội vàng',
    text: 'Bạn từng nghĩ công cụ nâng cao hay đi đường tắt sẽ giải quyết mọi vấn đề. Nhưng sở hữu công cụ mạnh không đồng nghĩa với việc biết dùng hiệu quả nếu thiếu kỷ luật và sự kiên nhẫn.',
  },
  secret01: {
    title: 'SECRET ENDING 01 · TỰ LẬP',
    name: 'Không cần chiếc phao',
    text: 'Bạn chứng minh rằng bằng sự kiên trì tự đọc, tự suy nghĩ và tự rèn luyện, bản thân hoàn toàn có thể đạt thành tích xuất sắc mà không cần dựa dẫm vào AI.',
  },
  secret02: {
    title: 'SECRET ENDING 02 · LÀM CHỦ CÔNG NGHỆ',
    name: 'Người làm chủ tương lai',
    text: 'Không né tránh AI cũng không phụ thuộc vào AI—bạn biết đặt câu hỏi đúng, kiểm chứng thông tin, bảo vệ dữ liệu cá nhân và giúp đỡ tập thể. Bạn trở thành gương mặt tiêu biểu trong dự án ứng dụng AI có trách nhiệm của trường!',
  },
  mil_win: {
    title: 'HIDDEN ENDING · AI LÀ TRIỆU PHÚ',
    name: 'Bạn đã là triệu phú',
    text: 'Kiến thức A.I của bạn thật đáng ngưỡng mộ',
    meme: '/images/mil_win_meme.jpg',
    hidden: true,
  },
  mil_lose: {
    title: 'HIDDEN ENDING · AI LÀ TRIỆU PHÚ',
    name: 'Chúc bạn may mắn lần sau',
    text: 'Cần nỗ lực nghiên cứu sử dụng A.I 1 cách sao cho hiệu quả hơn nhé!',
    meme: '/images/mil_lose_meme.jpg',
    hidden: true,
  },
};

export const fmtScore = (n) => String(Math.round(n * 1000) / 1000).replace('.', ',') + 'đ';
export const fmtMoney = (n) => Math.round(n).toLocaleString('vi-VN') + 'đ';
