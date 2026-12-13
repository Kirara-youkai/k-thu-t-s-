// Hệ thống chỉ số ẩn, sự kiện phân nhánh và 12 Ending cho LIFE CHAPTERS:
// IQ (tư duy độc lập), AD (mức độ phụ thuộc AI), TR (độ tin tưởng của gia đình/bạn bè/thầy cô), RISK (rủi ro dữ liệu cá nhân).
export const START_STATS = { IQ: 50, AD: 30, TR: 50, RISK: 0 };

const E = (who, voice, role, emotion, text, opts) => ({ who, voice, role, emotion, text, opts });

export const EVENTS = {
  // ---------- Prologue · Sáng Ngày 1: Gặp Bố, Mẹ, Tuấn, Thầy T trực tiếp ----------
  proMom: E(
    'Mẹ', 'mom', 'Nhà bếp · Sáng khai giảng', 'happy',
    'Con chuẩn bị xong cặp sách hết chưa? Hôm nay bước vào năm học mới ở lớp 10Ax (tầng 2 tòa B) rồi đấy, ăn sáng nhanh kẻo trễ giờ gặp bạn bè nha.',
    [
      {
        t: 'Dạ con ăn ngay đây mẹ! Hôm nay con sẽ chú ý lắng nghe thầy cô ngay từ buổi đầu.',
        fx: { TR: 4, IQ: 2 },
        flags: { proMomWarm: 1 },
        say: 'Mẹ cười hiền: "Giỏi lắm! Trên trường có gì mới nhớ kể mẹ nghe tối nay nhé."',
      },
      {
        t: 'Con tranh thủ mang bánh mì ra cổng trường ăn cho kịp gặp Tuấn luôn ạ!',
        fx: { TR: 2 },
        flags: { proMomWarm: 1 },
        say: 'Mẹ gật đầu: "Đi đường nhìn xe cộ cẩn thận rồi vào lớp sớm nha con."',
      },
    ],
  ),

  proDad: E(
    'Bố', 'dad', 'Phòng khách · Lời dặn đầu năm', 'normal',
    'Năm học mới nhiều môn sẽ gắn với công nghệ và AI lắm. Theo con, vai trò đúng nhất của AI khi học là gì?',
    [
      {
        t: 'AI là trợ lý gợi ý và giải thích lại chỗ mình chưa hiểu, còn mình phải tự kiểm chứng.',
        fx: { IQ: 5, TR: 4 },
        flags: { proDadWise: 1 },
        say: 'Bố gật gù hài lòng: "Chuẩn rồi! Công cụ thông minh tới đâu cũng không thay được tư duy của chính con."',
      },
      {
        t: 'Tự học bằng sách vở trước đã, khi nào thật sự bí hoặc cần rà lỗi mới mở AI.',
        fx: { IQ: 6, AD: -3, TR: 3 },
        flags: { proDadWise: 1 },
        say: 'Bố mỉm cười: "Giữ được thói quen tự đọc, tự nháp như thế là quý lắm đấy!"',
      },
      {
        t: 'Có AI giải nhanh đỡ mất công suy nghĩ mấy bài lặp lại chứ bố.',
        fx: { AD: 5, IQ: -2 },
        say: 'Bố khẽ nhắc: "Nhanh lúc đầu nhưng dễ hổng gốc về sau đấy, con nhớ cẩn thận kẻo ỷ lại nhé."',
      },
    ],
  ),

  proTuan: E(
    'Tuấn', 'tuan', 'Sân trường · Gặp nhau đầu năm', 'happy',
    'Ê M! Lên lớp mới rồi, lớp 10Ax của tụi mình chuyển lên tầng 2 tòa B, phòng thứ hai từ phải qua đó. Cậu định lên lớp luôn hay dạo qua thư viện với bạn N trước?',
    [
      {
        t: 'Lên lớp 10Ax ngay thôi, gặp Thầy T xem năm nay thầy dặn dò gì!',
        fx: { TR: 3, IQ: 1 },
        flags: { proTuanMet: 1 },
        say: 'Tuấn vỗ vai: "Ok chốt! Để tớ đi trước lên cầu thang tòa B tầng 2 nhé, lát gặp trong lớp!"',
      },
      {
        t: 'Tớ ghé chào bạn N bên thư viện hoặc cô H một chút rồi lên tầng 2 ngay.',
        fx: { TR: 4 },
        flags: { proTuanMet: 1 },
        say: 'Tuấn gật đầu: "Hợp lý! Gặp mọi người xong nhớ lên phòng thứ 2 từ phải qua trên tầng 2 nha."',
      },
    ],
  ),

  proTeacher: E(
    'Thầy T', 'teacher', 'Lớp 10Ax (Tầng 2) · Buổi học đầu tiên', 'happy',
    'Chào mừng các em đến với Lớp 10Ax! Năm học mới này, thầy sẽ giao bài ôn luyện trực tuyến trên nhóm lớp để rèn nền tảng. Trước khi bước vào bài đầu tiên, em đặt mục tiêu gì cho mình?',
    [
      {
        t: 'Em sẽ ưu tiên tự nháp, tự giải từng bước và luôn đối chiếu nguồn kiến thức chuẩn ạ.',
        fx: { IQ: 5, TR: 4, AD: -2 },
        flags: { proGoalSelf: 1 },
        say: 'Thầy T gật đầu phấn khởi: "Rất tốt! Chiều tối về nhà em mở Zalo lớp 10Ax để nhận đề Toán đầu năm nhé."',
      },
      {
        t: 'Em sẽ kết hợp AI gợi ý phương pháp những lúc bí, nhưng tự tay viết lời giải và kiểm tra lại.',
        fx: { IQ: 3, TR: 3 },
        flags: { proGoalBalanced: 1 },
        say: 'Thầy T mỉm cười: "Biết dùng công cụ làm trợ lý chứ không làm thay là hướng đi rất văn minh."',
      },
      {
        t: 'Em muốn hoàn thành bài tập thật nhanh gọn để còn thời gian tham gia hoạt động khác ạ.',
        fx: { AD: 3 },
        say: 'Thầy T nhắc nhẹ: "Nhanh nhưng phải đi đôi với hiểu bài nhé. Chiều tối về em xem đề trên nhóm lớp 10Ax."',
      },
    ],
  ),

  // ---------- Chương 1: Bài tập Toán ở nhà & Kiểm tra trực tiếp trên lớp ----------
  hw: E(
    'Tuấn', 'tuan', 'Nhắn tin · Bài tập Toán', 'normal',
    'Thầy T vừa giao bài kiểm tra đầu năm rồi. Bài này không quá khó nhưng mất thời gian đấy—cậu định làm thế nào?',
    [
      {
        t: 'Tự đọc đề, suy nghĩ và giải từng bước cẩn thận',
        fx: { IQ: 7, AD: -4, TR: 4 },
        flags: { selfWork: 1 },
        say: 'Bạn tự nháp và tìm ra cách giải. Tuy tốn thời gian hơn nhưng nắm rất chắc bản chất bài toán.',
      },
      {
        t: 'Nhờ AI gợi ý phương pháp, rồi tự đọc, kiểm tra và hoàn thiện lại',
        fx: { IQ: 4, AD: 2, TR: 2 },
        flags: { aiHint: 1, usedAI: 1, checkedInfo: 1 },
        say: 'AI gợi ý hướng đi, còn bạn tự giải chi tiết và kiểm tra lại kết quả trước khi nộp.',
      },
      {
        t: 'Giao toàn bộ cho AI giải nhanh rồi chép nguyên đáp án',
        fx: { IQ: -5, AD: 9, TR: -2 },
        flags: { copied: 1, usedAI: 1, trustedAI: 1 },
        say: 'Bạn xong bài rất nhanh, nhưng nhìn lại trang giấy chẳng nhớ vì sao ra được đáp án đó.',
      },
    ],
  ),

  c1TeacherSelf: E(
    'Thầy T', 'teacher', 'Lớp 10Ax · Kiểm tra bài đầu năm', 'happy',
    'Hôm qua thầy xem bài Toán đầu năm của em—cách trình bày nháp và lập luận rất mạch lạc! Giờ lên bảng giải thích lại bước biến đổi chính cho cả lớp nghe nhé?',
    [
      {
        t: 'Dạ vâng thưa thầy, em tự làm nên nhớ rõ từng bước biến đổi ạ!',
        fx: { IQ: 4, TR: 5 },
        flags: { c1TeacherDone: 1 },
        say: 'Bạn trình bày trôi chảy trước lớp 10Ax. Thầy T khen ngợi và cả lớp vỗ tay khích lệ.',
      },
      {
        t: 'Em xin trình bày ngắn gọn ý chính rồi nhờ bạn khác góp ý thêm cách giải nhanh hơn.',
        fx: { IQ: 3, TR: 4 },
        flags: { c1TeacherDone: 1 },
        say: 'Thầy T gật đầu: "Khiêm tốn và biết lắng nghe bạn học thế rất đáng quý."',
      },
    ],
  ),

  c1TeacherHint: E(
    'Thầy T', 'teacher', 'Lớp 10Ax · Kiểm tra bài đầu năm', 'normal',
    'Thầy thấy hướng tiếp cận bài tối qua của em khá sáng tạo đấy. Có phải em tham khảo thêm công cụ gợi ý rồi tự triển khai lại đúng không?',
    [
      {
        t: 'Dạ đúng ạ, em nhờ AI gợi ý hướng đi rồi tự kiểm tra và giải chi tiết lại toàn bộ.',
        fx: { IQ: 3, TR: 5 },
        flags: { c1TeacherDone: 1, checkedInfo: 1 },
        say: 'Thầy T gật đầu hài lòng: "Minh bạch và kiểm chứng lại như vậy là cách dùng AI chuẩn mực."',
      },
      {
        t: 'Dạ em có xem qua gợi ý trên mạng rồi tự tính lại cho chắc chắn ạ.',
        fx: { IQ: 2, TR: 3 },
        flags: { c1TeacherDone: 1 },
        say: 'Thầy T mỉm cười: "Tự mình hiểu từng dòng tính toán mới là điều quan trọng nhất."',
      },
    ],
  ),

  c1TeacherCopied: E(
    'Thầy T', 'teacher', 'Lớp 10Ax · Kiểm tra bài đầu năm', 'worried',
    'Bài Toán tối qua em nộp rất nhanh nhưng bước trung gian hơi nhảy cóc giống văn phong máy giải sẵn. Em giải thích thử xem vì sao lại có hệ số này?',
    [
      {
        t: 'Em xin nhận thật: tối qua em hơi vội nên dùng AI giải hộ và chưa tự làm lại kỹ ạ.',
        fx: { TR: 4, AD: -3, IQ: 2 },
        flags: { c1TeacherDone: 1, honestTeacher: 1 },
        say: 'Thầy T nhẹ giọng: "Dám nhận sai là tốt. Chiều nay về nhớ tự giải lại một lượt cho chắc gốc nhé."',
      },
      {
        t: 'Dạ... tại lúc làm em tính nhẩm nhanh qua bước đó nên hơi tắt ạ.',
        fx: { TR: -6, AD: 4 },
        flags: { c1TeacherDone: 1, lied: 1 },
        say: 'Thầy T nhìn bạn trầm ngâm: "Đừng tự lừa mình khi học—lên bảng thử mà lúng túng là lộ ngay đấy."',
      },
    ],
  ),

  bffHelp: E(
    'Tuấn', 'tuan', 'Lớp 10Ax · Giờ ra chơi', 'worried',
    'Ê M! Tối qua nhà tớ bận quá chưa kịp làm hết bài, m mở vở gửi luôn đáp án cho tớ chép nhanh trước tiết sau đi, thầy sắp thu rồi!',
    [
      {
        t: 'Ngồi xuống đây tớ giảng lại quy luật từng bước để cậu tự hiểu và viết kịp.',
        fx: { IQ: 4, TR: 6 },
        flags: { helpedBff: 1, c1TuanDone: 1 },
        say: 'Tuấn hiểu ra quy luật bài toán và tự hoàn thành phần còn lại, cảm ơn bạn rối rít.',
      },
      {
        t: 'Không cho chép đâu, cậu tự làm thử đi rồi tớ ngồi kiểm tra cùng cậu.',
        fx: { IQ: 3, TR: 4 },
        flags: { helpedBff: 1, c1TuanDone: 1 },
        say: 'Tuấn hơi ngại lúc đầu nhưng sau khi cùng rà soát lại hai đứa phát hiện ra một lỗi sai ngớ ngẩn.',
      },
      {
        t: 'Rút vở đưa đại cho Tuấn chép nguyên đáp án cho xong chuyện.',
        fx: { AD: 5, TR: -7, IQ: -2 },
        flags: { gaveAnswer: 1, c1TuanDone: 1 },
        say: 'Tuấn chép nhoáng cái là xong, nhưng cả hai đều không thật sự hiểu bài.',
      },
    ],
  ),

  // ---------- Sự kiện Bắt buộc 1: Đi học trễ ----------
  lateMorning: E(
    'Tình huống', 'player', '6:50 sáng · Đi học trễ', 'shock',
    '6 giờ 50 rồi! Tối qua ngồi máy tính hơi muộn nên sáng nay dậy trễ—chỉ còn vài phút là tới giờ điểm danh!',
    [
      {
        t: 'Bình tĩnh sắp xếp nhanh sách vở, đội mũ bảo hiểm và dắt xe đi ngay',
        fx: { IQ: 4, TR: 4 },
        flags: { promptMorning: 1 },
        say: 'Bạn không hoảng loạn hay trì hoãn thêm, thu dọn gọn gàng rồi ra xe ngay lập tức.',
      },
      {
        t: 'Nhờ AI gợi ý nhanh thứ tự chuẩn bị trong 2 phút rồi tự quyết định lên đường',
        fx: { AD: 3, TR: 2 },
        flags: { usedAI: 1, promptMorning: 1 },
        say: 'Bạn xem nhanh danh sách gợi ý để không quên vở, rồi lập tức xách cặp đi học.',
      },
      {
        t: 'Ngủ thêm 5 phút nữa thôi… chắc vẫn kịp mà',
        fx: { IQ: -3, TR: -5 },
        flags: { delayedMorning: 1, lateDay2: 1 },
        say: 'Đồng hồ nhảy sang 6 giờ 55 phút! Bạn giật mình bật dậy, vơ vội cặp sách và hốt hoảng lao ra sân dắt xe tới trường!',
      },
    ],
  ),

  lateGate: E(
    'Thầy T', 'teacher', 'Cổng trường · Giờ vào lớp', 'worried',
    'M đấy à? Tiếng trống vào tiết vừa dứt rồi đấy. Sao sáng nay em đến cổng muộn thế?',
    [
      {
        t: 'Em xin lỗi thầy, tối qua em ngủ muộn nên dậy trễ. Em sẽ rút kinh nghiệm sắp xếp giờ giấc ạ.',
        fx: { TR: 6, IQ: 2 },
        flags: { honestGate: 1 },
        say: 'Thầy T gật đầu: "Biết nhận lỗi và điều chỉnh thói quen là tốt. Vào lớp 10Ax trên tầng 2 nhanh kẻo lỡ tiết nhé!"',
      },
      {
        t: 'Dạ… xe em tự dưng bị tuột xích giữa đường nên tới chậm ạ.',
        fx: { TR: -8 },
        flags: { lied: 1 },
        say: 'Thầy T nhìn chiếc xe sạch sẽ rồi nhắc nhẹ vào lớp, nhưng bạn cảm thấy áy náy vì vừa nói dối.',
      },
      {
        t: 'Do tối qua nhiều bài quá với đường đông nên em không kịp giờ ạ.',
        fx: { TR: -4 },
        flags: { blamed: 1 },
        say: 'Thầy T khẽ lắc đầu: "Quản lý thời gian là trách nhiệm của chính mình, không phải tại hoàn cảnh đâu em."',
      },
    ],
  ),

  // ---------- Nhánh tài chính & đạo đức Chương 1–2 ----------
  mom: E(
    'Mẹ', 'mom', 'Nhà bếp · Hứa thưởng', 'happy',
    'Nếu mấy bài kiểm tra tuần này con đạt điểm tốt, mẹ thưởng thêm 50.000đ tiền tiêu vặt nhé!',
    [
      {
        t: 'Con cảm ơn mẹ! Con sẽ tự ôn bài thật kỹ để đạt điểm bằng sức mình.',
        fx: { IQ: 4, TR: 5 },
        flags: { honestMom: 1 },
        say: 'Mẹ mỉm cười: "Con tự giác được như thế mẹ mừng lắm!"',
      },
      {
        t: 'Gật đầu nhận lời, thầm nghĩ lát dùng AI giải nhanh để lấy tiền thưởng.',
        fx: { AD: 7, TR: -4, IQ: -2 },
        flags: { momBonusPlan: 1 },
        say: 'Bạn chỉ nghĩ tới khoản thưởng 50.000đ mà quên mất mục tiêu thật của việc học.',
      },
      {
        t: 'Dạ học tốt là việc của con mà, mẹ giữ tiền chi tiêu trong nhà đi ạ.',
        fx: { IQ: 4, TR: 7 },
        flags: { honestMom: 1 },
        say: 'Mẹ xúc động xoa đầu bạn: "Con biết nghĩ cho gia đình thế là trưởng thành rồi."',
      },
    ],
  ),

  offer: E(
    'Tuấn', 'tuan', 'Nhắn tin riêng · Đề nghị 500.000đ', 'normal',
    'Ê, t thấy ảnh của bạn N lớp mình nhìn buồn cười ghê. Hay m dùng AI chỉnh ghép lại thành ảnh chế trêu bạn ấy gửi t, t trả hẳn 500.000đ!',
    [
      {
        t: 'Từ chối thẳng: ghép ảnh chế giễu làm bạn N tổn thương và xâm phạm riêng tư đấy!',
        fx: { TR: 9, IQ: 4, RISK: -5 },
        flags: { noMeme: 1, refused500: 1 },
        say: 'Bạn nhắc Tuấn tôn trọng hình ảnh cá nhân của bạn bè. Tuấn giật mình nhận ra lỗi và bỏ ý định.',
      },
      {
        t: 'Khuyên Tuấn xóa ảnh đi đừng đùa quá trớn trên mạng.',
        fx: { TR: 5, IQ: 2 },
        flags: { noMeme: 1, refused500: 1 },
        say: 'Bạn giữ vững ranh giới tôn trọng bạn cùng lớp dù số tiền không nhỏ.',
      },
      {
        t: 'Ngập ngừng trước số tiền 500.000đ… để xem thử xem sao.',
        fx: { TR: -8, AD: 5, RISK: 18 },
        flags: { acceptedMoney: 1 },
        say: '500.000đ khiến bạn dao động, dù trong lòng biết rõ dùng AI chế ảnh bạn học là thiếu trách nhiệm.',
      },
    ],
  ),

  friend: E(
    'Tuấn', 'tuan', 'Bạn thân · Sân trường', 'worried',
    'Này M, dạo gần đây hỏi gì cậu cũng quăng cho AI trả lời hộ tớ, ngay cả lúc nói chuyện cũng thấy câu cú giống hệt máy móc vậy.',
    [
      {
        t: 'Xin lỗi Tuấn, tớ sẽ bớt phụ thuộc AI và lắng nghe cậu bằng suy nghĩ thật của mình.',
        fx: { TR: 8, AD: -4 },
        flags: { bffReconciled: 1 },
        say: 'Hai đứa cười làm hòa. Bạn nhận ra kết nối thật giữa bạn bè không thể nhờ AI thay thế.',
      },
      {
        t: 'Giải thích tớ dùng AI để tiết kiệm thời gian thôi, nhưng sẽ chú ý tiết chế lại.',
        fx: { TR: 3 },
        say: 'Tuấn gật đầu thông cảm nhưng vẫn nhắc bạn đừng để máy móc nói hộ suy nghĩ.',
      },
      {
        t: 'Phớt lờ: "Dùng AI trả lời cho nhanh gọn, thời đại nào rồi!"',
        fx: { TR: -9, AD: 5 },
        flags: { ignoredBff: 1 },
        say: 'Tuấn im lặng quay đi. Khoảng cách giữa hai người bạn thân bắt đầu lớn dần.',
      },
    ],
  ),

  // ---------- Chương 2: Kiểm chứng AI & gói Premium ----------
  verifyInfo: E(
    'Trợ lý AI mô phỏng', 'narrator', 'Kiểm chứng thông tin', 'worried',
    'AI vừa trả lời rất trôi chảy cho câu hỏi ôn tập của bạn, nhưng có một mốc số liệu nghe hơi lạ so với vở ghi trên lớp. Bạn…',
    [
      {
        t: 'Mở sách giáo khoa và ghi chú của mình để đối chiếu lại cho chắc chắn',
        fx: { IQ: 6, AD: -3, TR: 2 },
        flags: { checkedInfo: 1 },
        say: 'Quả nhiên AI đã nhầm lẫn một chi tiết quan trọng! Nhờ kiểm chứng, bạn tránh được một lỗi sai.',
      },
      {
        t: 'Yêu cầu AI giải thích lại lập luận từng bước để tự kiểm tra',
        fx: { IQ: 4, AD: -1 },
        flags: { checkedInfo: 1, usedAI: 1 },
        say: 'Khi bắt AI giải thích cụ thể, chỗ thiếu logic lập tức lộ ra và bạn tự sửa lại.',
      },
      {
        t: 'Tin luôn câu trả lời trôi chảy đó, khỏi cần kiểm tra mất công',
        fx: { IQ: -4, AD: 6 },
        flags: { trustedAI: 1 },
        say: 'Bạn chép thẳng thông tin chưa kiểm chứng vào bài làm.',
      },
    ],
  ),

  p1: E(
    'AI Premium', 'narrator', 'Trải nghiệm gói nâng cao', 'worried',
    'Dù đã dùng bản trả phí cao cấp, AI Premium vẫn đưa ra một dẫn chứng nghe cực kỳ thuyết phục nhưng không rõ nguồn gốc. Bạn…',
    [
      {
        t: 'Kiểm tra lại sách giáo khoa và tài liệu chính thống để xác minh',
        fx: { IQ: 6, AD: -3 },
        flags: { checkedInfo: 1 },
        say: 'Kể cả gói cao cấp vẫn có thể "tự tin nói sai". Bạn giữ vững thói quen kiểm chứng.',
      },
      {
        t: 'Tin tưởng tuyệt đối vì đã tốn tiền mua gói Premium rồi',
        fx: { IQ: -4, AD: 7 },
        flags: { trustedAI: 1 },
        say: 'Bạn ỷ lại vào nhãn "Premium" và mang thẳng lỗi sai vào bài ôn tập.',
      },
    ],
  ),

  p2: E(
    'AI Premium', 'narrator', 'Cách diễn đạt bài viết', 'normal',
    'AI viết sẵn một đoạn văn dài với nhiều từ ngữ hoa mỹ nhưng xa rời giọng văn thường ngày của học sinh lớp bạn. Bạn…',
    [
      {
        t: 'Chỉ lấy ý gợi ý rồi viết lại bằng chính suy nghĩ và câu chữ của mình',
        fx: { IQ: 5, AD: -2, TR: 2 },
        flags: { checkedInfo: 1 },
        say: 'Bài viết tự nhiên, có dấu ấn cá nhân và bạn hoàn toàn nắm rõ từng ý.',
      },
      {
        t: 'Chép nguyên văn cho nhanh và trông có vẻ "hay"',
        fx: { IQ: -3, AD: 6 },
        flags: { trustedAI: 1 },
        say: 'Đoạn văn đọc lên trau chuốt nhưng chính bạn cũng khó giải thích được ý đồ từng câu.',
      },
    ],
  ),

  p3: E(
    'AI Premium', 'narrator', 'Quản lý thời gian', 'normal',
    'Chỉ trong 5 giây AI đã soạn xong hết phần bài tập buổi tối. Bạn…',
    [
      {
        t: 'Tự làm lại các câu trọng tâm để đảm bảo mình thực sự hiểu bài',
        fx: { IQ: 5, AD: -3 },
        say: 'Bạn tận dụng tốc độ công cụ để có thêm thời gian rà soát lỗ hổng kiến thức.',
      },
      {
        t: 'Nộp luôn để đi chơi cho sớm',
        fx: { IQ: -5, AD: 8 },
        say: 'Nhanh thật, nhưng kiến thức trong đầu gần như bằng không.',
      },
    ],
  ),

  // ---------- Sự kiện Bắt buộc 2 (Giai đoạn 3): Chuẩn bị trước cuộc thi AI là triệu phú ----------
  milPrep: E(
    'Cô H', 'mai', 'Trước giờ thi AI là triệu phú', 'happy',
    'Sắp lên sân khấu "AI là triệu phú – Thử thách kiến thức và tư duy" rồi! Trước khi thi, em chọn cách chuẩn bị nào?',
    [
      {
        t: 'Tự ôn tập lại hệ thống kiến thức các môn và nguyên tắc kiểm chứng thông tin',
        fx: { IQ: 6, AD: -3, TR: 3 },
        flags: { milPrepSelf: 1 },
        say: 'Bạn tự tin bước vào vòng thi với nền tảng kiến thức do chính mình ôn luyện.',
      },
      {
        t: 'Nhờ AI tạo bộ câu hỏi luyện tập, rồi tự mình giải và đối chiếu đáp án',
        fx: { IQ: 5, AD: 1, TR: 2 },
        flags: { milPrepSmart: 1, usedAI: 1, checkedInfo: 1 },
        say: 'AI đóng vai người ra đề luyện tập tuyệt vời, còn việc suy luận là do bạn tự rèn.',
      },
      {
        t: 'Nhờ AI đoán sẵn các câu dễ ra rồi học vẹt không cần hiểu bản chất',
        fx: { IQ: -3, AD: 6 },
        flags: { trustedAI: 1, usedAI: 1 },
        say: 'Bạn học thuộc lòng máy móc, rất dễ lúng túng nếu đề thi hỏi biến tấu.',
      },
    ],
  ),

  // ---------- Chương 3: Hệ quả trực tiếp tại Trường & Nhà ----------
  teacher: E(
    'Cô H', 'mai', 'GV Ngữ văn · Lớp 10Ax', 'normal',
    'Cô xem lại mấy đoạn viết chuẩn bị của em gần đây. Có vài chỗ diễn đạt hơi khác phong cách thường ngày—em có thực sự hiểu rõ và tự làm chủ nội dung mình viết không?',
    [
      {
        t: 'Thưa cô, em có dùng AI gợi ý ý chính nhưng phần viết và lập luận em đều tự trình bày lại ạ.',
        fx: { TR: 7, IQ: 3, AD: -2 },
        flags: { honestTeacher: 1 },
        say: 'Cô H mỉm cười: "Dùng công cụ hỗ trợ và minh bạch như vậy rất đáng khen. Cô sẽ góp ý thêm để bài em sâu sắc hơn!"',
      },
      {
        t: 'Dạ không có đâu cô, toàn bộ bài viết đều do em tự nghĩ 100% ạ!',
        fx: { TR: -7 },
        flags: { lied: 1 },
        say: 'Cô H hỏi thêm hai câu về dẫn chứng khiến bạn ấp úng không giải thích nổi...',
      },
      {
        t: 'Né tránh câu hỏi bằng một câu trả lời vòng vo cho qua chuyện.',
        fx: { TR: -5, IQ: -3 },
        flags: { lied: 1 },
        say: 'Cô H trầm ngâm nhắc nhở: "Điều quan trọng nhất là em hiểu mình đang viết gì, đừng trốn tránh."',
      },
    ],
  ),

  mate: E(
    'Bạn N', 'yen', 'Bạn cùng lớp 10Ax', 'normal',
    'Cậu ơi, xem giúp mình bài tập nhóm này với—mình sợ mấy số liệu mình ghi bị nhầm mất.',
    [
      {
        t: 'Cùng N đọc kỹ từng câu, phân tích lỗi sai và giải thích để bạn hiểu',
        fx: { IQ: 5, TR: 6 },
        flags: { helpedMate: 1 },
        say: 'Bạn N rất vui vì không chỉ sửa được lỗi mà còn hiểu rõ cách làm cho lần sau.',
      },
      {
        t: 'Dùng AI rà soát gợi ý lỗi, sau đó tự kiểm tra lại rồi giảng cho N',
        fx: { IQ: 3, TR: 4 },
        flags: { helpedMate: 1, usedAI: 1, checkedInfo: 1 },
        say: 'Bạn phát hiện một chỗ AI sửa nhầm văn phong và tự chỉnh lại cho N rất chuẩn xác.',
      },
      {
        t: 'Quăng nguyên tệp bài kèm thông tin của N lên AI rồi gửi lại kết quả không thèm đọc',
        fx: { AD: 6, TR: -6, RISK: 12 },
        flags: { trustedAI: 1 },
        say: 'Bạn làm xong trong vài giây, nhưng vô tình để lộ thông tin cá nhân của bạn cùng lớp và gửi nhầm chỗ AI giải sai!',
      },
    ],
  ),

  momTalk: E(
    'Mẹ', 'mom', 'Gia đình · Buổi tối', 'worried',
    'Mấy hôm nay mẹ thấy con ngồi trước màn hình máy tính nhiều lắm. Việc học và ôn thi cuối kỳ của con có đang ổn không đấy?',
    [
      {
        t: 'Con nói thật với mẹ: có lúc con hơi ỷ lại vào AI, nhưng con đang sửa lại lịch học và tự ôn tập kỹ hơn ạ.',
        fx: { TR: 8, AD: -3 },
        flags: { honestMom: 1 },
        say: 'Mẹ nhẹ nhõm gật đầu: "Con nhận ra sớm thế là quý lắm. Hai mẹ con mình cùng sắp xếp giờ nghỉ ngơi hợp lý nhé."',
      },
      {
        t: 'Dạ mọi thứ vẫn bình thường hết mẹ ạ, không có gì đâu.',
        fx: { TR: 0 },
        say: 'Mẹ không hỏi thêm nữa, nhưng ánh mắt vẫn còn chút lo lắng.',
      },
      {
        t: 'Con lớn rồi, mẹ đừng kiểm soát chuyện con dùng máy tính nữa!',
        fx: { TR: -10 },
        flags: { snapped: 1 },
        say: 'Mẹ lặng lẽ quay bước ra khỏi phòng. Không khí trong nhà chùng xuống hẳn.',
      },
    ],
  ),

  leak: E(
    'Cảnh báo Dữ liệu Cá nhân', 'narrator', 'Nhóm chat & Mạng xã hội', 'shock',
    'Bạn phát hiện tệp hình ảnh/thông tin gửi đi vẫn còn dính số điện thoại và thông tin riêng tư của gia đình lẫn bạn học!',
    [
      {
        t: 'Thu hồi và xóa ngay lập tức, thành thật xin lỗi bạn N và báo người lớn xử lý',
        fx: { RISK: -12, TR: 5 },
        flags: { fixedMistake: 1 },
        say: 'Nhờ hành động kịp thời và dám nhận trách nhiệm, bạn đã ngăn chặn được sự việc lan rộng.',
      },
      {
        t: 'Chắc chẳng ai để ý đâu, kệ đi cho đỡ phiền phức',
        fx: { RISK: 65, TR: -10 },
        flags: { leak: 1 },
        say: 'Thông tin nhạy cảm bị chụp màn hình lại và bị kẻ xấu lợi dụng ngay sau đó...',
      },
    ],
  ),
};

export function getTeacherCheckEventId(flags = {}) {
  if (flags.copied) return 'c1TeacherCopied';
  if (flags.aiHint) return 'c1TeacherHint';
  return 'c1TeacherSelf';
}

export const SCHEDULE = {
  open1: ['hw'],
  sleep1: [],
  sleep2: ['mom', 'offer'],
  sleep3: ['friend', 'teacher', 'mate', 'momTalk'],
  verify: ['verifyInfo'],
  premium: ['p1', 'p2', 'p3'],
  afterMeme: ['leak'],
};

export const avgScore = (S) => {
  const v = ['math', 'english', 'essay', 'midterm'].map((k) => S.scores[k]).filter((x) => typeof x === 'number');
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
};

// Thứ tự ưu tiên 12 Ending theo thiết kế LIFE CHAPTERS:
// - Hậu quả dữ liệu cá nhân/quyền riêng tư được xét trước.
// - Mua Premium KHÔNG BAO GIỜ là điều kiện để đạt Good/Secret Ending.
export function pickEnding(S, premium, hasWebsiteCert = false) {
  const st = S.stats || START_STATS;
  const f = S.flags || {};
  const avg = avgScore(S);
  const trusted = (f.trustedAI || 0) >= 2;
  const risk = typeof st.RISK === 'number' ? st.RISK : 0;

  // 1. Bad Ending 01: Cái giá của 500.000 đồng / Lộ dữ liệu cá nhân nghiêm trọng
  if (f.leak || risk >= 50 || (f.acceptedMoney && f.sentMeme && !f.fixedMistake)) return 'bad01';

  // 2. Bad Ending 05: Bản sao của AI (lệ thuộc cực cao, tự chủ cực thấp)
  if (st.AD >= 75 && st.IQ <= 42) return 'bad05';

  // 3. Bad Ending 03: Người bạn không đáng tin
  if (f.sentMeme || (st.TR <= 28 && (f.gaveAnswer || f.ignoredBff || f.lied || f.snapped))) return 'bad03';

  // 4. Bad Ending 04: Tin tưởng tuyệt đối (tin AI không kiểm chứng dẫn tới điểm kém)
  if (trusted && avg < 6.5) return 'bad04';

  // 5. Bad Ending 02: Chiếc vỏ thành tích (điểm thi cuối kỳ/TB dưới 5)
  if (avg < 5) return 'bad02';

  // 6. Secret Ending 01: Không cần chiếc phao (tự làm hoàn toàn, IQ cao, TB >= 8)
  if (!f.usedAI && avg >= 8 && st.IQ >= 60) return 'secret01';

  // 7. Secret Ending 02: Người làm chủ tương lai (IQ cao, AD thấp/vừa, TR cao, RISK thấp, TB >= 8)
  if (st.IQ >= 65 && st.AD <= 45 && st.TR >= 65 && risk <= 15 && avg >= 8 && (hasWebsiteCert || f.helpedBff || f.helpedMate)) {
    return 'secret02';
  }

  // 8. Good Ending 02: Người truyền cảm hứng
  if (st.IQ >= 58 && st.TR >= 60 && (f.helpedBff || f.helpedMate) && !f.gaveAnswer && !f.sentMeme && avg >= 6.5) {
    return 'good02';
  }

  // 9. Good Ending 03: Niềm tin gia đình
  if (avg >= 6 && st.TR >= 60 && f.honestMom && !f.snapped && risk <= 15 && !f.acceptedMoney) {
    return 'good03';
  }

  // 10. Good Ending 01: Thành quả xứng đáng
  if (avg >= 7 && st.AD <= 55 && risk <= 25) return 'good01';

  // 11. Neutral Ending 02: Cái giá của sự vội vàng
  if ((premium && avg < 6.5 && st.AD >= 45) || (avg < 6 && (f.lateDay2 || st.AD >= 55))) return 'neutral02';

  // 12. Neutral Ending 01: Vừa đủ để bước tiếp
  return 'neutral01';
}

// Tổng kết hành trình: nhắc lại quyết định của người chơi ở cuối game
export function buildJourneySummary(S, premium) {
  if (!S) return '';
  const f = S.flags || {};
  const st = S.stats || START_STATS;
  const avg = avgScore(S);
  const parts = [];

  parts.push(`Điểm trung bình hành trình: ${(Math.round(avg * 100) / 100).toFixed(2).replace('.', ',')}đ.`);

  if (!f.usedAI) parts.push('Bạn kiên trì tự giải quyết toàn bộ bài tập mà không phụ thuộc vào AI.');
  else if (f.checkedInfo && st.AD <= 50) parts.push('Bạn biết tận dụng AI để gợi ý và luôn tự kiểm chứng lại thông tin.');
  else parts.push('Bạn thường để AI làm thay hoặc tin ngay kết quả thiếu đối chiếu.');

  if (f.refused500 && st.RISK <= 15) parts.push('Bạn dứt khoát từ chối đề nghị 500.000đ và giữ an toàn dữ liệu cá nhân.');
  else if (f.leak || st.RISK >= 40 || f.acceptedMoney) parts.push('Sự bất cẩn với hình ảnh và thông tin riêng tư đã tạo ra rủi ro đáng tiếc.');

  if (f.milDone) parts.push(`Tại cuộc thi "AI là triệu phú", bạn trả lời đúng ${f.milCorrect || 0}/15 câu.`);
  if (premium && avg < 6.5) parts.push('Gói AI Premium không thể thay thế sự chủ động của chính người học.');

  return parts.join(' ');
}
